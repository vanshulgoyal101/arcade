begin;

-- Separate from legacy page-load counts. No names, room ids, roles or arbitrary JSON.
create table if not exists public.arcade_product_events (
  id uuid primary key,
  ts timestamptz not null default now(),
  session uuid not null,
  game text not null,
  event text not null,
  detail text not null,
  value integer not null,
  device text not null check (device in ('phone', 'tablet', 'desktop'))
);
create index if not exists arcade_product_ts on public.arcade_product_events(ts);
create index if not exists arcade_product_session on public.arcade_product_events(session, ts);
create table if not exists public.arcade_product_budget (
  bucket text primary key,
  ts timestamptz not null default now(),
  used integer not null
);
alter table public.arcade_product_events enable row level security;
alter table public.arcade_product_budget enable row level security;
revoke all on public.arcade_product_events, public.arcade_product_budget from public, anon, authenticated;

create or replace function public.arcade_product_valid(g text, e text, d text, v integer)
returns boolean language sql immutable set search_path = public as $$
  select coalesce((public.arcade_valid_game(g) or g in ('hub', 'mafia')) and (
    (e = 'page_view' and d in ('direct', 'internal', 'search', 'social', 'external') and v = 0)
    or (e = 'engagement' and d = '' and v between 1 and 1800)
    or (e in ('game_start', 'game_complete') and g <> 'hub' and d = '' and v = 0)
    or (e = 'navigation' and (public.arcade_valid_game(d) or d in ('hub', 'mafia', 'leaderboard', 'privacy')) and v = 0)
    or (e = 'interaction' and d in ('help', 'leaderboard', 'share', 'theme', 'signin') and v = 0)
    or (e = 'game_setting' and (
      (g in ('where','chromatic') and d in ('difficulty-easy','difficulty-normal','difficulty-hard') and v=0)
      or (g = 'where' and d in ('mode-flag','mode-capital') and v=0)
      or (g = 'digit-span' and d in ('mode-forward','mode-reverse') and v=0)
      or (g = 'sprint' and d='duration' and v in (15,30,60))
      or (g = 'echo' and ((d='pads' and v in (4,6)) or (d='strict' and v in (0,1))))
      or (g = 'flash' and d='speed' and v in (200,300,450))
    ))
    or (e = 'error' and d in ('network', 'client', 'resource', 'room_missing', 'room_full', 'rate_limit', 'phase_closed', 'other') and v = 0)
    or (g = 'mafia' and (
      (e in ('room_create_attempt', 'room_created') and d in ('app', 'moderator') and v = 0)
      or (e in ('room_join_attempt', 'room_joined', 'room_left', 'avatar_picker') and d = '' and v = 0)
      or (e in ('avatar_select', 'avatar_use') and d = 'cast-v2' and v between 0 and 24)
      or (e = 'phase' and d in ('lobby', 'night', 'day', 'vote', 'over') and v between 0 and 100)
      or (e = 'setting' and (
        (d = 'day' and v in (60, 120, 180, 300))
        or (d = 'mafia' and v between 0 and 4)
        or (d in ('reveal', 'voice') and v in (0, 1))))
      or (e = 'connection' and d in ('lost', 'restored') and v = 0)
      or (e = 'host_action' and d in ('transfer', 'kick', 'rematch', 'advance') and v = 0)
    ))
  ), false)
$$;
revoke all on function public.arcade_product_valid(text,text,text,integer) from public, anon, authenticated;

create or replace function public.arcade_track(p_events jsonb)
returns integer language plpgsql security definer set search_path = public as $$
declare
  item jsonb;
  s uuid;
  n integer;
  used integer;
  added integer;
