-- Mafia: remote party game for 4–12 friends.
--
-- Postgres is the referee. Tables are invisible to anon/authenticated (RLS on,
-- no policies, no grants); every read and write goes through the security
-- definer functions below, which identify a player by an unguessable per-seat
-- token. A player's view only ever contains their own role plus what that role
-- may know, so DevTools on one phone reveals nothing about anyone else.
-- Rooms are deleted 12 hours after their last activity.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';

create table if not exists public.mafia_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z]{5}$'),
  channel uuid not null default gen_random_uuid(),
  phase text not null default 'lobby' check (phase in ('lobby', 'night', 'day', 'vote', 'over')),
  round integer not null default 0,
  deadline timestamptz,
  moderated boolean not null default false,
  settings jsonb not null default '{"day": 180, "night": 45, "vote": 60, "reveal": true, "mafia": 0}',
  winner text check (winner in ('town', 'mafia')),
  version integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mafia_players (
  room uuid not null references public.mafia_rooms (id) on delete cascade,
  seat integer not null,
  token uuid not null unique default gen_random_uuid(),
  name text not null,
  is_host boolean not null default false,
  role text check (role in ('mafia', 'doctor', 'detective', 'villager', 'moderator')),
  alive boolean not null default true,
  seen_at timestamptz not null default now(),
  primary key (room, seat)
);

create table if not exists public.mafia_actions (
  room uuid not null references public.mafia_rooms (id) on delete cascade,
  round integer not null,
  phase text not null check (phase in ('night', 'vote')),
  actor integer not null,
  kind text not null check (kind in ('kill', 'save', 'check', 'vote')),
  target integer,
  primary key (room, round, phase, actor)
);

create table if not exists public.mafia_log (
  id bigint generated always as identity primary key,
  room uuid not null references public.mafia_rooms (id) on delete cascade,
  round integer not null,
  kind text not null check (kind in ('start', 'death', 'saved', 'quiet', 'lynch', 'novote', 'win')),
  seat integer,
  role text,
  created_at timestamptz not null default now()
);

-- Abuse throttle: hashed caller addresses with a short life (never raw IPs).
create table if not exists public.mafia_throttle (
  caller text not null,
  kind text not null check (kind in ('create', 'miss')),
  at timestamptz not null default now()
);
create index if not exists mafia_throttle_lookup on public.mafia_throttle (caller, kind, at);
alter table public.mafia_players add column if not exists caller text;
alter table public.mafia_rooms add column if not exists banned text[] not null default '{}';
-- Optional picked avatar (1-24); null shows the name's first letter.
alter table public.mafia_players add column if not exists avatar smallint;
alter table public.mafia_players drop constraint if exists mafia_players_avatar_check;
alter table public.mafia_players add constraint mafia_players_avatar_check check (avatar between 1 and 24);

alter table public.mafia_rooms alter column settings set default '{"day": 180, "night": 45, "vote": 60, "reveal": true, "mafia": 0}';

create index if not exists mafia_rooms_updated on public.mafia_rooms (updated_at);
create index if not exists mafia_rooms_created on public.mafia_rooms (created_at);
create index if not exists mafia_log_room on public.mafia_log (room, id);

alter table public.mafia_rooms enable row level security;
alter table public.mafia_players enable row level security;
alter table public.mafia_actions enable row level security;
alter table public.mafia_log enable row level security;
alter table public.mafia_throttle enable row level security;
revoke all on public.mafia_rooms, public.mafia_players, public.mafia_actions, public.mafia_log, public.mafia_throttle
  from public, anon, authenticated;

create or replace function public.mafia_clean_name(p_name text)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  -- Control and invisible format characters (zero-width, bidi, BOM) would let
  -- two different names look identical.
  cleaned text := btrim(regexp_replace(regexp_replace(coalesce(p_name, ''),
    '[[:cntrl:]<>\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0F\uFEFF\uFFA0]', '', 'g'), '\s+', ' ', 'g'));
begin
  cleaned := left(cleaned, 16);
  if char_length(btrim(cleaned)) < 1 then
    raise exception 'name_required' using errcode = '22023';
  end if;
  return btrim(cleaned);
end;
$$;

