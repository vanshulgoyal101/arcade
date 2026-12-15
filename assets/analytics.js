// Tiny Arcade — pseudonymous page-load analytics with browser privacy controls.
(function () {
  var URL = 'https://tmngedsmgcgbkbkmsnsw.supabase.co/rest/v1/arcade_events';
  var KEY = 'sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx';
  var preferenceKey = 'arcade.analytics.disabled';
  var privateBrowser = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  var control = document.getElementById('analytics-enabled');
  var status = document.getElementById('privacy-status');

  function optedOut() {
    try { return privateBrowser || localStorage.getItem(preferenceKey) === '1'; }
    catch (e) { return true; }
  }

  if (control) {
    control.checked = !optedOut();
    control.disabled = privateBrowser;
    if (status && privateBrowser) status.textContent = 'Analytics is disabled by your browser privacy preference.';
    control.addEventListener('change', function () {
      try {
        if (control.checked) localStorage.removeItem(preferenceKey);
        else {
          localStorage.setItem(preferenceKey, '1');
          localStorage.removeItem('arcade.vid');
        }
        sessionStorage.removeItem('arcade.visited');
        sessionStorage.removeItem('arcade.telemetry.session');
        if (status) status.textContent = control.checked ? 'Analytics enabled for future page visits.' : 'Analytics disabled on this browser.';
      } catch (e) {
        control.checked = false;
        if (status) status.textContent = 'Browser storage is unavailable. The preference could not be saved; analytics is disabled while storage is unavailable.';
      }
    });
  }
  if (optedOut()) return;

  function visitorId() {
    try {
      var v = localStorage.getItem('arcade.vid');
      if (!v) {
        v = (crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2);
        localStorage.setItem('arcade.vid', v);
      }
      return v;
    } catch (e) { return null; }
  }

  function slug() {
    // Mafia has its own product telemetry; don't mislabel its root as the hub.
    if (location.hostname === 'mafia.vanshul.com') return null;
    if (location.pathname === '/' || location.pathname === '/index.html') return 'hub';
    var m = location.pathname.match(/^\/([a-z0-9-]+)\/(?:index\.html)?$/);
    var games = ['2048', 'chromatic', 'digit-span', 'echo', 'flash', 'flashmath', 'hue-hunt', 'interval', 'sprint', 'where', 'word', 'wordle'];
    return m && games.indexOf(m[1]) !== -1 ? m[1] : null;
  }

  function log(kind, game) {
    if (optedOut()) return;
    try {
      fetch(URL, {
        method: 'POST',
        keepalive: true,
        headers: {
          apikey: KEY,
          Authorization: 'Bearer ' + KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ kind: kind, game: game, visitor: visitorId() }),
      }).catch(function () {});
    } catch (e) { /* ignore */ }
  }

  var g = slug();
  if (!g) return;
  function report() {
    if (optedOut()) return;
    // One visit per tab session on recognized pages.
    try {
      if (!sessionStorage.getItem('arcade.visited')) {
        sessionStorage.setItem('arcade.visited', '1');
        log('visit', g);
      }
    } catch (e) { log('visit', g); }
    // A play for each game page load.
    if (g !== 'hub') log('play', g);
  }
  // Analytics must not compete with the game bundle, styles, or first input.
  if (typeof requestIdleCallback === 'function') requestIdleCallback(report, { timeout: 2000 });
  else report();
})();