begin
  if jsonb_typeof(p_events) is distinct from 'array' or octet_length(p_events::text) > 16000 then
    raise exception 'invalid analytics batch' using errcode = '22023';
  end if;
  n := jsonb_array_length(p_events);
  if n < 1 or n > 20 then raise exception 'invalid analytics batch' using errcode = '22023'; end if;
  s := (p_events->0->>'session')::uuid;
  if s is null then raise exception 'invalid analytics session' using errcode = '22023'; end if;
  for item in select * from jsonb_array_elements(p_events) loop
    if jsonb_typeof(item) is distinct from 'object'
       or item - array['id','session','game','event','detail','value','device'] <> '{}'::jsonb
       or not item ?& array['id','session','game','event','detail','value','device']
       or (item->>'session')::uuid is distinct from s
       or (item->>'id')::uuid is null
       or jsonb_typeof(item->'value') <> 'number'
       or (item->>'value') !~ '^[0-9]{1,4}$'
       or item->>'device' not in ('phone','tablet','desktop')
       or not public.arcade_product_valid(item->>'game', item->>'event', item->>'detail', (item->>'value')::integer)
    then raise exception 'unsupported analytics event' using errcode = '22023'; end if;
  end loop;
  -- Hard cost ceiling, plus a session ceiling. Analytics are untrusted observations.
  insert into arcade_product_budget as b(bucket, used)
    values ('day:' || to_char(now() at time zone 'UTC', 'YYYY-MM-DD'), n)
    on conflict (bucket) do update set used = b.used + excluded.used returning b.used into used;
  if used > 10000 then raise exception 'analytics daily budget reached' using errcode = '54000'; end if;
  insert into arcade_product_budget as b(bucket, used)
    values (s::text || ':' || to_char(now() at time zone 'UTC', 'YYYY-MM-DD-HH24'), n)
    on conflict (bucket) do update set used = b.used + excluded.used returning b.used into used;
  if used > 600 then raise exception 'analytics session budget reached' using errcode = '54000'; end if;
  insert into arcade_product_events(id, session, game, event, detail, value, device)
    select (x->>'id')::uuid, s, x->>'game', x->>'event', x->>'detail', (x->>'value')::integer, x->>'device'
      from jsonb_array_elements(p_events) x on conflict (id) do nothing;
  get diagnostics added = row_count;
  return added;
end $$;
revoke all on function public.arcade_track(jsonb) from public;
grant execute on function public.arcade_track(jsonb) to anon, authenticated;

create or replace function public.arcade_product_stats(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  result jsonb;
  days integer := case when coalesce(p_days, 0) <= 0 then 90 else least(p_days, 90) end;
begin
  if auth.uid() is distinct from 'a0c64b9b-7d84-45d4-8ef7-522a6b294b42'::uuid then
    raise exception 'not authorized';
  end if;
  with recent as materialized (
    select * from arcade_product_events where ts >= now() - make_interval(days => days)
  ), games as (
    select game,
      count(*) filter (where event = 'page_view') views,
      count(distinct session) sessions,
      count(*) filter (where event = 'game_start') starts,
      count(*) filter (where event = 'game_complete') completions,
      coalesce(sum(value) filter (where event = 'engagement'), 0) seconds
    from recent group by game
  ), counts as (
    select game, event, detail, value, count(*) events, count(distinct session) sessions
    from recent where event not in ('page_view','engagement','game_start','game_complete')
    group by game, event, detail, value
  )
  select jsonb_build_object(
    'days', days,
    'retention_days', 90,
    'first_event', (select min(ts) from arcade_product_events),
    'events', (select count(*) from recent),
    'sessions', (select count(distinct session) from recent),
    'per_game', (select coalesce(jsonb_agg(to_jsonb(games) order by game), '[]') from games),
    'counts', (select coalesce(jsonb_agg(to_jsonb(counts) order by game,event,detail,value), '[]') from counts),
    'devices', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from (
      select device, count(*) views from recent where event='page_view' group by device) t),
    'sources', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from (
      select detail source, count(*) views from recent where event='page_view' group by detail) t),
    'budget_today', (select coalesce(max(used),0) from arcade_product_budget
      where bucket = 'day:' || to_char(now() at time zone 'UTC', 'YYYY-MM-DD')),
    'daily_budget', 10000
  ) into result;
  return result;
end $$;
revoke all on function public.arcade_product_stats(integer) from public, anon;
grant execute on function public.arcade_product_stats(integer) to authenticated;

create or replace function public.arcade_product_cleanup()
returns void language sql security definer set search_path = public as $$
  delete from arcade_product_events where ts < now() - interval '90 days';
  delete from arcade_product_budget where ts < now() - interval '2 days';
$$;
revoke all on function public.arcade_product_cleanup() from public, anon, authenticated;
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('arcade-product-retention', '23 3 * * *', 'select public.arcade_product_cleanup()');
  else
    raise notice 'Schedule arcade_product_cleanup daily before enabling production analytics';
  end if;
end $$;
commit;