-- Night and vote phases need someone to act; the room advances as soon as every
-- required player has, or when the deadline passes.
create or replace function public.mafia_step(p_room uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.mafia_rooms%rowtype;
  victim integer;
  protected integer;
  top_count integer;
  top_ties integer;
  skips integer;
  mafia_alive integer;
  town_alive integer;
  victim_role text;
begin
  select * into r from public.mafia_rooms where id = p_room for update;
  if r.phase = 'night' then
    select target into victim from (
      select target, count(*) votes from public.mafia_actions a
      join public.mafia_players p on p.room = a.room and p.seat = a.actor
      where a.room = r.id and a.round = r.round and a.phase = 'night' and a.kind = 'kill'
        and p.alive and p.role = 'mafia' and a.target is not null
      group by target
    ) picks order by votes desc, random() limit 1;
    select a.target into protected from public.mafia_actions a
      join public.mafia_players p on p.room = a.room and p.seat = a.actor
      where a.room = r.id and a.round = r.round and a.phase = 'night' and a.kind = 'save'
        and p.alive and p.role = 'doctor'
      limit 1;
    if victim is null then
      insert into public.mafia_log (room, round, kind) values (r.id, r.round, 'quiet');
    elsif victim = protected then
      insert into public.mafia_log (room, round, kind) values (r.id, r.round, 'saved');
    else
      update public.mafia_players set alive = false where room = r.id and seat = victim returning role into victim_role;
      insert into public.mafia_log (room, round, kind, seat, role) values (r.id, r.round, 'death', victim, victim_role);
    end if;
    update public.mafia_rooms set phase = 'day', deadline = now() + make_interval(secs => (r.settings->>'day')::integer)
      where id = r.id;
  elsif r.phase = 'day' then
    update public.mafia_rooms set phase = 'vote', deadline = now() + make_interval(secs => (r.settings->>'vote')::integer)
      where id = r.id;
  elsif r.phase = 'vote' then
    select count(*) into skips from public.mafia_actions a
      join public.mafia_players p on p.room = a.room and p.seat = a.actor
      where a.room = r.id and a.round = r.round and a.phase = 'vote' and a.target is null and p.alive;
    select target, votes into victim, top_count from (
      select target, count(*) votes from public.mafia_actions a
      join public.mafia_players p on p.room = a.room and p.seat = a.actor
      where a.room = r.id and a.round = r.round and a.phase = 'vote' and a.target is not null and p.alive
      group by target
    ) tally order by votes desc limit 1;
    select count(*) into top_ties from (
      select target from public.mafia_actions a
      join public.mafia_players p on p.room = a.room and p.seat = a.actor
      where a.room = r.id and a.round = r.round and a.phase = 'vote' and a.target is not null and p.alive
      group by target having count(*) = top_count
    ) ties;
    if victim is null or top_ties > 1 or top_count <= skips then
      insert into public.mafia_log (room, round, kind) values (r.id, r.round, 'novote');
    else
      update public.mafia_players set alive = false where room = r.id and seat = victim returning role into victim_role;
      insert into public.mafia_log (room, round, kind, seat, role) values (r.id, r.round, 'lynch', victim, victim_role);
    end if;
    update public.mafia_rooms set phase = 'night', round = round + 1,
      deadline = now() + make_interval(secs => (r.settings->>'night')::integer)
      where id = r.id;
  else
    return;
  end if;

  select count(*) filter (where role = 'mafia'), count(*) filter (where role in ('doctor', 'detective', 'villager'))
    into mafia_alive, town_alive
    from public.mafia_players where room = r.id and alive;
  if mafia_alive = 0 or mafia_alive >= town_alive then
    -- A vote already moved the room to the next round; the game ends in the round it was decided.
    update public.mafia_rooms set phase = 'over', deadline = null, round = r.round,
      winner = case when mafia_alive = 0 then 'town' else 'mafia' end
      where id = r.id;
    insert into public.mafia_log (room, round, kind, role)
      values (r.id, r.round, 'win', case when mafia_alive = 0 then 'town' else 'mafia' end);
  end if;
  update public.mafia_rooms set version = version + 1, updated_at = now() where id = r.id;
end;
$$;

create or replace function public.mafia_view(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.mafia_players%rowtype;
  r public.mafia_rooms%rowtype;
  everything boolean;
  reveal boolean;
  last_vote integer;
begin
  select * into me from public.mafia_players where token = p_token;
  if not found then
    raise exception 'not_in_room' using errcode = '28000';
  end if;
  select * into r from public.mafia_rooms where id = me.room;
  everything := me.role = 'moderator' or r.phase = 'over';
  reveal := coalesce((r.settings->>'reveal')::boolean, true);
  last_vote := case when r.phase in ('vote', 'over') then r.round else r.round - 1 end;
  return jsonb_build_object(
    'code', r.code,
    'channel', r.channel,
    'phase', r.phase,
    'round', r.round,
    'version', r.version,
    'moderated', r.moderated,
    'settings', r.settings,
    'winner', r.winner,
    'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'deadline', case when r.deadline is null then null else floor(extract(epoch from r.deadline) * 1000) end,
    'me', jsonb_build_object('seat', me.seat, 'name', me.name, 'avatar', me.avatar, 'host', me.is_host, 'role', me.role, 'alive', me.alive),
    'players', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'seat', p.seat,
        'name', p.name,
        'avatar', p.avatar,
        'host', p.is_host,
        'alive', p.alive,
        'online', p.seen_at > now() - interval '25 seconds',
        'role', case
          when p.seat = me.seat or everything or p.role = 'moderator' then p.role
          when me.role = 'mafia' and p.role = 'mafia' then p.role
          when not p.alive and reveal then p.role
          else null end
      ) order by p.seat), '[]'::jsonb)
      from public.mafia_players p where p.room = r.id
    ),
    'actions', (
      select coalesce(jsonb_agg(jsonb_build_object('actor', a.actor, 'kind', a.kind, 'target', a.target) order by a.actor), '[]'::jsonb)
      from public.mafia_actions a
      where a.room = r.id and a.round = r.round and a.phase = 'night' and r.phase = 'night'
        and (a.actor = me.seat or me.role = 'moderator' or (me.role = 'mafia' and a.kind = 'kill'))
    ),
    'votes', (
      select coalesce(jsonb_agg(jsonb_build_object('actor', a.actor, 'target', a.target) order by a.actor), '[]'::jsonb)
      from public.mafia_actions a
      where a.room = r.id and a.round = last_vote and a.phase = 'vote'
    ),
    'checks', (
      select coalesce(jsonb_agg(jsonb_build_object('round', a.round, 'seat', a.target, 'mafia', t.role = 'mafia') order by a.round), '[]'::jsonb)
      from public.mafia_actions a
      join public.mafia_players t on t.room = a.room and t.seat = a.target
      where a.room = r.id and a.kind = 'check'
        and (a.actor = me.seat or me.role = 'moderator')
        and (a.round < r.round or r.phase <> 'night')
    ),
    'log', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'round', l.round,
        'kind', l.kind,
        'seat', l.seat,
        'role', case when l.kind = 'win' or reveal or everything then l.role else null end
      ) order by l.id), '[]'::jsonb)
      from public.mafia_log l where l.room = r.id
    )
  );
