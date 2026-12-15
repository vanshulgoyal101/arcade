(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function a(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(s){if(s.ep)return;s.ep=!0;const r=a(s);fetch(s.href,r)}})();function b(e,t="",a=0){var o;(o=window.arcadeTrack)==null||o.call(window,e,t,a)}async function wt(e){try{return await navigator.clipboard.writeText(e),!0}catch{const t=document.activeElement,a=document.createElement("textarea");try{return a.value=e,a.style.position="fixed",a.style.opacity="0",document.body.appendChild(a),a.select(),document.execCommand("copy")}catch{return!1}finally{a.remove(),t instanceof HTMLElement&&t.isConnected&&t.focus({preventScroll:!0})}}}const xt="https://tmngedsmgcgbkbkmsnsw.supabase.co",St="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",_t="/assets/vendor/supabase.js",Be={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",slow_down:"Too many wrong codes. Wait a few minutes and try again.",removed:"The host removed you from this room.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first.",bad_avatar:"That avatar is not available."};class U extends Error{constructor(t){super(Be[t]??"Connection problem. Check your internet and try again."),this.code=t}}let pe=null;function ne(){return pe??(pe=import(_t).then(e=>e.createClient(xt,St,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw pe=null,e})),pe}function zt(){ne().catch(()=>{})}async function D(e,t){let a;try{a=await(await ne()).rpc(e,t)}catch{throw new U("network")}if(a.error){const o=Object.keys(Be).find(s=>{var r,l;return(l=(r=a.error)==null?void 0:r.message)==null?void 0:l.includes(s)})??"network";throw new U(o)}return a.data}const w={create:(e,t)=>D("mafia_create",{p_name:e,p_moderated:t}),join:async(e,t)=>{const a=await D("mafia_join",{p_code:e,p_name:t});if("error"in a)throw new U(a.error);return a},state:e=>D("mafia_state",{p_token:e}),act:(e,t,a,o)=>D("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>D("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>D("mafia_leave",{p_token:e}),avatar:(e,t)=>D("mafia_avatar",{p_token:e,p_avatar:t})};async function Ct(e,t){let a=!1,o=!1,s=null;try{s=(await ne()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),s.on("broadcast",{event:"sync"},()=>t()),s.subscribe(l=>{a=l==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var r,l;a&&!o&&((l=s==null?void 0:(r=s.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||l.call(r,()=>{}))},close(){o=!0,a=!1,s&&ne().then(r=>r.removeChannel(s)).catch(()=>{})}}}const At=(e,t)=>t?`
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
  <path d="M22 26c1.3.8 2.7.8 4 0" fill="none" stroke="#9b5360" stroke-width="1.2" stroke-linecap="round"/>`,Tt=(e,t)=>`
  ${t?"":`<circle cx="13.6" cy="24" r="1.9" fill="${e}"/><circle cx="34.4" cy="24" r="1.9" fill="${e}"/>`}
  <ellipse cx="24" cy="23" rx="10.5" ry="10" fill="${e}" stroke="#18131d" stroke-opacity=".25" stroke-width=".7"/>
  <ellipse cx="20" cy="23.4" rx="1.75" ry="2.25" fill="#1d1622"/><ellipse cx="28" cy="23.4" rx="1.75" ry="2.25" fill="#1d1622"/>
  <circle cx="20.6" cy="22.5" r=".75" fill="#fff"/><circle cx="28.6" cy="22.5" r=".75" fill="#fff"/>
  <circle cx="19.5" cy="24.4" r=".35" fill="#fff" opacity=".8"/><circle cx="27.5" cy="24.4" r=".35" fill="#fff" opacity=".8"/>
  ${t?'<path d="M18.4 21.6l-1-.8M18.9 21.1l-.6-1M29.6 21.6l1-.8M29.1 21.1l.6-1" stroke="#1d1622" stroke-width=".7" stroke-linecap="round"/>':""}
  <ellipse cx="17.2" cy="26.4" rx="1.9" ry="1.1" fill="#ff6f8e" opacity=".42"/><ellipse cx="30.8" cy="26.4" rx="1.9" ry="1.1" fill="#ff6f8e" opacity=".42"/>
  <path d="M22.7 26.9q1.3 1.3 2.6 0" fill="none" stroke="#7a3b48" stroke-width=".9" stroke-linecap="round"/>`,P=e=>`<path d="M13 41c1-5.5 5-8.5 11-8.5s10 3 11 8.5c-3 2.7-7 4-11 4s-8-1.3-11-4z" fill="${e}"/>`,Et={name:"Little Don",cute:"boy",tagline:"Makes offers you can’t refuse. Usually cookies.",colors:["#3a2a4a","#f6c9a8","#ff6b81"],back:`${P("#26212f")}<path d="M21.5 32.6l2.5 4 2.5-4z" fill="#f3f0e8"/>`,accessory:`
    <path d="M16 15.2c0-5.2 3-7.8 8-7.8s8 2.6 8 7.8z" fill="#2a2433"/><path d="M16.2 13h15.6v2H16.2z" fill="#ff6b81"/>
    <path d="M10.8 15.6c4-2.2 22.4-2.2 26.4 0-3 1.8-23.4 1.8-26.4 0z" fill="#1e1a26"/>
    <path d="M21 34.2l3 1.5 3-1.5v3l-3-1.5-3 1.5z" fill="#ff6b81"/>`},Lt={name:"Doc Dimples",cute:"boy",tagline:"Saves you, then blushes about it",colors:["#123c3f","#e8b48f","#4fe0c4"],back:`${P("#2aa38c")}<path d="M21 32.8l3 3.4 3-3.4" fill="none" stroke="#bff5e8" stroke-width="1"/>`,accessory:`
    <path d="M13.6 21c-.6-6.4 4-10.4 10.4-10.4s11 4 10.4 10.4c-2.2-3-5.2-4.6-8.4-4.4-1.2 1.6-3.4 2.4-5.4 2-2.4-.4-5 .4-7 2.4z" fill="#5a3a28"/>
    <path d="M14.4 16.4c3-2.4 16.2-2.4 19.2 0" fill="none" stroke="#cfd8dc" stroke-width="1.3"/>
    <circle cx="24" cy="13.6" r="3" fill="#e6eef0" stroke="#9fb4ba" stroke-width=".8"/><circle cx="24" cy="13.6" r="1" fill="#9fb4ba"/>
    <path d="M19.5 33.6c0 3.6 1.8 5 4.5 5s4.5-1.4 4.5-5" fill="none" stroke="#dfe7ea" stroke-width="1.1"/><circle cx="24" cy="38.8" r="1.3" fill="#dfe7ea"/>`},Rt={name:"Sleuth Jr.",cute:"boy",tagline:"Has a magnifier and a hunch",colors:["#3d3020","#f3c7a0","#ffc861"],back:P("#8a6a3e"),accessory:`
    <path d="M13.4 19c0-7.4 4.6-11 10.6-11s10.6 3.6 10.6 11z" fill="#a77b45"/>
    <path d="M18 10v8.6M24 8v10.6M30 10v8.6M14 15h20" stroke="#7c5a30" stroke-width=".8"/>
    <path d="M13.5 18.6l-1.2 5.2 2.8-.8zM34.5 18.6l1.2 5.2-2.8-.8z" fill="#8f6739"/>
    <path d="M17 18.4c4 1.4 10 1.4 14 0l-.6 1.8c-4.2 1-8.6 1-12.8 0z" fill="#7c5a30"/>
    <circle cx="35.2" cy="32" r="3.2" fill="#cdeaff" fill-opacity=".45" stroke="#ffc861" stroke-width="1.4"/><path d="M32.9 34.4l-2.6 3" stroke="#ffc861" stroke-width="1.8" stroke-linecap="round"/>`},qt={name:"Baker Bo",cute:"boy",tagline:"Feeds the whole town. Hides nothing… probably.",colors:["#4a2a1d","#c98d6a","#ffd2a6"],back:`${P("#e2894f")}<path d="M18.5 34.5c1.5-1.3 3.4-2 5.5-2s4 .7 5.5 2V45h-11z" fill="#f4efe6"/>`,accessory:`
    <path d="M13.6 22.4c0-3 .6-4.8 2.2-6v6.6zM34.4 22.4c0-3-.6-4.8-2.2-6v6.6z" fill="#2b1d16"/>
    <path d="M15.2 14.4c-3.4-1-3.2-6.2 1-6.6 1-3.6 6-4.2 7.8-1.6 2-2.6 7-2 7.9 1.6 4.2.4 4.4 5.6 1 6.6z" fill="#fff"/>
    <path d="M15.6 13.4h16.8v3.4H15.6z" fill="#f1ece4" stroke="#e0d8cc" stroke-width=".5"/>
    <circle cx="30.6" cy="27.6" r=".9" fill="#fff" opacity=".7"/>`},jt={name:"Bubbles",cute:"girl",tagline:"Pops alibis like bubblegum",colors:["#4a1f45","#f7cfb5","#ff8ad8"],back:`${P("#7a5cff")}<circle cx="11.6" cy="22" r="4.6" fill="#ff7ac6"/><circle cx="36.4" cy="22" r="4.6" fill="#ff7ac6"/>
    <path d="M13 25c-1-9.4 4-15 11-15s12 5.6 11 15z" fill="#ff7ac6"/>`,accessory:`
    <path d="M13.6 21c0-6.2 4.4-10.6 10.4-10.6S34.4 14.8 34.4 21c-2.4-2.6-5-3.8-7.8-3.6L24 19.4l-2.6-2c-2.8-.2-5.4 1-7.8 3.6z" fill="#ff7ac6"/>
    <circle cx="14.4" cy="19.4" r="1.5" fill="#ffe066"/><circle cx="33.6" cy="19.4" r="1.5" fill="#ffe066"/>
    <circle cx="26.4" cy="28.6" r="3" fill="#ffb3e6" fill-opacity=".92"/><path d="M25 27.4a1.6 1.6 0 0 1 1.4-.8" stroke="#fff" stroke-width=".7" stroke-linecap="round" fill="none"/>`},Nt={name:"Mochi",cute:"girl",tagline:"Sweet, soft and suspiciously quiet",colors:["#1f3348","#f9dcc4","#ffb7c5"],back:`${P("#ffb7c5")}<path d="M21 32.8l3 3.6 3-3.6" fill="none" stroke="#fff" stroke-width="1.1"/>
    <circle cx="24" cy="8.8" r="4.3" fill="#2a2230"/><path d="M12.6 27.5c-1-11 4-17.3 11.4-17.3s12.4 6.3 11.4 17.3z" fill="#2a2230"/>`,accessory:`
    <path d="M13.5 20.6c0-6.6 4.3-10.4 10.5-10.4s10.5 3.8 10.5 10.4c-3.4-1.2-7-1.7-10.5-1.7s-7.1.5-10.5 1.7z" fill="#2a2230"/>
    <g fill="#ffc2d1"><circle cx="31" cy="9.2" r="1.4"/><circle cx="32.7" cy="10.5" r="1.4"/><circle cx="32" cy="12.4" r="1.4"/><circle cx="30" cy="12.4" r="1.4"/><circle cx="29.3" cy="10.5" r="1.4"/></g>
    <circle cx="31" cy="10.9" r=".8" fill="#ffd95a"/>`},Ht={name:"Pixie",cute:"girl",tagline:"Sprinkles chaos, denies everything",colors:["#2c2450","#f2c6a6","#b69cff"],back:`${P("#2fd3b0")}<path d="M12.6 28c-1.4-11 3.4-18 11.4-18s12.8 7 11.4 18c-1.5 1-3.5 1-4.5 0l.2-8H16.9l.2 8c-1 1-3 1-4.5 0z" fill="#9d7bff"/>`,accessory:`
    <path d="M13.5 21c.5-7 4.5-11 10.5-11s10 4 10.5 10c-4-.3-8-2-10.5-4.8-2 2.8-6 5.3-10.5 5.8z" fill="#9d7bff"/>
    <path d="M31 12l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" fill="#ffe066"/>
    <circle cx="17" cy="31" r=".6" fill="#ffe066"/><circle cx="33" cy="30" r=".5" fill="#fff"/>`},Ot={name:"Sunny",cute:"girl",tagline:"Too cheerful to be guilty. Right?",colors:["#4a3412","#f5c9a5","#ffd166"],back:`${P("#ffd166")}<g fill="#d9622b"><circle cx="14" cy="18" r="4"/><circle cx="18" cy="12.6" r="4.3"/><circle cx="24" cy="10.6" r="4.5"/>
    <circle cx="30" cy="12.6" r="4.3"/><circle cx="34" cy="18" r="4"/><circle cx="13" cy="24.5" r="3.6"/><circle cx="35" cy="24.5" r="3.6"/></g>`,accessory:`
    <g fill="#d9622b"><circle cx="18.6" cy="15.4" r="3"/><circle cx="24" cy="14.2" r="3.2"/><circle cx="29.4" cy="15.4" r="3"/></g>
    <path d="M31.5 10.6l-4-2.2v4.4zM31.5 10.6l4-2.2v4.4z" fill="#ff5d8f"/><circle cx="31.5" cy="10.6" r="1.1" fill="#ff86a8"/>`},ie=[{name:"Crimson Don",tagline:"Deals in favors, never receipts",colors:["#591c2d","#f4c095","#e7485f"],accessory:`
      <path d="M13 14h22l-3-4H18z" fill="#17131d"/><path d="M18 10l2-6h10l2 6" fill="#24202d"/>
      <path d="M14 37c1-6 5-9 10-9s9 3 10 9" fill="#17131d"/><path d="M22 29l2 3 2-3 2 8h-8z" fill="#f3f0e8"/>
      <path d="M28 17l-2 8" stroke="#c73f55" stroke-width="1.2"/>`},Ot,{name:"Neon Hacker",tagline:"Owns every camera in the city",colors:["#083f4f","#c98c76","#28e0cf"],accessory:`
      <path d="M15 16c1-8 4-11 9-11s8 3 9 11l-5-5-10 4z" fill="#10242c"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#0c303a"/>
      <rect x="18" y="18" width="12" height="5" rx="2" fill="#132f39" stroke="#28e0cf"/>
      <path d="M20 20.5h3m2 0h3" stroke="#73fff3" stroke-width="1.2"/><path d="M32 17v9" stroke="#28e0cf"/>`},{name:"Golden Boss",tagline:"Built an empire before breakfast",colors:["#5b4110","#8e513e","#f3bd38"],accessory:`
      <path d="M17 11l2-7 5 4 5-4 2 7z" fill="#f3bd38" stroke="#ffe59a"/>
      <path d="M16 37c1-7 4-10 8-10s7 3 8 10" fill="#6d4811"/><path d="M22 28h4l-2 6z" fill="#f3bd38"/>
      <path d="M19 18c1-1 2-1 3 0m4 0c1-1 2-1 3 0" stroke="#3b241d" stroke-width="1.3"/>
      <path d="M20 25c2 2 6 2 8 0-1 4-7 4-8 0z" fill="#40251e"/>`},Et,{name:"Card Shark",tagline:"Always knows the river card",colors:["#174738","#b86f4f","#50d890"],accessory:`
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
      <path d="M20 29l4 4 4-4" fill="none" stroke="#6cddff"/>`},Lt,{name:"Clockwork Gent",tagline:"Every betrayal arrives on time",colors:["#4b351b","#e1aa7d","#d99b3d"],accessory:`
      <path d="M14 14h20l-4-4H18z" fill="#3b2919"/><path d="M19 10V4h10v6" fill="#49331d"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4a321d"/><path d="M22 29l2 3 2-3" fill="none" stroke="#e0a643"/>
      <circle cx="28" cy="20" r="3" fill="none" stroke="#e0a643" stroke-width="1.2"/><path d="M31 20h3v7" fill="none" stroke="#e0a643"/>
      <path d="M20 25c1-2 3-1 4 0 1-1 3-2 4 0-2 0-3 2-4 1-1 1-2-1-4-1z" fill="#4a2d21"/>`},{name:"Scarlet Rose",lips:"#d3243f",tagline:"Beautiful things still have thorns",colors:["#511c2f","#b76e58","#ec4266"],accessory:`
      <path d="M13 14h22l-4-5H17z" fill="#28141e"/><path d="M18 9c2-6 10-7 13 0" fill="#321824"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#571c31"/>
      <circle cx="31" cy="9" r="3" fill="#ec4266"/><path d="M31 8c-3-4-5 0-2 2-1 3 3 4 4 1 3 1 4-3 1-4-1-3-4-2-3 1z" fill="#ec4266"/>
      <path d="M18 21h4m4 0h4" stroke="#36151f" stroke-width="2"/><path d="M24 29v8" stroke="#ec4266"/>`},Rt,{name:"The Wildcard",tagline:"Even the Mafia avoids this one",colors:["#45245d","#f0d7b4","#d260e8"],accessory:`
      <path d="M14 13l3-9 7 6 7-6 3 9-5-2-5 3-5-3z" fill="#743a92"/>
      <circle cx="17" cy="4" r="2" fill="#f0c84b"/><circle cx="31" cy="4" r="2" fill="#55dfbf"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4e2866"/>
      <path d="M18 18l5 1-3 4zm12 0l-5 1 3 4z" fill="#442052"/>
      <path d="M20 25c2 4 6 4 8 0-1 6-7 6-8 0z" fill="#df3f68"/>`},qt,{name:"Lady Luck",tagline:"Rolls sevens on purpose",colors:["#4a3410","#f1c39b","#f6c445"],lips:"#d0435a",back:`
      <path d="M13 34c-2-6 0-9-1-15 0-9 5-14 12-14s12 5 12 14c-1 6 1 9-1 15-2 2-5 2-7 0V18H21v16c-2 2-6 2-8 0z" fill="#c7782f"/>
      <path d="M14 42c1-7 5-11 10-11s9 4 10 11" fill="#2b1f0d"/><path d="M21 31l3 5 3-5" fill="none" stroke="#f6c445" stroke-width="1.2"/>`,accessory:`
      <path d="M17 18c0-8 3-11 7-11 4 0 7 3 7 9-3-4-8-5-14 2z" fill="#d8893a"/>
      <rect x="14.6" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="16.3" cy="24.9" r=".6" fill="#1b1b1b"/>
      <rect x="30" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="31.7" cy="24.9" r=".6" fill="#1b1b1b"/>`},jt,{name:"Jazz Singer",tagline:"Her ballads hide the codes",colors:["#1d2a4f","#8a5638","#7fb2ff"],lips:"#c23a55",back:`
      <path d="M15 25c-2-11 2-18 9-18s11 7 9 18z" fill="#1a1210"/>
      <path d="M14 42c0-7 3-11 10-11s10 4 10 11" fill="#3e5fb0"/>
      <g fill="#f4f1e8"><circle cx="20" cy="32" r=".8"/><circle cx="22" cy="32.9" r=".8"/><circle cx="24" cy="33.2" r=".8"/><circle cx="26" cy="32.9" r=".8"/><circle cx="28" cy="32" r=".8"/></g>`,accessory:`
      <path d="M17 15.5c2-4.5 5-6.5 8-6.5 3 0 5 2 6 5-2-1-3-2-5-1-2 1-3 3-6 3-1 0-2 0-3-.5z" fill="#2a1d18"/>
      <circle cx="30.6" cy="12" r="2.4" fill="#7fb2ff"/><circle cx="30.6" cy="12" r=".9" fill="#fff"/>
      <g transform="rotate(18 35 29)"><rect x="33.8" y="26" width="2.4" height="7" rx="1.2" fill="#c9ced8"/><circle cx="35" cy="25.3" r="2" fill="#5b6270"/></g>`},Nt,{name:"The Countess",tagline:"Old money, older grudges",colors:["#3f1020","#e8b08f","#d9a441"],lips:"#8f1730",back:`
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
      <circle cx="34.5" cy="34" r="3.3" fill="#9fd4ff" opacity=".85"/><path d="M33.4 32.8a1.6 1.6 0 0 1 1.6-.8" stroke="#fff" stroke-width=".7" fill="none"/>`},Ht,{name:"Noir Detective",tagline:"Follows every lie to its door",colors:["#2d2a22","#efc5a5","#d8b56a"],lips:"#b8444f",back:`
      <path d="M13 34c-1-8 0-12-1-16 0-8 5-12 12-12s12 4 12 12c-1 4 0 8-1 16h-6V18H20v16z" fill="#8a3b1f"/>
      <path d="M14 42c1-7 4-11 10-11s9 4 10 11" fill="#8a6d3f"/><path d="M24 31l-4 7M24 31l4 7" stroke="#5e4a29" stroke-width="1.3"/>`,accessory:`
      <path d="M14 13c2-4 7-6 12-5.5 4 .2 7 2 9 4.5-6 1-14 1.3-21 1z" fill="#2b2620"/><path d="M16.5 12.3c5 .6 11 .5 16-.3" stroke="#d8b56a" stroke-width="1"/>
      <path d="M17 17c1-3 3-4.4 6-4.4" fill="none" stroke="#9c4524" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="34.4" cy="30.5" r="3" fill="#cfe7f5" fill-opacity=".35" stroke="#d8b56a" stroke-width="1.2"/><path d="M32.3 32.6l-2.8 3.8" stroke="#d8b56a" stroke-width="1.6" stroke-linecap="round"/>`}],Pt=ie.length,Yt=[5,17,1,16,10,19,3,18,13,23,4,20,15,2,6,21,7,22,8,24,9,11,12,14],me=e=>{var t;return((t=ie[e-1])==null?void 0:t.name)??"Unknown"},Oe=e=>{var t;return((t=ie[e-1])==null?void 0:t.tagline)??""};function Fe(e){const t=ie[e-1];if(!t)return"";const[a,o,s]=t.colors;return`<svg class="avatar-art" viewBox="2 2 44 44" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="23" fill="${a}"/>
    <circle cx="16" cy="13" r="13" fill="${s}" opacity=".13"/>
    <path d="M8 35c8 5 24 6 33-3" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="5"/>
    <circle cx="24" cy="24" r="22.25" fill="none" stroke="${s}" stroke-opacity=".45" stroke-width="1.5"/>
    ${t.back??""}
    ${t.cute?Tt(o,t.cute==="girl"):At(o,t.lips)}
    ${t.accessory}
  </svg>`}const g=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,c={mask:(e=20)=>g('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>g('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>g('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>g('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>g('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>g('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>g('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>g('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>g('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>g('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>g('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>g('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>g('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>g('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>g('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),chat:(e=18)=>g('<path d="M4 5.5h16v10H10l-4.5 4v-4H4z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" stroke-width="2.4"/>',e),hourglass:(e=18)=>g('<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.5 4.5 5.5 4.5 8.5s-4.5 4-4.5 8.5M16.5 3.5c0 4.5-4.5 5.5-4.5 8.5s4.5 4 4.5 8.5"/>',e),skip:(e=18)=>g('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},j={mafia:c.mask,doctor:c.shield,detective:c.search,villager:c.person,moderator:c.eye},T={mafia:{name:"Mafia",team:"mafia",blurb:"Pick a victim each night with your partners. Blend in by day.",short:"Strikes at night"},doctor:{name:"Doctor",team:"town",blurb:"Protect one player each night, even yourself. Never the same one twice in a row.",short:"Saves a life"},detective:{name:"Detective",team:"town",blurb:"Check one player each night to learn if they are Mafia.",short:"Finds the truth"},villager:{name:"Villager",team:"town",blurb:"No night power. Find the Mafia and vote them out.",short:"Votes them out"},moderator:{name:"Moderator",team:"none",blurb:"You run the game and see every role. Read the script aloud.",short:"Runs the game"}},N=e=>e[e.length-1],Dt=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},Pe=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function I(e,t){const a=Dt(t,e.seat),o=e.role&&e.role in T?T[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${Pe(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${Pe(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function Ke(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=N(t.filter(s=>s.kind==="lynch"||s.kind==="novote"));return`${a&&e.round>1?`${I(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=N(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?I(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=N(e.log.filter(r=>r.kind==="lynch"||r.kind==="death")),o=e.log.find(r=>r.kind==="win");return`${a&&a.round===e.round?`${I(a,e.players)} `:""}${o?I(o,e.players):""}`.trim()}default:return""}}const Vt=["night-first","night","morning-death","morning-saved","morning-quiet","discuss","vote","lynch","novote","role-mafia","role-doctor","role-detective","role-villager","town-wins","mafia-wins"],oe=e=>e&&["mafia","doctor","detective","villager"].includes(e)?[`role-${e}`]:[];function We(e){const t=o=>N(e.log.filter(s=>s.round===o&&(s.kind==="lynch"||s.kind==="novote"))),a=o=>o?o.kind==="novote"?["novote"]:["lynch",...oe(o.role)]:[];switch(e.phase){case"night":return e.round<=1?["night-first"]:[...a(t(e.round-1)),"night"];case"day":{const o=N(e.log.filter(r=>r.round===e.round&&["death","saved","quiet"].includes(r.kind)));return[...o?o.kind==="death"?["morning-death",...oe(o.role)]:o.kind==="saved"?["morning-saved"]:["morning-quiet"]:[],"discuss"]}case"vote":return["vote"];case"over":{const o=N(e.log.filter(r=>r.round===e.round&&["death","lynch"].includes(r.kind)));return[...o?o.kind==="lynch"?["lynch",...oe(o.role)]:["morning-death",...oe(o.role)]:[],e.winner==="mafia"?"mafia-wins":"town-wins"]}default:return[]}}const Je="mafia.voice";function de(e=!1){let t=null;try{t=localStorage.getItem(Je)}catch{}return t?t==="on":!e}function It(e){try{localStorage.setItem(Je,e?"on":"off")}catch{}e||Le()}function fe(){return typeof Audio<"u"}const Te=e=>`/mafia/voice/${e}.m4a`;let L=null,ce=[],ye=!1,ee=0,ge;function Ge(){return L||(L=new Audio,L.preload="auto",L.addEventListener("ended",()=>{const e=ee;clearTimeout(ge),ge=setTimeout(()=>{e===ee&&ve()},220)}),L.addEventListener("error",()=>ve())),L}function ve(){var o,s;const e=ce.shift();if(!e)return;const t=Ge();t.muted=!1,t.src=Te(e);const a=ee;(s=(o=t.play())==null?void 0:o.catch)==null||s.call(o,()=>{a===ee&&(ce=[])})}function Ee(){var t,a;if(ye||!fe())return;ye=!0;const e=Ge();e.paused&&(e.muted=!0,e.src=Te("role-mafia"),(a=(t=e.play())==null?void 0:t.then)==null||a.call(t,()=>{e.muted&&(e.pause(),e.muted=!1)},()=>{ye=!1,e.muted=!1}))}function Ut(){if(fe())for(const e of Vt)try{fetch(Te(e),{priority:"low"}).catch(()=>{})}catch{}}function Le(){ee++,clearTimeout(ge),ce=[],L&&(L.pause(),L.removeAttribute("src"))}function Ze(e,t=!1){!e.length||!fe()||!de(t)||(Le(),ce=[...e],ve())}const Xe="mafia.v1",X=4,Bt=12,H=e=>typeof e=="number"&&Number.isInteger(e)&&e>=1&&e<=Pt?e:null;function Ft(){try{const e=JSON.parse(localStorage.getItem(Xe)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t,avatar:H(e.avatar)}}catch{return{name:"",rooms:{},avatar:null}}}const $=Ft(),ue=()=>{try{localStorage.setItem(Xe,JSON.stringify($))}catch{}},f=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),Qe=location.hostname==="mafia.vanshul.com",Kt=Qe||location.hostname==="games.vanshul.com",et=Qe?"https://games.vanshul.com/":"/",tt=`${location.pathname}${location.hostname==="games.vanshul.com"?"?room=":""}`,at=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),F=document.querySelector("#app");F.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <a class="back" id="back" href="${et}">← Arcade</a>
      <h1 class="title">${c.mask(22)} Mafia</h1>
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
`;const p=F.querySelector("#screen"),be=F.querySelector("#toast"),V=F.querySelector("#voice"),E=F.querySelector("#reveal"),Wt=F.querySelector("#connection"),se=F.querySelector("#back");let Ye=0;function q(e){be.textContent=e,be.classList.add("show"),clearTimeout(Ye),Ye=window.setTimeout(()=>be.classList.remove("show"),2800)}let n=null,h=null,y=0,v=null,ke=null,W=0,$e=!1,Me="",B=!1,we=0,le=null,C=null,O=!1,M=!1,Re=!1,xe="",G=at(),ae=G?"join":"host",ot=!1,Se=!navigator.onLine;function st(){Wt.hidden=!Se}function Jt(){se.href=h?tt:et,se.textContent=h?"← Mafia":"← Arcade",se.setAttribute("aria-label",h?"Back to Mafia home":"Back to Arcade")}se.addEventListener("click",e=>{h&&(e.preventDefault(),gt("Your seat is saved. Rejoin from Recent rooms."))});function te(e){Se!==e&&(h&&b("connection",e?"lost":"restored"),Se=e,st())}st();addEventListener("offline",()=>te(!0));addEventListener("online",()=>{h?Y():te(!1)});function he(){const e=de(n==null?void 0:n.moderated);V.innerHTML=e?c.speaker():c.muted(),V.setAttribute("aria-pressed",String(e)),V.title=e?"Narrator voice on":"Narrator voice off",V.setAttribute("aria-label",V.title),V.hidden=!fe()}document.addEventListener("pointerdown",Ee,{capture:!0});document.addEventListener("keydown",Ee,{capture:!0});let De=!1;V.addEventListener("click",()=>{const e=!de(n==null?void 0:n.moderated);It(e),b("setting","voice",Number(e)),he(),q(e?"Narrator voice on":"Narrator voice off"),e&&n&&n.phase!=="lobby"&&(Ee(),Ze(We(n),n.moderated))});const rt=e=>(e*67+12)%360,nt=e=>{var t;return f(((t=[...e][0])==null?void 0:t.toUpperCase())??"?")},J=(e,t="")=>{const a=H(e.avatar);return a?`<span class="av custom${t}" aria-hidden="true">${Fe(a)}</span>`:`<span class="av${t}" style="--h:${rt(e.seat)}" aria-hidden="true">${nt(e.name)}</span>`};function Gt(e,t){if(!("avatar"in e.me))return J(t);const a=H(t.avatar)??0,o=[0,...Yt],s=a?me(a):"Your initial",r=a?Oe(a):"Keep it classic";return`<span class="av-wrap">
    <button type="button" class="av-btn" data-action="avatar-menu" aria-haspopup="true" aria-expanded="${M}" aria-label="Change avatar" title="Change avatar">${J(t)}</button>
    ${M?`<span class="av-menu${Re?" fresh":""}" role="group" aria-label="Choose an avatar">
      ${o.map(l=>`<button type="button" class="av-opt" data-action="avatar" data-value="${l}" data-name="${l?me(l):"Your initial"}" data-tagline="${l?Oe(l):"Keep it classic"}" aria-pressed="${a===l}" aria-label="${l?me(l):"Your initial"}">${l?Fe(l):`<span class="av-letter" style="--h:${rt(t.seat)}">${nt(t.name)}</span>`}</button>`).join("")}
      <span class="av-caption" aria-hidden="true"><strong>${s}</strong><small>${r}</small></span>
    </span>`:""}
  </span>`}const _e=e=>e.me.host&&(!e.moderated||e.phase==="lobby"||e.phase==="over");function qe(e,t){if(!e.me.host)return"";if(t.seat===e.me.seat){const r=(_e(e)?1:0)+(e.phase==="lobby"?1:0);return'<span class="kick-slot" aria-hidden="true"></span>'.repeat(r)}const a=e.moderated?"moderator":"host";if(C===t.seat)return`<span class="confirm-host" role="group" aria-label="Make ${f(t.name)} the ${a}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${t.seat}">Make ${a}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${t.seat}" aria-label="Cancel">${c.close()}</button></span>`;const o=_e(e)?`<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${t.seat}" aria-label="Make ${f(t.name)} the ${a}" title="Make ${a}">${c.crown(16)}</button>`:"",s=e.phase==="lobby"?`<button type="button" class="kick" data-action="kick" data-seat="${t.seat}" aria-label="Remove ${f(t.name)}" title="Remove">${c.close()}</button>`:"";return o+s}const R=e=>{var t;return((t=n==null?void 0:n.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},ct=(e,t)=>{const a=(e.settings[e.phase]??60)*1e3;return Math.max(0,Math.min(1,t/a)).toFixed(4)},lt=e=>e>0&&e<=1e4,it=()=>n!=null&&n.deadline?Math.max(0,n.deadline-(Date.now()+W)):0,dt=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},Zt=e=>e&&e in T?T[e].name:"Unknown",je=e=>{var t;return e?`<span class="role-tag r-${f(e)}">${((t=j[e])==null?void 0:t.call(j,13))??""}${f(Zt(e))}</span>`:""},ft=e=>e.me.role==="mafia"?e.players.filter(t=>t.role==="mafia"&&t.seat!==e.me.seat):[],ut=(e,t)=>{if(e.me.role!=="mafia")return"";const a=ft(e);if(!a.length)return`<p class="${t}">You are the only Mafia. Work alone.</p>`;const o=a.map(s=>`<strong>${f(s.name)}</strong>${s.alive?"":" <em>(out)</em>"}`).join(", ");return`<p class="${t}">Your partner${a.length>1?"s":""}: ${o}</p>`},ht=e=>Math.max(1,Math.min(4,Math.floor(e/3))),Ve=e=>Math.max(X,e*3),Xt=e=>e>=10?3:e>=7?2:1,Qt=(e,t=0)=>Math.min(t||Xt(e),ht(e));function ea(e,t=0){if(e<X)return"";const a=Qt(e,t),o=e-a-2;return`${a} Mafia · 1 Doctor · 1 Detective · ${o} Villager${o===1?"":"s"}`}function ta(e){return`${Kt?"https://mafia.vanshul.com/":`${location.origin}${location.pathname}`}?room=${e}`}function pt(e){const t=e?`${location.pathname}?room=${e}`:tt;try{history.replaceState(null,"",t)}catch{}}let ze=Promise.resolve();function S(e,t,a){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0,t.setAttribute("aria-busy","true"));const o=y,s=ze.then(()=>aa(e,o,t,a));return ze=s.catch(()=>{}),s}async function aa(e,t,a,o){if(t===y){a==null||a.classList.add("loading"),a&&(a.disabled=!0);try{const s=await e();return t!==y?void 0:(o==null||o(s),s)}catch(s){if(t!==y)return;const r=s instanceof U?s.code:"other",l=r==="room_not_found"?"room_missing":["slow_down","busy"].includes(r)?"rate_limit":r;b("error",["network","room_missing","room_full","rate_limit","phase_closed"].includes(l)?l:"other"),s instanceof U&&s.code==="not_in_room"?Ne("You are no longer in that room."):(s instanceof U&&s.code==="phase_closed"&&Y(),q(s instanceof Error?s.message:"Something went wrong."));return}finally{a==null||a.classList.remove("loading"),a==null||a.removeAttribute("aria-busy"),a!=null&&a.isConnected&&(a.disabled=!1),t===y&&k()}}}function mt(){if(clearTimeout(we),!h)return;const t=document.visibilityState==="hidden"?15e3:v!=null&&v.connected?7e3:2500;we=window.setTimeout(()=>{Y()},t)}let K=null;function Y(){if(!h)return Promise.resolve();if(K)return K;const e=h,t=y;return K=w.state(e).then(a=>{t===y&&h===e&&(te(!1),z(a))}).catch(a=>{t!==y||h!==e||(a instanceof U&&a.code==="not_in_room"?Ne((n==null?void 0:n.phase)==="lobby"?"You were removed from the room.":"That room has closed."):te(!0))}).finally(()=>{t===y&&(K=null,mt())}),K}function z(e,t=!1){const a=n,o=e.now-Date.now();if(W=!$e||o>W+5e3||o<W-1e3?o:Math.max(W,o),$e=!0,a&&e.version<a.version&&e.code===a.code)return;if(n=e,(!a||a.code!==e.code||a.phase!==e.phase||a.round!==e.round)&&b("phase",e.phase,Math.min(100,e.round)),(a==null?void 0:a.code)===e.code&&a.phase==="lobby"&&e.phase==="night"&&(b("game_start"),b("avatar_use","cast-v2",H(e.me.avatar)??0)),(a==null?void 0:a.code)===e.code&&a.phase!=="over"&&e.phase==="over"&&b("game_complete"),ke!==e.channel){v==null||v.close(),v=null,ke=e.channel;const r=y;Ct(e.channel,()=>{r===y&&Y()}).then(l=>{r===y&&(n==null?void 0:n.channel)===e.channel&&h?v=l:l.close()})}t&&(v==null||v.ping()),a&&a.code===e.code&&!a.me.host&&e.me.host&&q(e.moderated?"You are now the moderator.":"You are now the host."),M&&(e.phase!=="lobby"||(a==null?void 0:a.code)!==e.code)&&(M=!1),(a==null?void 0:a.phase)!==e.phase&&(O=!1),oa(e),C!==null&&((a==null?void 0:a.code)!==e.code||!_e(e)||!e.players.some(r=>r.seat===C))&&(C=null),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&Ie(),e.phase!=="lobby"&&Ze(We(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&Ie(),e.deadline!==(a==null?void 0:a.deadline)&&(le=null),!De&&de(e.moderated)&&(De=!0,Ut()),he(),k()}function oa(e){if(!h||!("avatar"in e.me)||xe===e.code)return;xe=e.code;const t=H($.avatar);if(!t||H(e.me.avatar)===t)return;const a=h,o=y;w.avatar(a,t).then(s=>{o===y&&h===a&&z(s,!0)}).catch(s=>{o===y&&h===a&&q(s instanceof Error?s.message:"Could not restore your avatar.")})}function sa(e){var a;if(!n||!h||($.avatar=e,ue(),M=!1,k(),(a=p.querySelector('[data-action="avatar-menu"]'))==null||a.focus({preventScroll:!0}),H(n.me.avatar)===e))return;const t=h;S(()=>w.avatar(t,e),void 0,o=>{z(o,!0),b("avatar_select","cast-v2",e??0)})}function yt(e){var t;M&&(M=!1,k(),e&&((t=p.querySelector('[data-action="avatar-menu"]'))==null||t.focus({preventScroll:!0})))}function Ce(e,t){delete $.rooms[e],$.rooms[e]=t,ue(),h||k()}function Q(e,t,a=!1){bt(),h=t,Ce(e,t),ot=a,pt(e),k(),Y()}function bt(){y++,h&&Le(),v==null||v.close(),v=null,ke=null,clearTimeout(we),K=null,ze=Promise.resolve(),h=null,n=null,W=0,$e=!1,le=null,B=!1,E.hidden=!0,E.replaceChildren(),te(!1),Me="",C=null,O=!1,M=!1,xe=""}function gt(e){bt(),ae="host",G="",pt(null),he(),k(),e&&q(e)}function Ne(e){if(n)delete $.rooms[n.code];else for(const[t,a]of Object.entries($.rooms))a===h&&delete $.rooms[t];ue(),gt(e)}setInterval(()=>{var o;if(!(n!=null&&n.deadline))return;const e=it(),t=p.querySelector("#timer"),a=p.querySelector("#timer-bar");if(t&&(t.textContent=dt(e)),a&&(a.style.transform=`scaleX(${ct(n,e)})`),(o=p.querySelector(".clock"))==null||o.classList.toggle("urgent",lt(e)),e===0&&le!==n.deadline){le=n.deadline;const s=y;setTimeout(()=>{s===y&&Y()},250+Math.random()*600)}},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?Y():(B=!1,E.hidden=!0,k(),mt())});addEventListener("pageshow",()=>{Y()});function Ie(){const e=n==null?void 0:n.me.role;if(!e)return;B=!1;const t=T[e];E.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${j[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${ut(n,"partners")}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it secret."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,E.hidden=!1,E.querySelector("#reveal-ok").focus()}E.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===E)&&(E.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!E.hidden&&(E.hidden=!0)});function ra(){const e=Object.keys($.rooms).reverse();return e.length?`<section class="card recent-rooms" aria-labelledby="recent-title">
    <h3 id="recent-title">Recent rooms</h3>
    <p class="muted small">Your saved seats on this browser. Games keep going while you’re away.</p>
    <ul class="recent-list">
      ${e.map(t=>`<li><span>Room <strong class="room-code">${f(t)}</strong></span>
        <button type="button" class="btn tiny" data-action="rejoin" data-code="${f(t)}" aria-label="Rejoin room ${f(t)}">Rejoin</button></li>`).join("")}
    </ul>
  </section>`:""}function na(){const e=G,t=f($.name),a=ae;return`
    <section class="home">
      <div class="hero">
        <p class="eyebrow">4–12 players · Free</p>
        <h2>Trust no one.</h2>
        <p class="lede">Secret roles on every phone. Play over any call.</p>
      </div>
      ${ra()}
      <div class="entry card">
        <div class="tabs" role="tablist">
          <button type="button" role="tab" class="tab" data-tab="host" aria-selected="${a==="host"}">Host a game</button>
          <button type="button" role="tab" class="tab" data-tab="join" aria-selected="${a==="join"}">Join a game</button>
        </div>
        <form class="entry-form" id="entry" data-mode="${a}" autocomplete="off" novalidate>
          ${a==="join"?`
          <label class="field"><span>Room code</span>
            <input id="code" name="code" class="code-input" inputmode="text" autocapitalize="characters" spellcheck="false"
              pattern="[A-Za-z]{5}" placeholder="ABCDE" value="${f(e)}" required /></label>`:""}
          <label class="field"><span>Your name</span>
            <input id="name" name="name" maxlength="16" autocomplete="nickname" placeholder="e.g. Riya" value="${t}" required /></label>
          ${a==="host"?`
          <fieldset class="modes"><legend>Who runs the game?</legend>
            <label class="mode"><input type="radio" name="mode" value="app" checked />
              <span><strong>App narrates</strong><small>Everyone plays</small></span></label>
            <label class="mode"><input type="radio" name="mode" value="moderator" />
              <span><strong>I'll moderate</strong><small>You see every role</small></span></label>
          </fieldset>`:""}
          <button type="submit" class="btn primary wide">${a==="host"?"Create room":"Join room"}</button>
        </form>
      </div>
      <ul class="roles-legend" aria-label="Roles">
        ${["mafia","doctor","detective","villager"].map(o=>`
        <li class="r-${o}" title="${T[o].blurb}"><span class="ic">${j[o](18)}</span><strong>${T[o].name}</strong><small>${T[o].short}</small></li>`).join("")}
      </ul>
    </section>`}function ca(e){return`<span class="code-tiles" aria-label="Room code ${f(e.split("").join(" "))}">${[...e].map(t=>`<span>${f(t)}</span>`).join("")}</span>`}function vt(){return O?`<div class="leave-confirm" role="group" aria-label="Leave permanently?">
        <p class="muted small">This removes your seat. Use “Mafia” above to go home and rejoin later.</p>
        <div class="row">
          <button type="button" class="btn" data-action="confirm-leave">Leave permanently</button>
          <button type="button" class="btn ghost" data-action="cancel-leave">Cancel</button>
        </div>
      </div>`:'<button type="button" class="btn ghost" data-action="leave">Leave permanently</button>'}function la(e){const t=e.players.filter(i=>!(e.moderated&&i.host)),a=e.me.host,o=e.players.find(i=>i.host),s=Math.max(0,X-t.length),r=e.settings,l=[60,120,180,300],u=r.mafia??0,d=ht(Math.max(t.length,X)),x=d<4?`${d+1} Mafia unlocks at ${Ve(d+1)} players`:"";return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${ca(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${c.share()} Invite</button>
            <button type="button" class="btn" data-action="copy-code">${c.copy()} Copy</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${Bt}</span></div>
          <ul class="people">
            ${e.players.map(i=>`
              <li class="person${i.seat===e.me.seat?" me":""}">
                ${i.seat===e.me.seat?Gt(e,i):J(i)}
                <span class="pname">${f(i.name)}${i.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${i.host?`<span class="badge host">${c.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${i.online?" on":""}" role="img" aria-label="${i.online?"Online":"Away"}" title="${i.online?"Online":"Away"}"></span>
                ${a?qe(e,i):""}
              </li>`).join("")}
          </ul>
          ${a?`<button type="button" class="btn primary wide" data-action="start" ${s?"disabled":""}>${s?`Need ${s} more player${s===1?"":"s"}`:"Start game"}</button>`:`<p class="waiting">Waiting for ${f((o==null?void 0:o.name)??"the host")}…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narrator</dt><dd>${e.moderated?f((o==null?void 0:o.name)??"Host"):"App"}</dd></div>
            <div><dt>Roles</dt><dd>${ea(t.length,u).split(" · ").filter(Boolean).map(i=>`<span class="nowrap">${i}</span>`).join(" · ")||`Needs ${X}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Day length</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${l.map(i=>`<button type="button" data-action="day" data-value="${i}" aria-pressed="${r.day===i}" ${a?"":"disabled"}>${i/60}m</button>`).join("")}
            </div>
          </div>
          <div class="setting">
            <span class="label">Mafia</span>
            <div class="seg seg-5" role="group" aria-label="Number of Mafia">
              <button type="button" data-action="mafia" data-value="0" aria-pressed="${u===0}" ${a?"":"disabled"}>Auto</button>
              ${[1,2,3,4].map(i=>`<button type="button" data-action="mafia" data-value="${i}" aria-pressed="${u!==0&&Math.min(u,d)===i}" ${a&&i<=d?"":"disabled"}${i>d?` class="na" title="Needs ${Ve(i)}+ players"`:""}>${i}</button>`).join("")}
            </div>
            ${x?`<p class="mafia-hint">${x}</p>`:""}
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${r.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles on elimination</span>
          </label>
        </div>
        ${vt()}
      </aside>
    </section>`}function ia(e){switch(e.phase){case"night":return{icon:c.moon(18),label:`Night ${e.round}`};case"day":return{icon:c.sun(18),label:`Day ${e.round}`};case"vote":return{icon:c.ballot(18),label:`Vote ${e.round}`};default:return{icon:c.trophy(18),label:"Game over"}}}function re(e,t,a,o){return`<div class="picks" role="group" aria-label="${f(o.label)}">
    ${t.map(s=>{var x,i;const r=((x=o.marks)==null?void 0:x.get(s.seat))??[],l=((i=o.counts)==null?void 0:i.get(s.seat))??0,u=o.lockSelf&&s.seat===e.me.seat,d=e.me.role==="mafia"&&s.role==="mafia"&&s.seat!==e.me.seat;return`<button type="button" class="pick${a===s.seat?" sel":""}${u?" self":""}${d?" ally":""}" data-action="${o.action}" data-seat="${s.seat}"
        aria-pressed="${a===s.seat}" ${o.disabled||u?"disabled":""}>
        ${J(s," lg")}
        <span class="pick-name">${f(s.name)}${s.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${d?`<span class="ally-tag">${j.mafia(11)}Partner</span>`:""}
        ${o.counts?`<span class="tally" aria-label="${l} vote${l===1?"":"s"}">${l||""}</span>`:""}
        ${r.length?`<span class="marks">${r.map(A=>f(A)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function da(e){var s;const t=e.me,a=e.players.filter(r=>r.alive&&r.role!=="moderator"),o=((s=e.actions.find(r=>r.actor===t.seat))==null?void 0:s.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(l=>{const u=e.players.filter(d=>d.role===l&&d.alive);return u.length?u.map(d=>{const x=e.actions.find(i=>i.actor===d.seat);return`<li>${je(l)}<span>${f(d.name)}</span><span class="arrow">→</span><strong>${x?f(R(x.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">Ends when all have chosen.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${c.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"Stay quiet until morning.":"No hints. Not even faces."}</p>
    </div>`;if(t.role==="mafia"){const r=new Map;for(const u of e.actions)u.kind!=="kill"||u.target===null||u.actor===t.seat||r.set(u.target,[...r.get(u.target)??[],R(u.actor)]);const l=ft(e).filter(u=>u.alive);return`<div class="panel"><h3>${c.target(18)} Choose your target</h3>
      ${l.length?`<p class="muted">Agree with ${l.map(u=>f(u.name)).join(" and ")}. Ties are random.</p>`:""}
      ${re(e,a.filter(u=>u.role!=="mafia"),o,{action:"act",label:"Choose a target",marks:r})}
      ${o!==null?`<p class="locked">Target: <strong>${f(R(o))}</strong></p>`:""}</div>`}return t.role==="doctor"?`<div class="panel"><h3>${c.shield(18)} Protect someone</h3>
      <p class="muted">You can pick yourself.</p>
      ${re(e,a,o,{action:"act",label:"Choose someone to protect"})}
      ${o!==null?`<p class="locked">Protecting <strong>${f(R(o))}</strong></p>`:""}</div>`:`<div class="panel"><h3>${c.search(18)} Investigate someone</h3>
    <p class="muted">You'll know at dawn.</p>
    ${re(e,a.filter(r=>r.seat!==t.seat),o,{action:"act",label:"Choose someone to investigate"})}
    ${o!==null?`<p class="locked">Investigating <strong>${f(R(o))}</strong></p>`:""}</div>`}function fa(e){const t=N(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?c.skull(30):t.kind==="saved"?c.shield(30):c.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${f(I(t,e.players))}</p></div>`}function ua(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${c.search(18)}
    <span>Your investigation: <strong>${f(R(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function ha(e){const t=e.me.host;return`<div class="panel">
    ${fa(e)}
    ${ua(e)}
    <h3>Discuss</h3>
    <p class="muted">${e.me.alive||e.me.role==="moderator"?"Who is lying? Voting opens when time is up.":"Listen only. The living decide."}</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Vote now</button>':""}
  </div>`}function pa(e){const t=e.me,a=e.players.filter(d=>d.alive&&d.role!=="moderator"),o=e.votes.find(d=>d.actor===t.seat),s=new Map,r=new Map;for(const d of e.votes)d.target!==null&&(s.set(d.target,(s.get(d.target)??0)+1),r.set(d.target,[...r.get(d.target)??[],R(d.actor)]));const l=e.votes.filter(d=>d.target===null).map(d=>R(d.actor)),u=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${c.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${u?"Most votes is out. A tie saves everyone.":"Watching the vote."}</p>
    ${re(e,a,o?o.target:null,{action:"act",label:"Vote for a player",counts:s,marks:r,disabled:!u,lockSelf:!0})}
    <div class="skip-row">
      ${u?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${c.skip()} Skip vote</button>`:""}
      ${l.length?`<span class="muted">Skipped: ${l.map(f).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function ma(e){var s;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?T[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?c.sun(40):c.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(r=>r.role!=="moderator").map(r=>`
        <li class="person${r.alive?"":" dead"}${r.seat===e.me.seat?" me":""}">${J(r)}<span class="pname">${f(r.name)}${r.seat===e.me.seat?" <em>(you)</em>":""}${r.host?`<span class="host-mark" title="Host" aria-label="Host">${c.crown(13)}</span>`:""}</span>${je(r.role)}${qe(e,r)}</li>`).join("")}
    </ul>
    <div class="row over-actions">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${f(((s=e.players.find(r=>r.host))==null?void 0:s.name)??"the host")}…</p>`}
      ${vt()}
    </div>
  </div>`}function ya(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${j.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=B||e.phase==="over";return`<div class="card role-card r-${t}${a?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${a}">
      <span class="role-face">${a?j[t](26):c.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${a?T[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${a?`<p class="muted small">${T[t].blurb}</p>
      ${ut(e,"small partners")}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function ba(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${J(o)}<span class="pname">${f(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}${o.host?`<span class="host-mark" title="Host" aria-label="Host">${c.crown(13)}</span>`:""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?je(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" role="img" aria-label="${o.online?"Online":"Away"}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out" role="img" aria-label="Eliminated">${c.skull(14)}</span>`}
          ${qe(e,o)}
        </li>`).join("")}
    </ul>
  </div>`}function ga(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${f(I(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function va(e){if(e.phase==="over")return Ke(e);if(e.phase!=="night")return"";const t=N(e.log.filter(a=>a.round===e.round-1&&(a.kind==="lynch"||a.kind==="novote")));return`${t?`${I(t,e.players)} `:""}Night falls.`}function ka(e){const t=e.me;if(e.phase==="over")return[];if(t.role==="moderator"){const o=e.phase==="night"?{icon:c.hourglass(16),text:"Wait for picks"}:e.phase==="day"?{icon:c.chat(16),text:"Run the talk"}:{icon:c.ballot(16),text:"Close the vote"};return[{icon:c.speaker(16),text:"Read aloud"},o]}if(!t.alive)return[{icon:c.skull(16),text:"You’re out",tone:"out"},{icon:c.muted(16),text:"Stay silent",tone:"hush"},{icon:c.eye(16),text:"Just watch"}];if(e.phase==="night"){const o=t.role==="mafia"||t.role==="doctor"||t.role==="detective",s=e.actions.some(r=>r.actor===t.seat);return[o?s?{icon:c.hourglass(16),text:"Wait for dawn"}:{icon:c.eye(16),text:"Pick secretly"}:{icon:c.moon(16),text:"Eyes closed"},{icon:c.muted(16),text:"Stay silent",tone:"hush"}]}return e.phase==="day"?[{icon:c.chat(16),text:"Discuss"},{icon:c.search(16),text:"Find the Mafia"}]:[e.votes.some(o=>o.actor===t.seat)?{icon:c.hourglass(16),text:"Voted · wait"}:{icon:c.ballot(16),text:"Vote now"},{icon:c.skip(16),text:"Tie = no one out"}]}function $a(e){const t=ka(e);return t.length?`<ul class="cues" aria-label="What to do now">${t.map(a=>`<li class="cue${a.tone?` ${a.tone}`:""}">${a.icon}<span>${a.text}</span></li>`).join("")}</ul>`:""}function Ma(e){const t=ia(e),a=e.phase!=="over"&&e.deadline,o=it(),s=e.me.role==="moderator"?Ke(e):va(e),r=e.phase==="night"?da(e):e.phase==="day"?ha(e):e.phase==="vote"?pa(e):ma(e);return`
    <div class="room-tools" role="group" aria-label="Room sharing">
      <button type="button" class="btn tiny ghost" data-action="copy-code" aria-label="Copy room code ${f(e.code)}">
        Room <strong class="room-code">${f(e.code)}</strong>${c.copy(16)}
      </button>
      <button type="button" class="btn tiny" data-action="share">${c.share()} Share</button>
    </div>
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock${lt(o)?" urgent":""}"><span id="timer">${dt(o)}</span></span>`:""}
          </div>
          ${a?`<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${ct(e,o)})"></span></div>`:""}
          ${$a(e)}
          ${s?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${f(s)}</p>`:""}
        </div>
        ${r}
      </div>
      <aside class="side-col">
        ${ya(e)}
        ${e.phase==="over"?"":ba(e)}
        ${ga(e)}
      </aside>
    </section>`}function wa(e){if(!e)return h?`loading:${y}`:JSON.stringify(["home",ae,G,Object.keys($.rooms)]);const{now:t,...a}=e;return JSON.stringify([a,B,C,O,M])}function k(){var o,s;Jt(),document.body.dataset.phase=(n==null?void 0:n.phase)??(h?"loading":"home");const e=wa(n);if(e===Me)return;Me=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(p.innerHTML=n?n.phase==="lobby"?la(n):Ma(n):h?`<div class="loading-screen"><span class="spinner"></span>${ot?"Rejoining":"Opening"} your room…</div>`:na(),Re=!1,a&&((s=p.querySelector(a))==null||s.focus({preventScroll:!0})),!n&&!h){const r=p.querySelector(ae==="join"&&!G?"#code":"#name");r&&matchMedia("(hover: hover)").matches&&r.focus({preventScroll:!0})}}p.addEventListener("click",e=>{var l,u,d,x,i,A,He;const t=e.target.closest("[data-tab]");if(t){const m=(l=p.querySelector("#name"))==null?void 0:l.value,_=(u=p.querySelector("#code"))==null?void 0:u.value;m!==void 0&&($.name=m.slice(0,16)),_!==void 0&&(G=_),ae=t.dataset.tab==="join"?"join":"host",k();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled)return;if(a.dataset.action==="rejoin"&&!h){const m=a.dataset.code??"";$.rooms[m]&&Q(m,$.rooms[m],!0);return}if(!n||!h)return;const o=Number(a.dataset.seat),s=h,r=m=>{const{phase:_,round:Z}=n;S(()=>w.act(s,m,_,Z),a,Mt=>z(Mt,!0))};switch(a.dataset.action){case"act":if(n.phase==="vote"&&o===n.me.seat)return;r(o);break;case"skip":r(null);break;case"start":S(()=>w.host(s,"start"),a,m=>z(m,!0));break;case"advance":{const{phase:m,round:_}=n;S(()=>w.host(s,"advance",{phase:m,round:_}),a,Z=>{z(Z,!0),b("host_action","advance")});break}case"rematch":S(()=>w.host(s,"rematch"),a,m=>{z(m,!0),b("host_action","rematch")});break;case"kick":S(()=>w.host(s,"kick",{seat:o}),a,m=>{z(m,!0),b("host_action","kick")});break;case"offer-host":C=o,k(),(d=p.querySelector(`[data-action="transfer"][data-seat="${o}"]`))==null||d.focus();break;case"cancel-transfer":C=null,k(),(x=p.querySelector(`[data-action="offer-host"][data-seat="${o}"]`))==null||x.focus();break;case"transfer":{const m=R(o),_=n.moderated?"moderator":"host";C=null,S(()=>w.host(s,"transfer",{seat:o}),a,Z=>{z(Z,!0),b("host_action","transfer"),q(`${m} is now the ${_}.`)});break}case"day":{const m=Number(a.dataset.value);S(()=>w.host(s,"settings",{day:m}),a,_=>{z(_,!0),b("setting","day",m)});break}case"mafia":{const m=Number(a.dataset.value);S(()=>w.host(s,"settings",{mafia:m}),a,_=>{z(_,!0),b("setting","mafia",m)});break}case"avatar-menu":M=!M,M&&b("avatar_picker"),Re=M,k(),M&&((i=p.querySelector('.av-opt[aria-pressed="true"]'))==null||i.focus({preventScroll:!0}));break;case"avatar":sa(H(Number(a.dataset.value)));break;case"toggle-role":B=!B,k();break;case"share":xa(n.code);break;case"copy-code":$t(n.code,"Room code copied");break;case"leave":O=!0,k(),(A=p.querySelector('[data-action="confirm-leave"]'))==null||A.focus();break;case"cancel-leave":O=!1,k(),(He=p.querySelector('[data-action="leave"]'))==null||He.focus();break;case"confirm-leave":S(()=>w.leave(s),a,()=>{b("room_left"),v==null||v.ping(),Ne("You left the room.")});break}});document.addEventListener("click",e=>{var t,a;M&&!((a=(t=e.target).closest)!=null&&a.call(t,".av-wrap"))&&yt(!1)});function kt(e){const t=e==null?void 0:e.closest(".av-opt"),a=p.querySelector(".av-caption");if(!t||!a)return;const o=a.querySelector("strong"),s=a.querySelector("small");o&&(o.textContent=t.dataset.name??""),s&&(s.textContent=t.dataset.tagline??"")}p.addEventListener("pointerover",e=>kt(e.target));p.addEventListener("focusin",e=>kt(e.target));p.addEventListener("keydown",e=>{var a,o;if(e.key==="Escape"&&M){yt(!0);return}if(e.key==="Escape"&&O){O=!1,k(),(a=p.querySelector('[data-action="leave"]'))==null||a.focus();return}if(e.key!=="Escape"||C===null)return;const t=C;C=null,k(),(o=p.querySelector(`[data-action="offer-host"][data-seat="${t}"]`))==null||o.focus()});p.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&n&&h){const a=h,o=t.checked;S(()=>w.host(a,"settings",{reveal:o}),void 0,s=>{z(s,!0),b("setting","reveal",Number(o))})}});p.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});p.addEventListener("submit",e=>{var r,l,u,d,x;e.preventDefault();const t=e.target,a=(((r=t.querySelector("#name"))==null?void 0:r.value)??"").trim(),o=(((l=t.querySelector("#code"))==null?void 0:l.value)??"").trim().toUpperCase(),s=t.querySelector('button[type="submit"]');if(!a){q("Enter your name first."),(u=t.querySelector("#name"))==null||u.focus();return}if($.name=a.slice(0,16),ue(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){q("Room codes are 5 letters."),(d=t.querySelector("#code"))==null||d.focus();return}if($.rooms[o]){Q(o,$.rooms[o],!0);return}b("room_join_attempt"),S(async()=>{const i=await w.join(o,a);return Ce(i.code,i.token),b("room_joined"),i},s,i=>{Q(i.code,i.token)})}else{const i=((x=t.querySelector('input[name="mode"]:checked'))==null?void 0:x.value)==="moderator";b("room_create_attempt",i?"moderator":"app"),S(async()=>{const A=await w.create(a,i);return Ce(A.code,A.token),b("room_created",i?"moderator":"app"),A},s,A=>{Q(A.code,A.token)})}});async function $t(e,t){const a=y,o=await wt(e);a===y&&q(o?t:`Couldn't copy automatically: ${e}`)}async function xa(e){const t=y,a=ta(e),o=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:o,url:a});return}catch(s){if(s&&typeof s=="object"&&"name"in s&&s.name==="AbortError")return}t===y&&await $t(a,"Invite link copied")}he();(window.requestIdleCallback??(e=>{setTimeout(e,200)}))(()=>zt());const Ae=at(),Ue=Ae?$.rooms[Ae]:null;Ue?Q(Ae,Ue,!0):k();
