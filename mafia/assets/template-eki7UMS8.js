(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const u of s.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&o(u)}).observe(document,{childList:!0,subtree:!0});function a(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(n){if(n.ep)return;n.ep=!0;const s=a(n);fetch(n.href,s)}})();const Be="https://tmngedsmgcgbkbkmsnsw.supabase.co",We="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",Fe="/assets/vendor/supabase.js",Ce={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",slow_down:"Too many wrong codes. Wait a few minutes and try again.",removed:"The host removed you from this room.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first."};class Y extends Error{constructor(t){super(Ce[t]??"Connection problem. Check your internet and try again."),this.code=t}}let Q=null;function ne(){return Q??(Q=import(Fe).then(e=>e.createClient(Be,We,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw Q=null,e})),Q}async function N(e,t){let a;try{a=await(await ne()).rpc(e,t)}catch{throw new Y("network")}if(a.error){const o=Object.keys(Ce).find(n=>{var s,u;return(u=(s=a.error)==null?void 0:s.message)==null?void 0:u.includes(n)})??"network";throw new Y(o)}return a.data}const b={create:(e,t)=>N("mafia_create",{p_name:e,p_moderated:t}),join:async(e,t)=>{const a=await N("mafia_join",{p_code:e,p_name:t});if("error"in a)throw new Y(a.error);return a},state:e=>N("mafia_state",{p_token:e}),act:(e,t,a,o)=>N("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>N("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>N("mafia_leave",{p_token:e})};async function Je(e,t){let a=!1,o=!1,n=null;try{n=(await ne()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),n.on("broadcast",{event:"sync"},()=>t()),n.subscribe(u=>{a=u==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var s,u;a&&!o&&((u=n==null?void 0:(s=n.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||u.call(s,()=>{}))},close(){o=!0,a=!1,n&&ne().then(s=>s.removeChannel(n)).catch(()=>{})}}}const f=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,c={mask:(e=20)=>f('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>f('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>f('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>f('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>f('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>f('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>f('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>f('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>f('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>f('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>f('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>f('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>f('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>f('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>f('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>f('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>f('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),skip:(e=18)=>f('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},j={mafia:c.mask,doctor:c.shield,detective:c.search,villager:c.person,moderator:c.eye},T={mafia:{name:"Mafia",team:"mafia",blurb:"Each night, pick someone to eliminate with your partners. By day, blend in."},doctor:{name:"Doctor",team:"town",blurb:"Each night, protect one player (you can pick yourself). Not the same person two nights running."},detective:{name:"Detective",team:"town",blurb:"Each night, investigate one player to learn whether they are Mafia."},villager:{name:"Villager",team:"town",blurb:"No night power. Listen closely, find the Mafia and vote them out."},moderator:{name:"Moderator",team:"none",blurb:"You run the game. You see every role; read the script aloud and move phases on."}},q=e=>e[e.length-1],Ze=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},we=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function O(e,t){const a=Ze(t,e.seat),o=e.role&&e.role in T?T[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${we(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${we(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function Ge(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=q(t.filter(n=>n.kind==="lynch"||n.kind==="novote"));return`${a&&e.round>1?`${O(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=q(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?O(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=q(e.log.filter(s=>s.kind==="lynch"||s.kind==="death")),o=e.log.find(s=>s.kind==="win");return`${a&&a.round===e.round?`${O(a,e.players)} `:""}${o?O(o,e.players):""}`.trim()}default:return""}}const Xe=["night-first","night","morning-death","morning-saved","morning-quiet","discuss","vote","lynch","novote","role-mafia","role-doctor","role-detective","role-villager","town-wins","mafia-wins"],z=e=>e&&["mafia","doctor","detective","villager"].includes(e)?[`role-${e}`]:[];function Ae(e){const t=o=>q(e.log.filter(n=>n.round===o&&(n.kind==="lynch"||n.kind==="novote"))),a=o=>o?o.kind==="novote"?["novote"]:["lynch",...z(o.role)]:[];switch(e.phase){case"night":return e.round<=1?["night-first"]:[...a(t(e.round-1)),"night"];case"day":{const o=q(e.log.filter(s=>s.round===e.round&&["death","saved","quiet"].includes(s.kind)));return[...o?o.kind==="death"?["morning-death",...z(o.role)]:o.kind==="saved"?["morning-saved"]:["morning-quiet"]:[],"discuss"]}case"vote":return["vote"];case"over":{const o=q(e.log.filter(s=>s.round===e.round&&["death","lynch"].includes(s.kind)));return[...o?o.kind==="lynch"?["lynch",...z(o.role)]:["morning-death",...z(o.role)]:[],e.winner==="mafia"?"mafia-wins":"town-wins"]}default:return[]}}const je="mafia.voice";function W(e=!1){let t=null;try{t=localStorage.getItem(je)}catch{}return t?t==="on":!e}function Qe(e){try{localStorage.setItem(je,e?"on":"off")}catch{}e||fe()}function F(){return typeof Audio<"u"}const he=e=>`/mafia/voice/${e}.m4a`;let E=null,B=[],ee=!1,U=0,se;function qe(){return E||(E=new Audio,E.preload="auto",E.addEventListener("ended",()=>{const e=U;clearTimeout(se),se=setTimeout(()=>{e===U&&re()},220)}),E.addEventListener("error",()=>re())),E}function re(){var o,n;const e=B.shift();if(!e)return;const t=qe();t.muted=!1,t.src=he(e);const a=U;(n=(o=t.play())==null?void 0:o.catch)==null||n.call(o,()=>{a===U&&(B=[])})}function pe(){var t,a;if(ee||!F())return;ee=!0;const e=qe();e.paused&&(e.muted=!0,e.src=he("role-mafia"),(a=(t=e.play())==null?void 0:t.then)==null||a.call(t,()=>{e.muted&&(e.pause(),e.muted=!1)},()=>{ee=!1,e.muted=!1}))}function et(){if(F())for(const e of Xe)try{fetch(he(e),{priority:"low"}).catch(()=>{})}catch{}}function fe(){U++,clearTimeout(se),B=[],E&&(E.pause(),E.removeAttribute("src"))}function Pe(e,t=!1){!e.length||!F()||!W(t)||(fe(),B=[...e],re())}const Ye="mafia.v1",H=4,tt=12;function at(){try{const e=JSON.parse(localStorage.getItem(Ye)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t}}catch{return{name:"",rooms:{}}}}const v=at(),ye=()=>{try{localStorage.setItem(Ye,JSON.stringify(v))}catch{}},m=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),J=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),D=document.querySelector("#app");D.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <a class="back" href="/">← Arcade</a>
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
`;const g=D.querySelector("#screen"),te=D.querySelector("#toast"),P=D.querySelector("#voice"),C=D.querySelector("#reveal"),ot=D.querySelector("#connection");let Me=0;function A(e){te.textContent=e,te.classList.add("show"),clearTimeout(Me),Me=window.setTimeout(()=>te.classList.remove("show"),2800)}let r=null,$=null,p=null,V=0,Se=!1,ie="",R=!1,le=0,ce=null,w=null,Z=J()?"join":"host",de=!navigator.onLine;function Ne(){ot.hidden=!de}function x(e){de!==e&&(de=e,Ne())}Ne();addEventListener("offline",()=>x(!0));addEventListener("online",()=>{$?L():x(!1)});function ge(){const e=W(r==null?void 0:r.moderated);P.innerHTML=e?c.speaker():c.muted(),P.setAttribute("aria-pressed",String(e)),P.title=e?"Narrator voice on":"Narrator voice off",P.setAttribute("aria-label",P.title),P.hidden=!F()}document.addEventListener("pointerdown",pe,{capture:!0});document.addEventListener("keydown",pe,{capture:!0});let Te=!1;P.addEventListener("click",()=>{const e=!W(r==null?void 0:r.moderated);Qe(e),ge(),A(e?"Narrator voice on":"Narrator voice off"),e&&r&&r.phase!=="lobby"&&(pe(),Pe(Ae(r),r.moderated))});const nt=e=>(e*67+12)%360,G=(e,t="")=>{var a;return`<span class="av${t}" style="--h:${nt(e.seat)}" aria-hidden="true">${m(((a=[...e.name][0])==null?void 0:a.toUpperCase())??"?")}</span>`},ue=e=>e.me.host&&(!e.moderated||e.phase==="lobby"||e.phase==="over");function $e(e,t){if(!e.me.host)return"";if(t.seat===e.me.seat){const s=(ue(e)?1:0)+(e.phase==="lobby"?1:0);return'<span class="kick-slot" aria-hidden="true"></span>'.repeat(s)}const a=e.moderated?"moderator":"host";if(w===t.seat)return`<span class="confirm-host" role="group" aria-label="Make ${m(t.name)} the ${a}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${t.seat}">Make ${a}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${t.seat}" aria-label="Cancel">${c.close()}</button></span>`;const o=ue(e)?`<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${t.seat}" aria-label="Make ${m(t.name)} the ${a}" title="Make ${a}">${c.crown(16)}</button>`:"",n=e.phase==="lobby"?`<button type="button" class="kick" data-action="kick" data-seat="${t.seat}" aria-label="Remove ${m(t.name)}" title="Remove">${c.close()}</button>`:"";return o+n}const _=e=>{var t;return((t=r==null?void 0:r.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},Oe=(e,t)=>{const a=(e.settings[e.phase]??60)*1e3;return Math.max(0,Math.min(1,t/a)).toFixed(4)},He=e=>e>0&&e<=1e4,Re=()=>r!=null&&r.deadline?Math.max(0,r.deadline-(Date.now()+V)):0,De=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},st=e=>e&&e in T?T[e].name:"Unknown",ve=e=>{var t;return e?`<span class="role-tag r-${m(e)}">${((t=j[e])==null?void 0:t.call(j,13))??""}${m(st(e))}</span>`:""},Ie=e=>e.me.role==="mafia"?e.players.filter(t=>t.role==="mafia"&&t.seat!==e.me.seat):[],Ve=(e,t)=>{if(e.me.role!=="mafia")return"";const a=Ie(e);if(!a.length)return`<p class="${t}">You are the only Mafia. Work alone.</p>`;const o=a.map(n=>`<strong>${m(n.name)}</strong>${n.alive?"":" <em>(out)</em>"}`).join(", ");return`<p class="${t}">Your partner${a.length>1?"s":""}: ${o}</p>`},Ue=e=>Math.max(1,Math.min(4,Math.floor(e/3))),Le=e=>Math.max(H,e*3),rt=e=>e>=10?3:e>=7?2:1,it=(e,t=0)=>Math.min(t||rt(e),Ue(e));function lt(e,t=0){if(e<H)return"";const a=it(e,t),o=e-a-2;return`${a} Mafia · 1 Doctor · 1 Detective · ${o} Villager${o===1?"":"s"}`}function ct(e){return`${location.origin}/mafia/?room=${e}`}function be(e){const t=e?`${location.pathname}?room=${e}`:location.pathname;try{history.replaceState(null,"",t)}catch{}}let Ee=Promise.resolve();function k(e,t){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0,t.setAttribute("aria-busy","true"));const a=Ee.then(()=>dt(e,t));return Ee=a.catch(()=>{}),a}async function dt(e,t){t==null||t.classList.add("loading"),t&&(t.disabled=!0);try{return await e()}catch(a){a instanceof Y&&a.code==="not_in_room"?ke("You are no longer in that room."):A(a instanceof Error?a.message:"Something went wrong.");return}finally{t==null||t.classList.remove("loading"),t==null||t.removeAttribute("aria-busy"),t!=null&&t.isConnected&&(t.disabled=!1)}}function xe(){if(clearTimeout(le),!$)return;const t=document.visibilityState==="hidden"?15e3:p!=null&&p.connected?7e3:2500;le=window.setTimeout(()=>{L()},t)}let I=null;function L(){if(!$)return Promise.resolve();if(I)return I;const e=$;return I=b.state(e).then(t=>{$===e&&(x(!1),M(t))}).catch(t=>{t instanceof Y&&t.code==="not_in_room"&&$===e?ke((r==null?void 0:r.phase)==="lobby"?"You were removed from the room.":"That room has closed."):$===e&&x(!0)}).finally(()=>{I=null,xe()}),I}function M(e,t=!1){const a=r,o=e.now-Date.now();if(V=!Se||o>V+5e3||o<V-1e3?o:Math.max(V,o),Se=!0,a&&e.version<a.version&&e.code===a.code)return;r=e,(!p||(a==null?void 0:a.channel)!==e.channel)&&(p==null||p.close(),p=null,Je(e.channel,()=>{L()}).then(s=>{(r==null?void 0:r.channel)===e.channel&&$?p=s:s.close()})),t&&(p==null||p.ping()),a&&a.code===e.code&&!a.me.host&&e.me.host&&A(e.moderated?"You are now the moderator.":"You are now the host."),w!==null&&((a==null?void 0:a.code)!==e.code||!ue(e)||!e.players.some(s=>s.seat===w))&&(w=null),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&_e(),e.phase!=="lobby"&&Pe(Ae(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&_e(),e.deadline!==(a==null?void 0:a.deadline)&&(ce=null),!Te&&W(e.moderated)&&(Te=!0,et()),ge(),S()}function ae(e,t){v.rooms[e]=t,ye(),$=t,be(e),g.innerHTML='<div class="loading-screen"><span class="spinner"></span>Opening your room…</div>',L()}function ke(e){if(r)delete v.rooms[r.code];else for(const[t,a]of Object.entries(v.rooms))a===$&&delete v.rooms[t];ye(),p==null||p.close(),p=null,clearTimeout(le),$=null,r=null,x(!1),ie="",w=null,fe(),be(null),S(),e&&A(e)}setInterval(()=>{var o;if(!(r!=null&&r.deadline))return;const e=Re(),t=g.querySelector("#timer"),a=g.querySelector("#timer-bar");t&&(t.textContent=De(e)),a&&(a.style.transform=`scaleX(${Oe(r,e)})`),(o=g.querySelector(".clock"))==null||o.classList.toggle("urgent",He(e)),e===0&&ce!==r.deadline&&(ce=r.deadline,setTimeout(()=>{L()},250+Math.random()*600))},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?L():(R=!1,C.hidden=!0,S(),xe())});addEventListener("pageshow",()=>{L()});function _e(){const e=r==null?void 0:r.me.role;if(!e)return;R=!1;const t=T[e];C.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${j[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${Ve(r,"partners")}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it to yourself."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,C.hidden=!1,C.querySelector("#reveal-ok").focus()}C.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===C)&&(C.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!C.hidden&&(C.hidden=!0)});function ut(){const e=J(),t=m(v.name),a=Z;return`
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
              pattern="[A-Za-z]{5}" placeholder="ABCDE" value="${m(e)}" required /></label>`:""}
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
          <li class="r-${o}"><span class="ic">${j[o](22)}</span><div><strong>${T[o].name}</strong><p>${T[o].blurb}</p></div></li>`).join("")}
      </ul>
    </section>`}function mt(e){return`<span class="code-tiles" aria-label="Room code ${m(e.split("").join(" "))}">${[...e].map(t=>`<span>${m(t)}</span>`).join("")}</span>`}function ht(e){const t=e.players.filter(l=>!(e.moderated&&l.host)),a=e.me.host,o=e.players.find(l=>l.host),n=Math.max(0,H-t.length),s=e.settings,u=[60,120,180,300],d=s.mafia??0,i=Ue(Math.max(t.length,H)),h=i<4?` ${i+1} Mafia needs ${Le(i+1)}.`:"",y=t.length<H?`${i} Mafia to start.${h}`:`${i===1?"1 Mafia":`Up to ${i} Mafia`} with ${t.length} players.${h}`;return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${mt(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${c.share()} Invite friends</button>
            <button type="button" class="btn" data-action="copy-code">${c.copy()} Copy code</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${tt}</span></div>
          <ul class="people">
            ${e.players.map(l=>`
              <li class="person${l.seat===e.me.seat?" me":""}">
                ${G(l)}
                <span class="pname">${m(l.name)}${l.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${l.host?`<span class="badge host">${c.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${l.online?" on":""}" role="img" aria-label="${l.online?"Online":"Away"}" title="${l.online?"Online":"Away"}"></span>
                ${a?$e(e,l):""}
              </li>`).join("")}
          </ul>
          ${a?`<button type="button" class="btn primary wide" data-action="start" ${n?"disabled":""}>${n?`Waiting for ${n} more player${n===1?"":"s"}`:"Start game"}</button>`:`<p class="waiting">Waiting for ${m((o==null?void 0:o.name)??"the host")} to start…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narration</dt><dd>${e.moderated?`${m((o==null?void 0:o.name)??"Host")} moderates`:"The app narrates"}</dd></div>
            <div><dt>Roles</dt><dd>${lt(t.length,d).split(" · ").filter(Boolean).map(l=>`<span class="nowrap">${l}</span>`).join(" · ")||`Needs ${H}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Discussion time</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${u.map(l=>`<button type="button" data-action="day" data-value="${l}" aria-pressed="${s.day===l}" ${a?"":"disabled"}>${l/60}m</button>`).join("")}
            </div>
          </div>
          <div class="setting">
            <span class="label">Mafia</span>
            <div class="seg seg-5" role="group" aria-label="Number of Mafia">
              <button type="button" data-action="mafia" data-value="0" aria-pressed="${d===0}" ${a?"":"disabled"}>Auto</button>
              ${[1,2,3,4].map(l=>`<button type="button" data-action="mafia" data-value="${l}" aria-pressed="${d!==0&&Math.min(d,i)===l}" ${a&&l<=i?"":"disabled"}${l>i?` class="na" title="Needs ${Le(l)}+ players"`:""}>${l}</button>`).join("")}
            </div>
            <p class="mafia-hint">${y}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${s.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles when players are out</span>
          </label>
        </div>
        <button type="button" class="btn ghost wide" data-action="leave">Leave room</button>
      </aside>
    </section>`}function pt(e){switch(e.phase){case"night":return{icon:c.moon(18),label:`Night ${e.round}`};case"day":return{icon:c.sun(18),label:`Day ${e.round}`};case"vote":return{icon:c.ballot(18),label:`Vote ${e.round}`};default:return{icon:c.trophy(18),label:"Game over"}}}function K(e,t,a,o){return`<div class="picks" role="group" aria-label="${m(o.label)}">
    ${t.map(n=>{var h,y;const s=((h=o.marks)==null?void 0:h.get(n.seat))??[],u=((y=o.counts)==null?void 0:y.get(n.seat))??0,d=o.lockSelf&&n.seat===e.me.seat,i=e.me.role==="mafia"&&n.role==="mafia"&&n.seat!==e.me.seat;return`<button type="button" class="pick${a===n.seat?" sel":""}${d?" self":""}${i?" ally":""}" data-action="${o.action}" data-seat="${n.seat}"
        aria-pressed="${a===n.seat}" ${o.disabled||d?"disabled":""}>
        ${G(n," lg")}
        <span class="pick-name">${m(n.name)}${n.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${i?`<span class="ally-tag">${j.mafia(11)}Partner</span>`:""}
        ${o.counts?`<span class="tally" aria-label="${u} vote${u===1?"":"s"}">${u||""}</span>`:""}
        ${s.length?`<span class="marks">${s.map(l=>m(l)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function ft(e){var n;const t=e.me,a=e.players.filter(s=>s.alive&&s.role!=="moderator"),o=((n=e.actions.find(s=>s.actor===t.seat))==null?void 0:n.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(u=>{const d=e.players.filter(i=>i.role===u&&i.alive);return d.length?d.map(i=>{const h=e.actions.find(y=>y.actor===i.seat);return`<li>${ve(u)}<span>${m(i.name)}</span><span class="arrow">→</span><strong>${h?m(_(h.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">The night ends when everyone has chosen or the timer runs out.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${c.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"The Mafia, Doctor and Detective are choosing. Stay quiet until morning.":"Watch quietly — no hints on the call."}</p>
    </div>`;if(t.role==="mafia"){const s=new Map;for(const d of e.actions)d.kind!=="kill"||d.target===null||d.actor===t.seat||s.set(d.target,[...s.get(d.target)??[],_(d.actor)]);const u=Ie(e).filter(d=>d.alive);return`<div class="panel"><h3>${c.target(18)} Choose your target</h3>
      <p class="muted">${u.length?`Agree with ${u.map(d=>m(d.name)).join(" and ")}. A tie is settled at random.`:"Pick someone to eliminate tonight."}</p>
      ${K(e,a.filter(d=>d.role!=="mafia"),o,{action:"act",label:"Choose a target",marks:s})}
      <p class="locked">${o!==null?`Target: <strong>${m(_(o))}</strong>. You can change it until night ends.`:"Tap a player to choose your target."}</p></div>`}return t.role==="doctor"?`<div class="panel"><h3>${c.shield(18)} Protect someone</h3>
      <p class="muted">If the Mafia picks them tonight, they survive. You can pick yourself.</p>
      ${K(e,a,o,{action:"act",label:"Choose someone to protect"})}
      <p class="locked">${o!==null?`Protecting <strong>${m(_(o))}</strong>.`:"Tap a player to protect them."}</p></div>`:`<div class="panel"><h3>${c.search(18)} Investigate someone</h3>
    <p class="muted">You'll learn at dawn whether they are Mafia.</p>
    ${K(e,a.filter(s=>s.seat!==t.seat),o,{action:"act",label:"Choose someone to investigate"})}
    <p class="locked">${o!==null?`Investigating <strong>${m(_(o))}</strong>.`:"Tap a player to investigate them."}</p></div>`}function ze(e){const t=q(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?c.skull(30):t.kind==="saved"?c.shield(30):c.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${m(O(t,e.players))}</p></div>`}function yt(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${c.search(18)}
    <span>Your investigation: <strong>${m(_(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function gt(e){const t=e.me.host;return`<div class="panel">
    ${ze(e)}
    ${yt(e)}
    <h3>Discuss</h3>
    <p class="muted">Talk it over on your call. Who is lying? Voting opens when the timer ends.</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Start the vote now</button>':""}
  </div>`}function $t(e){const t=e.me,a=e.players.filter(i=>i.alive&&i.role!=="moderator"),o=e.votes.find(i=>i.actor===t.seat),n=new Map,s=new Map;for(const i of e.votes)i.target!==null&&(n.set(i.target,(n.get(i.target)??0)+1),s.set(i.target,[...s.get(i.target)??[],_(i.actor)]));const u=e.votes.filter(i=>i.target===null).map(i=>_(i.actor)),d=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${c.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${d?"Most votes is out. A tie, or as many skips as top votes, means nobody leaves.":"Watching the vote."}</p>
    ${K(e,a,o?o.target:null,{action:"act",label:"Vote for a player",counts:n,marks:s,disabled:!d,lockSelf:!0})}
    <div class="skip-row">
      ${d?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${c.skip()} Skip vote</button>`:""}
      ${u.length?`<span class="muted">Skipped: ${u.map(m).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function vt(e){var n;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?T[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?c.sun(40):c.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(s=>s.role!=="moderator").map(s=>`
        <li class="person${s.alive?"":" dead"}${s.seat===e.me.seat?" me":""}">${G(s)}<span class="pname">${m(s.name)}${s.seat===e.me.seat?" <em>(you)</em>":""}${s.host?`<span class="host-mark" title="Host" aria-label="Host">${c.crown(13)}</span>`:""}</span>${ve(s.role)}${$e(e,s)}</li>`).join("")}
    </ul>
    <div class="row over-actions">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${m(((n=e.players.find(s=>s.host))==null?void 0:n.name)??"the host")} to start another round…</p>`}
      <button type="button" class="btn ghost" data-action="leave">Leave</button>
    </div>
  </div>`}function bt(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${j.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud. You can move night and vote on early.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=R||e.phase==="over";return`<div class="card role-card r-${t}${a?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${a}">
      <span class="role-face">${a?j[t](26):c.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${a?T[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${a?`<p class="muted small">${T[t].blurb}</p>
      ${Ve(e,"small partners")}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function kt(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${G(o)}<span class="pname">${m(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}${o.host?`<span class="host-mark" title="Host" aria-label="Host">${c.crown(13)}</span>`:""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?ve(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" role="img" aria-label="${o.online?"Online":"Away"}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out" role="img" aria-label="Eliminated">${c.skull(14)}</span>`}
          ${$e(e,o)}
        </li>`).join("")}
    </ul>
  </div>`}function wt(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${m(O(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function Mt(e){const t=pt(e),a=e.phase!=="over"&&e.deadline,o=Re(),n=e.phase==="day"&&e.me.role!=="moderator"&&ze(e)?"Morning comes. Discuss who you suspect.":Ge(e),s=e.phase==="night"?ft(e):e.phase==="day"?gt(e):e.phase==="vote"?$t(e):vt(e);return`
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock${He(o)?" urgent":""}"><span id="timer">${De(o)}</span></span>`:""}
          </div>
          ${a?`<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${Oe(e,o)})"></span></div>`:""}
          ${n?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${m(n)}</p>`:""}
        </div>
        ${!e.me.alive&&e.phase!=="over"&&e.me.role!=="moderator"?'<div class="notice">You were eliminated. Keep watching, but no hints on the call.</div>':""}
        ${s}
      </div>
      <aside class="side-col">
        ${bt(e)}
        ${e.phase==="over"?"":kt(e)}
        ${wt(e)}
      </aside>
    </section>`}function St(e){if(!e)return`home:${Z}`;const{now:t,...a}=e;return JSON.stringify([a,R,w])}function S(){var o,n;document.body.dataset.phase=(r==null?void 0:r.phase)??"home";const e=St(r);if(e===ie)return;ie=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(g.innerHTML=r?r.phase==="lobby"?ht(r):Mt(r):ut(),a&&((n=g.querySelector(a))==null||n.focus({preventScroll:!0})),!r){const s=g.querySelector(Z==="join"&&!J()?"#code":"#name");s&&matchMedia("(hover: hover)").matches&&s.focus({preventScroll:!0})}}g.addEventListener("click",e=>{var u,d,i;const t=e.target.closest("[data-tab]");if(t){const h=(u=g.querySelector("#name"))==null?void 0:u.value;h!==void 0&&(v.name=h.slice(0,16)),Z=t.dataset.tab==="join"?"join":"host",S();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled||!r||!$)return;const o=Number(a.dataset.seat),n=$,s=h=>{const{phase:y,round:l}=r;k(async()=>{try{M(await b.act(n,h,y,l),!0)}catch(X){throw X instanceof Y&&X.code==="phase_closed"&&L(),X}},a)};switch(a.dataset.action){case"act":if(r.phase==="vote"&&o===r.me.seat)return;s(o);break;case"skip":s(null);break;case"start":k(async()=>M(await b.host(n,"start"),!0),a);break;case"advance":{const{phase:h,round:y}=r;k(async()=>{try{M(await b.host(n,"advance",{phase:h,round:y}),!0)}catch(l){throw l instanceof Y&&l.code==="phase_closed"&&L(),l}},a);break}case"rematch":k(async()=>M(await b.host(n,"rematch"),!0),a);break;case"kick":k(async()=>M(await b.host(n,"kick",{seat:o}),!0),a);break;case"offer-host":w=o,S(),(d=g.querySelector(`[data-action="transfer"][data-seat="${o}"]`))==null||d.focus();break;case"cancel-transfer":w=null,S(),(i=g.querySelector(`[data-action="offer-host"][data-seat="${o}"]`))==null||i.focus();break;case"transfer":{const h=_(o),y=r.moderated?"moderator":"host";k(async()=>{try{M(await b.host(n,"transfer",{seat:o}),!0),A(`${h} is now the ${y}.`)}finally{w=null,S()}},a);break}case"day":k(async()=>M(await b.host(n,"settings",{day:Number(a.dataset.value)}),!0),a);break;case"mafia":k(async()=>M(await b.host(n,"settings",{mafia:Number(a.dataset.value)}),!0),a);break;case"toggle-role":R=!R,S();break;case"share":Tt(r.code);break;case"copy-code":Ke(r.code,"Room code copied");break;case"leave":k(async()=>{await b.leave(n),p==null||p.ping(),ke("You left the room.")},a);break}});g.addEventListener("keydown",e=>{var a;if(e.key!=="Escape"||w===null)return;const t=w;w=null,S(),(a=g.querySelector(`[data-action="offer-host"][data-seat="${t}"]`))==null||a.focus()});g.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&r&&$){const a=$;k(async()=>M(await b.host(a,"settings",{reveal:t.checked}),!0))}});g.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});g.addEventListener("submit",e=>{var s,u,d,i,h;e.preventDefault();const t=e.target,a=(((s=t.querySelector("#name"))==null?void 0:s.value)??"").trim(),o=(((u=t.querySelector("#code"))==null?void 0:u.value)??"").trim().toUpperCase(),n=t.querySelector('button[type="submit"]');if(!a){A("Enter your name first."),(d=t.querySelector("#name"))==null||d.focus();return}if(v.name=a.slice(0,16),ye(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){A("Room codes are 5 letters."),(i=t.querySelector("#code"))==null||i.focus();return}if(v.rooms[o]){ae(o,v.rooms[o]);return}k(async()=>{const y=await b.join(o,a);ae(y.code,y.token)},n)}else{const y=((h=t.querySelector('input[name="mode"]:checked'))==null?void 0:h.value)==="moderator";k(async()=>{const l=await b.create(a,y);ae(l.code,l.token)},n)}});async function Ke(e,t){try{await navigator.clipboard.writeText(e),A(t)}catch{A(e)}}async function Tt(e){const t=ct(e),a=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:a,url:t});return}catch(o){if((o==null?void 0:o.name)==="AbortError")return}await Ke(t,"Invite link copied")}ge();const me=J(),oe=me?v.rooms[me]:q(Object.values(v.rooms));oe?($=oe,me||be(Object.keys(v.rooms).find(e=>v.rooms[e]===oe)??null),g.innerHTML='<div class="loading-screen"><span class="spinner"></span>Rejoining your room…</div>',L()):S();
