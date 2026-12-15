(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const n of s)if(n.type==="childList")for(const l of n.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function a(s){const n={};return s.integrity&&(n.integrity=s.integrity),s.referrerPolicy&&(n.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?n.credentials="include":s.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(s){if(s.ep)return;s.ep=!0;const n=a(s);fetch(s.href,n)}})();const lt="https://tmngedsmgcgbkbkmsnsw.supabase.co",it="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",ct="/assets/vendor/supabase.js",Oe={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",slow_down:"Too many wrong codes. Wait a few minutes and try again.",removed:"The host removed you from this room.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first.",bad_avatar:"That avatar is not available."};class j extends Error{constructor(t){super(Oe[t]??"Connection problem. Check your internet and try again."),this.code=t}}let se=null;function de(){return se??(se=import(ct).then(e=>e.createClient(lt,it,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw se=null,e})),se}async function q(e,t){let a;try{a=await(await de()).rpc(e,t)}catch{throw new j("network")}if(a.error){const o=Object.keys(Oe).find(s=>{var n,l;return(l=(n=a.error)==null?void 0:n.message)==null?void 0:l.includes(s)})??"network";throw new j(o)}return a.data}const v={create:(e,t)=>q("mafia_create",{p_name:e,p_moderated:t}),join:async(e,t)=>{const a=await q("mafia_join",{p_code:e,p_name:t});if("error"in a)throw new j(a.error);return a},state:e=>q("mafia_state",{p_token:e}),act:(e,t,a,o)=>q("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>q("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>q("mafia_leave",{p_token:e}),avatar:(e,t)=>q("mafia_avatar",{p_token:e,p_avatar:t})};async function dt(e,t){let a=!1,o=!1,s=null;try{s=(await de()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),s.on("broadcast",{event:"sync"},()=>t()),s.subscribe(l=>{a=l==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var n,l;a&&!o&&((l=s==null?void 0:(n=s.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||l.call(n,()=>{}))},close(){o=!0,a=!1,s&&de().then(n=>n.removeChannel(s)).catch(()=>{})}}}const ft=(e,t)=>t?`
  <circle cx="16.8" cy="21" r="2" fill="${e}"/><circle cx="31.2" cy="21" r="2" fill="${e}"/>
  <path d="M17 18c0-7 3.2-11 7-11s7 4 7 11v3.5c0 5.5-3.4 9.5-7 9.5s-7-4-7-9.5z" fill="${e}" stroke="#18131d" stroke-opacity=".35" stroke-width=".8"/>
  <circle cx="19.6" cy="24" r="1.6" fill="#ff7a8a" opacity=".22"/><circle cx="28.4" cy="24" r="1.6" fill="#ff7a8a" opacity=".22"/>
  <path d="M19.3 21c.9-1 2.4-1 3.2 0M25.5 21c.9-1 2.4-1 3.2 0" fill="none" stroke="#18131d" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M19.2 20.6l-.9-.8M28.8 20.6l.9-.8" stroke="#18131d" stroke-width=".9" stroke-linecap="round"/>
  <path d="M24 21.5v2l-.8.8" fill="none" stroke="#6b3b3d" stroke-opacity=".5" stroke-width=".7" stroke-linecap="round"/>
  <path d="M21.9 26.3c.9-.7 1.5-.4 2.1 0 .6-.4 1.2-.7 2.1 0-.8 1.6-3.4 1.6-4.2 0z" fill="${t}"/>`:`
  <circle cx="16.8" cy="21" r="2" fill="${e}"/><circle cx="31.2" cy="21" r="2" fill="${e}"/>
  <path d="M17 18c0-7 3.2-11 7-11s7 4 7 11v4c0 5-3.1 9-7 9s-7-4-7-9z" fill="${e}" stroke="#18131d" stroke-opacity=".4" stroke-width=".8"/>
  <path d="M19 14c1.4-3 3.1-4.4 5.2-4.4" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M19.5 20.5h2.5M26 20.5h2.5" stroke="#18131d" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M24 21v2.5l-1 1h2" fill="none" stroke="#6b3b3d" stroke-opacity=".65" stroke-width=".8" stroke-linecap="round"/>
  <path d="M22 26c1.3.8 2.7.8 4 0" fill="none" stroke="#9b5360" stroke-width="1.2" stroke-linecap="round"/>`,Z=[{name:"Crimson Don",tagline:"Deals in favors, never receipts",colors:["#591c2d","#f4c095","#e7485f"],accessory:`
      <path d="M13 14h22l-3-4H18z" fill="#17131d"/><path d="M18 10l2-6h10l2 6" fill="#24202d"/>
      <path d="M14 37c1-6 5-9 10-9s9 3 10 9" fill="#17131d"/><path d="M22 29l2 3 2-3 2 8h-8z" fill="#f3f0e8"/>
      <path d="M28 17l-2 8" stroke="#c73f55" stroke-width="1.2"/>`},{name:"Velvet Widow",lips:"#8e2a6e",tagline:"A smile sharpened into a weapon",colors:["#40195f","#df9d84","#c767e3"],accessory:`
      <path d="M15 19c0-9 4-14 9-14s9 5 9 14l-3-3-2-7-8 1-3 7z" fill="#201329"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#552069"/>
      <path d="M29 10l5-3M30 13l6-1M31 16l5 2" stroke="#d989ed" stroke-width=".8" opacity=".8"/>
      <circle cx="31" cy="27" r="1.4" fill="#e8a9f4"/>`},{name:"Neon Hacker",tagline:"Owns every camera in the city",colors:["#083f4f","#c98c76","#28e0cf"],accessory:`
      <path d="M15 16c1-8 4-11 9-11s8 3 9 11l-5-5-10 4z" fill="#10242c"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#0c303a"/>
      <rect x="18" y="18" width="12" height="5" rx="2" fill="#132f39" stroke="#28e0cf"/>
      <path d="M20 20.5h3m2 0h3" stroke="#73fff3" stroke-width="1.2"/><path d="M32 17v9" stroke="#28e0cf"/>`},{name:"Golden Boss",tagline:"Built an empire before breakfast",colors:["#5b4110","#8e513e","#f3bd38"],accessory:`
      <path d="M17 11l2-7 5 4 5-4 2 7z" fill="#f3bd38" stroke="#ffe59a"/>
      <path d="M16 37c1-7 4-10 8-10s7 3 8 10" fill="#6d4811"/><path d="M22 28h4l-2 6z" fill="#f3bd38"/>
      <path d="M19 18c1-1 2-1 3 0m4 0c1-1 2-1 3 0" stroke="#3b241d" stroke-width="1.3"/>
      <path d="M20 25c2 2 6 2 8 0-1 4-7 4-8 0z" fill="#40251e"/>`},{name:"Porcelain Phantom",tagline:"Nobody has seen the face beneath",colors:["#26304f","#e8e4dc","#84a2ff"],accessory:`
      <path d="M15 17c0-8 4-13 9-13s9 5 9 13l-4-5-10 1z" fill="#17203a"/>
      <path d="M15 37c1-7 4-10 9-10s8 3 9 10" fill="#17203a"/>
      <path d="M18 16c0-3 2-5 6-5s6 2 6 5v8c-2 3-4 4-6 4s-4-1-6-4z" fill="#eeece5"/>
      <path d="M20 19l3 2-3 1m8-3l-3 2 3 1M24 23v3" fill="none" stroke="#4f6093" stroke-width="1.2"/>`},{name:"Card Shark",tagline:"Always knows the river card",colors:["#174738","#b86f4f","#50d890"],accessory:`
      <path d="M15 16c1-8 4-11 9-11s8 3 9 11l-9-5z" fill="#16221d"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#173c31"/>
      <path d="M18 18h5l1 2 1-2h5v4h-5l-1-2-1 2h-5z" fill="#101614" stroke="#50d890"/>
      <g transform="rotate(-12 33 30)"><rect x="29" y="24" width="7" height="10" rx="1" fill="#f8f3e8"/><path d="M32.5 27l1.5 2-1.5 2-1.5-2z" fill="#df3d57"/></g>`},{name:"Moon Oracle",tagline:"Heard tonight’s secret yesterday",colors:["#32225f","#7b4938","#9c81ff"],accessory:`
      <path d="M14 14c3-8 6-11 10-11s7 3 10 11l-6-3H18z" fill="#543b8b"/>
      <path d="M17 10h14" stroke="#bcaaff" stroke-width="2"/><circle cx="24" cy="8" r="2" fill="#f7dc78"/>
      <path d="M15 37c1-7 4-10 9-10s8 3 9 10" fill="#39286a"/>
      <path d="M21 19h6M24 16v6" stroke="#d9ceff" stroke-width=".8" opacity=".7"/>
      <path d="M31 25a3 3 0 1 1-2-5 3.5 3.5 0 1 0 2 5z" fill="#f7dc78"/>`},{name:"Street Ace",tagline:"Fast talk, faster getaway",colors:["#4f2321","#d09068","#ff754f"],accessory:`
      <path d="M15 14c2-7 5-10 10-10 4 0 7 2 9 6l-12-1-5 6z" fill="#b63f32"/>
      <path d="M24 4v5l-10 4" fill="none" stroke="#fa7555" stroke-width="2"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#42201f"/>
      <path d="M18 19h5l-1 4h-4zm7 0h5v4h-4z" fill="#211719"/><path d="M29 15l3 2-3 2" fill="none" stroke="#f1d59a"/>`},{name:"Diamond Dame",lips:"#c2405a",tagline:"Cold sparkle, flawless alibi",colors:["#183c58","#d99b76","#55c9ef"],accessory:`
      <path d="M15 18c0-9 4-14 9-14s9 5 9 14l-4-6-10-2-3 9z" fill="#142936"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#173b55"/>
      <path d="M20 7l4-4 4 4-4 3z" fill="#6cddff" stroke="#d4f7ff"/>
      <path d="M16 23l-2 3 2 3 2-3zm16 0l-2 3 2 3 2-3z" fill="#6cddff"/>
      <path d="M20 29l4 4 4-4" fill="none" stroke="#6cddff"/>`},{name:"Silent Blade",tagline:"The room goes quiet first",colors:["#332c38","#9d6552","#aaa2b5"],accessory:`
      <path d="M13 19C14 9 18 4 24 4s10 5 11 15l-5-5H18z" fill="#1d1b22"/>
      <path d="M15 37c1-7 4-11 9-11s8 4 9 11" fill="#232128"/>
      <path d="M17 21h14v6c-3 3-11 3-14 0z" fill="#292630"/>
      <path d="M19 20l4 1m6-1l-4 1" stroke="#d9d2df" stroke-width="1.4"/>
      <path d="M33 8l3 2-8 18-2-1z" fill="#c7c2ce"/><path d="M31 25l4 2" stroke="#ef495f" stroke-width="1.5"/>`},{name:"Clockwork Gent",tagline:"Every betrayal arrives on time",colors:["#4b351b","#e1aa7d","#d99b3d"],accessory:`
      <path d="M14 14h20l-4-4H18z" fill="#3b2919"/><path d="M19 10V4h10v6" fill="#49331d"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4a321d"/><path d="M22 29l2 3 2-3" fill="none" stroke="#e0a643"/>
      <circle cx="28" cy="20" r="3" fill="none" stroke="#e0a643" stroke-width="1.2"/><path d="M31 20h3v7" fill="none" stroke="#e0a643"/>
      <path d="M20 25c1-2 3-1 4 0 1-1 3-2 4 0-2 0-3 2-4 1-1 1-2-1-4-1z" fill="#4a2d21"/>`},{name:"Scarlet Rose",lips:"#d3243f",tagline:"Beautiful things still have thorns",colors:["#511c2f","#b76e58","#ec4266"],accessory:`
      <path d="M13 14h22l-4-5H17z" fill="#28141e"/><path d="M18 9c2-6 10-7 13 0" fill="#321824"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#571c31"/>
      <circle cx="31" cy="9" r="3" fill="#ec4266"/><path d="M31 8c-3-4-5 0-2 2-1 3 3 4 4 1 3 1 4-3 1-4-1-3-4-2-3 1z" fill="#ec4266"/>
      <path d="M18 21h4m4 0h4" stroke="#36151f" stroke-width="2"/><path d="M24 29v8" stroke="#ec4266"/>`},{name:"Midnight Raven",tagline:"Carries messages no one survives",colors:["#222b4d","#d8d1c5","#7185e8"],accessory:`
      <path d="M13 16c2-9 5-13 11-13s9 4 11 13l-6-5H19z" fill="#111523"/>
      <path d="M15 37c1-7 4-10 9-10s8 3 9 10" fill="#151a2b"/>
      <path d="M17 18l7-4 8 5-8 5z" fill="#d8d1c5"/><path d="M24 19l12 3-12 3z" fill="#b8b1aa"/>
      <circle cx="21" cy="19" r="1.2" fill="#e94a67"/><path d="M16 11l-4-5m19 5l5-5" stroke="#7185e8"/>`},{name:"The Wildcard",tagline:"Even the Mafia avoids this one",colors:["#45245d","#f0d7b4","#d260e8"],accessory:`
      <path d="M14 13l3-9 7 6 7-6 3 9-5-2-5 3-5-3z" fill="#743a92"/>
      <circle cx="17" cy="4" r="2" fill="#f0c84b"/><circle cx="31" cy="4" r="2" fill="#55dfbf"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4e2866"/>
      <path d="M18 18l5 1-3 4zm12 0l-5 1 3 4z" fill="#442052"/>
      <path d="M20 25c2 4 6 4 8 0-1 6-7 6-8 0z" fill="#df3f68"/>`},{name:"Undercover",tagline:"Three names, zero fingerprints",colors:["#173d49","#7f4e3e","#4eb4c6"],accessory:`
      <path d="M12 14h24l-5-4H17z" fill="#183039"/><path d="M18 10l2-6h9l3 6" fill="#203c45"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#17333c"/><path d="M20 29l4 5 4-5" fill="#ebe1cf"/>
      <circle cx="20.5" cy="20.5" r="3" fill="#17252a" stroke="#69c8d8"/><circle cx="27.5" cy="20.5" r="3" fill="#17252a" stroke="#69c8d8"/>
      <path d="M23.5 20.5h1M17 20l-3-2m17 2l3-2" stroke="#69c8d8"/>`},{name:"Lady Luck",tagline:"Rolls sevens on purpose",colors:["#4a3410","#f1c39b","#f6c445"],lips:"#d0435a",back:`
      <path d="M13 34c-2-6 0-9-1-15 0-9 5-14 12-14s12 5 12 14c-1 6 1 9-1 15-2 2-5 2-7 0V18H21v16c-2 2-6 2-8 0z" fill="#c7782f"/>
      <path d="M14 42c1-7 5-11 10-11s9 4 10 11" fill="#2b1f0d"/><path d="M21 31l3 5 3-5" fill="none" stroke="#f6c445" stroke-width="1.2"/>`,accessory:`
      <path d="M17 18c0-8 3-11 7-11 4 0 7 3 7 9-3-4-8-5-14 2z" fill="#d8893a"/>
      <rect x="14.6" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="16.3" cy="24.9" r=".6" fill="#1b1b1b"/>
      <rect x="30" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="31.7" cy="24.9" r=".6" fill="#1b1b1b"/>`},{name:"Silk Assassin",tagline:"Leaves only a red ribbon",colors:["#3a0f17","#f3d2c2","#ff3b55"],lips:"#b3122e",back:`
      <path d="M14 28c-1-13 2-22 10-22s11 9 10 22h-4V17H18v11z" fill="#0d0b10"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#151017"/><path d="M19 32.5c3 2 7 2 10 0" fill="none" stroke="#ff3b55" stroke-width="1.2"/>`,accessory:`
      <path d="M17 16.5c0-6.5 3-9.5 7-9.5s7 3 7 9.5z" fill="#0d0b10"/>
      <path d="M16.6 18.8h14.8v3.2H16.6z" fill="#ff3b55" opacity=".88"/><path d="M31.4 19l4 1.5-4 1.3" fill="#ff3b55"/>
      <path d="M19.5 20.4h2.5M26 20.4h2.5" stroke="#18131d" stroke-width="1.4" stroke-linecap="round"/>`},{name:"Jazz Singer",tagline:"Her ballads hide the codes",colors:["#1d2a4f","#8a5638","#7fb2ff"],lips:"#c23a55",back:`
      <path d="M15 25c-2-11 2-18 9-18s11 7 9 18z" fill="#1a1210"/>
      <path d="M14 42c0-7 3-11 10-11s10 4 10 11" fill="#3e5fb0"/>
      <g fill="#f4f1e8"><circle cx="20" cy="32" r=".8"/><circle cx="22" cy="32.9" r=".8"/><circle cx="24" cy="33.2" r=".8"/><circle cx="26" cy="32.9" r=".8"/><circle cx="28" cy="32" r=".8"/></g>`,accessory:`
      <path d="M17 15.5c2-4.5 5-6.5 8-6.5 3 0 5 2 6 5-2-1-3-2-5-1-2 1-3 3-6 3-1 0-2 0-3-.5z" fill="#2a1d18"/>
      <circle cx="30.6" cy="12" r="2.4" fill="#7fb2ff"/><circle cx="30.6" cy="12" r=".9" fill="#fff"/>
      <g transform="rotate(18 35 29)"><rect x="33.8" y="26" width="2.4" height="7" rx="1.2" fill="#c9ced8"/><circle cx="35" cy="25.3" r="2" fill="#5b6270"/></g>`},{name:"Ice Queen",tagline:"Her alibi is colder than her stare",colors:["#16344d","#f5dccd","#8be3ff"],lips:"#9b5b8f",back:`
      <path d="M13 37c-1-9 0-14-1-18 0-9 5-13 12-13s12 4 12 13c-1 4 0 9-1 18h-6V18H20v19z" fill="#e9eef4"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#2c6b94"/>`,accessory:`
      <path d="M17 17c1-6 4-9 7-9s6 3 7 9c-2-3-4-5-7-5s-5 2-7 5z" fill="#f4f7fb"/>
      <path d="M18 9l2 2 2-3 2 3 2-3 2 3 2-2-1 3H19z" fill="#8be3ff" stroke="#dff8ff" stroke-width=".5"/>
      <path d="M16.3 23.5v3M14.8 25h3M31.7 23.5v3M30.2 25h3" stroke="#bff2ff" stroke-width=".8" stroke-linecap="round"/>`},{name:"The Countess",tagline:"Old money, older grudges",colors:["#3f1020","#e8b08f","#d9a441"],lips:"#8f1730",back:`
      <circle cx="24" cy="6.5" r="4.6" fill="#5a1626"/>
      <path d="M14 42c1-7 4-11 10-11s9 4 10 11" fill="#240a13"/><path d="M17 33l3-2 4 2 4-2 3 2" fill="none" stroke="#d9a441" stroke-width=".9"/>`,accessory:`
      <path d="M17 17c0-7 3-10 7-10s7 3 7 10c-1-3-3-5-7-5s-6 2-7 5z" fill="#6b1a2e"/>
      <path d="M21 4.5l3-2 3 2" fill="none" stroke="#d9a441" stroke-width=".9"/>
      <path d="M20.5 32.2h7" stroke="#d9a441" stroke-width="1.3"/><circle cx="24" cy="33.4" r="1" fill="#ff3b55"/>
      <circle cx="16.4" cy="24.2" r="1" fill="#d9a441"/><circle cx="31.6" cy="24.2" r="1" fill="#d9a441"/>`},{name:"Cyber Siren",tagline:"Sings straight into your firewall",colors:["#3c1240","#c98c6a","#ff4fd8"],lips:"#e0368f",back:`
      <path d="M29 8c6-2 10 4 9 12-1 5-3 9-6 10 2-6 2-11-3-15z" fill="#ff4fd8"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#1d0f22"/><path d="M18 35l6 3 6-3" fill="none" stroke="#ff4fd8" stroke-width="1"/>`,accessory:`
      <path d="M17 16c0-6 3-9 7-9s7 3 7 8c-4-2-9-3-14 1z" fill="#ff4fd8"/>
      <rect x="17" y="18.4" width="14" height="4" rx="2" fill="#ff4fd8" opacity=".5"/>
      <path d="M18.5 20.4h11" stroke="#ffd6f6" stroke-width=".7" opacity=".8"/>
      <circle cx="16.5" cy="22" r="1.3" fill="#2a1430" stroke="#ff4fd8" stroke-width=".7"/>`},{name:"Fortune Teller",tagline:"Already knows who dies tonight",colors:["#4a2a12","#b9774f","#f0a640"],lips:"#a8323a",back:`
      <path d="M13 36c-1-8 0-13-1-17 0-9 5-13 12-13s12 4 12 13c-1 4 0 9-1 17h-6V18H20v18z" fill="#2a1710"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#6b2a2a"/>`,accessory:`
      <path d="M15 18c0-8 4-12 9-12s9 4 9 12c-2-5-5-7-9-7s-7 2-9 7z" fill="#b8322f"/>
      <g fill="#f0a640"><circle cx="19" cy="12.6" r=".9"/><circle cx="21.5" cy="11.6" r=".9"/><circle cx="24" cy="11.3" r=".9"/><circle cx="26.5" cy="11.6" r=".9"/><circle cx="29" cy="12.6" r=".9"/></g>
      <circle cx="16.4" cy="25" r="1.8" fill="none" stroke="#f0a640" stroke-width=".9"/><circle cx="31.6" cy="25" r="1.8" fill="none" stroke="#f0a640" stroke-width=".9"/>
      <circle cx="34.5" cy="34" r="3.3" fill="#9fd4ff" opacity=".85"/><path d="M33.4 32.8a1.6 1.6 0 0 1 1.6-.8" stroke="#fff" stroke-width=".7" fill="none"/>`},{name:"Nightshade",tagline:"Sweet as berries, twice as deadly",colors:["#13361f","#d7c0a4","#74e08a"],lips:"#6b2a8f",back:`
      <path d="M13 35c-2-5 0-10-1-16 0-9 5-14 12-14s12 5 12 14c-1 6 1 11-1 16-2 1-5 1-6-1V18H20v16c-2 2-5 2-7 1z" fill="#2f7a45"/>
      <path d="M15 42c1-7 4-11 9-11s8 4 9 11" fill="#10261a"/>`,accessory:`
      <path d="M17 18c0-8 3-11 7-11 4 0 7 3 7 11-2-3-3-5-5-5-1 2-3 3-5 3-2 0-3 1-4 2z" fill="#3a8f54"/>
      <path d="M29.5 9.5c3-1.4 5.5.6 5.6 3-3 1-5.4-.3-5.6-3zM14 12c-.4-2.8 1.8-4.6 4-4.4.4 2.8-1.6 4.6-4 4.4z" fill="#74e08a"/>
      <circle cx="16.4" cy="24.6" r="1.1" fill="#8a4be0"/><circle cx="31.6" cy="24.6" r="1.1" fill="#8a4be0"/>`},{name:"Noir Detective",tagline:"Follows every lie to its door",colors:["#2d2a22","#efc5a5","#d8b56a"],lips:"#b8444f",back:`
      <path d="M13 34c-1-8 0-12-1-16 0-8 5-12 12-12s12 4 12 12c-1 4 0 8-1 16h-6V18H20v16z" fill="#8a3b1f"/>
      <path d="M14 42c1-7 4-11 10-11s9 4 10 11" fill="#8a6d3f"/><path d="M24 31l-4 7M24 31l4 7" stroke="#5e4a29" stroke-width="1.3"/>`,accessory:`
      <path d="M14 13c2-4 7-6 12-5.5 4 .2 7 2 9 4.5-6 1-14 1.3-21 1z" fill="#2b2620"/><path d="M16.5 12.3c5 .6 11 .5 16-.3" stroke="#d8b56a" stroke-width="1"/>
      <path d="M17 17c1-3 3-4.4 6-4.4" fill="none" stroke="#9c4524" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="34.4" cy="30.5" r="3" fill="#cfe7f5" fill-opacity=".35" stroke="#d8b56a" stroke-width="1.2"/><path d="M32.3 32.6l-2.8 3.8" stroke="#d8b56a" stroke-width="1.6" stroke-linecap="round"/>`}],Pe=Z.length,ht=(()=>{const e=[];for(let t=1;t<=15;t++)e.push(t),t+15<=Pe&&e.push(t+15);return e})(),ne=e=>{var t;return((t=Z[e-1])==null?void 0:t.name)??"Unknown"},_e=e=>{var t;return((t=Z[e-1])==null?void 0:t.tagline)??""};function Ye(e){const t=Z[e-1];if(!t)return"";const[a,o,s]=t.colors;return`<svg class="avatar-art" viewBox="2 2 44 44" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="23" fill="${a}"/>
    <circle cx="16" cy="13" r="13" fill="${s}" opacity=".13"/>
    <path d="M8 35c8 5 24 6 33-3" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="5"/>
    <circle cx="24" cy="24" r="22.25" fill="none" stroke="${s}" stroke-opacity=".45" stroke-width="1.5"/>
    ${t.back??""}
    ${ft(o,t.lips)}
    ${t.accessory}
  </svg>`}const g=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,d={mask:(e=20)=>g('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>g('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>g('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>g('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>g('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>g('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>g('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>g('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>g('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>g('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>g('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>g('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>g('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>g('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>g('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),skip:(e=18)=>g('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},C={mafia:d.mask,doctor:d.shield,detective:d.search,villager:d.person,moderator:d.eye},z={mafia:{name:"Mafia",team:"mafia",blurb:"Each night, pick someone to eliminate with your partners. By day, blend in."},doctor:{name:"Doctor",team:"town",blurb:"Each night, protect one player (you can pick yourself). Not the same person two nights running."},detective:{name:"Detective",team:"town",blurb:"Each night, investigate one player to learn whether they are Mafia."},villager:{name:"Villager",team:"town",blurb:"No night power. Listen closely, find the Mafia and vote them out."},moderator:{name:"Moderator",team:"none",blurb:"You run the game. You see every role; read the script aloud and move phases on."}},H=e=>e[e.length-1],pt=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},Ee=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function P(e,t){const a=pt(t,e.seat),o=e.role&&e.role in z?z[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${Ee(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${Ee(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function ut(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=H(t.filter(s=>s.kind==="lynch"||s.kind==="novote"));return`${a&&e.round>1?`${P(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=H(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?P(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=H(e.log.filter(n=>n.kind==="lynch"||n.kind==="death")),o=e.log.find(n=>n.kind==="win");return`${a&&a.round===e.round?`${P(a,e.players)} `:""}${o?P(o,e.players):""}`.trim()}default:return""}}const mt=["night-first","night","morning-death","morning-saved","morning-quiet","discuss","vote","lynch","novote","role-mafia","role-doctor","role-detective","role-villager","town-wins","mafia-wins"],W=e=>e&&["mafia","doctor","detective","villager"].includes(e)?[`role-${e}`]:[];function Re(e){const t=o=>H(e.log.filter(s=>s.round===o&&(s.kind==="lynch"||s.kind==="novote"))),a=o=>o?o.kind==="novote"?["novote"]:["lynch",...W(o.role)]:[];switch(e.phase){case"night":return e.round<=1?["night-first"]:[...a(t(e.round-1)),"night"];case"day":{const o=H(e.log.filter(n=>n.round===e.round&&["death","saved","quiet"].includes(n.kind)));return[...o?o.kind==="death"?["morning-death",...W(o.role)]:o.kind==="saved"?["morning-saved"]:["morning-quiet"]:[],"discuss"]}case"vote":return["vote"];case"over":{const o=H(e.log.filter(n=>n.round===e.round&&["death","lynch"].includes(n.kind)));return[...o?o.kind==="lynch"?["lynch",...W(o.role)]:["morning-death",...W(o.role)]:[],e.winner==="mafia"?"mafia-wins":"town-wins"]}default:return[]}}const De="mafia.voice";function X(e=!1){let t=null;try{t=localStorage.getItem(De)}catch{}return t?t==="on":!e}function yt(e){try{localStorage.setItem(De,e?"on":"off")}catch{}e||Me()}function Q(){return typeof Audio<"u"}const $e=e=>`/mafia/voice/${e}.m4a`;let A=null,J=[],re=!1,F=0,fe;function Ve(){return A||(A=new Audio,A.preload="auto",A.addEventListener("ended",()=>{const e=F;clearTimeout(fe),fe=setTimeout(()=>{e===F&&he()},220)}),A.addEventListener("error",()=>he())),A}function he(){var o,s;const e=J.shift();if(!e)return;const t=Ve();t.muted=!1,t.src=$e(e);const a=F;(s=(o=t.play())==null?void 0:o.catch)==null||s.call(o,()=>{a===F&&(J=[])})}function ke(){var t,a;if(re||!Q())return;re=!0;const e=Ve();e.paused&&(e.muted=!0,e.src=$e("role-mafia"),(a=(t=e.play())==null?void 0:t.then)==null||a.call(t,()=>{e.muted&&(e.pause(),e.muted=!1)},()=>{re=!1,e.muted=!1}))}function gt(){if(Q())for(const e of mt)try{fetch($e(e),{priority:"low"}).catch(()=>{})}catch{}}function Me(){F++,clearTimeout(fe),J=[],A&&(A.pause(),A.removeAttribute("src"))}function Ie(e,t=!1){!e.length||!Q()||!X(t)||(Me(),J=[...e],he())}const Ue="mafia.v1",Y=4,bt=12,O=e=>typeof e=="number"&&Number.isInteger(e)&&e>=1&&e<=Pe?e:null;function vt(){try{const e=JSON.parse(localStorage.getItem(Ue)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t,avatar:O(e.avatar)}}catch{return{name:"",rooms:{},avatar:null}}}const b=vt(),ee=()=>{try{localStorage.setItem(Ue,JSON.stringify(b))}catch{}},h=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),Be=location.hostname==="mafia.vanshul.com",$t=Be||location.hostname==="games.vanshul.com",kt=Be?"https://games.vanshul.com/":"/",te=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),V=document.querySelector("#app");V.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <a class="back" href="${kt}">← Arcade</a>
      <h1 class="title">${d.mask(22)} Mafia</h1>
      <div class="top-actions"><button type="button" class="icon-btn" id="voice"></button></div>
    </header>
    <div class="connection" id="connection" role="status" aria-live="polite" hidden>
      <span class="connection-dot" aria-hidden="true"></span>
      Connection lost — retrying…
    </div>
    <div id="screen" class="screen"></div>
  </div>
  <div class="reveal" id="reveal" hidden></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;const p=V.querySelector("#screen"),le=V.querySelector("#toast"),N=V.querySelector("#voice"),E=V.querySelector("#reveal"),Mt=V.querySelector("#connection");let Le=0;function L(e){le.textContent=e,le.classList.add("show"),clearTimeout(Le),Le=window.setTimeout(()=>le.classList.remove("show"),2800)}let r=null,u=null,y=null,B=0,Ce=!1,pe="",R=!1,ue=0,me=null,T=null,$=!1,we=!1,ye="",ae=te()?"join":"host",ge=!navigator.onLine;function Fe(){Mt.hidden=!ge}function K(e){ge!==e&&(ge=e,Fe())}Fe();addEventListener("offline",()=>K(!0));addEventListener("online",()=>{u?x():K(!1)});function Se(){const e=X(r==null?void 0:r.moderated);N.innerHTML=e?d.speaker():d.muted(),N.setAttribute("aria-pressed",String(e)),N.title=e?"Narrator voice on":"Narrator voice off",N.setAttribute("aria-label",N.title),N.hidden=!Q()}document.addEventListener("pointerdown",ke,{capture:!0});document.addEventListener("keydown",ke,{capture:!0});let He=!1;N.addEventListener("click",()=>{const e=!X(r==null?void 0:r.moderated);yt(e),Se(),L(e?"Narrator voice on":"Narrator voice off"),e&&r&&r.phase!=="lobby"&&(ke(),Ie(Re(r),r.moderated))});const Ke=e=>(e*67+12)%360,We=e=>{var t;return h(((t=[...e][0])==null?void 0:t.toUpperCase())??"?")},D=(e,t="")=>{const a=O(e.avatar);return a?`<span class="av custom${t}" aria-hidden="true">${Ye(a)}</span>`:`<span class="av${t}" style="--h:${Ke(e.seat)}" aria-hidden="true">${We(e.name)}</span>`};function wt(e,t){if(!("avatar"in e.me))return D(t);const a=O(t.avatar)??0,o=[0,...ht],s=a?ne(a):"Your initial",n=a?_e(a):"Keep it classic";return`<span class="av-wrap">
    <button type="button" class="av-btn" data-action="avatar-menu" aria-haspopup="true" aria-expanded="${$}" aria-label="Change avatar" title="Change avatar">${D(t)}</button>
    ${$?`<span class="av-menu${we?" fresh":""}" role="group" aria-label="Choose an avatar">
      ${o.map(l=>`<button type="button" class="av-opt" data-action="avatar" data-value="${l}" data-name="${l?ne(l):"Your initial"}" data-tagline="${l?_e(l):"Keep it classic"}" aria-pressed="${a===l}" aria-label="${l?ne(l):"Your initial"}">${l?Ye(l):`<span class="av-letter" style="--h:${Ke(t.seat)}">${We(t.name)}</span>`}</button>`).join("")}
      <span class="av-caption" aria-hidden="true"><strong>${s}</strong><small>${n}</small></span>
    </span>`:""}
  </span>`}const be=e=>e.me.host&&(!e.moderated||e.phase==="lobby"||e.phase==="over");function Te(e,t){if(!e.me.host)return"";if(t.seat===e.me.seat){const n=(be(e)?1:0)+(e.phase==="lobby"?1:0);return'<span class="kick-slot" aria-hidden="true"></span>'.repeat(n)}const a=e.moderated?"moderator":"host";if(T===t.seat)return`<span class="confirm-host" role="group" aria-label="Make ${h(t.name)} the ${a}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${t.seat}">Make ${a}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${t.seat}" aria-label="Cancel">${d.close()}</button></span>`;const o=be(e)?`<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${t.seat}" aria-label="Make ${h(t.name)} the ${a}" title="Make ${a}">${d.crown(16)}</button>`:"",s=e.phase==="lobby"?`<button type="button" class="kick" data-action="kick" data-seat="${t.seat}" aria-label="Remove ${h(t.name)}" title="Remove">${d.close()}</button>`:"";return o+s}const _=e=>{var t;return((t=r==null?void 0:r.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},Ge=(e,t)=>{const a=(e.settings[e.phase]??60)*1e3;return Math.max(0,Math.min(1,t/a)).toFixed(4)},Je=e=>e>0&&e<=1e4,Ze=()=>r!=null&&r.deadline?Math.max(0,r.deadline-(Date.now()+B)):0,Xe=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},St=e=>e&&e in z?z[e].name:"Unknown",ze=e=>{var t;return e?`<span class="role-tag r-${h(e)}">${((t=C[e])==null?void 0:t.call(C,13))??""}${h(St(e))}</span>`:""},Qe=e=>e.me.role==="mafia"?e.players.filter(t=>t.role==="mafia"&&t.seat!==e.me.seat):[],et=(e,t)=>{if(e.me.role!=="mafia")return"";const a=Qe(e);if(!a.length)return`<p class="${t}">You are the only Mafia. Work alone.</p>`;const o=a.map(s=>`<strong>${h(s.name)}</strong>${s.alive?"":" <em>(out)</em>"}`).join(", ");return`<p class="${t}">Your partner${a.length>1?"s":""}: ${o}</p>`},tt=e=>Math.max(1,Math.min(4,Math.floor(e/3))),qe=e=>Math.max(Y,e*3),Tt=e=>e>=10?3:e>=7?2:1,zt=(e,t=0)=>Math.min(t||Tt(e),tt(e));function xt(e,t=0){if(e<Y)return"";const a=zt(e,t),o=e-a-2;return`${a} Mafia · 1 Doctor · 1 Detective · ${o} Villager${o===1?"":"s"}`}function At(e){return`${$t?"https://mafia.vanshul.com/":`${location.origin}${location.pathname}`}?room=${e}`}function xe(e){const t=e?`${location.pathname}?room=${e}`:location.pathname;try{history.replaceState(null,"",t)}catch{}}let Ne=Promise.resolve();function M(e,t){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0,t.setAttribute("aria-busy","true"));const a=Ne.then(()=>_t(e,t));return Ne=a.catch(()=>{}),a}async function _t(e,t){t==null||t.classList.add("loading"),t&&(t.disabled=!0);try{return await e()}catch(a){a instanceof j&&a.code==="not_in_room"?Ae("You are no longer in that room."):L(a instanceof Error?a.message:"Something went wrong.");return}finally{t==null||t.classList.remove("loading"),t==null||t.removeAttribute("aria-busy"),t!=null&&t.isConnected&&(t.disabled=!1)}}function at(){if(clearTimeout(ue),!u)return;const t=document.visibilityState==="hidden"?15e3:y!=null&&y.connected?7e3:2500;ue=window.setTimeout(()=>{x()},t)}let U=null;function x(){if(!u)return Promise.resolve();if(U)return U;const e=u;return U=v.state(e).then(t=>{u===e&&(K(!1),S(t))}).catch(t=>{t instanceof j&&t.code==="not_in_room"&&u===e?Ae((r==null?void 0:r.phase)==="lobby"?"You were removed from the room.":"That room has closed."):u===e&&K(!0)}).finally(()=>{U=null,at()}),U}function S(e,t=!1){const a=r,o=e.now-Date.now();if(B=!Ce||o>B+5e3||o<B-1e3?o:Math.max(B,o),Ce=!0,a&&e.version<a.version&&e.code===a.code)return;r=e,(!y||(a==null?void 0:a.channel)!==e.channel)&&(y==null||y.close(),y=null,dt(e.channel,()=>{x()}).then(n=>{(r==null?void 0:r.channel)===e.channel&&u?y=n:n.close()})),t&&(y==null||y.ping()),a&&a.code===e.code&&!a.me.host&&e.me.host&&L(e.moderated?"You are now the moderator.":"You are now the host."),$&&(e.phase!=="lobby"||(a==null?void 0:a.code)!==e.code)&&($=!1),Et(e),T!==null&&((a==null?void 0:a.code)!==e.code||!be(e)||!e.players.some(n=>n.seat===T))&&(T=null),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&je(),e.phase!=="lobby"&&Ie(Re(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&je(),e.deadline!==(a==null?void 0:a.deadline)&&(me=null),!He&&X(e.moderated)&&(He=!0,gt()),Se(),w()}function Et(e){if(!u||!("avatar"in e.me)||ye===e.code)return;ye=e.code;const t=O(b.avatar);if(!t||O(e.me.avatar)===t)return;const a=u;v.avatar(a,t).then(o=>{u===a&&S(o,!0)}).catch(()=>{})}function Lt(e){var a;if(!r||!u||(b.avatar=e,ee(),$=!1,w(),(a=p.querySelector('[data-action="avatar-menu"]'))==null||a.focus({preventScroll:!0}),O(r.me.avatar)===e))return;const t=u;M(async()=>S(await v.avatar(t,e),!0))}function ot(e){var t;$&&($=!1,w(),e&&((t=p.querySelector('[data-action="avatar-menu"]'))==null||t.focus({preventScroll:!0})))}function ie(e,t){b.rooms[e]=t,ee(),u=t,xe(e),p.innerHTML='<div class="loading-screen"><span class="spinner"></span>Opening your room…</div>',x()}function Ae(e){if(r)delete b.rooms[r.code];else for(const[t,a]of Object.entries(b.rooms))a===u&&delete b.rooms[t];ee(),y==null||y.close(),y=null,clearTimeout(ue),u=null,r=null,K(!1),pe="",T=null,$=!1,ye="",Me(),xe(null),w(),e&&L(e)}setInterval(()=>{var o;if(!(r!=null&&r.deadline))return;const e=Ze(),t=p.querySelector("#timer"),a=p.querySelector("#timer-bar");t&&(t.textContent=Xe(e)),a&&(a.style.transform=`scaleX(${Ge(r,e)})`),(o=p.querySelector(".clock"))==null||o.classList.toggle("urgent",Je(e)),e===0&&me!==r.deadline&&(me=r.deadline,setTimeout(()=>{x()},250+Math.random()*600))},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?x():(R=!1,E.hidden=!0,w(),at())});addEventListener("pageshow",()=>{x()});function je(){const e=r==null?void 0:r.me.role;if(!e)return;R=!1;const t=z[e];E.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${C[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${et(r,"partners")}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it to yourself."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,E.hidden=!1,E.querySelector("#reveal-ok").focus()}E.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===E)&&(E.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!E.hidden&&(E.hidden=!0)});function Ct(){const e=te(),t=h(b.name),a=ae;return`
    <section class="home">
      <div class="hero">
        <p class="eyebrow">Party game · 4–12 players</p>
        <h2>Trust no one.</h2>
        <p class="lede">Play over a call with friends. Phones keep the secrets; the app runs the night.</p>
      </div>
      <div class="entry card">
        <div class="tabs" role="tablist">
          <button type="button" role="tab" class="tab" data-tab="host" aria-selected="${a==="host"}">Host a game</button>
          <button type="button" role="tab" class="tab" data-tab="join" aria-selected="${a==="join"}">Join a game</button>
        </div>
        <form class="entry-form" id="entry" data-mode="${a}" autocomplete="off" novalidate>
          ${a==="join"?`
          <label class="field"><span>Room code</span>
            <input id="code" name="code" class="code-input" inputmode="text" autocapitalize="characters" spellcheck="false"
              pattern="[A-Za-z]{5}" placeholder="ABCDE" value="${h(e)}" required /></label>`:""}
          <label class="field"><span>Your name</span>
            <input id="name" name="name" maxlength="16" autocomplete="nickname" placeholder="e.g. Riya" value="${t}" required /></label>
          ${a==="host"?`
          <fieldset class="modes"><legend>Who runs the game?</legend>
            <label class="mode"><input type="radio" name="mode" value="app" checked />
              <span><strong>The app narrates</strong><small>Everyone plays, including you.</small></span></label>
            <label class="mode"><input type="radio" name="mode" value="moderator" />
              <span><strong>I'll moderate</strong><small>You read the script and see every role.</small></span></label>
          </fieldset>`:""}
          <button type="submit" class="btn primary wide">${a==="host"?"Create room":"Join room"}</button>
        </form>
      </div>
      <ol class="steps">
        <li><span>1</span>Host creates a room and shares the link.</li>
        <li><span>2</span>Everyone gets a secret role on their phone.</li>
        <li><span>3</span>Talk it out on your call, then vote.</li>
      </ol>
      <ul class="roles-legend">
        ${["mafia","doctor","detective","villager"].map(o=>`
          <li class="r-${o}"><span class="ic">${C[o](22)}</span><div><strong>${z[o].name}</strong><p>${z[o].blurb}</p></div></li>`).join("")}
      </ul>
    </section>`}function Ht(e){return`<span class="code-tiles" aria-label="Room code ${h(e.split("").join(" "))}">${[...e].map(t=>`<span>${h(t)}</span>`).join("")}</span>`}function qt(e){const t=e.players.filter(c=>!(e.moderated&&c.host)),a=e.me.host,o=e.players.find(c=>c.host),s=Math.max(0,Y-t.length),n=e.settings,l=[60,120,180,300],f=n.mafia??0,i=tt(Math.max(t.length,Y)),k=i<4?` ${i+1} Mafia needs ${qe(i+1)}.`:"",m=t.length<Y?`${i} Mafia to start.${k}`:`${i===1?"1 Mafia":`Up to ${i} Mafia`} with ${t.length} players.${k}`;return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${Ht(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${d.share()} Invite friends</button>
            <button type="button" class="btn" data-action="copy-code">${d.copy()} Copy code</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${bt}</span></div>
          <ul class="people">
            ${e.players.map(c=>`
              <li class="person${c.seat===e.me.seat?" me":""}">
                ${c.seat===e.me.seat?wt(e,c):D(c)}
                <span class="pname">${h(c.name)}${c.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${c.host?`<span class="badge host">${d.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${c.online?" on":""}" role="img" aria-label="${c.online?"Online":"Away"}" title="${c.online?"Online":"Away"}"></span>
                ${a?Te(e,c):""}
              </li>`).join("")}
          </ul>
          ${a?`<button type="button" class="btn primary wide" data-action="start" ${s?"disabled":""}>${s?`Waiting for ${s} more player${s===1?"":"s"}`:"Start game"}</button>`:`<p class="waiting">Waiting for ${h((o==null?void 0:o.name)??"the host")} to start…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narration</dt><dd>${e.moderated?`${h((o==null?void 0:o.name)??"Host")} moderates`:"The app narrates"}</dd></div>
            <div><dt>Roles</dt><dd>${xt(t.length,f).split(" · ").filter(Boolean).map(c=>`<span class="nowrap">${c}</span>`).join(" · ")||`Needs ${Y}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Discussion time</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${l.map(c=>`<button type="button" data-action="day" data-value="${c}" aria-pressed="${n.day===c}" ${a?"":"disabled"}>${c/60}m</button>`).join("")}
            </div>
          </div>
          <div class="setting">
            <span class="label">Mafia</span>
            <div class="seg seg-5" role="group" aria-label="Number of Mafia">
              <button type="button" data-action="mafia" data-value="0" aria-pressed="${f===0}" ${a?"":"disabled"}>Auto</button>
              ${[1,2,3,4].map(c=>`<button type="button" data-action="mafia" data-value="${c}" aria-pressed="${f!==0&&Math.min(f,i)===c}" ${a&&c<=i?"":"disabled"}${c>i?` class="na" title="Needs ${qe(c)}+ players"`:""}>${c}</button>`).join("")}
            </div>
            <p class="mafia-hint">${m}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${n.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles when players are out</span>
          </label>
        </div>
        <button type="button" class="btn ghost wide" data-action="leave">Leave room</button>
      </aside>
    </section>`}function Nt(e){switch(e.phase){case"night":return{icon:d.moon(18),label:`Night ${e.round}`};case"day":return{icon:d.sun(18),label:`Day ${e.round}`};case"vote":return{icon:d.ballot(18),label:`Vote ${e.round}`};default:return{icon:d.trophy(18),label:"Game over"}}}function G(e,t,a,o){return`<div class="picks" role="group" aria-label="${h(o.label)}">
    ${t.map(s=>{var k,m;const n=((k=o.marks)==null?void 0:k.get(s.seat))??[],l=((m=o.counts)==null?void 0:m.get(s.seat))??0,f=o.lockSelf&&s.seat===e.me.seat,i=e.me.role==="mafia"&&s.role==="mafia"&&s.seat!==e.me.seat;return`<button type="button" class="pick${a===s.seat?" sel":""}${f?" self":""}${i?" ally":""}" data-action="${o.action}" data-seat="${s.seat}"
        aria-pressed="${a===s.seat}" ${o.disabled||f?"disabled":""}>
        ${D(s," lg")}
        <span class="pick-name">${h(s.name)}${s.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${i?`<span class="ally-tag">${C.mafia(11)}Partner</span>`:""}
        ${o.counts?`<span class="tally" aria-label="${l} vote${l===1?"":"s"}">${l||""}</span>`:""}
        ${n.length?`<span class="marks">${n.map(c=>h(c)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function jt(e){var s;const t=e.me,a=e.players.filter(n=>n.alive&&n.role!=="moderator"),o=((s=e.actions.find(n=>n.actor===t.seat))==null?void 0:s.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(l=>{const f=e.players.filter(i=>i.role===l&&i.alive);return f.length?f.map(i=>{const k=e.actions.find(m=>m.actor===i.seat);return`<li>${ze(l)}<span>${h(i.name)}</span><span class="arrow">→</span><strong>${k?h(_(k.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">The night ends when everyone has chosen or the timer runs out.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${d.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"The Mafia, Doctor and Detective are choosing. Stay quiet until morning.":"Watch quietly — no hints on the call."}</p>
    </div>`;if(t.role==="mafia"){const n=new Map;for(const f of e.actions)f.kind!=="kill"||f.target===null||f.actor===t.seat||n.set(f.target,[...n.get(f.target)??[],_(f.actor)]);const l=Qe(e).filter(f=>f.alive);return`<div class="panel"><h3>${d.target(18)} Choose your target</h3>
      <p class="muted">${l.length?`Agree with ${l.map(f=>h(f.name)).join(" and ")}. A tie is settled at random.`:"Pick someone to eliminate tonight."}</p>
      ${G(e,a.filter(f=>f.role!=="mafia"),o,{action:"act",label:"Choose a target",marks:n})}
      <p class="locked">${o!==null?`Target: <strong>${h(_(o))}</strong>. You can change it until night ends.`:"Tap a player to choose your target."}</p></div>`}return t.role==="doctor"?`<div class="panel"><h3>${d.shield(18)} Protect someone</h3>
      <p class="muted">If the Mafia picks them tonight, they survive. You can pick yourself.</p>
      ${G(e,a,o,{action:"act",label:"Choose someone to protect"})}
      <p class="locked">${o!==null?`Protecting <strong>${h(_(o))}</strong>.`:"Tap a player to protect them."}</p></div>`:`<div class="panel"><h3>${d.search(18)} Investigate someone</h3>
    <p class="muted">You'll learn at dawn whether they are Mafia.</p>
    ${G(e,a.filter(n=>n.seat!==t.seat),o,{action:"act",label:"Choose someone to investigate"})}
    <p class="locked">${o!==null?`Investigating <strong>${h(_(o))}</strong>.`:"Tap a player to investigate them."}</p></div>`}function st(e){const t=H(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?d.skull(30):t.kind==="saved"?d.shield(30):d.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${h(P(t,e.players))}</p></div>`}function Ot(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${d.search(18)}
    <span>Your investigation: <strong>${h(_(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function Pt(e){const t=e.me.host;return`<div class="panel">
    ${st(e)}
    ${Ot(e)}
    <h3>Discuss</h3>
    <p class="muted">Talk it over on your call. Who is lying? Voting opens when the timer ends.</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Start the vote now</button>':""}
  </div>`}function Yt(e){const t=e.me,a=e.players.filter(i=>i.alive&&i.role!=="moderator"),o=e.votes.find(i=>i.actor===t.seat),s=new Map,n=new Map;for(const i of e.votes)i.target!==null&&(s.set(i.target,(s.get(i.target)??0)+1),n.set(i.target,[...n.get(i.target)??[],_(i.actor)]));const l=e.votes.filter(i=>i.target===null).map(i=>_(i.actor)),f=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${d.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${f?"Most votes is out. A tie, or as many skips as top votes, means nobody leaves.":"Watching the vote."}</p>
    ${G(e,a,o?o.target:null,{action:"act",label:"Vote for a player",counts:s,marks:n,disabled:!f,lockSelf:!0})}
    <div class="skip-row">
      ${f?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${d.skip()} Skip vote</button>`:""}
      ${l.length?`<span class="muted">Skipped: ${l.map(h).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function Rt(e){var s;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?z[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?d.sun(40):d.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(n=>n.role!=="moderator").map(n=>`
        <li class="person${n.alive?"":" dead"}${n.seat===e.me.seat?" me":""}">${D(n)}<span class="pname">${h(n.name)}${n.seat===e.me.seat?" <em>(you)</em>":""}${n.host?`<span class="host-mark" title="Host" aria-label="Host">${d.crown(13)}</span>`:""}</span>${ze(n.role)}${Te(e,n)}</li>`).join("")}
    </ul>
    <div class="row over-actions">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${h(((s=e.players.find(n=>n.host))==null?void 0:s.name)??"the host")} to start another round…</p>`}
      <button type="button" class="btn ghost" data-action="leave">Leave</button>
    </div>
  </div>`}function Dt(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${C.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud. You can move night and vote on early.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=R||e.phase==="over";return`<div class="card role-card r-${t}${a?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${a}">
      <span class="role-face">${a?C[t](26):d.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${a?z[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${a?`<p class="muted small">${z[t].blurb}</p>
      ${et(e,"small partners")}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function Vt(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${D(o)}<span class="pname">${h(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}${o.host?`<span class="host-mark" title="Host" aria-label="Host">${d.crown(13)}</span>`:""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?ze(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" role="img" aria-label="${o.online?"Online":"Away"}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out" role="img" aria-label="Eliminated">${d.skull(14)}</span>`}
          ${Te(e,o)}
        </li>`).join("")}
    </ul>
  </div>`}function It(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${h(P(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function Ut(e){const t=Nt(e),a=e.phase!=="over"&&e.deadline,o=Ze(),s=e.phase==="day"&&e.me.role!=="moderator"&&st(e)?"Morning comes. Discuss who you suspect.":ut(e),n=e.phase==="night"?jt(e):e.phase==="day"?Pt(e):e.phase==="vote"?Yt(e):Rt(e);return`
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock${Je(o)?" urgent":""}"><span id="timer">${Xe(o)}</span></span>`:""}
          </div>
          ${a?`<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${Ge(e,o)})"></span></div>`:""}
          ${s?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${h(s)}</p>`:""}
        </div>
        ${!e.me.alive&&e.phase!=="over"&&e.me.role!=="moderator"?'<div class="notice">You were eliminated. Keep watching, but no hints on the call.</div>':""}
        ${n}
      </div>
      <aside class="side-col">
        ${Dt(e)}
        ${e.phase==="over"?"":Vt(e)}
        ${It(e)}
      </aside>
    </section>`}function Bt(e){if(!e)return`home:${ae}`;const{now:t,...a}=e;return JSON.stringify([a,R,T,$])}function w(){var o,s;document.body.dataset.phase=(r==null?void 0:r.phase)??"home";const e=Bt(r);if(e===pe)return;pe=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(p.innerHTML=r?r.phase==="lobby"?qt(r):Ut(r):Ct(),we=!1,a&&((s=p.querySelector(a))==null||s.focus({preventScroll:!0})),!r){const n=p.querySelector(ae==="join"&&!te()?"#code":"#name");n&&matchMedia("(hover: hover)").matches&&n.focus({preventScroll:!0})}}p.addEventListener("click",e=>{var l,f,i,k;const t=e.target.closest("[data-tab]");if(t){const m=(l=p.querySelector("#name"))==null?void 0:l.value;m!==void 0&&(b.name=m.slice(0,16)),ae=t.dataset.tab==="join"?"join":"host",w();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled||!r||!u)return;const o=Number(a.dataset.seat),s=u,n=m=>{const{phase:c,round:I}=r;M(async()=>{try{S(await v.act(s,m,c,I),!0)}catch(oe){throw oe instanceof j&&oe.code==="phase_closed"&&x(),oe}},a)};switch(a.dataset.action){case"act":if(r.phase==="vote"&&o===r.me.seat)return;n(o);break;case"skip":n(null);break;case"start":M(async()=>S(await v.host(s,"start"),!0),a);break;case"advance":{const{phase:m,round:c}=r;M(async()=>{try{S(await v.host(s,"advance",{phase:m,round:c}),!0)}catch(I){throw I instanceof j&&I.code==="phase_closed"&&x(),I}},a);break}case"rematch":M(async()=>S(await v.host(s,"rematch"),!0),a);break;case"kick":M(async()=>S(await v.host(s,"kick",{seat:o}),!0),a);break;case"offer-host":T=o,w(),(f=p.querySelector(`[data-action="transfer"][data-seat="${o}"]`))==null||f.focus();break;case"cancel-transfer":T=null,w(),(i=p.querySelector(`[data-action="offer-host"][data-seat="${o}"]`))==null||i.focus();break;case"transfer":{const m=_(o),c=r.moderated?"moderator":"host";M(async()=>{try{S(await v.host(s,"transfer",{seat:o}),!0),L(`${m} is now the ${c}.`)}finally{T=null,w()}},a);break}case"day":M(async()=>S(await v.host(s,"settings",{day:Number(a.dataset.value)}),!0),a);break;case"mafia":M(async()=>S(await v.host(s,"settings",{mafia:Number(a.dataset.value)}),!0),a);break;case"avatar-menu":$=!$,we=$,w(),$&&((k=p.querySelector('.av-opt[aria-pressed="true"]'))==null||k.focus({preventScroll:!0}));break;case"avatar":Lt(O(Number(a.dataset.value)));break;case"toggle-role":R=!R,w();break;case"share":Ft(r.code);break;case"copy-code":rt(r.code,"Room code copied");break;case"leave":M(async()=>{await v.leave(s),y==null||y.ping(),Ae("You left the room.")},a);break}});document.addEventListener("click",e=>{var t,a;$&&!((a=(t=e.target).closest)!=null&&a.call(t,".av-wrap"))&&ot(!1)});function nt(e){const t=e==null?void 0:e.closest(".av-opt"),a=p.querySelector(".av-caption");if(!t||!a)return;const o=a.querySelector("strong"),s=a.querySelector("small");o&&(o.textContent=t.dataset.name??""),s&&(s.textContent=t.dataset.tagline??"")}p.addEventListener("pointerover",e=>nt(e.target));p.addEventListener("focusin",e=>nt(e.target));p.addEventListener("keydown",e=>{var a;if(e.key==="Escape"&&$){ot(!0);return}if(e.key!=="Escape"||T===null)return;const t=T;T=null,w(),(a=p.querySelector(`[data-action="offer-host"][data-seat="${t}"]`))==null||a.focus()});p.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&r&&u){const a=u;M(async()=>S(await v.host(a,"settings",{reveal:t.checked}),!0))}});p.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});p.addEventListener("submit",e=>{var n,l,f,i,k;e.preventDefault();const t=e.target,a=(((n=t.querySelector("#name"))==null?void 0:n.value)??"").trim(),o=(((l=t.querySelector("#code"))==null?void 0:l.value)??"").trim().toUpperCase(),s=t.querySelector('button[type="submit"]');if(!a){L("Enter your name first."),(f=t.querySelector("#name"))==null||f.focus();return}if(b.name=a.slice(0,16),ee(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){L("Room codes are 5 letters."),(i=t.querySelector("#code"))==null||i.focus();return}if(b.rooms[o]){ie(o,b.rooms[o]);return}M(async()=>{const m=await v.join(o,a);ie(m.code,m.token)},s)}else{const m=((k=t.querySelector('input[name="mode"]:checked'))==null?void 0:k.value)==="moderator";M(async()=>{const c=await v.create(a,m);ie(c.code,c.token)},s)}});async function rt(e,t){try{await navigator.clipboard.writeText(e),L(t)}catch{L(e)}}async function Ft(e){const t=At(e),a=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:a,url:t});return}catch(o){if((o==null?void 0:o.name)==="AbortError")return}await rt(t,"Invite link copied")}Se();const ve=te(),ce=ve?b.rooms[ve]:H(Object.values(b.rooms));ce?(u=ce,ve||xe(Object.keys(b.rooms).find(e=>b.rooms[e]===ce)??null),p.innerHTML='<div class="loading-screen"><span class="spinner"></span>Rejoining your room…</div>',x()):w();
