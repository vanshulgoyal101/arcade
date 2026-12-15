interface Avatar {
  name: string;
  tagline: string;
  colors: [string, string, string];
  accessory: string;
  /** Drawn behind the face: long hair, shoulders. */
  back?: string;
  /** Softer eyes with lashes and coloured lips. */
  lips?: string;
}

const face = (skin: string, lips?: string) => lips ? `
  <circle cx="16.8" cy="21" r="2" fill="${skin}"/><circle cx="31.2" cy="21" r="2" fill="${skin}"/>
  <path d="M17 18c0-7 3.2-11 7-11s7 4 7 11v3.5c0 5.5-3.4 9.5-7 9.5s-7-4-7-9.5z" fill="${skin}" stroke="#18131d" stroke-opacity=".35" stroke-width=".8"/>
  <circle cx="19.6" cy="24" r="1.6" fill="#ff7a8a" opacity=".22"/><circle cx="28.4" cy="24" r="1.6" fill="#ff7a8a" opacity=".22"/>
  <path d="M19.3 21c.9-1 2.4-1 3.2 0M25.5 21c.9-1 2.4-1 3.2 0" fill="none" stroke="#18131d" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M19.2 20.6l-.9-.8M28.8 20.6l.9-.8" stroke="#18131d" stroke-width=".9" stroke-linecap="round"/>
  <path d="M24 21.5v2l-.8.8" fill="none" stroke="#6b3b3d" stroke-opacity=".5" stroke-width=".7" stroke-linecap="round"/>
  <path d="M21.9 26.3c.9-.7 1.5-.4 2.1 0 .6-.4 1.2-.7 2.1 0-.8 1.6-3.4 1.6-4.2 0z" fill="${lips}"/>` : `
  <circle cx="16.8" cy="21" r="2" fill="${skin}"/><circle cx="31.2" cy="21" r="2" fill="${skin}"/>
  <path d="M17 18c0-7 3.2-11 7-11s7 4 7 11v4c0 5-3.1 9-7 9s-7-4-7-9z" fill="${skin}" stroke="#18131d" stroke-opacity=".4" stroke-width=".8"/>
  <path d="M19 14c1.4-3 3.1-4.4 5.2-4.4" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M19.5 20.5h2.5M26 20.5h2.5" stroke="#18131d" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M24 21v2.5l-1 1h2" fill="none" stroke="#6b3b3d" stroke-opacity=".65" stroke-width=".8" stroke-linecap="round"/>
  <path d="M22 26c1.3.8 2.7.8 4 0" fill="none" stroke="#9b5360" stroke-width="1.2" stroke-linecap="round"/>`;