// Product telemetry: bounded batches, session-only identifiers and closed enums.
(function () {
  if (window.arcadeTrack) return;
  var games = ['2048', 'chromatic', 'digit-span', 'echo', 'flash', 'flashmath', 'hue-hunt', 'interval', 'sprint', 'where', 'word', 'wordle', 'mafia'];
  var path = location.pathname.match(/^\/([a-z0-9-]+)\/(?:index\.html)?$/);
  var game = location.hostname === 'mafia.vanshul.com' && /^\/(?:index\.html)?$/.test(location.pathname)
    ? 'mafia' : path && games.includes(path[1]) ? path[1] : /^\/(?:index\.html)?$/.test(location.pathname) ? 'hub' : null;
  if (!game) return;
  var queue = [];
  var session;
  var sending = false;
  var retries = 0;
  var warned = new Set();
  var device = innerWidth < 600 ? 'phone' : innerWidth < 1000 ? 'tablet' : 'desktop';
  var sessionKey = 'arcade.telemetry.session';
  var visibleSince = document.hidden ? null : performance.now();

  function warn(reason) {
    if (warned.has(reason)) return;
    warned.add(reason);
    console.warn('[analytics] ' + reason);
  }
  function enabled() {
    try {
      return navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true &&
        localStorage.getItem('arcade.analytics.disabled') !== '1';
    } catch (e) { return false; }
  }
  function clear() {
    queue.length = 0;
    session = null;
    try { sessionStorage.removeItem(sessionKey); } catch (e) { warn('Session storage unavailable; tracking disabled.'); }
  }
  function valid(event, detail, value) {
    if (!Number.isInteger(value) || value < 0) return false;
    if (event === 'page_view') return ['direct', 'internal', 'search', 'social', 'external'].includes(detail) && value === 0;
    if (event === 'engagement') return detail === '' && value > 0 && value <= 1800;
    if (event === 'game_start' || event === 'game_complete') return game !== 'hub' && detail === '' && value === 0;
    if (event === 'navigation') return games.concat(['hub', 'leaderboard', 'privacy']).includes(detail) && value === 0;
    if (event === 'interaction') return ['help', 'leaderboard', 'share', 'theme', 'signin'].includes(detail) && value === 0;
    if (event === 'game_setting') {
      if (['where','chromatic'].includes(game) && ['difficulty-easy','difficulty-normal','difficulty-hard'].includes(detail)) return value === 0;
      if (game === 'where' && ['mode-flag','mode-capital'].includes(detail)) return value === 0;
      if (game === 'digit-span' && ['mode-forward','mode-reverse'].includes(detail)) return value === 0;
      return game === 'sprint' && detail === 'duration' && [15,30,60].includes(value) ||
        game === 'echo' && (detail === 'pads' && [4,6].includes(value) || detail === 'strict' && value <= 1) ||
        game === 'flash' && detail === 'speed' && [200,300,450].includes(value);
    }
    if (event === 'error') return ['network', 'client', 'resource', 'room_missing', 'room_full', 'rate_limit', 'phase_closed', 'other'].includes(detail) && value === 0;
    if (game !== 'mafia') return false;
    if (event === 'room_create_attempt' || event === 'room_created') return ['app', 'moderator'].includes(detail) && value === 0;
    if (['room_join_attempt', 'room_joined', 'room_left', 'avatar_picker'].includes(event)) return detail === '' && value === 0;
    if (event === 'avatar_select' || event === 'avatar_use') return detail === 'cast-v2' && value <= 24;
    if (event === 'phase') return ['lobby', 'night', 'day', 'vote', 'over'].includes(detail) && value <= 100;
    if (event === 'setting') return detail === 'day' ? [60, 120, 180, 300].includes(value) :
      detail === 'mafia' ? value <= 4 : ['reveal', 'voice'].includes(detail) && value <= 1;
    if (event === 'connection') return ['lost', 'restored'].includes(detail) && value === 0;
    return event === 'host_action' && ['transfer', 'kick', 'rematch', 'advance'].includes(detail) && value === 0;
  }
  window.arcadeTrack = function (event, detail = '', value = 0) {
    if (!enabled()) { clear(); return; }
    if (!valid(event, detail, value)) { warn('Unsupported event discarded.'); return; }
    if (!crypto.randomUUID) { warn('Secure identifiers unavailable; tracking disabled.'); return; }
    try {
      session = sessionStorage.getItem(sessionKey);
      if (!session || !/^[0-9a-f-]{36}$/i.test(session)) {
        session = crypto.randomUUID();
        sessionStorage.setItem(sessionKey, session);
      }
    } catch (e) { warn('Session storage unavailable; tracking disabled.'); return; }
    if (queue.length >= 100) { warn('Queue full; excess events discarded.'); return; }
    queue.push({ id: crypto.randomUUID(), session: session, game: game, event: event, detail: detail, value: value, device: device });
    if (queue.length >= 20) void flush();
  };
  async function flush() {
    if (!enabled()) { clear(); return; }
    if (sending || !queue.length) return;
    sending = true;
    var batch = queue.splice(0, 20);
    var controller = new AbortController();
    var timeout = setTimeout(() => controller.abort(), 10000);
    try {
      var key = 'sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx';
      var response = await fetch('https://tmngedsmgcgbkbkmsnsw.supabase.co/rest/v1/rpc/arcade_track', {
        method: 'POST', keepalive: true, signal: controller.signal,
        headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_events: batch }),
      });
      if (!response.ok) throw new Error('Rejected');
      retries = 0;
    } catch (e) {
      warn('Delivery failed; events may be incomplete.');
      if (enabled() && session === batch[0].session && retries++ < 2) queue = batch.concat(queue).slice(0, 100);
      else { queue.length = 0; retries = 0; }
    } finally {
      clearTimeout(timeout);
      sending = false;
    }
  }
  function engagement() {
    var now = performance.now();
    if (visibleSince !== null) {
      var seconds = Math.min(1800, Math.floor((now - visibleSince) / 1000));
      if (seconds > 0) window.arcadeTrack('engagement', '', seconds);
    }
    visibleSince = document.hidden ? null : now;
  }
  function source() {
    if (!document.referrer) return 'direct';
    try {
      var host = new URL(document.referrer).hostname;
      if (['games.vanshul.com', 'mafia.vanshul.com'].includes(host) || host === location.hostname) return 'internal';
      if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host)) return 'search';
      if (/(^|\.)(reddit\.com|facebook\.com|instagram\.com|t\.co|twitter\.com|x\.com|discord\.com)$/.test(host)) return 'social';
    } catch (e) { return 'external'; }
    return 'external';
  }
  window.arcadeTrack('page_view', source());
  setInterval(flush, 15000);
  setInterval(engagement, 60000);
  document.addEventListener('visibilitychange', function () { engagement(); if (document.hidden) void flush(); });
  addEventListener('pagehide', function () { engagement(); visibleSince = null; void flush(); });
  addEventListener('pageshow', function () { visibleSince = document.hidden ? null : performance.now(); });
  addEventListener('storage', function () { if (!enabled()) { clear(); visibleSince = null; } });
  document.getElementById('analytics-enabled')?.addEventListener('change', function () {
    clear();
    visibleSince = enabled() && !document.hidden ? performance.now() : null;
  });
  addEventListener('error', function (event) { window.arcadeTrack('error', event instanceof ErrorEvent ? 'client' : 'resource'); }, true);
  addEventListener('unhandledrejection', function () { window.arcadeTrack('error', 'client'); });
  document.addEventListener('click', function (event) {
    var target = event.target instanceof Element ? event.target : null;
    var link = target?.closest('a[href]');
    if (link) {
      var url = new URL(link.href, location.href);
      if (url.origin === location.origin || ['games.vanshul.com', 'mafia.vanshul.com'].includes(url.hostname)) {
        var match = url.pathname.match(/^\/([a-z0-9-]+)\/?$/);
        var dest = url.hostname === 'mafia.vanshul.com' ? 'mafia' : url.hash.startsWith('#leaderboard') ? 'leaderboard' :
          url.pathname === '/' || url.pathname === '/index.html' ? 'hub' : match?.[1];
        if (games.concat(['hub', 'leaderboard', 'privacy']).includes(dest)) window.arcadeTrack('navigation', dest);
      }
    }
    if (target?.closest('#lbBtn, .rail-board-extra > summary')) window.arcadeTrack('interaction', 'leaderboard');
    if (target?.closest('#themeBtn')) window.arcadeTrack('interaction', 'theme');
    if (target?.closest('.rail-signin')) window.arcadeTrack('interaction', 'signin');
    if (target?.closest('.about summary, .rail-controls summary')) window.arcadeTrack('interaction', 'help');
    if (target?.closest('[data-action="share"], [data-action="copy-code"]')) window.arcadeTrack('interaction', 'share');
  });
})();