end;
$$;

-- A salted hash of the requesting address as forwarded by the API gateway, or
-- null when there is none (direct database sessions and tests).
create or replace function public.mafia_caller()
returns text
language plpgsql
stable
set search_path = public
as $$
declare
  headers jsonb;
  address text;
begin
  begin
    headers := nullif(current_setting('request.headers', true), '')::jsonb;
  exception when others then
    return null;
  end;
  address := btrim(coalesce(headers->>'cf-connecting-ip', split_part(headers->>'x-forwarded-for', ',', 1), ''));
  if address = '' then return null; end if;
  return md5('mafia:' || address);
end;
$$;

create or replace function public.mafia_create(p_name text, p_moderated boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  clean text := public.mafia_clean_name(p_name);
  new_code text;
  room_id uuid;
  host_token uuid;
  who text := public.mafia_caller();
begin
  -- Rooms nobody touched for 12 hours go, as do lobbies abandoned for an hour.
  delete from public.mafia_rooms where updated_at < now() - interval '12 hours'
    or (phase = 'lobby' and updated_at < now() - interval '1 hour');
  delete from public.mafia_throttle where at < now() - interval '1 hour';
  if who is not null then
    perform pg_advisory_xact_lock(hashtext('mafia-create:' || who));
    if (select count(*) from public.mafia_throttle where caller = who and kind = 'create') >= 12 then
      raise exception 'busy' using errcode = '53400';
    end if;
    insert into public.mafia_throttle (caller, kind) values (who, 'create');
  end if;
  if (select count(*) from public.mafia_rooms where created_at > now() - interval '1 hour') >= 2000 then
    raise exception 'busy' using errcode = '53400';
  end if;
  for attempt in 1..20 loop
    new_code := (
      select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ', 1 + floor(random() * 24)::integer, 1), '')
      from generate_series(1, 5)
    );
    begin
      insert into public.mafia_rooms (code, moderated) values (new_code, coalesce(p_moderated, false))
        returning id into room_id;
      exit;
    exception when unique_violation then
      room_id := null;
    end;
  end loop;
  if room_id is null then
    raise exception 'busy' using errcode = '53400';
  end if;
  insert into public.mafia_players (room, seat, name, is_host, caller)
    values (room_id, 1, clean, true, who) returning token into host_token;
  return jsonb_build_object('code', new_code, 'token', host_token);
end;
$$;

create or replace function public.mafia_join(p_code text, p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  clean text := public.mafia_clean_name(p_name);
  r public.mafia_rooms%rowtype;
  new_token uuid;
  who text := public.mafia_caller();
begin
  -- Codes are short enough to read aloud, so wrong guesses are rationed per caller.
  if who is not null then
    perform pg_advisory_xact_lock(hashtext('mafia-join:' || who));
    delete from public.mafia_throttle where caller = who and at < now() - interval '1 hour';
    if (
      select count(*) from public.mafia_throttle
      where caller = who and kind = 'miss' and at > now() - interval '15 minutes'
    ) >= 20 then
      raise exception 'slow_down' using errcode = '53400';
    end if;
  end if;
  -- A guessed code cannot revive a room whose normal retention window passed.
  delete from public.mafia_rooms
    where code = upper(btrim(coalesce(p_code, '')))
      and (updated_at < now() - interval '12 hours'
        or (phase = 'lobby' and updated_at < now() - interval '1 hour'));
  select * into r from public.mafia_rooms where code = upper(btrim(coalesce(p_code, ''))) for update;
  if not found then
    if who is not null then
      insert into public.mafia_throttle (caller, kind) values (who, 'miss');
    end if;
    -- The miss is recorded even though the error rolls the statement back.
    return jsonb_build_object('error', 'room_not_found');
  end if;
  if who is not null and who = any (r.banned) then
    raise exception 'removed' using errcode = '42501';
  end if;
  if r.phase <> 'lobby' then
    raise exception 'game_started' using errcode = '55000';
  end if;
  if (select count(*) from public.mafia_players where room = r.id) >= (case when r.moderated then 13 else 12 end) then
    raise exception 'room_full' using errcode = '53400';
  end if;
  if exists (select 1 from public.mafia_players where room = r.id and lower(name) = lower(clean)) then
    raise exception 'name_taken' using errcode = '23505';
  end if;
  insert into public.mafia_players (room, seat, name, caller)
    values (r.id, (select coalesce(max(seat), 0) + 1 from public.mafia_players where room = r.id), clean, who)
    returning token into new_token;
  update public.mafia_rooms set version = version + 1, updated_at = now() where id = r.id;
  return jsonb_build_object('code', r.code, 'token', new_token);
end;
$$;

create or replace function public.mafia_state(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.mafia_players%rowtype;
  r public.mafia_rooms%rowtype;
begin
  select * into me from public.mafia_players where token = p_token;
  if not found then
    raise exception 'not_in_room' using errcode = '28000';
  end if;
  select * into r from public.mafia_rooms where id = me.room;
  if r.phase in ('night', 'day', 'vote') and r.deadline <= now() then
    select * into r from public.mafia_rooms where id = me.room for update;
    if r.phase in ('night', 'day', 'vote') and r.deadline <= now() then
      perform public.mafia_step(r.id);
    end if;
  end if;
  -- Touch the player row only after any room lock, matching mafia_step's
  -- room-then-player order so concurrent polls cannot deadlock.
  if me.seen_at < now() - interval '8 seconds' then
    update public.mafia_players set seen_at = now() where token = p_token;
  end if;
  return public.mafia_view(p_token);
end;
$$;

-- Host-only lobby controls: settings, kicking, starting and rematches.
create or replace function public.mafia_host(p_token uuid, p_command text, p_arg jsonb default '{}')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.mafia_players%rowtype;
  r public.mafia_rooms%rowtype;
  players integer;
  mafia_count integer;
begin
  select * into me from public.mafia_players where token = p_token;
  if not found then
    raise exception 'not_in_room' using errcode = '28000';
  end if;
  select * into r from public.mafia_rooms where id = me.room for update;
  if not me.is_host then
    raise exception 'host_only' using errcode = '42501';
  end if;

  if p_command = 'settings' then
    if r.phase <> 'lobby' then raise exception 'game_started' using errcode = '55000'; end if;
    update public.mafia_rooms set settings = jsonb_build_object(
      'day', least(600, greatest(30, coalesce((p_arg->>'day')::integer, (settings->>'day')::integer))),
      'night', least(120, greatest(20, coalesce((p_arg->>'night')::integer, (settings->>'night')::integer))),
      'vote', least(180, greatest(20, coalesce((p_arg->>'vote')::integer, (settings->>'vote')::integer))),
      'reveal', coalesce((p_arg->>'reveal')::boolean, (settings->>'reveal')::boolean),
      -- 0 means automatic; otherwise the host's pick, clamped again at start.
      'mafia', least(4, greatest(0, coalesce((p_arg->>'mafia')::integer, (settings->>'mafia')::integer, 0)))
    ) where id = r.id;
  elsif p_command = 'kick' then
    if r.phase <> 'lobby' then raise exception 'game_started' using errcode = '55000'; end if;
    -- A removed player cannot simply rejoin from the same connection.
    update public.mafia_rooms set banned = array_append(banned, p.caller)
      from public.mafia_players p
      where mafia_rooms.id = r.id and p.room = r.id and p.seat = (p_arg->>'seat')::integer and not p.is_host
        and p.caller is not null and p.caller is distinct from me.caller and not (p.caller = any (mafia_rooms.banned));
    delete from public.mafia_players where room = r.id and seat = (p_arg->>'seat')::integer and not is_host;
  elsif p_command = 'start' then
    if r.phase <> 'lobby' then raise exception 'game_started' using errcode = '55000'; end if;
    select count(*) into players from public.mafia_players where room = r.id and not (is_host and r.moderated);
    if players < 4 then raise exception 'need_players' using errcode = '22023'; end if;
    -- One Mafia per three players (4-5: 1, 6-8: 2, 9-11: 3, 12: 4), so the
    -- town still outnumbers the Mafia after the first night's kill.
    mafia_count := least(
      coalesce(nullif((r.settings->>'mafia')::integer, 0), case when players >= 10 then 3 when players >= 7 then 2 else 1 end),
      4, greatest(1, players / 3));
    update public.mafia_players set role = 'moderator', alive = true where room = r.id and is_host and r.moderated;
    with shuffled as (
      select seat, row_number() over (order by random()) n
      from public.mafia_players where room = r.id and not (is_host and r.moderated)
    )
    update public.mafia_players p set alive = true, role = case
        when s.n <= mafia_count then 'mafia'
        when s.n = mafia_count + 1 then 'doctor'
        when s.n = mafia_count + 2 then 'detective'
        else 'villager' end
      from shuffled s where p.room = r.id and p.seat = s.seat;
    delete from public.mafia_actions where room = r.id;
    delete from public.mafia_log where room = r.id;
    insert into public.mafia_log (room, round, kind) values (r.id, 1, 'start');
    update public.mafia_rooms set phase = 'night', round = 1, winner = null,
      deadline = now() + make_interval(secs => (settings->>'night')::integer) where id = r.id;
  elsif p_command = 'rematch' then
    if r.phase <> 'over' then raise exception 'game_running' using errcode = '55000'; end if;
    update public.mafia_players set role = null, alive = true where room = r.id;
    delete from public.mafia_actions where room = r.id;
    delete from public.mafia_log where room = r.id;
    update public.mafia_rooms set phase = 'lobby', round = 0, winner = null, deadline = null where id = r.id;
  elsif p_command = 'transfer' then
    -- Mid-game the moderator's seat is the host's, so a moderated room can only
    -- change hands between games.
    if r.moderated and r.phase not in ('lobby', 'over') then
      raise exception 'game_running' using errcode = '55000';
    end if;
    if (p_arg->>'seat')::integer is null or (p_arg->>'seat')::integer = me.seat or not exists (
      select 1 from public.mafia_players where room = r.id and seat = (p_arg->>'seat')::integer
    ) then
      raise exception 'bad_target' using errcode = '22023';
    end if;
    update public.mafia_players set is_host = (seat = (p_arg->>'seat')::integer) where room = r.id;
  elsif p_command = 'advance' then
    -- The host may end discussion early; a moderator may move any phase on.
    if not (r.phase = 'day' or (r.moderated and r.phase in ('night', 'vote'))) then
      raise exception 'cannot_advance' using errcode = '55000';
    end if;
    -- The click names the phase it meant to end, so a late tap cannot skip the next one.
    if (p_arg ? 'phase' and p_arg->>'phase' is distinct from r.phase)
       or (p_arg ? 'round' and (p_arg->>'round')::integer is distinct from r.round) then
      raise exception 'phase_closed' using errcode = '55000';
    end if;
    perform public.mafia_step(r.id);
    return public.mafia_view(p_token);
  else
    raise exception 'unknown_command' using errcode = '22023';
  end if;
  update public.mafia_rooms set version = version + 1, updated_at = now() where id = r.id;
  return public.mafia_view(p_token);
end;
$$;

-- p_phase/p_round name the screen the player acted on. An action aimed at a
-- phase that has already closed (a late vote landing in the next night) is
-- rejected with phase_closed instead of being recorded as a night action. Older clients that omit
-- them keep the previous behaviour.
drop function if exists public.mafia_act(uuid, integer);
create or replace function public.mafia_act(p_token uuid, p_target integer, p_phase text default null, p_round integer default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.mafia_players%rowtype;
  r public.mafia_rooms%rowtype;
  target_player public.mafia_players%rowtype;
  action_kind text;
  pending integer;
begin
  select * into me from public.mafia_players where token = p_token;
  if not found then
    raise exception 'not_in_room' using errcode = '28000';
  end if;
  select * into r from public.mafia_rooms where id = me.room for update;
  if r.phase in ('night', 'vote') and r.deadline <= now() then
    -- Too late: settle the phase and hand back the fresh view instead.
    perform public.mafia_step(r.id);
    return public.mafia_view(p_token);
  end if;
  if (p_phase is not null and p_phase is distinct from r.phase) or (p_round is not null and p_round is distinct from r.round) then
    raise exception 'phase_closed' using errcode = '55000';
  end if;
  if not me.alive or me.role is null or me.role = 'moderator' then
    raise exception 'cannot_act' using errcode = '42501';
  end if;
  if p_target is not null then
    select * into target_player from public.mafia_players where room = r.id and seat = p_target;
    if not found or not target_player.alive or target_player.role = 'moderator' then
      raise exception 'bad_target' using errcode = '22023';
    end if;
  end if;

  if r.phase = 'night' then
    action_kind := case me.role when 'mafia' then 'kill' when 'doctor' then 'save' when 'detective' then 'check' end;
    if action_kind is null or p_target is null then
      raise exception 'cannot_act' using errcode = '42501';
    end if;
    if action_kind = 'kill' and target_player.role = 'mafia' then
      raise exception 'bad_target' using errcode = '22023';
    end if;
    if action_kind = 'check' and p_target = me.seat then
      raise exception 'bad_target' using errcode = '22023';
    end if;
    if action_kind = 'save' and exists (
      select 1 from public.mafia_actions where room = r.id and round = r.round - 1 and phase = 'night'
        and actor = me.seat and target = p_target
    ) then
      raise exception 'same_save' using errcode = '22023';
    end if;
  elsif r.phase = 'vote' then
    action_kind := 'vote';
    if p_target = me.seat then
      raise exception 'bad_target' using errcode = '22023';
    end if;
  else
    raise exception 'cannot_act' using errcode = '55000';
  end if;

  insert into public.mafia_actions (room, round, phase, actor, kind, target)
    values (r.id, r.round, r.phase, me.seat, action_kind, p_target)
    on conflict (room, round, phase, actor) do update set target = excluded.target;

  select count(*) into pending from public.mafia_players p
    where p.room = r.id and p.alive
      and (case when r.phase = 'night' then p.role in ('mafia', 'doctor', 'detective') else p.role <> 'moderator' end)
      and not exists (
        select 1 from public.mafia_actions a
        where a.room = r.id and a.round = r.round and a.phase = r.phase and a.actor = p.seat
      );
  if pending = 0 then
    perform public.mafia_step(r.id);
  else
    update public.mafia_rooms set version = version + 1, updated_at = now() where id = r.id;
  end if;
  return public.mafia_view(p_token);
end;
$$;

create or replace function public.mafia_leave(p_token uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.mafia_players%rowtype;
  r public.mafia_rooms%rowtype;
begin
  select * into me from public.mafia_players where token = p_token;
  if not found then return; end if;
  select * into r from public.mafia_rooms where id = me.room for update;
  if r.phase not in ('lobby', 'over') then
    raise exception 'game_running' using errcode = '55000';
  end if;
  delete from public.mafia_players where token = p_token;
  if not exists (select 1 from public.mafia_players where room = r.id) then
    delete from public.mafia_rooms where id = r.id;
    return;
  end if;
  if me.is_host then
    update public.mafia_players set is_host = true
      where room = r.id and seat = (select min(seat) from public.mafia_players where room = r.id);
    -- A moderated room loses its moderator with the old host.
    update public.mafia_rooms set moderated = false where id = r.id;
  end if;
  if r.phase = 'over' then
    update public.mafia_players set role = null, alive = true where room = r.id;
    delete from public.mafia_actions where room = r.id;
    delete from public.mafia_log where room = r.id;
    update public.mafia_rooms set phase = 'lobby', round = 0, winner = null, deadline = null where id = r.id;
  end if;
  update public.mafia_rooms set version = version + 1, updated_at = now() where id = r.id;
end;
$$;

-- Any player may pick their own avatar (or null for their initial) at any time.
create or replace function public.mafia_avatar(p_token uuid, p_avatar integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.mafia_players%rowtype;
begin
  select * into me from public.mafia_players where token = p_token;
  if not found then
    raise exception 'not_in_room' using errcode = '28000';
  end if;
  if p_avatar is not null and (p_avatar < 1 or p_avatar > 24) then
    raise exception 'bad_avatar' using errcode = '22023';
  end if;
  if me.avatar is distinct from p_avatar then
    -- Room first, then player: the same lock order as mafia_step.
    perform 1 from public.mafia_rooms where id = me.room for update;
    update public.mafia_players set avatar = p_avatar, seen_at = now() where token = p_token;
    update public.mafia_rooms set version = version + 1, updated_at = now() where id = me.room;
  end if;
  return public.mafia_view(p_token);
end;
$$;

revoke execute on function public.mafia_clean_name(text), public.mafia_caller(), public.mafia_step(uuid), public.mafia_view(uuid)
  from public, anon, authenticated;
revoke execute on function public.mafia_create(text, boolean), public.mafia_join(text, text),
  public.mafia_state(uuid), public.mafia_host(uuid, text, jsonb), public.mafia_act(uuid, integer, text, integer),
  public.mafia_leave(uuid), public.mafia_avatar(uuid, integer)
  from public;
grant execute on function public.mafia_create(text, boolean), public.mafia_join(text, text),
  public.mafia_state(uuid), public.mafia_host(uuid, text, jsonb), public.mafia_act(uuid, integer, text, integer),
  public.mafia_leave(uuid), public.mafia_avatar(uuid, integer)
  to anon, authenticated;
commit;