const AVATARS: Avatar[] = [
  {
    name: 'Crimson Don',
    tagline: 'Deals in favors, never receipts',
    colors: ['#591c2d', '#f4c095', '#e7485f'],
    accessory: `
      <path d="M13 14h22l-3-4H18z" fill="#17131d"/><path d="M18 10l2-6h10l2 6" fill="#24202d"/>
      <path d="M14 37c1-6 5-9 10-9s9 3 10 9" fill="#17131d"/><path d="M22 29l2 3 2-3 2 8h-8z" fill="#f3f0e8"/>
      <path d="M28 17l-2 8" stroke="#c73f55" stroke-width="1.2"/>`,
  },
  {
    name: 'Velvet Widow',
    lips: '#8e2a6e',
    tagline: 'A smile sharpened into a weapon',
    colors: ['#40195f', '#df9d84', '#c767e3'],
    accessory: `
      <path d="M15 19c0-9 4-14 9-14s9 5 9 14l-3-3-2-7-8 1-3 7z" fill="#201329"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#552069"/>
      <path d="M29 10l5-3M30 13l6-1M31 16l5 2" stroke="#d989ed" stroke-width=".8" opacity=".8"/>
      <circle cx="31" cy="27" r="1.4" fill="#e8a9f4"/>`,
  },
  {
    name: 'Neon Hacker',
    tagline: 'Owns every camera in the city',
    colors: ['#083f4f', '#c98c76', '#28e0cf'],
    accessory: `
      <path d="M15 16c1-8 4-11 9-11s8 3 9 11l-5-5-10 4z" fill="#10242c"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#0c303a"/>
      <rect x="18" y="18" width="12" height="5" rx="2" fill="#132f39" stroke="#28e0cf"/>
      <path d="M20 20.5h3m2 0h3" stroke="#73fff3" stroke-width="1.2"/><path d="M32 17v9" stroke="#28e0cf"/>`,
  },
  {
    name: 'Golden Boss',
    tagline: 'Built an empire before breakfast',
    colors: ['#5b4110', '#8e513e', '#f3bd38'],
    accessory: `
      <path d="M17 11l2-7 5 4 5-4 2 7z" fill="#f3bd38" stroke="#ffe59a"/>
      <path d="M16 37c1-7 4-10 8-10s7 3 8 10" fill="#6d4811"/><path d="M22 28h4l-2 6z" fill="#f3bd38"/>
      <path d="M19 18c1-1 2-1 3 0m4 0c1-1 2-1 3 0" stroke="#3b241d" stroke-width="1.3"/>
      <path d="M20 25c2 2 6 2 8 0-1 4-7 4-8 0z" fill="#40251e"/>`,
  },
  {
    name: 'Porcelain Phantom',
    tagline: 'Nobody has seen the face beneath',
    colors: ['#26304f', '#e8e4dc', '#84a2ff'],
    accessory: `
      <path d="M15 17c0-8 4-13 9-13s9 5 9 13l-4-5-10 1z" fill="#17203a"/>
      <path d="M15 37c1-7 4-10 9-10s8 3 9 10" fill="#17203a"/>
      <path d="M18 16c0-3 2-5 6-5s6 2 6 5v8c-2 3-4 4-6 4s-4-1-6-4z" fill="#eeece5"/>
      <path d="M20 19l3 2-3 1m8-3l-3 2 3 1M24 23v3" fill="none" stroke="#4f6093" stroke-width="1.2"/>`,
  },
  {
    name: 'Card Shark',
    tagline: 'Always knows the river card',
    colors: ['#174738', '#b86f4f', '#50d890'],
    accessory: `
      <path d="M15 16c1-8 4-11 9-11s8 3 9 11l-9-5z" fill="#16221d"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#173c31"/>
      <path d="M18 18h5l1 2 1-2h5v4h-5l-1-2-1 2h-5z" fill="#101614" stroke="#50d890"/>
      <g transform="rotate(-12 33 30)"><rect x="29" y="24" width="7" height="10" rx="1" fill="#f8f3e8"/><path d="M32.5 27l1.5 2-1.5 2-1.5-2z" fill="#df3d57"/></g>`,
  },
  {
    name: 'Moon Oracle',
    tagline: 'Heard tonight’s secret yesterday',
    colors: ['#32225f', '#7b4938', '#9c81ff'],
    accessory: `
      <path d="M14 14c3-8 6-11 10-11s7 3 10 11l-6-3H18z" fill="#543b8b"/>
      <path d="M17 10h14" stroke="#bcaaff" stroke-width="2"/><circle cx="24" cy="8" r="2" fill="#f7dc78"/>
      <path d="M15 37c1-7 4-10 9-10s8 3 9 10" fill="#39286a"/>
      <path d="M21 19h6M24 16v6" stroke="#d9ceff" stroke-width=".8" opacity=".7"/>
      <path d="M31 25a3 3 0 1 1-2-5 3.5 3.5 0 1 0 2 5z" fill="#f7dc78"/>`,
  },
  {
    name: 'Street Ace',
    tagline: 'Fast talk, faster getaway',
    colors: ['#4f2321', '#d09068', '#ff754f'],
    accessory: `
      <path d="M15 14c2-7 5-10 10-10 4 0 7 2 9 6l-12-1-5 6z" fill="#b63f32"/>
      <path d="M24 4v5l-10 4" fill="none" stroke="#fa7555" stroke-width="2"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#42201f"/>
      <path d="M18 19h5l-1 4h-4zm7 0h5v4h-4z" fill="#211719"/><path d="M29 15l3 2-3 2" fill="none" stroke="#f1d59a"/>`,
  },
  {
    name: 'Diamond Dame',
    lips: '#c2405a',
    tagline: 'Cold sparkle, flawless alibi',
    colors: ['#183c58', '#d99b76', '#55c9ef'],
    accessory: `
      <path d="M15 18c0-9 4-14 9-14s9 5 9 14l-4-6-10-2-3 9z" fill="#142936"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#173b55"/>
      <path d="M20 7l4-4 4 4-4 3z" fill="#6cddff" stroke="#d4f7ff"/>
      <path d="M16 23l-2 3 2 3 2-3zm16 0l-2 3 2 3 2-3z" fill="#6cddff"/>
      <path d="M20 29l4 4 4-4" fill="none" stroke="#6cddff"/>`,
  },
  {
    name: 'Silent Blade',
    tagline: 'The room goes quiet first',
    colors: ['#332c38', '#9d6552', '#aaa2b5'],
    accessory: `
      <path d="M13 19C14 9 18 4 24 4s10 5 11 15l-5-5H18z" fill="#1d1b22"/>
      <path d="M15 37c1-7 4-11 9-11s8 4 9 11" fill="#232128"/>
      <path d="M17 21h14v6c-3 3-11 3-14 0z" fill="#292630"/>
      <path d="M19 20l4 1m6-1l-4 1" stroke="#d9d2df" stroke-width="1.4"/>
      <path d="M33 8l3 2-8 18-2-1z" fill="#c7c2ce"/><path d="M31 25l4 2" stroke="#ef495f" stroke-width="1.5"/>`,
  },
  {
    name: 'Clockwork Gent',
    tagline: 'Every betrayal arrives on time',
    colors: ['#4b351b', '#e1aa7d', '#d99b3d'],
    accessory: `
      <path d="M14 14h20l-4-4H18z" fill="#3b2919"/><path d="M19 10V4h10v6" fill="#49331d"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4a321d"/><path d="M22 29l2 3 2-3" fill="none" stroke="#e0a643"/>
      <circle cx="28" cy="20" r="3" fill="none" stroke="#e0a643" stroke-width="1.2"/><path d="M31 20h3v7" fill="none" stroke="#e0a643"/>
      <path d="M20 25c1-2 3-1 4 0 1-1 3-2 4 0-2 0-3 2-4 1-1 1-2-1-4-1z" fill="#4a2d21"/>`,
  },
  {
    name: 'Scarlet Rose',
    lips: '#d3243f',
    tagline: 'Beautiful things still have thorns',
    colors: ['#511c2f', '#b76e58', '#ec4266'],
    accessory: `
      <path d="M13 14h22l-4-5H17z" fill="#28141e"/><path d="M18 9c2-6 10-7 13 0" fill="#321824"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#571c31"/>
      <circle cx="31" cy="9" r="3" fill="#ec4266"/><path d="M31 8c-3-4-5 0-2 2-1 3 3 4 4 1 3 1 4-3 1-4-1-3-4-2-3 1z" fill="#ec4266"/>
      <path d="M18 21h4m4 0h4" stroke="#36151f" stroke-width="2"/><path d="M24 29v8" stroke="#ec4266"/>`,
  },
  {
    name: 'Midnight Raven',
    tagline: 'Carries messages no one survives',
    colors: ['#222b4d', '#d8d1c5', '#7185e8'],
    accessory: `
      <path d="M13 16c2-9 5-13 11-13s9 4 11 13l-6-5H19z" fill="#111523"/>
      <path d="M15 37c1-7 4-10 9-10s8 3 9 10" fill="#151a2b"/>
      <path d="M17 18l7-4 8 5-8 5z" fill="#d8d1c5"/><path d="M24 19l12 3-12 3z" fill="#b8b1aa"/>
      <circle cx="21" cy="19" r="1.2" fill="#e94a67"/><path d="M16 11l-4-5m19 5l5-5" stroke="#7185e8"/>`,
  },
  {
    name: 'The Wildcard',
    tagline: 'Even the Mafia avoids this one',
    colors: ['#45245d', '#f0d7b4', '#d260e8'],
    accessory: `
      <path d="M14 13l3-9 7 6 7-6 3 9-5-2-5 3-5-3z" fill="#743a92"/>
      <circle cx="17" cy="4" r="2" fill="#f0c84b"/><circle cx="31" cy="4" r="2" fill="#55dfbf"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4e2866"/>
      <path d="M18 18l5 1-3 4zm12 0l-5 1 3 4z" fill="#442052"/>
      <path d="M20 25c2 4 6 4 8 0-1 6-7 6-8 0z" fill="#df3f68"/>`,
  },
  {
    name: 'Undercover',
    tagline: 'Three names, zero fingerprints',
    colors: ['#173d49', '#7f4e3e', '#4eb4c6'],
    accessory: `
      <path d="M12 14h24l-5-4H17z" fill="#183039"/><path d="M18 10l2-6h9l3 6" fill="#203c45"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#17333c"/><path d="M20 29l4 5 4-5" fill="#ebe1cf"/>
      <circle cx="20.5" cy="20.5" r="3" fill="#17252a" stroke="#69c8d8"/><circle cx="27.5" cy="20.5" r="3" fill="#17252a" stroke="#69c8d8"/>
      <path d="M23.5 20.5h1M17 20l-3-2m17 2l3-2" stroke="#69c8d8"/>`,
  },
  {
    name: 'Lady Luck',
    tagline: 'Rolls sevens on purpose',
    colors: ['#4a3410', '#f1c39b', '#f6c445'],
    lips: '#d0435a',
    back: `
      <path d="M13 34c-2-6 0-9-1-15 0-9 5-14 12-14s12 5 12 14c-1 6 1 9-1 15-2 2-5 2-7 0V18H21v16c-2 2-6 2-8 0z" fill="#c7782f"/>
      <path d="M14 42c1-7 5-11 10-11s9 4 10 11" fill="#2b1f0d"/><path d="M21 31l3 5 3-5" fill="none" stroke="#f6c445" stroke-width="1.2"/>`,
    accessory: `
      <path d="M17 18c0-8 3-11 7-11 4 0 7 3 7 9-3-4-8-5-14 2z" fill="#d8893a"/>
      <rect x="14.6" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="16.3" cy="24.9" r=".6" fill="#1b1b1b"/>
      <rect x="30" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="31.7" cy="24.9" r=".6" fill="#1b1b1b"/>`,
  },
  {
    name: 'Silk Assassin',
    tagline: 'Leaves only a red ribbon',
    colors: ['#3a0f17', '#f3d2c2', '#ff3b55'],
    lips: '#b3122e',
    back: `
      <path d="M14 28c-1-13 2-22 10-22s11 9 10 22h-4V17H18v11z" fill="#0d0b10"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#151017"/><path d="M19 32.5c3 2 7 2 10 0" fill="none" stroke="#ff3b55" stroke-width="1.2"/>`,
    accessory: `
      <path d="M17 16.5c0-6.5 3-9.5 7-9.5s7 3 7 9.5z" fill="#0d0b10"/>
      <path d="M16.6 18.8h14.8v3.2H16.6z" fill="#ff3b55" opacity=".88"/><path d="M31.4 19l4 1.5-4 1.3" fill="#ff3b55"/>
      <path d="M19.5 20.4h2.5M26 20.4h2.5" stroke="#18131d" stroke-width="1.4" stroke-linecap="round"/>`,
  },
  {
    name: 'Jazz Singer',
    tagline: 'Her ballads hide the codes',
    colors: ['#1d2a4f', '#8a5638', '#7fb2ff'],
    lips: '#c23a55',
    back: `
      <path d="M15 25c-2-11 2-18 9-18s11 7 9 18z" fill="#1a1210"/>
      <path d="M14 42c0-7 3-11 10-11s10 4 10 11" fill="#3e5fb0"/>
      <g fill="#f4f1e8"><circle cx="20" cy="32" r=".8"/><circle cx="22" cy="32.9" r=".8"/><circle cx="24" cy="33.2" r=".8"/><circle cx="26" cy="32.9" r=".8"/><circle cx="28" cy="32" r=".8"/></g>`,
    accessory: `
      <path d="M17 15.5c2-4.5 5-6.5 8-6.5 3 0 5 2 6 5-2-1-3-2-5-1-2 1-3 3-6 3-1 0-2 0-3-.5z" fill="#2a1d18"/>
      <circle cx="30.6" cy="12" r="2.4" fill="#7fb2ff"/><circle cx="30.6" cy="12" r=".9" fill="#fff"/>
      <g transform="rotate(18 35 29)"><rect x="33.8" y="26" width="2.4" height="7" rx="1.2" fill="#c9ced8"/><circle cx="35" cy="25.3" r="2" fill="#5b6270"/></g>`,
  },
  {
    name: 'Ice Queen',
    tagline: 'Her alibi is colder than her stare',
    colors: ['#16344d', '#f5dccd', '#8be3ff'],
    lips: '#9b5b8f',
    back: `
      <path d="M13 37c-1-9 0-14-1-18 0-9 5-13 12-13s12 4 12 13c-1 4 0 9-1 18h-6V18H20v19z" fill="#e9eef4"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#2c6b94"/>`,
    accessory: `
      <path d="M17 17c1-6 4-9 7-9s6 3 7 9c-2-3-4-5-7-5s-5 2-7 5z" fill="#f4f7fb"/>
      <path d="M18 9l2 2 2-3 2 3 2-3 2 3 2-2-1 3H19z" fill="#8be3ff" stroke="#dff8ff" stroke-width=".5"/>
      <path d="M16.3 23.5v3M14.8 25h3M31.7 23.5v3M30.2 25h3" stroke="#bff2ff" stroke-width=".8" stroke-linecap="round"/>`,
  },
  {
    name: 'The Countess',
    tagline: 'Old money, older grudges',
    colors: ['#3f1020', '#e8b08f', '#d9a441'],
    lips: '#8f1730',
    back: `
      <circle cx="24" cy="6.5" r="4.6" fill="#5a1626"/>
      <path d="M14 42c1-7 4-11 10-11s9 4 10 11" fill="#240a13"/><path d="M17 33l3-2 4 2 4-2 3 2" fill="none" stroke="#d9a441" stroke-width=".9"/>`,
    accessory: `
      <path d="M17 17c0-7 3-10 7-10s7 3 7 10c-1-3-3-5-7-5s-6 2-7 5z" fill="#6b1a2e"/>
      <path d="M21 4.5l3-2 3 2" fill="none" stroke="#d9a441" stroke-width=".9"/>
      <path d="M20.5 32.2h7" stroke="#d9a441" stroke-width="1.3"/><circle cx="24" cy="33.4" r="1" fill="#ff3b55"/>
      <circle cx="16.4" cy="24.2" r="1" fill="#d9a441"/><circle cx="31.6" cy="24.2" r="1" fill="#d9a441"/>`,
  },
  {
    name: 'Cyber Siren',
    tagline: 'Sings straight into your firewall',
    colors: ['#3c1240', '#c98c6a', '#ff4fd8'],
    lips: '#e0368f',
    back: `
      <path d="M29 8c6-2 10 4 9 12-1 5-3 9-6 10 2-6 2-11-3-15z" fill="#ff4fd8"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#1d0f22"/><path d="M18 35l6 3 6-3" fill="none" stroke="#ff4fd8" stroke-width="1"/>`,
    accessory: `
      <path d="M17 16c0-6 3-9 7-9s7 3 7 8c-4-2-9-3-14 1z" fill="#ff4fd8"/>
      <rect x="17" y="18.4" width="14" height="4" rx="2" fill="#ff4fd8" opacity=".5"/>
      <path d="M18.5 20.4h11" stroke="#ffd6f6" stroke-width=".7" opacity=".8"/>
      <circle cx="16.5" cy="22" r="1.3" fill="#2a1430" stroke="#ff4fd8" stroke-width=".7"/>`,
  },
  {
    name: 'Fortune Teller',
    tagline: 'Already knows who dies tonight',
    colors: ['#4a2a12', '#b9774f', '#f0a640'],
    lips: '#a8323a',
    back: `
      <path d="M13 36c-1-8 0-13-1-17 0-9 5-13 12-13s12 4 12 13c-1 4 0 9-1 17h-6V18H20v18z" fill="#2a1710"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#6b2a2a"/>`,
    accessory: `
      <path d="M15 18c0-8 4-12 9-12s9 4 9 12c-2-5-5-7-9-7s-7 2-9 7z" fill="#b8322f"/>
      <g fill="#f0a640"><circle cx="19" cy="12.6" r=".9"/><circle cx="21.5" cy="11.6" r=".9"/><circle cx="24" cy="11.3" r=".9"/><circle cx="26.5" cy="11.6" r=".9"/><circle cx="29" cy="12.6" r=".9"/></g>
      <circle cx="16.4" cy="25" r="1.8" fill="none" stroke="#f0a640" stroke-width=".9"/><circle cx="31.6" cy="25" r="1.8" fill="none" stroke="#f0a640" stroke-width=".9"/>
      <circle cx="34.5" cy="34" r="3.3" fill="#9fd4ff" opacity=".85"/><path d="M33.4 32.8a1.6 1.6 0 0 1 1.6-.8" stroke="#fff" stroke-width=".7" fill="none"/>`,
  },
  {
    name: 'Nightshade',
    tagline: 'Sweet as berries, twice as deadly',
    colors: ['#13361f', '#d7c0a4', '#74e08a'],
    lips: '#6b2a8f',
    back: `
      <path d="M13 35c-2-5 0-10-1-16 0-9 5-14 12-14s12 5 12 14c-1 6 1 11-1 16-2 1-5 1-6-1V18H20v16c-2 2-5 2-7 1z" fill="#2f7a45"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#10261a"/>`,
    accessory: `
      <path d="M17 18c0-8 3-11 7-11 4 0 7 3 7 11-2-3-3-5-5-5-1 2-3 3-5 3-2 0-3 1-4 2z" fill="#3a8f54"/>
      <path d="M29.5 9.5c3-1.4 5.5.6 5.6 3-3 1-5.4-.3-5.6-3zM14 12c-.4-2.8 1.8-4.6 4-4.4.4 2.8-1.6 4.6-4 4.4z" fill="#74e08a"/>
      <circle cx="16.4" cy="24.6" r="1.1" fill="#8a4be0"/><circle cx="31.6" cy="24.6" r="1.1" fill="#8a4be0"/>`,
  },
  {
    name: 'Noir Detective',
    tagline: 'Follows every lie to its door',
    colors: ['#2d2a22', '#efc5a5', '#d8b56a'],
    lips: '#b8444f',
    back: `
      <path d="M13 34c-1-8 0-12-1-16 0-8 5-12 12-12s12 4 12 12c-1 4 0 8-1 16h-6V18H20v16z" fill="#8a3b1f"/>
      <path d="M14 42c1-7 4-11 10-11s9 4 10 11" fill="#8a6d3f"/><path d="M24 31l-4 7M24 31l4 7" stroke="#5e4a29" stroke-width="1.3"/>`,
    accessory: `
      <path d="M14 13c2-4 7-6 12-5.5 4 .2 7 2 9 4.5-6 1-14 1.3-21 1z" fill="#2b2620"/><path d="M16.5 12.3c5 .6 11 .5 16-.3" stroke="#d8b56a" stroke-width="1"/>
      <path d="M17 17c1-3 3-4.4 6-4.4" fill="none" stroke="#9c4524" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="34.4" cy="30.5" r="3" fill="#cfe7f5" fill-opacity=".35" stroke="#d8b56a" stroke-width="1.2"/><path d="M32.3 32.6l-2.8 3.8" stroke="#d8b56a" stroke-width="1.6" stroke-linecap="round"/>`,
  },
];

