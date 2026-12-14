export function initCatalog(root = document, navigate = href => location.assign(href)) {
  const random = root.getElementById('randomBtn');
  if (!random) return;
  const cards = [...root.querySelectorAll('.grid a.card')];
  try {
    const recent = localStorage.getItem('arcade.recent-game');
    const card = cards.find(candidate => candidate.dataset.game === recent);
    if (card) {
      const badge = root.createElement('span');
      badge.className = 'card-recent';
      badge.textContent = 'Continue';
      card.querySelector('.card-art')?.appendChild(badge);
      card.setAttribute('aria-description', 'Recently played');
    }
  } catch { /* optional convenience */ }
  // Warm a game's page on hover/focus/touch so opening it feels instant.
  const warmed = new Set();
  const prefetch = href => {
    if (!href || warmed.has(href) || navigator.connection?.saveData) return;
    warmed.add(href);
    const link = root.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    root.head.appendChild(link);
  };
  for (const card of cards) {
    for (const type of ['pointerenter', 'focus', 'touchstart']) {
      card.addEventListener(type, () => prefetch(card.getAttribute('href')), { passive: true, once: true });
    }
  }
  random.disabled = cards.length === 0;
  random.addEventListener('click', () => {
    const card = cards[Math.floor(Math.random() * cards.length)];
    if (card) navigate(card.getAttribute('href'));
  });
}

initCatalog();