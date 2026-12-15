(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const u of s.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&o(u)}).observe(document,{childList:!0,subtree:!0});function a(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(n){if(n.ep)return;n.ep=!0;const s=a(n);fetch(n.href,s)}})();const tt="https://tmngedsmgcgbkbkmsnsw.supabase.co",at="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",ot="/assets/vendor/supabase.js",Oe={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",slow_down:"Too many wrong codes. Wait a few minutes and try again.",removed:"The host removed you from this room.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first.",bad_avatar:"That avatar is not available."};class O extends Error{constructor(t){super(Oe[t]??"Connection problem. Check your internet and try again."),this.code=t}}let ne=null;function ce(){return ne??(ne=import(ot).then(e=>e.createClient(tt,at,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw ne=null,e})),ne}async function N(e,t){let a;try{a=await(await ce()).rpc(e,t)}catch{throw new O("network")}if(a.error){const o=Object.keys(Oe).find(n=>{var s,u;return(u=(s=a.error)==null?void 0:s.message)==null?void 0:u.includes(n)})??"network";throw new O(o)}return a.data}const $={create:(e,t)=>N("mafia_create",{p_name:e,p_moderated:t}),join:async(e,t)=>{const a=await N("mafia_join",{p_code:e,p_name:t});if("error"in a)throw new O(a.error);return a},state:e=>N("mafia_state",{p_token:e}),act:(e,t,a,o)=>N("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>N("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>N("mafia_leave",{p_token:e}),avatar:(e,t)=>N("mafia_avatar",{p_token:e,p_avatar:t})};async function nt(e,t){let a=!1,o=!1,n=null;try{n=(await ce()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),n.on("broadcast",{event:"sync"},()=>t()),n.subscribe(u=>{a=u==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var s,u;a&&!o&&((u=n==null?void 0:(s=n.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||u.call(s,()=>{}))},close(){o=!0,a=!1,n&&ce().then(s=>s.removeChannel(n)).catch(()=>{})}}}const g=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,c={mask:(e=20)=>g('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>g('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>g('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>g('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>g('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>g('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>g('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>g('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>g('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>g('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>g('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>g('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>g('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>g('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>g('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>g('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),skip:(e=18)=>g('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},j={mafia:c.mask,doctor:c.shield,detective:c.search,villager:c.person,moderator:c.eye},_={mafia:{name:"Mafia",team:"mafia",blurb:"Each night, pick someone to eliminate with your partners. By day, blend in."},doctor:{name:"Doctor",team:"town",blurb:"Each night, protect one player (you can pick yourself). Not the same person two nights running."},detective:{name:"Detective",team:"town",blurb:"Each night, investigate one player to learn whether they are Mafia."},villager:{name:"Villager",team:"town",blurb:"No night power. Listen closely, find the Mafia and vote them out."},moderator:{name:"Moderator",team:"none",blurb:"You run the game. You see every role; read the script aloud and move phases on."}},Y=e=>e[e.length-1],st=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},Ae=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function R(e,t){const a=st(t,e.seat),o=e.role&&e.role in _?_[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${Ae(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${Ae(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function rt(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=Y(t.filter(n=>n.kind==="lynch"||n.kind==="novote"));return`${a&&e.round>1?`${R(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=Y(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?R(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=Y(e.log.filter(s=>s.kind==="lynch"||s.kind==="death")),o=e.log.find(s=>s.kind==="win");return`${a&&a.round===e.round?`${R(a,e.players)} `:""}${o?R(o,e.players):""}`.trim()}default:return""}}const it=["night-first","night","morning-death","morning-saved","morning-quiet","discuss","vote","lynch","novote","role-mafia","role-doctor","role-detective","role-villager","town-wins","mafia-wins"],J=e=>e&&["mafia","doctor","detective","villager"].includes(e)?[`role-${e}`]:[];function He(e){const t=o=>Y(e.log.filter(n=>n.round===o&&(n.kind==="lynch"||n.kind==="novote"))),a=o=>o?o.kind==="novote"?["novote"]:["lynch",...J(o.role)]:[];switch(e.phase){case"night":return e.round<=1?["night-first"]:[...a(t(e.round-1)),"night"];case"day":{const o=Y(e.log.filter(s=>s.round===e.round&&["death","saved","quiet"].includes(s.kind)));return[...o?o.kind==="death"?["morning-death",...J(o.role)]:o.kind==="saved"?["morning-saved"]:["morning-quiet"]:[],"discuss"]}case"vote":return["vote"];case"over":{const o=Y(e.log.filter(s=>s.round===e.round&&["death","lynch"].includes(s.kind)));return[...o?o.kind==="lynch"?["lynch",...J(o.role)]:["morning-death",...J(o.role)]:[],e.winner==="mafia"?"mafia-wins":"town-wins"]}default:return[]}}const Re="mafia.voice";function X(e=!1){let t=null;try{t=localStorage.getItem(Re)}catch{}return t?t==="on":!e}function lt(e){try{localStorage.setItem(Re,e?"on":"off")}catch{}e||we()}function Q(){return typeof Audio<"u"}const be=e=>`/mafia/voice/${e}.m4a`;let L=null,G=[],se=!1,W=0,de;function De(){return L||(L=new Audio,L.preload="auto",L.addEventListener("ended",()=>{const e=W;clearTimeout(de),de=setTimeout(()=>{e===W&&ue()},220)}),L.addEventListener("error",()=>ue())),L}function ue(){var o,n;const e=G.shift();if(!e)return;const t=De();t.muted=!1,t.src=be(e);const a=W;(n=(o=t.play())==null?void 0:o.catch)==null||n.call(o,()=>{a===W&&(G=[])})}function ke(){var t,a;if(se||!Q())return;se=!0;const e=De();e.paused&&(e.muted=!0,e.src=be("role-mafia"),(a=(t=e.play())==null?void 0:t.then)==null||a.call(t,()=>{e.muted&&(e.pause(),e.muted=!1)},()=>{se=!1,e.muted=!1}))}function ct(){if(Q())for(const e of it)try{fetch(be(e),{priority:"low"}).catch(()=>{})}catch{}}function we(){W++,clearTimeout(de),G=[],L&&(L.pause(),L.removeAttribute("src"))}function Ie(e,t=!1){!e.length||!Q()||!X(t)||(we(),G=[...e],ue())}const Ve="mafia.v1",D=4,dt=12,F=["🦊","🐼","🐸","🐯","🦉","🐙","🦄","🐵","🐨","🐧","🦁","🐺","🕵️","🎩","👻"],H=e=>typeof e=="number"&&Number.isInteger(e)&&e>=1&&e<=F.length?e:null;function ut(){try{const e=JSON.parse(localStorage.getItem(Ve)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t,avatar:H(e.avatar)}}catch{return{name:"",rooms:{},avatar:null}}}const v=ut(),ee=()=>{try{localStorage.setItem(Ve,JSON.stringify(v))}catch{}},m=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),te=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),U=document.querySelector("#app");U.innerHTML=`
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
`;const f=U.querySelector("#screen"),re=U.querySelector("#toast"),P=U.querySelector("#voice"),C=U.querySelector("#reveal"),mt=U.querySelector("#connection");let Ce=0;function q(e){re.textContent=e,re.classList.add("show"),clearTimeout(Ce),Ce=window.setTimeout(()=>re.classList.remove("show"),2800)}let r=null,h=null,y=null,B=0,qe=!1,me="",I=!1,he=0,pe=null,T=null,b=!1,Me=!1,fe="",ae=te()?"join":"host",ye=!navigator.onLine;function Ue(){mt.hidden=!ye}function x(e){ye!==e&&(ye=e,Ue())}Ue();addEventListener("offline",()=>x(!0));addEventListener("online",()=>{h?E():x(!1)});function Se(){const e=X(r==null?void 0:r.moderated);P.innerHTML=e?c.speaker():c.muted(),P.setAttribute("aria-pressed",String(e)),P.title=e?"Narrator voice on":"Narrator voice off",P.setAttribute("aria-label",P.title),P.hidden=!Q()}document.addEventListener("pointerdown",ke,{capture:!0});document.addEventListener("keydown",ke,{capture:!0});let je=!1;P.addEventListener("click",()=>{const e=!X(r==null?void 0:r.moderated);lt(e),Se(),q(e?"Narrator voice on":"Narrator voice off"),e&&r&&r.phase!=="lobby"&&(ke(),Ie(He(r),r.moderated))});const ge=e=>(e*67+12)%360,Ke=e=>{var t;return m(((t=[...e][0])==null?void 0:t.toUpperCase())??"?")},V=(e,t="")=>{const a=H(e.avatar);return a?`<span class="av emoji${t}" style="--h:${ge(e.seat)}" aria-hidden="true">${F[a-1]}</span>`:`<span class="av${t}" style="--h:${ge(e.seat)}" aria-hidden="true">${Ke(e.name)}</span>`};function ht(e,t){if(!("avatar"in e.me))return V(t);const a=H(t.avatar)??0,o=[0,...F.map((n,s)=>s+1)];return`<span class="av-wrap">
    <button type="button" class="av-btn" data-action="avatar-menu" aria-haspopup="true" aria-expanded="${b}" aria-label="Change avatar" title="Change avatar">${V(t)}</button>
    ${b?`<span class="av-menu${Me?" fresh":""}" role="group" aria-label="Choose an avatar">
      ${o.map(n=>`<button type="button" class="av-opt" data-action="avatar" data-value="${n}" aria-pressed="${a===n}" aria-label="${n?`Avatar ${F[n-1]}`:"Your initial"}">${n?F[n-1]:`<span class="av-letter" style="--h:${ge(t.seat)}">${Ke(t.name)}</span>`}</button>`).join("")}
    </span>`:""}
  </span>`}const ve=e=>e.me.host&&(!e.moderated||e.phase==="lobby"||e.phase==="over");function Te(e,t){if(!e.me.host)return"";if(t.seat===e.me.seat){const s=(ve(e)?1:0)+(e.phase==="lobby"?1:0);return'<span class="kick-slot" aria-hidden="true"></span>'.repeat(s)}const a=e.moderated?"moderator":"host";if(T===t.seat)return`<span class="confirm-host" role="group" aria-label="Make ${m(t.name)} the ${a}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${t.seat}">Make ${a}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${t.seat}" aria-label="Cancel">${c.close()}</button></span>`;const o=ve(e)?`<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${t.seat}" aria-label="Make ${m(t.name)} the ${a}" title="Make ${a}">${c.crown(16)}</button>`:"",n=e.phase==="lobby"?`<button type="button" class="kick" data-action="kick" data-seat="${t.seat}" aria-label="Remove ${m(t.name)}" title="Remove">${c.close()}</button>`:"";return o+n}const A=e=>{var t;return((t=r==null?void 0:r.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},ze=(e,t)=>{const a=(e.settings[e.phase]??60)*1e3;return Math.max(0,Math.min(1,t/a)).toFixed(4)},Be=e=>e>0&&e<=1e4,Fe=()=>r!=null&&r.deadline?Math.max(0,r.deadline-(Date.now()+B)):0,We=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},pt=e=>e&&e in _?_[e].name:"Unknown",_e=e=>{var t;return e?`<span class="role-tag r-${m(e)}">${((t=j[e])==null?void 0:t.call(j,13))??""}${m(pt(e))}</span>`:""},xe=e=>e.me.role==="mafia"?e.players.filter(t=>t.role==="mafia"&&t.seat!==e.me.seat):[],Je=(e,t)=>{if(e.me.role!=="mafia")return"";const a=xe(e);if(!a.length)return`<p class="${t}">You are the only Mafia. Work alone.</p>`;const o=a.map(n=>`<strong>${m(n.name)}</strong>${n.alive?"":" <em>(out)</em>"}`).join(", ");return`<p class="${t}">Your partner${a.length>1?"s":""}: ${o}</p>`},Ze=e=>Math.max(1,Math.min(4,Math.floor(e/3))),Ye=e=>Math.max(D,e*3),ft=e=>e>=10?3:e>=7?2:1,yt=(e,t=0)=>Math.min(t||ft(e),Ze(e));function gt(e,t=0){if(e<D)return"";const a=yt(e,t),o=e-a-2;return`${a} Mafia · 1 Doctor · 1 Detective · ${o} Villager${o===1?"":"s"}`}function vt(e){return`${location.origin}/mafia/?room=${e}`}function Ee(e){const t=e?`${location.pathname}?room=${e}`:location.pathname;try{history.replaceState(null,"",t)}catch{}}let Ne=Promise.resolve();function w(e,t){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0,t.setAttribute("aria-busy","true"));const a=Ne.then(()=>$t(e,t));return Ne=a.catch(()=>{}),a}async function $t(e,t){t==null||t.classList.add("loading"),t&&(t.disabled=!0);try{return await e()}catch(a){a instanceof O&&a.code==="not_in_room"?Le("You are no longer in that room."):q(a instanceof Error?a.message:"Something went wrong.");return}finally{t==null||t.classList.remove("loading"),t==null||t.removeAttribute("aria-busy"),t!=null&&t.isConnected&&(t.disabled=!1)}}function Ge(){if(clearTimeout(he),!h)return;const t=document.visibilityState==="hidden"?15e3:y!=null&&y.connected?7e3:2500;he=window.setTimeout(()=>{E()},t)}let z=null;function E(){if(!h)return Promise.resolve();if(z)return z;const e=h;return z=$.state(e).then(t=>{h===e&&(x(!1),S(t))}).catch(t=>{t instanceof O&&t.code==="not_in_room"&&h===e?Le((r==null?void 0:r.phase)==="lobby"?"You were removed from the room.":"That room has closed."):h===e&&x(!0)}).finally(()=>{z=null,Ge()}),z}function S(e,t=!1){const a=r,o=e.now-Date.now();if(B=!qe||o>B+5e3||o<B-1e3?o:Math.max(B,o),qe=!0,a&&e.version<a.version&&e.code===a.code)return;r=e,(!y||(a==null?void 0:a.channel)!==e.channel)&&(y==null||y.close(),y=null,nt(e.channel,()=>{E()}).then(s=>{(r==null?void 0:r.channel)===e.channel&&h?y=s:s.close()})),t&&(y==null||y.ping()),a&&a.code===e.code&&!a.me.host&&e.me.host&&q(e.moderated?"You are now the moderator.":"You are now the host."),b&&(e.phase!=="lobby"||(a==null?void 0:a.code)!==e.code)&&(b=!1),bt(e),T!==null&&((a==null?void 0:a.code)!==e.code||!ve(e)||!e.players.some(s=>s.seat===T))&&(T=null),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&Pe(),e.phase!=="lobby"&&Ie(He(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&Pe(),e.deadline!==(a==null?void 0:a.deadline)&&(pe=null),!je&&X(e.moderated)&&(je=!0,ct()),Se(),M()}function bt(e){if(!h||!("avatar"in e.me)||fe===e.code)return;fe=e.code;const t=H(v.avatar);if(!t||H(e.me.avatar)===t)return;const a=h;$.avatar(a,t).then(o=>{h===a&&S(o,!0)}).catch(()=>{})}function kt(e){var a;if(!r||!h||(v.avatar=e,ee(),b=!1,M(),(a=f.querySelector('[data-action="avatar-menu"]'))==null||a.focus({preventScroll:!0}),H(r.me.avatar)===e))return;const t=h;w(async()=>S(await $.avatar(t,e),!0))}function Xe(e){var t;b&&(b=!1,M(),e&&((t=f.querySelector('[data-action="avatar-menu"]'))==null||t.focus({preventScroll:!0})))}function ie(e,t){v.rooms[e]=t,ee(),h=t,Ee(e),f.innerHTML='<div class="loading-screen"><span class="spinner"></span>Opening your room…</div>',E()}function Le(e){if(r)delete v.rooms[r.code];else for(const[t,a]of Object.entries(v.rooms))a===h&&delete v.rooms[t];ee(),y==null||y.close(),y=null,clearTimeout(he),h=null,r=null,x(!1),me="",T=null,b=!1,fe="",we(),Ee(null),M(),e&&q(e)}setInterval(()=>{var o;if(!(r!=null&&r.deadline))return;const e=Fe(),t=f.querySelector("#timer"),a=f.querySelector("#timer-bar");t&&(t.textContent=We(e)),a&&(a.style.transform=`scaleX(${ze(r,e)})`),(o=f.querySelector(".clock"))==null||o.classList.toggle("urgent",Be(e)),e===0&&pe!==r.deadline&&(pe=r.deadline,setTimeout(()=>{E()},250+Math.random()*600))},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?E():(I=!1,C.hidden=!0,M(),Ge())});addEventListener("pageshow",()=>{E()});function Pe(){const e=r==null?void 0:r.me.role;if(!e)return;I=!1;const t=_[e];C.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${j[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${Je(r,"partners")}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it to yourself."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,C.hidden=!1,C.querySelector("#reveal-ok").focus()}C.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===C)&&(C.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!C.hidden&&(C.hidden=!0)});function wt(){const e=te(),t=m(v.name),a=ae;return`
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
          <li class="r-${o}"><span class="ic">${j[o](22)}</span><div><strong>${_[o].name}</strong><p>${_[o].blurb}</p></div></li>`).join("")}
      </ul>
    </section>`}function Mt(e){return`<span class="code-tiles" aria-label="Room code ${m(e.split("").join(" "))}">${[...e].map(t=>`<span>${m(t)}</span>`).join("")}</span>`}function St(e){const t=e.players.filter(l=>!(e.moderated&&l.host)),a=e.me.host,o=e.players.find(l=>l.host),n=Math.max(0,D-t.length),s=e.settings,u=[60,120,180,300],d=s.mafia??0,i=Ze(Math.max(t.length,D)),k=i<4?` ${i+1} Mafia needs ${Ye(i+1)}.`:"",p=t.length<D?`${i} Mafia to start.${k}`:`${i===1?"1 Mafia":`Up to ${i} Mafia`} with ${t.length} players.${k}`;return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${Mt(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${c.share()} Invite friends</button>
            <button type="button" class="btn" data-action="copy-code">${c.copy()} Copy code</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${dt}</span></div>
          <ul class="people">
            ${e.players.map(l=>`
              <li class="person${l.seat===e.me.seat?" me":""}">
                ${l.seat===e.me.seat?ht(e,l):V(l)}
                <span class="pname">${m(l.name)}${l.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${l.host?`<span class="badge host">${c.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${l.online?" on":""}" role="img" aria-label="${l.online?"Online":"Away"}" title="${l.online?"Online":"Away"}"></span>
                ${a?Te(e,l):""}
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
            <div><dt>Roles</dt><dd>${gt(t.length,d).split(" · ").filter(Boolean).map(l=>`<span class="nowrap">${l}</span>`).join(" · ")||`Needs ${D}+ players`}</dd></div>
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
              ${[1,2,3,4].map(l=>`<button type="button" data-action="mafia" data-value="${l}" aria-pressed="${d!==0&&Math.min(d,i)===l}" ${a&&l<=i?"":"disabled"}${l>i?` class="na" title="Needs ${Ye(l)}+ players"`:""}>${l}</button>`).join("")}
            </div>
            <p class="mafia-hint">${p}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${s.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles when players are out</span>
          </label>
        </div>
        <button type="button" class="btn ghost wide" data-action="leave">Leave room</button>
      </aside>
    </section>`}function Tt(e){switch(e.phase){case"night":return{icon:c.moon(18),label:`Night ${e.round}`};case"day":return{icon:c.sun(18),label:`Day ${e.round}`};case"vote":return{icon:c.ballot(18),label:`Vote ${e.round}`};default:return{icon:c.trophy(18),label:"Game over"}}}function Z(e,t,a,o){return`<div class="picks" role="group" aria-label="${m(o.label)}">
    ${t.map(n=>{var k,p;const s=((k=o.marks)==null?void 0:k.get(n.seat))??[],u=((p=o.counts)==null?void 0:p.get(n.seat))??0,d=o.lockSelf&&n.seat===e.me.seat,i=e.me.role==="mafia"&&n.role==="mafia"&&n.seat!==e.me.seat;return`<button type="button" class="pick${a===n.seat?" sel":""}${d?" self":""}${i?" ally":""}" data-action="${o.action}" data-seat="${n.seat}"
        aria-pressed="${a===n.seat}" ${o.disabled||d?"disabled":""}>
        ${V(n," lg")}
        <span class="pick-name">${m(n.name)}${n.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${i?`<span class="ally-tag">${j.mafia(11)}Partner</span>`:""}
        ${o.counts?`<span class="tally" aria-label="${u} vote${u===1?"":"s"}">${u||""}</span>`:""}
        ${s.length?`<span class="marks">${s.map(l=>m(l)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function _t(e){var n;const t=e.me,a=e.players.filter(s=>s.alive&&s.role!=="moderator"),o=((n=e.actions.find(s=>s.actor===t.seat))==null?void 0:n.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(u=>{const d=e.players.filter(i=>i.role===u&&i.alive);return d.length?d.map(i=>{const k=e.actions.find(p=>p.actor===i.seat);return`<li>${_e(u)}<span>${m(i.name)}</span><span class="arrow">→</span><strong>${k?m(A(k.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">The night ends when everyone has chosen or the timer runs out.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${c.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"The Mafia, Doctor and Detective are choosing. Stay quiet until morning.":"Watch quietly — no hints on the call."}</p>
    </div>`;if(t.role==="mafia"){const s=new Map;for(const d of e.actions)d.kind!=="kill"||d.target===null||d.actor===t.seat||s.set(d.target,[...s.get(d.target)??[],A(d.actor)]);const u=xe(e).filter(d=>d.alive);return`<div class="panel"><h3>${c.target(18)} Choose your target</h3>
      <p class="muted">${u.length?`Agree with ${u.map(d=>m(d.name)).join(" and ")}. A tie is settled at random.`:"Pick someone to eliminate tonight."}</p>
      ${Z(e,a.filter(d=>d.role!=="mafia"),o,{action:"act",label:"Choose a target",marks:s})}
      <p class="locked">${o!==null?`Target: <strong>${m(A(o))}</strong>. You can change it until night ends.`:"Tap a player to choose your target."}</p></div>`}return t.role==="doctor"?`<div class="panel"><h3>${c.shield(18)} Protect someone</h3>
      <p class="muted">If the Mafia picks them tonight, they survive. You can pick yourself.</p>
      ${Z(e,a,o,{action:"act",label:"Choose someone to protect"})}
      <p class="locked">${o!==null?`Protecting <strong>${m(A(o))}</strong>.`:"Tap a player to protect them."}</p></div>`:`<div class="panel"><h3>${c.search(18)} Investigate someone</h3>
    <p class="muted">You'll learn at dawn whether they are Mafia.</p>
    ${Z(e,a.filter(s=>s.seat!==t.seat),o,{action:"act",label:"Choose someone to investigate"})}
    <p class="locked">${o!==null?`Investigating <strong>${m(A(o))}</strong>.`:"Tap a player to investigate them."}</p></div>`}function Qe(e){const t=Y(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?c.skull(30):t.kind==="saved"?c.shield(30):c.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${m(R(t,e.players))}</p></div>`}function Et(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${c.search(18)}
    <span>Your investigation: <strong>${m(A(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function Lt(e){const t=e.me.host;return`<div class="panel">
    ${Qe(e)}
    ${Et(e)}
    <h3>Discuss</h3>
    <p class="muted">Talk it over on your call. Who is lying? Voting opens when the timer ends.</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Start the vote now</button>':""}
  </div>`}function At(e){const t=e.me,a=e.players.filter(i=>i.alive&&i.role!=="moderator"),o=e.votes.find(i=>i.actor===t.seat),n=new Map,s=new Map;for(const i of e.votes)i.target!==null&&(n.set(i.target,(n.get(i.target)??0)+1),s.set(i.target,[...s.get(i.target)??[],A(i.actor)]));const u=e.votes.filter(i=>i.target===null).map(i=>A(i.actor)),d=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${c.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${d?"Most votes is out. A tie, or as many skips as top votes, means nobody leaves.":"Watching the vote."}</p>
    ${Z(e,a,o?o.target:null,{action:"act",label:"Vote for a player",counts:n,marks:s,disabled:!d,lockSelf:!0})}
    <div class="skip-row">
      ${d?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${c.skip()} Skip vote</button>`:""}
      ${u.length?`<span class="muted">Skipped: ${u.map(m).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function Ct(e){var n;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?_[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?c.sun(40):c.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(s=>s.role!=="moderator").map(s=>`
        <li class="person${s.alive?"":" dead"}${s.seat===e.me.seat?" me":""}">${V(s)}<span class="pname">${m(s.name)}${s.seat===e.me.seat?" <em>(you)</em>":""}${s.host?`<span class="host-mark" title="Host" aria-label="Host">${c.crown(13)}</span>`:""}</span>${_e(s.role)}${Te(e,s)}</li>`).join("")}
    </ul>
    <div class="row over-actions">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${m(((n=e.players.find(s=>s.host))==null?void 0:n.name)??"the host")} to start another round…</p>`}
      <button type="button" class="btn ghost" data-action="leave">Leave</button>
    </div>
  </div>`}function qt(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${j.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud. You can move night and vote on early.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=I||e.phase==="over";return`<div class="card role-card r-${t}${a?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${a}">
      <span class="role-face">${a?j[t](26):c.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${a?_[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${a?`<p class="muted small">${_[t].blurb}</p>
      ${Je(e,"small partners")}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function jt(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${V(o)}<span class="pname">${m(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}${o.host?`<span class="host-mark" title="Host" aria-label="Host">${c.crown(13)}</span>`:""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?_e(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" role="img" aria-label="${o.online?"Online":"Away"}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out" role="img" aria-label="Eliminated">${c.skull(14)}</span>`}
          ${Te(e,o)}
        </li>`).join("")}
    </ul>
  </div>`}function Yt(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${m(R(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function Nt(e){const t=Tt(e),a=e.phase!=="over"&&e.deadline,o=Fe(),n=e.phase==="day"&&e.me.role!=="moderator"&&Qe(e)?"Morning comes. Discuss who you suspect.":rt(e),s=e.phase==="night"?_t(e):e.phase==="day"?Lt(e):e.phase==="vote"?At(e):Ct(e);return`
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock${Be(o)?" urgent":""}"><span id="timer">${We(o)}</span></span>`:""}
          </div>
          ${a?`<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${ze(e,o)})"></span></div>`:""}
          ${n?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${m(n)}</p>`:""}
        </div>
        ${!e.me.alive&&e.phase!=="over"&&e.me.role!=="moderator"?'<div class="notice">You were eliminated. Keep watching, but no hints on the call.</div>':""}
        ${s}
      </div>
      <aside class="side-col">
        ${qt(e)}
        ${e.phase==="over"?"":jt(e)}
        ${Yt(e)}
      </aside>
    </section>`}function Pt(e){if(!e)return`home:${ae}`;const{now:t,...a}=e;return JSON.stringify([a,I,T,b])}function M(){var o,n;document.body.dataset.phase=(r==null?void 0:r.phase)??"home";const e=Pt(r);if(e===me)return;me=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(f.innerHTML=r?r.phase==="lobby"?St(r):Nt(r):wt(),Me=!1,a&&((n=f.querySelector(a))==null||n.focus({preventScroll:!0})),!r){const s=f.querySelector(ae==="join"&&!te()?"#code":"#name");s&&matchMedia("(hover: hover)").matches&&s.focus({preventScroll:!0})}}f.addEventListener("click",e=>{var u,d,i,k;const t=e.target.closest("[data-tab]");if(t){const p=(u=f.querySelector("#name"))==null?void 0:u.value;p!==void 0&&(v.name=p.slice(0,16)),ae=t.dataset.tab==="join"?"join":"host",M();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled||!r||!h)return;const o=Number(a.dataset.seat),n=h,s=p=>{const{phase:l,round:K}=r;w(async()=>{try{S(await $.act(n,p,l,K),!0)}catch(oe){throw oe instanceof O&&oe.code==="phase_closed"&&E(),oe}},a)};switch(a.dataset.action){case"act":if(r.phase==="vote"&&o===r.me.seat)return;s(o);break;case"skip":s(null);break;case"start":w(async()=>S(await $.host(n,"start"),!0),a);break;case"advance":{const{phase:p,round:l}=r;w(async()=>{try{S(await $.host(n,"advance",{phase:p,round:l}),!0)}catch(K){throw K instanceof O&&K.code==="phase_closed"&&E(),K}},a);break}case"rematch":w(async()=>S(await $.host(n,"rematch"),!0),a);break;case"kick":w(async()=>S(await $.host(n,"kick",{seat:o}),!0),a);break;case"offer-host":T=o,M(),(d=f.querySelector(`[data-action="transfer"][data-seat="${o}"]`))==null||d.focus();break;case"cancel-transfer":T=null,M(),(i=f.querySelector(`[data-action="offer-host"][data-seat="${o}"]`))==null||i.focus();break;case"transfer":{const p=A(o),l=r.moderated?"moderator":"host";w(async()=>{try{S(await $.host(n,"transfer",{seat:o}),!0),q(`${p} is now the ${l}.`)}finally{T=null,M()}},a);break}case"day":w(async()=>S(await $.host(n,"settings",{day:Number(a.dataset.value)}),!0),a);break;case"mafia":w(async()=>S(await $.host(n,"settings",{mafia:Number(a.dataset.value)}),!0),a);break;case"avatar-menu":b=!b,Me=b,M(),b&&((k=f.querySelector('.av-opt[aria-pressed="true"]'))==null||k.focus({preventScroll:!0}));break;case"avatar":kt(H(Number(a.dataset.value)));break;case"toggle-role":I=!I,M();break;case"share":Ot(r.code);break;case"copy-code":et(r.code,"Room code copied");break;case"leave":w(async()=>{await $.leave(n),y==null||y.ping(),Le("You left the room.")},a);break}});document.addEventListener("click",e=>{var t,a;b&&!((a=(t=e.target).closest)!=null&&a.call(t,".av-wrap"))&&Xe(!1)});f.addEventListener("keydown",e=>{var a;if(e.key==="Escape"&&b){Xe(!0);return}if(e.key!=="Escape"||T===null)return;const t=T;T=null,M(),(a=f.querySelector(`[data-action="offer-host"][data-seat="${t}"]`))==null||a.focus()});f.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&r&&h){const a=h;w(async()=>S(await $.host(a,"settings",{reveal:t.checked}),!0))}});f.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});f.addEventListener("submit",e=>{var s,u,d,i,k;e.preventDefault();const t=e.target,a=(((s=t.querySelector("#name"))==null?void 0:s.value)??"").trim(),o=(((u=t.querySelector("#code"))==null?void 0:u.value)??"").trim().toUpperCase(),n=t.querySelector('button[type="submit"]');if(!a){q("Enter your name first."),(d=t.querySelector("#name"))==null||d.focus();return}if(v.name=a.slice(0,16),ee(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){q("Room codes are 5 letters."),(i=t.querySelector("#code"))==null||i.focus();return}if(v.rooms[o]){ie(o,v.rooms[o]);return}w(async()=>{const p=await $.join(o,a);ie(p.code,p.token)},n)}else{const p=((k=t.querySelector('input[name="mode"]:checked'))==null?void 0:k.value)==="moderator";w(async()=>{const l=await $.create(a,p);ie(l.code,l.token)},n)}});async function et(e,t){try{await navigator.clipboard.writeText(e),q(t)}catch{q(e)}}async function Ot(e){const t=vt(e),a=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:a,url:t});return}catch(o){if((o==null?void 0:o.name)==="AbortError")return}await et(t,"Invite link copied")}Se();const $e=te(),le=$e?v.rooms[$e]:Y(Object.values(v.rooms));le?(h=le,$e||Ee(Object.keys(v.rooms).find(e=>v.rooms[e]===le)??null),f.innerHTML='<div class="loading-screen"><span class="spinner"></span>Rejoining your room…</div>',E()):M();