export const AVATAR_COUNT = AVATARS.length;
/** Picker order mixes the later cast in with the originals; ids stay stable for saved picks. */
export const AVATAR_ORDER: number[] = (() => {
  const order: number[] = [];
  for (let i = 1; i <= 15; i++) {
    order.push(i);
    if (i + 15 <= AVATAR_COUNT) order.push(i + 15);
  }
  return order;
})();
export const avatarName = (avatar: number): string => AVATARS[avatar - 1]?.name ?? 'Unknown';
export const avatarTagline = (avatar: number): string => AVATARS[avatar - 1]?.tagline ?? '';

export function avatarArt(avatar: number): string {
  const design = AVATARS[avatar - 1];
  if (!design) return '';
  const [background, skin, accent] = design.colors;
  return `<svg class="avatar-art" viewBox="2 2 44 44" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="23" fill="${background}"/>
    <circle cx="16" cy="13" r="13" fill="${accent}" opacity=".13"/>
    <path d="M8 35c8 5 24 6 33-3" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="5"/>
    <circle cx="24" cy="24" r="22.25" fill="none" stroke="${accent}" stroke-opacity=".45" stroke-width="1.5"/>
    ${design.back ?? ''}
    ${face(skin, design.lips)}
    ${design.accessory}
  </svg>`;
}
