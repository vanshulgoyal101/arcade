(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function a(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(s){if(s.ep)return;s.ep=!0;const r=a(s);fetch(s.href,r)}})();function m(e,t="",a=0){var o;(o=window.arcadeTrack)==null||o.call(window,e,t,a)}const lt="https://tmngedsmgcgbkbkmsnsw.supabase.co",it="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",dt="/assets/vendor/supabase.js",Pe={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",slow_down:"Too many wrong codes. Wait a few minutes and try again.",removed:"The host removed you from this room.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first.",bad_avatar:"That avatar is not available."};class H extends Error{constructor(t){super(Pe[t]??"Connection problem. Check your internet and try again."),this.code=t}}let ce=null;function X(){return ce??(ce=import(dt).then(e=>e.createClient(lt,it,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw ce=null,e})),ce}function ft(){X().catch(()=>{})}async function O(e,t){let a;try{a=await(await X()).rpc(e,t)}catch{throw new H("network")}if(a.error){const o=Object.keys(Pe).find(s=>{var r,l;return(l=(r=a.error)==null?void 0:r.message)==null?void 0:l.includes(s)})??"network";throw new H(o)}return a.data}const k={create:(e,t)=>O("mafia_create",{p_name:e,p_moderated:t}),join:async(e,t)=>{const a=await O("mafia_join",{p_code:e,p_name:t});if("error"in a)throw new H(a.error);return a},state:e=>O("mafia_state",{p_token:e}),act:(e,t,a,o)=>O("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>O("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>O("mafia_leave",{p_token:e}),avatar:(e,t)=>O("mafia_avatar",{p_token:e,p_avatar:t})};async function ht(e,t){let a=!1,o=!1,s=null;try{s=(await X()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),s.on("broadcast",{event:"sync"},()=>t()),s.subscribe(l=>{a=l==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var r,l;a&&!o&&((l=s==null?void 0:(r=s.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||l.call(r,()=>{}))},close(){o=!0,a=!1,s&&X().then(r=>r.removeChannel(s)).catch(()=>{})}}}const ut=(e,t)=>t?`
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
  <path d="M22 26c1.3.8 2.7.8 4 0" fill="none" stroke="#9b5360" stroke-width="1.2" stroke-linecap="round"/>`,pt=(e,t)=>`
  ${t?"":`<circle cx="13.6" cy="24" r="1.9" fill="${e}"/><circle cx="34.4" cy="24" r="1.9" fill="${e}"/>`}
  <ellipse cx="24" cy="23" rx="10.5" ry="10" fill="${e}" stroke="#18131d" stroke-opacity=".25" stroke-width=".7"/>
  <ellipse cx="20" cy="23.4" rx="1.75" ry="2.25" fill="#1d1622"/><ellipse cx="28" cy="23.4" rx="1.75" ry="2.25" fill="#1d1622"/>
  <circle cx="20.6" cy="22.5" r=".75" fill="#fff"/><circle cx="28.6" cy="22.5" r=".75" fill="#fff"/>
  <circle cx="19.5" cy="24.4" r=".35" fill="#fff" opacity=".8"/><circle cx="27.5" cy="24.4" r=".35" fill="#fff" opacity=".8"/>
  ${t?'<path d="M18.4 21.6l-1-.8M18.9 21.1l-.6-1M29.6 21.6l1-.8M29.1 21.1l.6-1" stroke="#1d1622" stroke-width=".7" stroke-linecap="round"/>':""}
  <ellipse cx="17.2" cy="26.4" rx="1.9" ry="1.1" fill="#ff6f8e" opacity=".42"/><ellipse cx="30.8" cy="26.4" rx="1.9" ry="1.1" fill="#ff6f8e" opacity=".42"/>
  <path d="M22.7 26.9q1.3 1.3 2.6 0" fill="none" stroke="#7a3b48" stroke-width=".9" stroke-linecap="round"/>`,R=e=>`<path d="M13 41c1-5.5 5-8.5 11-8.5s10 3 11 8.5c-3 2.7-7 4-11 4s-8-1.3-11-4z" fill="${e}"/>`,mt={name:"Little Don",cute:"boy",tagline:"Makes offers you can’t refuse. Usually cookies.",colors:["#3a2a4a","#f6c9a8","#ff6b81"],back:`${R("#26212f")}<path d="M21.5 32.6l2.5 4 2.5-4z" fill="#f3f0e8"/>`,accessory:`
    <path d="M16 15.2c0-5.2 3-7.8 8-7.8s8 2.6 8 7.8z" fill="#2a2433"/><path d="M16.2 13h15.6v2H16.2z" fill="#ff6b81"/>
    <path d="M10.8 15.6c4-2.2 22.4-2.2 26.4 0-3 1.8-23.4 1.8-26.4 0z" fill="#1e1a26"/>
    <path d="M21 34.2l3 1.5 3-1.5v3l-3-1.5-3 1.5z" fill="#ff6b81"/>`},yt={name:"Doc Dimples",cute:"boy",tagline:"Saves you, then blushes about it",colors:["#123c3f","#e8b48f","#4fe0c4"],back:`${R("#2aa38c")}<path d="M21 32.8l3 3.4 3-3.4" fill="none" stroke="#bff5e8" stroke-width="1"/>`,accessory:`
    <path d="M13.6 21c-.6-6.4 4-10.4 10.4-10.4s11 4 10.4 10.4c-2.2-3-5.2-4.6-8.4-4.4-1.2 1.6-3.4 2.4-5.4 2-2.4-.4-5 .4-7 2.4z" fill="#5a3a28"/>
    <path d="M14.4 16.4c3-2.4 16.2-2.4 19.2 0" fill="none" stroke="#cfd8dc" stroke-width="1.3"/>
    <circle cx="24" cy="13.6" r="3" fill="#e6eef0" stroke="#9fb4ba" stroke-width=".8"/><circle cx="24" cy="13.6" r="1" fill="#9fb4ba"/>
    <path d="M19.5 33.6c0 3.6 1.8 5 4.5 5s4.5-1.4 4.5-5" fill="none" stroke="#dfe7ea" stroke-width="1.1"/><circle cx="24" cy="38.8" r="1.3" fill="#dfe7ea"/>`},gt={name:"Sleuth Jr.",cute:"boy",tagline:"Has a magnifier and a hunch",colors:["#3d3020","#f3c7a0","#ffc861"],back:R("#8a6a3e"),accessory:`
    <path d="M13.4 19c0-7.4 4.6-11 10.6-11s10.6 3.6 10.6 11z" fill="#a77b45"/>
    <path d="M18 10v8.6M24 8v10.6M30 10v8.6M14 15h20" stroke="#7c5a30" stroke-width=".8"/>
    <path d="M13.5 18.6l-1.2 5.2 2.8-.8zM34.5 18.6l1.2 5.2-2.8-.8z" fill="#8f6739"/>
    <path d="M17 18.4c4 1.4 10 1.4 14 0l-.6 1.8c-4.2 1-8.6 1-12.8 0z" fill="#7c5a30"/>
    <circle cx="35.2" cy="32" r="3.2" fill="#cdeaff" fill-opacity=".45" stroke="#ffc861" stroke-width="1.4"/><path d="M32.9 34.4l-2.6 3" stroke="#ffc861" stroke-width="1.8" stroke-linecap="round"/>`},bt={name:"Baker Bo",cute:"boy",tagline:"Feeds the whole town. Hides nothing… probably.",colors:["#4a2a1d","#c98d6a","#ffd2a6"],back:`${R("#e2894f")}<path d="M18.5 34.5c1.5-1.3 3.4-2 5.5-2s4 .7 5.5 2V45h-11z" fill="#f4efe6"/>`,accessory:`
    <path d="M13.6 22.4c0-3 .6-4.8 2.2-6v6.6zM34.4 22.4c0-3-.6-4.8-2.2-6v6.6z" fill="#2b1d16"/>
    <path d="M15.2 14.4c-3.4-1-3.2-6.2 1-6.6 1-3.6 6-4.2 7.8-1.6 2-2.6 7-2 7.9 1.6 4.2.4 4.4 5.6 1 6.6z" fill="#fff"/>
    <path d="M15.6 13.4h16.8v3.4H15.6z" fill="#f1ece4" stroke="#e0d8cc" stroke-width=".5"/>
    <circle cx="30.6" cy="27.6" r=".9" fill="#fff" opacity=".7"/>`},vt={name:"Bubbles",cute:"girl",tagline:"Pops alibis like bubblegum",colors:["#4a1f45","#f7cfb5","#ff8ad8"],back:`${R("#7a5cff")}<circle cx="11.6" cy="22" r="4.6" fill="#ff7ac6"/><circle cx="36.4" cy="22" r="4.6" fill="#ff7ac6"/>
    <path d="M13 25c-1-9.4 4-15 11-15s12 5.6 11 15z" fill="#ff7ac6"/>`,accessory:`
    <path d="M13.6 21c0-6.2 4.4-10.6 10.4-10.6S34.4 14.8 34.4 21c-2.4-2.6-5-3.8-7.8-3.6L24 19.4l-2.6-2c-2.8-.2-5.4 1-7.8 3.6z" fill="#ff7ac6"/>
    <circle cx="14.4" cy="19.4" r="1.5" fill="#ffe066"/><circle cx="33.6" cy="19.4" r="1.5" fill="#ffe066"/>
    <circle cx="26.4" cy="28.6" r="3" fill="#ffb3e6" fill-opacity=".92"/><path d="M25 27.4a1.6 1.6 0 0 1 1.4-.8" stroke="#fff" stroke-width=".7" stroke-linecap="round" fill="none"/>`},kt={name:"Mochi",cute:"girl",tagline:"Sweet, soft and suspiciously quiet",colors:["#1f3348","#f9dcc4","#ffb7c5"],back:`${R("#ffb7c5")}<path d="M21 32.8l3 3.6 3-3.6" fill="none" stroke="#fff" stroke-width="1.1"/>
    <circle cx="24" cy="8.8" r="4.3" fill="#2a2230"/><path d="M12.6 27.5c-1-11 4-17.3 11.4-17.3s12.4 6.3 11.4 17.3z" fill="#2a2230"/>`,accessory:`
    <path d="M13.5 20.6c0-6.6 4.3-10.4 10.5-10.4s10.5 3.8 10.5 10.4c-3.4-1.2-7-1.7-10.5-1.7s-7.1.5-10.5 1.7z" fill="#2a2230"/>
    <g fill="#ffc2d1"><circle cx="31" cy="9.2" r="1.4"/><circle cx="32.7" cy="10.5" r="1.4"/><circle cx="32" cy="12.4" r="1.4"/><circle cx="30" cy="12.4" r="1.4"/><circle cx="29.3" cy="10.5" r="1.4"/></g>
    <circle cx="31" cy="10.9" r=".8" fill="#ffd95a"/>`},$t={name:"Pixie",cute:"girl",tagline:"Sprinkles chaos, denies everything",colors:["#2c2450","#f2c6a6","#b69cff"],back:`${R("#2fd3b0")}<path d="M12.6 28c-1.4-11 3.4-18 11.4-18s12.8 7 11.4 18c-1.5 1-3.5 1-4.5 0l.2-8H16.9l.2 8c-1 1-3 1-4.5 0z" fill="#9d7bff"/>`,accessory:`
    <path d="M13.5 21c.5-7 4.5-11 10.5-11s10 4 10.5 10c-4-.3-8-2-10.5-4.8-2 2.8-6 5.3-10.5 5.8z" fill="#9d7bff"/>
    <path d="M31 12l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" fill="#ffe066"/>
    <circle cx="17" cy="31" r=".6" fill="#ffe066"/><circle cx="33" cy="30" r=".5" fill="#fff"/>`},Mt={name:"Sunny",cute:"girl",tagline:"Too cheerful to be guilty. Right?",colors:["#4a3412","#f5c9a5","#ffd166"],back:`${R("#ffd166")}<g fill="#d9622b"><circle cx="14" cy="18" r="4"/><circle cx="18" cy="12.6" r="4.3"/><circle cx="24" cy="10.6" r="4.5"/>
    <circle cx="30" cy="12.6" r="4.3"/><circle cx="34" cy="18" r="4"/><circle cx="13" cy="24.5" r="3.6"/><circle cx="35" cy="24.5" r="3.6"/></g>`,accessory:`
    <g fill="#d9622b"><circle cx="18.6" cy="15.4" r="3"/><circle cx="24" cy="14.2" r="3.2"/><circle cx="29.4" cy="15.4" r="3"/></g>
    <path d="M31.5 10.6l-4-2.2v4.4zM31.5 10.6l4-2.2v4.4z" fill="#ff5d8f"/><circle cx="31.5" cy="10.6" r="1.1" fill="#ff86a8"/>`},ee=[{name:"Crimson Don",tagline:"Deals in favors, never receipts",colors:["#591c2d","#f4c095","#e7485f"],accessory:`
      <path d="M13 14h22l-3-4H18z" fill="#17131d"/><path d="M18 10l2-6h10l2 6" fill="#24202d"/>
      <path d="M14 37c1-6 5-9 10-9s9 3 10 9" fill="#17131d"/><path d="M22 29l2 3 2-3 2 8h-8z" fill="#f3f0e8"/>
      <path d="M28 17l-2 8" stroke="#c73f55" stroke-width="1.2"/>`},Mt,{name:"Neon Hacker",tagline:"Owns every camera in the city",colors:["#083f4f","#c98c76","#28e0cf"],accessory:`
      <path d="M15 16c1-8 4-11 9-11s8 3 9 11l-5-5-10 4z" fill="#10242c"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#0c303a"/>
      <rect x="18" y="18" width="12" height="5" rx="2" fill="#132f39" stroke="#28e0cf"/>
      <path d="M20 20.5h3m2 0h3" stroke="#73fff3" stroke-width="1.2"/><path d="M32 17v9" stroke="#28e0cf"/>`},{name:"Golden Boss",tagline:"Built an empire before breakfast",colors:["#5b4110","#8e513e","#f3bd38"],accessory:`
      <path d="M17 11l2-7 5 4 5-4 2 7z" fill="#f3bd38" stroke="#ffe59a"/>
      <path d="M16 37c1-7 4-10 8-10s7 3 8 10" fill="#6d4811"/><path d="M22 28h4l-2 6z" fill="#f3bd38"/>
      <path d="M19 18c1-1 2-1 3 0m4 0c1-1 2-1 3 0" stroke="#3b241d" stroke-width="1.3"/>
      <path d="M20 25c2 2 6 2 8 0-1 4-7 4-8 0z" fill="#40251e"/>`},mt,{name:"Card Shark",tagline:"Always knows the river card",colors:["#174738","#b86f4f","#50d890"],accessory:`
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
      <path d="M20 29l4 4 4-4" fill="none" stroke="#6cddff"/>`},yt,{name:"Clockwork Gent",tagline:"Every betrayal arrives on time",colors:["#4b351b","#e1aa7d","#d99b3d"],accessory:`
      <path d="M14 14h20l-4-4H18z" fill="#3b2919"/><path d="M19 10V4h10v6" fill="#49331d"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4a321d"/><path d="M22 29l2 3 2-3" fill="none" stroke="#e0a643"/>
      <circle cx="28" cy="20" r="3" fill="none" stroke="#e0a643" stroke-width="1.2"/><path d="M31 20h3v7" fill="none" stroke="#e0a643"/>
      <path d="M20 25c1-2 3-1 4 0 1-1 3-2 4 0-2 0-3 2-4 1-1 1-2-1-4-1z" fill="#4a2d21"/>`},{name:"Scarlet Rose",lips:"#d3243f",tagline:"Beautiful things still have thorns",colors:["#511c2f","#b76e58","#ec4266"],accessory:`
      <path d="M13 14h22l-4-5H17z" fill="#28141e"/><path d="M18 9c2-6 10-7 13 0" fill="#321824"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#571c31"/>
      <circle cx="31" cy="9" r="3" fill="#ec4266"/><path d="M31 8c-3-4-5 0-2 2-1 3 3 4 4 1 3 1 4-3 1-4-1-3-4-2-3 1z" fill="#ec4266"/>
      <path d="M18 21h4m4 0h4" stroke="#36151f" stroke-width="2"/><path d="M24 29v8" stroke="#ec4266"/>`},gt,{name:"The Wildcard",tagline:"Even the Mafia avoids this one",colors:["#45245d","#f0d7b4","#d260e8"],accessory:`
      <path d="M14 13l3-9 7 6 7-6 3 9-5-2-5 3-5-3z" fill="#743a92"/>
      <circle cx="17" cy="4" r="2" fill="#f0c84b"/><circle cx="31" cy="4" r="2" fill="#55dfbf"/>
      <path d="M15 37c1-6 4-9 9-9s8 3 9 9" fill="#4e2866"/>
      <path d="M18 18l5 1-3 4zm12 0l-5 1 3 4z" fill="#442052"/>
      <path d="M20 25c2 4 6 4 8 0-1 6-7 6-8 0z" fill="#df3f68"/>`},bt,{name:"Lady Luck",tagline:"Rolls sevens on purpose",colors:["#4a3410","#f1c39b","#f6c445"],lips:"#d0435a",back:`
      <path d="M13 34c-2-6 0-9-1-15 0-9 5-14 12-14s12 5 12 14c-1 6 1 9-1 15-2 2-5 2-7 0V18H21v16c-2 2-6 2-8 0z" fill="#c7782f"/>
      <path d="M14 42c1-7 5-11 10-11s9 4 10 11" fill="#2b1f0d"/><path d="M21 31l3 5 3-5" fill="none" stroke="#f6c445" stroke-width="1.2"/>`,accessory:`
      <path d="M17 18c0-8 3-11 7-11 4 0 7 3 7 9-3-4-8-5-14 2z" fill="#d8893a"/>
      <rect x="14.6" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="16.3" cy="24.9" r=".6" fill="#1b1b1b"/>
      <rect x="30" y="23.2" width="3.4" height="3.4" rx=".7" fill="#fffaf0"/><circle cx="31.7" cy="24.9" r=".6" fill="#1b1b1b"/>`},vt,{name:"Jazz Singer",tagline:"Her ballads hide the codes",colors:["#1d2a4f","#8a5638","#7fb2ff"],lips:"#c23a55",back:`
      <path d="M15 25c-2-11 2-18 9-18s11 7 9 18z" fill="#1a1210"/>
      <path d="M14 42c0-7 3-11 10-11s10 4 10 11" fill="#3e5fb0"/>
      <g fill="#f4f1e8"><circle cx="20" cy="32" r=".8"/><circle cx="22" cy="32.9" r=".8"/><circle cx="24" cy="33.2" r=".8"/><circle cx="26" cy="32.9" r=".8"/><circle cx="28" cy="32" r=".8"/></g>`,accessory:`
      <path d="M17 15.5c2-4.5 5-6.5 8-6.5 3 0 5 2 6 5-2-1-3-2-5-1-2 1-3 3-6 3-1 0-2 0-3-.5z" fill="#2a1d18"/>
      <circle cx="30.6" cy="12" r="2.4" fill="#7fb2ff"/><circle cx="30.6" cy="12" r=".9" fill="#fff"/>
      <g transform="rotate(18 35 29)"><rect x="33.8" y="26" width="2.4" height="7" rx="1.2" fill="#c9ced8"/><circle cx="35" cy="25.3" r="2" fill="#5b6270"/></g>`},kt,{name:"The Countess",tagline:"Old money, older grudges",colors:["#3f1020","#e8b08f","#d9a441"],lips:"#8f1730",back:`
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
      <circle cx="34.5" cy="34" r="3.3" fill="#9fd4ff" opacity=".85"/><path d="M33.4 32.8a1.6 1.6 0 0 1 1.6-.8" stroke="#fff" stroke-width=".7" fill="none"/>`},$t,{name:"Noir Detective",tagline:"Follows every lie to its door",colors:["#2d2a22","#efc5a5","#d8b56a"],lips:"#b8444f",back:`
      <path d="M13 34c-1-8 0-12-1-16 0-8 5-12 12-12s12 4 12 12c-1 4 0 8-1 16h-6V18H20v16z" fill="#8a3b1f"/>
      <path d="M14 42c1-7 4-11 10-11s9 4 10 11" fill="#8a6d3f"/><path d="M24 31l-4 7M24 31l4 7" stroke="#5e4a29" stroke-width="1.3"/>`,accessory:`
      <path d="M14 13c2-4 7-6 12-5.5 4 .2 7 2 9 4.5-6 1-14 1.3-21 1z" fill="#2b2620"/><path d="M16.5 12.3c5 .6 11 .5 16-.3" stroke="#d8b56a" stroke-width="1"/>
      <path d="M17 17c1-3 3-4.4 6-4.4" fill="none" stroke="#9c4524" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="34.4" cy="30.5" r="3" fill="#cfe7f5" fill-opacity=".35" stroke="#d8b56a" stroke-width="1.2"/><path d="M32.3 32.6l-2.8 3.8" stroke="#d8b56a" stroke-width="1.6" stroke-linecap="round"/>`}],wt=ee.length,St=[5,17,1,16,10,19,3,18,13,23,4,20,15,2,6,21,7,22,8,24,9,11,12,14],le=e=>{var t;return((t=ee[e-1])==null?void 0:t.name)??"Unknown"},Ce=e=>{var t;return((t=ee[e-1])==null?void 0:t.tagline)??""};function Ye(e){const t=ee[e-1];if(!t)return"";const[a,o,s]=t.colors;return`<svg class="avatar-art" viewBox="2 2 44 44" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="23" fill="${a}"/>
    <circle cx="16" cy="13" r="13" fill="${s}" opacity=".13"/>
    <path d="M8 35c8 5 24 6 33-3" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="5"/>
    <circle cx="24" cy="24" r="22.25" fill="none" stroke="${s}" stroke-opacity=".45" stroke-width="1.5"/>
    ${t.back??""}
    ${t.cute?pt(o,t.cute==="girl"):ut(o,t.lips)}
    ${t.accessory}
  </svg>`}const g=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,d={mask:(e=20)=>g('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>g('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>g('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>g('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>g('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>g('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>g('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>g('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>g('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>g('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>g('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>g('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>g('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>g('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>g('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),skip:(e=18)=>g('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},q={mafia:d.mask,doctor:d.shield,detective:d.search,villager:d.person,moderator:d.eye},_={mafia:{name:"Mafia",team:"mafia",blurb:"Pick a victim each night with your partners. Blend in by day.",short:"Strikes at night"},doctor:{name:"Doctor",team:"town",blurb:"Protect one player each night, even yourself. Never the same one twice in a row.",short:"Saves a life"},detective:{name:"Detective",team:"town",blurb:"Check one player each night to learn if they are Mafia.",short:"Finds the truth"},villager:{name:"Villager",team:"town",blurb:"No night power. Find the Mafia and vote them out.",short:"Votes them out"},moderator:{name:"Moderator",team:"none",blurb:"You run the game and see every role. Read the script aloud.",short:"Runs the game"}},C=e=>e[e.length-1],xt=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},Ee=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function Y(e,t){const a=xt(t,e.seat),o=e.role&&e.role in _?_[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${Ee(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${Ee(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function De(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=C(t.filter(s=>s.kind==="lynch"||s.kind==="novote"));return`${a&&e.round>1?`${Y(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=C(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?Y(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=C(e.log.filter(r=>r.kind==="lynch"||r.kind==="death")),o=e.log.find(r=>r.kind==="win");return`${a&&a.round===e.round?`${Y(a,e.players)} `:""}${o?Y(o,e.players):""}`.trim()}default:return""}}const _t=["night-first","night","morning-death","morning-saved","morning-quiet","discuss","vote","lynch","novote","role-mafia","role-doctor","role-detective","role-villager","town-wins","mafia-wins"],G=e=>e&&["mafia","doctor","detective","villager"].includes(e)?[`role-${e}`]:[];function Ve(e){const t=o=>C(e.log.filter(s=>s.round===o&&(s.kind==="lynch"||s.kind==="novote"))),a=o=>o?o.kind==="novote"?["novote"]:["lynch",...G(o.role)]:[];switch(e.phase){case"night":return e.round<=1?["night-first"]:[...a(t(e.round-1)),"night"];case"day":{const o=C(e.log.filter(r=>r.round===e.round&&["death","saved","quiet"].includes(r.kind)));return[...o?o.kind==="death"?["morning-death",...G(o.role)]:o.kind==="saved"?["morning-saved"]:["morning-quiet"]:[],"discuss"]}case"vote":return["vote"];case"over":{const o=C(e.log.filter(r=>r.round===e.round&&["death","lynch"].includes(r.kind)));return[...o?o.kind==="lynch"?["lynch",...G(o.role)]:["morning-death",...G(o.role)]:[],e.winner==="mafia"?"mafia-wins":"town-wins"]}default:return[]}}const Ie="mafia.voice";function te(e=!1){let t=null;try{t=localStorage.getItem(Ie)}catch{}return t?t==="on":!e}function zt(e){try{localStorage.setItem(Ie,e?"on":"off")}catch{}e||Se()}function ae(){return typeof Audio<"u"}const Me=e=>`/mafia/voice/${e}.m4a`;let A=null,Q=[],ie=!1,J=0,ue;function Ue(){return A||(A=new Audio,A.preload="auto",A.addEventListener("ended",()=>{const e=J;clearTimeout(ue),ue=setTimeout(()=>{e===J&&pe()},220)}),A.addEventListener("error",()=>pe())),A}function pe(){var o,s;const e=Q.shift();if(!e)return;const t=Ue();t.muted=!1,t.src=Me(e);const a=J;(s=(o=t.play())==null?void 0:o.catch)==null||s.call(o,()=>{a===J&&(Q=[])})}function we(){var t,a;if(ie||!ae())return;ie=!0;const e=Ue();e.paused&&(e.muted=!0,e.src=Me("role-mafia"),(a=(t=e.play())==null?void 0:t.then)==null||a.call(t,()=>{e.muted&&(e.pause(),e.muted=!1)},()=>{ie=!1,e.muted=!1}))}function Tt(){if(ae())for(const e of _t)try{fetch(Me(e),{priority:"low"}).catch(()=>{})}catch{}}function Se(){J++,clearTimeout(ue),Q=[],A&&(A.pause(),A.removeAttribute("src"))}function Fe(e,t=!1){!e.length||!ae()||!te(t)||(Se(),Q=[...e],pe())}const Be="mafia.v1",K=4,At=12,j=e=>typeof e=="number"&&Number.isInteger(e)&&e>=1&&e<=wt?e:null;function Lt(){try{const e=JSON.parse(localStorage.getItem(Be)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t,avatar:j(e.avatar)}}catch{return{name:"",rooms:{},avatar:null}}}const v=Lt(),oe=()=>{try{localStorage.setItem(Be,JSON.stringify(v))}catch{}},h=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),Ke=location.hostname==="mafia.vanshul.com",Ct=Ke||location.hostname==="games.vanshul.com",Et=Ke?"https://games.vanshul.com/":"/",se=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),I=document.querySelector("#app");I.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <a class="back" href="${Et}">← Arcade</a>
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
`;const u=I.querySelector("#screen"),de=I.querySelector("#toast"),P=I.querySelector("#voice"),E=I.querySelector("#reveal"),Nt=I.querySelector("#connection");let Ne=0;function N(e){de.textContent=e,de.classList.add("show"),clearTimeout(Ne),Ne=window.setTimeout(()=>de.classList.remove("show"),2800)}let n=null,p=null,y=null,B=0,qe=!1,me="",D=!1,ye=0,ge=null,x=null,b=!1,xe=!1,be="",re=se()?"join":"host",ve=!navigator.onLine;function Je(){Nt.hidden=!ve}function W(e){ve!==e&&(p&&m("connection",e?"lost":"restored"),ve=e,Je())}Je();addEventListener("offline",()=>W(!0));addEventListener("online",()=>{p?T():W(!1)});function _e(){const e=te(n==null?void 0:n.moderated);P.innerHTML=e?d.speaker():d.muted(),P.setAttribute("aria-pressed",String(e)),P.title=e?"Narrator voice on":"Narrator voice off",P.setAttribute("aria-label",P.title),P.hidden=!ae()}document.addEventListener("pointerdown",we,{capture:!0});document.addEventListener("keydown",we,{capture:!0});let He=!1;P.addEventListener("click",()=>{const e=!te(n==null?void 0:n.moderated);zt(e),m("setting","voice",Number(e)),_e(),N(e?"Narrator voice on":"Narrator voice off"),e&&n&&n.phase!=="lobby"&&(we(),Fe(Ve(n),n.moderated))});const We=e=>(e*67+12)%360,Ge=e=>{var t;return h(((t=[...e][0])==null?void 0:t.toUpperCase())??"?")},V=(e,t="")=>{const a=j(e.avatar);return a?`<span class="av custom${t}" aria-hidden="true">${Ye(a)}</span>`:`<span class="av${t}" style="--h:${We(e.seat)}" aria-hidden="true">${Ge(e.name)}</span>`};function qt(e,t){if(!("avatar"in e.me))return V(t);const a=j(t.avatar)??0,o=[0,...St],s=a?le(a):"Your initial",r=a?Ce(a):"Keep it classic";return`<span class="av-wrap">
    <button type="button" class="av-btn" data-action="avatar-menu" aria-haspopup="true" aria-expanded="${b}" aria-label="Change avatar" title="Change avatar">${V(t)}</button>
    ${b?`<span class="av-menu${xe?" fresh":""}" role="group" aria-label="Choose an avatar">
      ${o.map(l=>`<button type="button" class="av-opt" data-action="avatar" data-value="${l}" data-name="${l?le(l):"Your initial"}" data-tagline="${l?Ce(l):"Keep it classic"}" aria-pressed="${a===l}" aria-label="${l?le(l):"Your initial"}">${l?Ye(l):`<span class="av-letter" style="--h:${We(t.seat)}">${Ge(t.name)}</span>`}</button>`).join("")}
      <span class="av-caption" aria-hidden="true"><strong>${s}</strong><small>${r}</small></span>
    </span>`:""}
  </span>`}const ke=e=>e.me.host&&(!e.moderated||e.phase==="lobby"||e.phase==="over");function ze(e,t){if(!e.me.host)return"";if(t.seat===e.me.seat){const r=(ke(e)?1:0)+(e.phase==="lobby"?1:0);return'<span class="kick-slot" aria-hidden="true"></span>'.repeat(r)}const a=e.moderated?"moderator":"host";if(x===t.seat)return`<span class="confirm-host" role="group" aria-label="Make ${h(t.name)} the ${a}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${t.seat}">Make ${a}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${t.seat}" aria-label="Cancel">${d.close()}</button></span>`;const o=ke(e)?`<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${t.seat}" aria-label="Make ${h(t.name)} the ${a}" title="Make ${a}">${d.crown(16)}</button>`:"",s=e.phase==="lobby"?`<button type="button" class="kick" data-action="kick" data-seat="${t.seat}" aria-label="Remove ${h(t.name)}" title="Remove">${d.close()}</button>`:"";return o+s}const L=e=>{var t;return((t=n==null?void 0:n.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},Ze=(e,t)=>{const a=(e.settings[e.phase]??60)*1e3;return Math.max(0,Math.min(1,t/a)).toFixed(4)},Xe=e=>e>0&&e<=1e4,Qe=()=>n!=null&&n.deadline?Math.max(0,n.deadline-(Date.now()+B)):0,et=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},Ht=e=>e&&e in _?_[e].name:"Unknown",Te=e=>{var t;return e?`<span class="role-tag r-${h(e)}">${((t=q[e])==null?void 0:t.call(q,13))??""}${h(Ht(e))}</span>`:""},tt=e=>e.me.role==="mafia"?e.players.filter(t=>t.role==="mafia"&&t.seat!==e.me.seat):[],at=(e,t)=>{if(e.me.role!=="mafia")return"";const a=tt(e);if(!a.length)return`<p class="${t}">You are the only Mafia. Work alone.</p>`;const o=a.map(s=>`<strong>${h(s.name)}</strong>${s.alive?"":" <em>(out)</em>"}`).join(", ");return`<p class="${t}">Your partner${a.length>1?"s":""}: ${o}</p>`},ot=e=>Math.max(1,Math.min(4,Math.floor(e/3))),je=e=>Math.max(K,e*3),jt=e=>e>=10?3:e>=7?2:1,Rt=(e,t=0)=>Math.min(t||jt(e),ot(e));function Ot(e,t=0){if(e<K)return"";const a=Rt(e,t),o=e-a-2;return`${a} Mafia · 1 Doctor · 1 Detective · ${o} Villager${o===1?"":"s"}`}function Pt(e){return`${Ct?"https://mafia.vanshul.com/":`${location.origin}${location.pathname}`}?room=${e}`}function Ae(e){const t=e?`${location.pathname}?room=${e}`:location.pathname;try{history.replaceState(null,"",t)}catch{}}let Re=Promise.resolve();function M(e,t){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0,t.setAttribute("aria-busy","true"));const a=Re.then(()=>Yt(e,t));return Re=a.catch(()=>{}),a}async function Yt(e,t){t==null||t.classList.add("loading"),t&&(t.disabled=!0);try{return await e()}catch(a){const o=a instanceof H?a.code:"other",s=o==="room_not_found"?"room_missing":["slow_down","busy"].includes(o)?"rate_limit":o;m("error",["network","room_missing","room_full","rate_limit","phase_closed"].includes(s)?s:"other"),a instanceof H&&a.code==="not_in_room"?Le("You are no longer in that room."):N(a instanceof Error?a.message:"Something went wrong.");return}finally{t==null||t.classList.remove("loading"),t==null||t.removeAttribute("aria-busy"),t!=null&&t.isConnected&&(t.disabled=!1)}}function st(){if(clearTimeout(ye),!p)return;const t=document.visibilityState==="hidden"?15e3:y!=null&&y.connected?7e3:2500;ye=window.setTimeout(()=>{T()},t)}let F=null;function T(){if(!p)return Promise.resolve();if(F)return F;const e=p;return F=k.state(e).then(t=>{p===e&&(W(!1),S(t))}).catch(t=>{t instanceof H&&t.code==="not_in_room"&&p===e?Le((n==null?void 0:n.phase)==="lobby"?"You were removed from the room.":"That room has closed."):p===e&&W(!0)}).finally(()=>{F=null,st()}),F}function S(e,t=!1){const a=n,o=e.now-Date.now();if(B=!qe||o>B+5e3||o<B-1e3?o:Math.max(B,o),qe=!0,a&&e.version<a.version&&e.code===a.code)return;n=e,(!a||a.code!==e.code||a.phase!==e.phase||a.round!==e.round)&&m("phase",e.phase,Math.min(100,e.round)),(a==null?void 0:a.code)===e.code&&a.phase==="lobby"&&e.phase==="night"&&(m("game_start"),m("avatar_use","cast-v2",j(e.me.avatar)??0)),(a==null?void 0:a.code)===e.code&&a.phase!=="over"&&e.phase==="over"&&m("game_complete"),(!y||(a==null?void 0:a.channel)!==e.channel)&&(y==null||y.close(),y=null,ht(e.channel,()=>{T()}).then(r=>{(n==null?void 0:n.channel)===e.channel&&p?y=r:r.close()})),t&&(y==null||y.ping()),a&&a.code===e.code&&!a.me.host&&e.me.host&&N(e.moderated?"You are now the moderator.":"You are now the host."),b&&(e.phase!=="lobby"||(a==null?void 0:a.code)!==e.code)&&(b=!1),Dt(e),x!==null&&((a==null?void 0:a.code)!==e.code||!ke(e)||!e.players.some(r=>r.seat===x))&&(x=null),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&Oe(),e.phase!=="lobby"&&Fe(Ve(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&Oe(),e.deadline!==(a==null?void 0:a.deadline)&&(ge=null),!He&&te(e.moderated)&&(He=!0,Tt()),_e(),w()}function Dt(e){if(!p||!("avatar"in e.me)||be===e.code)return;be=e.code;const t=j(v.avatar);if(!t||j(e.me.avatar)===t)return;const a=p;k.avatar(a,t).then(o=>{p===a&&S(o,!0)}).catch(()=>{})}function Vt(e){var a;if(!n||!p||(v.avatar=e,oe(),b=!1,w(),(a=u.querySelector('[data-action="avatar-menu"]'))==null||a.focus({preventScroll:!0}),j(n.me.avatar)===e))return;const t=p;M(async()=>{S(await k.avatar(t,e),!0),m("avatar_select","cast-v2",e??0)})}function rt(e){var t;b&&(b=!1,w(),e&&((t=u.querySelector('[data-action="avatar-menu"]'))==null||t.focus({preventScroll:!0})))}function fe(e,t){v.rooms[e]=t,oe(),p=t,Ae(e),u.innerHTML='<div class="loading-screen"><span class="spinner"></span>Opening your room…</div>',T()}function Le(e){if(n)delete v.rooms[n.code];else for(const[t,a]of Object.entries(v.rooms))a===p&&delete v.rooms[t];oe(),y==null||y.close(),y=null,clearTimeout(ye),p=null,n=null,W(!1),me="",x=null,b=!1,be="",Se(),Ae(null),w(),e&&N(e)}setInterval(()=>{var o;if(!(n!=null&&n.deadline))return;const e=Qe(),t=u.querySelector("#timer"),a=u.querySelector("#timer-bar");t&&(t.textContent=et(e)),a&&(a.style.transform=`scaleX(${Ze(n,e)})`),(o=u.querySelector(".clock"))==null||o.classList.toggle("urgent",Xe(e)),e===0&&ge!==n.deadline&&(ge=n.deadline,setTimeout(()=>{T()},250+Math.random()*600))},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?T():(D=!1,E.hidden=!0,w(),st())});addEventListener("pageshow",()=>{T()});function Oe(){const e=n==null?void 0:n.me.role;if(!e)return;D=!1;const t=_[e];E.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${q[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${at(n,"partners")}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it secret."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,E.hidden=!1,E.querySelector("#reveal-ok").focus()}E.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===E)&&(E.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!E.hidden&&(E.hidden=!0)});function It(){const e=se(),t=h(v.name),a=re;return`
    <section class="home">
      <div class="hero">
        <p class="eyebrow">4–12 players · Free</p>
        <h2>Trust no one.</h2>
        <p class="lede">Secret roles on every phone. Play over any call.</p>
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
              <span><strong>App narrates</strong><small>Everyone plays</small></span></label>
            <label class="mode"><input type="radio" name="mode" value="moderator" />
              <span><strong>I'll moderate</strong><small>You see every role</small></span></label>
          </fieldset>`:""}
          <button type="submit" class="btn primary wide">${a==="host"?"Create room":"Join room"}</button>
        </form>
      </div>
      <ul class="roles-legend" aria-label="Roles">
        ${["mafia","doctor","detective","villager"].map(o=>`
        <li class="r-${o}" title="${_[o].blurb}"><span class="ic">${q[o](18)}</span><strong>${_[o].name}</strong><small>${_[o].short}</small></li>`).join("")}
      </ul>
    </section>`}function Ut(e){return`<span class="code-tiles" aria-label="Room code ${h(e.split("").join(" "))}">${[...e].map(t=>`<span>${h(t)}</span>`).join("")}</span>`}function Ft(e){const t=e.players.filter(c=>!(e.moderated&&c.host)),a=e.me.host,o=e.players.find(c=>c.host),s=Math.max(0,K-t.length),r=e.settings,l=[60,120,180,300],f=r.mafia??0,i=ot(Math.max(t.length,K)),$=i<4?`${i+1} Mafia unlocks at ${je(i+1)} players`:"";return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${Ut(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${d.share()} Invite</button>
            <button type="button" class="btn" data-action="copy-code">${d.copy()} Copy</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${At}</span></div>
          <ul class="people">
            ${e.players.map(c=>`
              <li class="person${c.seat===e.me.seat?" me":""}">
                ${c.seat===e.me.seat?qt(e,c):V(c)}
                <span class="pname">${h(c.name)}${c.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${c.host?`<span class="badge host">${d.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${c.online?" on":""}" role="img" aria-label="${c.online?"Online":"Away"}" title="${c.online?"Online":"Away"}"></span>
                ${a?ze(e,c):""}
              </li>`).join("")}
          </ul>
          ${a?`<button type="button" class="btn primary wide" data-action="start" ${s?"disabled":""}>${s?`Need ${s} more player${s===1?"":"s"}`:"Start game"}</button>`:`<p class="waiting">Waiting for ${h((o==null?void 0:o.name)??"the host")}…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narrator</dt><dd>${e.moderated?h((o==null?void 0:o.name)??"Host"):"App"}</dd></div>
            <div><dt>Roles</dt><dd>${Ot(t.length,f).split(" · ").filter(Boolean).map(c=>`<span class="nowrap">${c}</span>`).join(" · ")||`Needs ${K}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Day length</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${l.map(c=>`<button type="button" data-action="day" data-value="${c}" aria-pressed="${r.day===c}" ${a?"":"disabled"}>${c/60}m</button>`).join("")}
            </div>
          </div>
          <div class="setting">
            <span class="label">Mafia</span>
            <div class="seg seg-5" role="group" aria-label="Number of Mafia">
              <button type="button" data-action="mafia" data-value="0" aria-pressed="${f===0}" ${a?"":"disabled"}>Auto</button>
              ${[1,2,3,4].map(c=>`<button type="button" data-action="mafia" data-value="${c}" aria-pressed="${f!==0&&Math.min(f,i)===c}" ${a&&c<=i?"":"disabled"}${c>i?` class="na" title="Needs ${je(c)}+ players"`:""}>${c}</button>`).join("")}
            </div>
            ${$?`<p class="mafia-hint">${$}</p>`:""}
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${r.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles on elimination</span>
          </label>
        </div>
        <button type="button" class="btn ghost wide" data-action="leave">Leave room</button>
      </aside>
    </section>`}function Bt(e){switch(e.phase){case"night":return{icon:d.moon(18),label:`Night ${e.round}`};case"day":return{icon:d.sun(18),label:`Day ${e.round}`};case"vote":return{icon:d.ballot(18),label:`Vote ${e.round}`};default:return{icon:d.trophy(18),label:"Game over"}}}function Z(e,t,a,o){return`<div class="picks" role="group" aria-label="${h(o.label)}">
    ${t.map(s=>{var $,c;const r=(($=o.marks)==null?void 0:$.get(s.seat))??[],l=((c=o.counts)==null?void 0:c.get(s.seat))??0,f=o.lockSelf&&s.seat===e.me.seat,i=e.me.role==="mafia"&&s.role==="mafia"&&s.seat!==e.me.seat;return`<button type="button" class="pick${a===s.seat?" sel":""}${f?" self":""}${i?" ally":""}" data-action="${o.action}" data-seat="${s.seat}"
        aria-pressed="${a===s.seat}" ${o.disabled||f?"disabled":""}>
        ${V(s," lg")}
        <span class="pick-name">${h(s.name)}${s.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${i?`<span class="ally-tag">${q.mafia(11)}Partner</span>`:""}
        ${o.counts?`<span class="tally" aria-label="${l} vote${l===1?"":"s"}">${l||""}</span>`:""}
        ${r.length?`<span class="marks">${r.map(z=>h(z)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function Kt(e){var s;const t=e.me,a=e.players.filter(r=>r.alive&&r.role!=="moderator"),o=((s=e.actions.find(r=>r.actor===t.seat))==null?void 0:s.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(l=>{const f=e.players.filter(i=>i.role===l&&i.alive);return f.length?f.map(i=>{const $=e.actions.find(c=>c.actor===i.seat);return`<li>${Te(l)}<span>${h(i.name)}</span><span class="arrow">→</span><strong>${$?h(L($.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">Ends when all have chosen.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${d.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"Stay quiet until morning.":"No hints on the call."}</p>
    </div>`;if(t.role==="mafia"){const r=new Map;for(const f of e.actions)f.kind!=="kill"||f.target===null||f.actor===t.seat||r.set(f.target,[...r.get(f.target)??[],L(f.actor)]);const l=tt(e).filter(f=>f.alive);return`<div class="panel"><h3>${d.target(18)} Choose your target</h3>
      ${l.length?`<p class="muted">Agree with ${l.map(f=>h(f.name)).join(" and ")}. Ties are random.</p>`:""}
      ${Z(e,a.filter(f=>f.role!=="mafia"),o,{action:"act",label:"Choose a target",marks:r})}
      ${o!==null?`<p class="locked">Target: <strong>${h(L(o))}</strong></p>`:""}</div>`}return t.role==="doctor"?`<div class="panel"><h3>${d.shield(18)} Protect someone</h3>
      <p class="muted">You can pick yourself.</p>
      ${Z(e,a,o,{action:"act",label:"Choose someone to protect"})}
      ${o!==null?`<p class="locked">Protecting <strong>${h(L(o))}</strong></p>`:""}</div>`:`<div class="panel"><h3>${d.search(18)} Investigate someone</h3>
    <p class="muted">You'll know at dawn.</p>
    ${Z(e,a.filter(r=>r.seat!==t.seat),o,{action:"act",label:"Choose someone to investigate"})}
    ${o!==null?`<p class="locked">Investigating <strong>${h(L(o))}</strong></p>`:""}</div>`}function Jt(e){const t=C(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?d.skull(30):t.kind==="saved"?d.shield(30):d.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${h(Y(t,e.players))}</p></div>`}function Wt(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${d.search(18)}
    <span>Your investigation: <strong>${h(L(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function Gt(e){const t=e.me.host;return`<div class="panel">
    ${Jt(e)}
    ${Wt(e)}
    <h3>Discuss</h3>
    <p class="muted">Who is lying? Voting opens when time is up.</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Vote now</button>':""}
  </div>`}function Zt(e){const t=e.me,a=e.players.filter(i=>i.alive&&i.role!=="moderator"),o=e.votes.find(i=>i.actor===t.seat),s=new Map,r=new Map;for(const i of e.votes)i.target!==null&&(s.set(i.target,(s.get(i.target)??0)+1),r.set(i.target,[...r.get(i.target)??[],L(i.actor)]));const l=e.votes.filter(i=>i.target===null).map(i=>L(i.actor)),f=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${d.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${f?"Most votes is out. A tie saves everyone.":"Watching the vote."}</p>
    ${Z(e,a,o?o.target:null,{action:"act",label:"Vote for a player",counts:s,marks:r,disabled:!f,lockSelf:!0})}
    <div class="skip-row">
      ${f?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${d.skip()} Skip vote</button>`:""}
      ${l.length?`<span class="muted">Skipped: ${l.map(h).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function Xt(e){var s;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?_[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?d.sun(40):d.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(r=>r.role!=="moderator").map(r=>`
        <li class="person${r.alive?"":" dead"}${r.seat===e.me.seat?" me":""}">${V(r)}<span class="pname">${h(r.name)}${r.seat===e.me.seat?" <em>(you)</em>":""}${r.host?`<span class="host-mark" title="Host" aria-label="Host">${d.crown(13)}</span>`:""}</span>${Te(r.role)}${ze(e,r)}</li>`).join("")}
    </ul>
    <div class="row over-actions">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${h(((s=e.players.find(r=>r.host))==null?void 0:s.name)??"the host")}…</p>`}
      <button type="button" class="btn ghost" data-action="leave">Leave</button>
    </div>
  </div>`}function Qt(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${q.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=D||e.phase==="over";return`<div class="card role-card r-${t}${a?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${a}">
      <span class="role-face">${a?q[t](26):d.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${a?_[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${a?`<p class="muted small">${_[t].blurb}</p>
      ${at(e,"small partners")}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function ea(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${V(o)}<span class="pname">${h(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}${o.host?`<span class="host-mark" title="Host" aria-label="Host">${d.crown(13)}</span>`:""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?Te(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" role="img" aria-label="${o.online?"Online":"Away"}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out" role="img" aria-label="Eliminated">${d.skull(14)}</span>`}
          ${ze(e,o)}
        </li>`).join("")}
    </ul>
  </div>`}function ta(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${h(Y(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function aa(e){if(e.phase==="over")return De(e);if(e.phase!=="night")return"";const t=C(e.log.filter(a=>a.round===e.round-1&&(a.kind==="lynch"||a.kind==="novote")));return`${t?`${Y(t,e.players)} `:""}Night falls.`}function oa(e){const t=Bt(e),a=e.phase!=="over"&&e.deadline,o=Qe(),s=e.me.role==="moderator"?De(e):aa(e),r=e.phase==="night"?Kt(e):e.phase==="day"?Gt(e):e.phase==="vote"?Zt(e):Xt(e);return`
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock${Xe(o)?" urgent":""}"><span id="timer">${et(o)}</span></span>`:""}
          </div>
          ${a?`<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${Ze(e,o)})"></span></div>`:""}
          ${s?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${h(s)}</p>`:""}
        </div>
        ${!e.me.alive&&e.phase!=="over"&&e.me.role!=="moderator"?'<div class="notice">You’re out. No hints on the call.</div>':""}
        ${r}
      </div>
      <aside class="side-col">
        ${Qt(e)}
        ${e.phase==="over"?"":ea(e)}
        ${ta(e)}
      </aside>
    </section>`}function sa(e){if(!e)return`home:${re}`;const{now:t,...a}=e;return JSON.stringify([a,D,x,b])}function w(){var o,s;document.body.dataset.phase=(n==null?void 0:n.phase)??"home";const e=sa(n);if(e===me)return;me=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(u.innerHTML=n?n.phase==="lobby"?Ft(n):oa(n):It(),xe=!1,a&&((s=u.querySelector(a))==null||s.focus({preventScroll:!0})),!n){const r=u.querySelector(re==="join"&&!se()?"#code":"#name");r&&matchMedia("(hover: hover)").matches&&r.focus({preventScroll:!0})}}u.addEventListener("click",e=>{var l,f,i,$;const t=e.target.closest("[data-tab]");if(t){const c=(l=u.querySelector("#name"))==null?void 0:l.value;c!==void 0&&(v.name=c.slice(0,16)),re=t.dataset.tab==="join"?"join":"host",w();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled||!n||!p)return;const o=Number(a.dataset.seat),s=p,r=c=>{const{phase:z,round:U}=n;M(async()=>{try{S(await k.act(s,c,z,U),!0)}catch(ne){throw ne instanceof H&&ne.code==="phase_closed"&&T(),ne}},a)};switch(a.dataset.action){case"act":if(n.phase==="vote"&&o===n.me.seat)return;r(o);break;case"skip":r(null);break;case"start":M(async()=>S(await k.host(s,"start"),!0),a);break;case"advance":{const{phase:c,round:z}=n;M(async()=>{try{S(await k.host(s,"advance",{phase:c,round:z}),!0),m("host_action","advance")}catch(U){throw U instanceof H&&U.code==="phase_closed"&&T(),U}},a);break}case"rematch":M(async()=>{S(await k.host(s,"rematch"),!0),m("host_action","rematch")},a);break;case"kick":M(async()=>{S(await k.host(s,"kick",{seat:o}),!0),m("host_action","kick")},a);break;case"offer-host":x=o,w(),(f=u.querySelector(`[data-action="transfer"][data-seat="${o}"]`))==null||f.focus();break;case"cancel-transfer":x=null,w(),(i=u.querySelector(`[data-action="offer-host"][data-seat="${o}"]`))==null||i.focus();break;case"transfer":{const c=L(o),z=n.moderated?"moderator":"host";M(async()=>{try{S(await k.host(s,"transfer",{seat:o}),!0),m("host_action","transfer"),N(`${c} is now the ${z}.`)}finally{x=null,w()}},a);break}case"day":M(async()=>{const c=Number(a.dataset.value);S(await k.host(s,"settings",{day:c}),!0),m("setting","day",c)},a);break;case"mafia":M(async()=>{const c=Number(a.dataset.value);S(await k.host(s,"settings",{mafia:c}),!0),m("setting","mafia",c)},a);break;case"avatar-menu":b=!b,b&&m("avatar_picker"),xe=b,w(),b&&(($=u.querySelector('.av-opt[aria-pressed="true"]'))==null||$.focus({preventScroll:!0}));break;case"avatar":Vt(j(Number(a.dataset.value)));break;case"toggle-role":D=!D,w();break;case"share":ra(n.code);break;case"copy-code":ct(n.code,"Room code copied");break;case"leave":M(async()=>{await k.leave(s),m("room_left"),y==null||y.ping(),Le("You left the room.")},a);break}});document.addEventListener("click",e=>{var t,a;b&&!((a=(t=e.target).closest)!=null&&a.call(t,".av-wrap"))&&rt(!1)});function nt(e){const t=e==null?void 0:e.closest(".av-opt"),a=u.querySelector(".av-caption");if(!t||!a)return;const o=a.querySelector("strong"),s=a.querySelector("small");o&&(o.textContent=t.dataset.name??""),s&&(s.textContent=t.dataset.tagline??"")}u.addEventListener("pointerover",e=>nt(e.target));u.addEventListener("focusin",e=>nt(e.target));u.addEventListener("keydown",e=>{var a;if(e.key==="Escape"&&b){rt(!0);return}if(e.key!=="Escape"||x===null)return;const t=x;x=null,w(),(a=u.querySelector(`[data-action="offer-host"][data-seat="${t}"]`))==null||a.focus()});u.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&n&&p){const a=p,o=t.checked;M(async()=>{S(await k.host(a,"settings",{reveal:o}),!0),m("setting","reveal",Number(o))})}});u.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});u.addEventListener("submit",e=>{var r,l,f,i,$;e.preventDefault();const t=e.target,a=(((r=t.querySelector("#name"))==null?void 0:r.value)??"").trim(),o=(((l=t.querySelector("#code"))==null?void 0:l.value)??"").trim().toUpperCase(),s=t.querySelector('button[type="submit"]');if(!a){N("Enter your name first."),(f=t.querySelector("#name"))==null||f.focus();return}if(v.name=a.slice(0,16),oe(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){N("Room codes are 5 letters."),(i=t.querySelector("#code"))==null||i.focus();return}if(v.rooms[o]){fe(o,v.rooms[o]);return}m("room_join_attempt"),M(async()=>{const c=await k.join(o,a);m("room_joined"),fe(c.code,c.token)},s)}else{const c=(($=t.querySelector('input[name="mode"]:checked'))==null?void 0:$.value)==="moderator";m("room_create_attempt",c?"moderator":"app"),M(async()=>{const z=await k.create(a,c);m("room_created",c?"moderator":"app"),fe(z.code,z.token)},s)}});async function ct(e,t){try{await navigator.clipboard.writeText(e),N(t)}catch{N(e)}}async function ra(e){const t=Pt(e),a=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:a,url:t});return}catch(o){if((o==null?void 0:o.name)==="AbortError")return}await ct(t,"Invite link copied")}_e();(window.requestIdleCallback??(e=>{setTimeout(e,200)}))(()=>ft());const $e=se(),he=$e?v.rooms[$e]:C(Object.values(v.rooms));he?(p=he,$e||Ae(Object.keys(v.rooms).find(e=>v.rooms[e]===he)??null),u.innerHTML='<div class="loading-screen"><span class="spinner"></span>Rejoining your room…</div>',T()):w();
