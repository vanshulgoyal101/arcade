(() => {
  if (!('serviceWorker' in navigator)) return;
  let registration;
  let updating = false;

  async function refresh() {
    if (updating || !navigator.onLine || document.hidden) return;
    updating = true;
    try {
      if (registration) await registration.update();
      else registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    } catch {
    } finally {
      updating = false;
    }
  }

  addEventListener('load', () => {
    void refresh();
    // Checking every minute creates needless work and network traffic while a
    // player is in a game. Deploys are still picked up on load, reconnect, tab
    // return, and this low-frequency safety check.
    setInterval(refresh, 30 * 60 * 1000);
  }, { once: true });
  addEventListener('online', refresh);
  document.addEventListener('visibilitychange', refresh);
})();