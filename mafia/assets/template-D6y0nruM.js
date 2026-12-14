(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const c of s.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&o(c)}).observe(document,{childList:!0,subtree:!0});function a(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(n){if(n.ep)return;n.ep=!0;const s=a(n);fetch(n.href,s)}})();const Re="https://tmngedsmgcgbkbkmsnsw.supabase.co",Oe="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",He="/assets/vendor/supabase.js",ke={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first."};class R extends Error{constructor(t){super(ke[t]??"Connection problem. Check your internet and try again."),this.code=t}}let Z=null;function te(){return Z??(Z=import(He).then(e=>e.createClient(Re,Oe,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw Z=null,e})),Z}async function Y(e,t){let a;try{a=await(await te()).rpc(e,t)}catch{throw new R("network")}if(a.error){const o=Object.keys(ke).find(n=>{var s,c;return(c=(s=a.error)==null?void 0:s.message)==null?void 0:c.includes(n)})??"network";throw new R(o)}return a.data}const $={create:(e,t)=>Y("mafia_create",{p_name:e,p_moderated:t}),join:(e,t)=>Y("mafia_join",{p_code:e,p_name:t}),state:e=>Y("mafia_state",{p_token:e}),act:(e,t,a,o)=>Y("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>Y("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>Y("mafia_leave",{p_token:e})};async function De(e,t){let a=!1,o=!1,n=null;try{n=(await te()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),n.on("broadcast",{event:"sync"},()=>t()),n.subscribe(c=>{a=c==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var s,c;a&&!o&&((c=n==null?void 0:(s=n.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||c.call(s,()=>{}))},close(){o=!0,a=!1,n&&te().then(s=>s.removeChannel(n)).catch(()=>{})}}}const m=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,l={mask:(e=20)=>m('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>m('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>m('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>m('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>m('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>m('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>m('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>m('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>m('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>m('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>m('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>m('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>m('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>m('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>m('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>m('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>m('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),skip:(e=18)=>m('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},P={mafia:l.mask,doctor:l.shield,detective:l.search,villager:l.person,moderator:l.eye},w={mafia:{name:"Mafia",team:"mafia",blurb:"Each night, pick someone to eliminate with your partners. By day, blend in."},doctor:{name:"Doctor",team:"town",blurb:"Each night, protect one player (you can pick yourself). Not the same person two nights running."},detective:{name:"Detective",team:"town",blurb:"Each night, investigate one player to learn whether they are Mafia."},villager:{name:"Villager",team:"town",blurb:"No night power. Listen closely, find the Mafia and vote them out."},moderator:{name:"Moderator",team:"none",blurb:"You run the game. You see every role; read the script aloud and move phases on."}},q=e=>e[e.length-1],Ie=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},fe=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function N(e,t){const a=Ie(t,e.seat),o=e.role&&e.role in w?w[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${fe(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${fe(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function Ve(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=q(t.filter(n=>n.kind==="lynch"||n.kind==="novote"));return`${a&&e.round>1?`${N(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=q(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?N(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=q(e.log.filter(s=>s.kind==="lynch"||s.kind==="death")),o=e.log.find(s=>s.kind==="win");return`${a&&a.round===e.round?`${N(a,e.players)} `:""}${o?N(o,e.players):""}`.trim()}default:return""}}const Ue=["night-first","night","morning-death","morning-saved","morning-quiet","discuss","vote","lynch","novote","role-mafia","role-doctor","role-detective","role-villager","town-wins","mafia-wins"],I=e=>e&&["mafia","doctor","detective","villager"].includes(e)?[`role-${e}`]:[];function we(e){const t=o=>q(e.log.filter(n=>n.round===o&&(n.kind==="lynch"||n.kind==="novote"))),a=o=>o?o.kind==="novote"?["novote"]:["lynch",...I(o.role)]:[];switch(e.phase){case"night":return e.round<=1?["night-first"]:[...a(t(e.round-1)),"night"];case"day":{const o=q(e.log.filter(s=>s.round===e.round&&["death","saved","quiet"].includes(s.kind)));return[...o?o.kind==="death"?["morning-death",...I(o.role)]:o.kind==="saved"?["morning-saved"]:["morning-quiet"]:[],"discuss"]}case"vote":return["vote"];case"over":{const o=q(e.log.filter(s=>s.round===e.round&&["death","lynch"].includes(s.kind)));return[...o?o.kind==="lynch"?["lynch",...I(o.role)]:["morning-death",...I(o.role)]:[],e.winner==="mafia"?"mafia-wins":"town-wins"]}default:return[]}}const Me="mafia.voice";function K(e=!1){let t=null;try{t=localStorage.getItem(Me)}catch{}return t?t==="on":!e}function ze(e){try{localStorage.setItem(Me,e?"on":"off")}catch{}e||Te()}function B(){return typeof Audio<"u"}const le=e=>`/mafia/voice/${e}.m4a`;let S=null,z=[],G=!1;function Se(){return S||(S=new Audio,S.preload="auto",S.addEventListener("ended",()=>{setTimeout(ae,220)}),S.addEventListener("error",()=>ae())),S}function ae(){var a,o;const e=z.shift();if(!e)return;const t=Se();t.muted=!1,t.src=le(e),(o=(a=t.play())==null?void 0:a.catch)==null||o.call(a,()=>{z=[]})}function ce(){var t,a;if(G||!B())return;G=!0;const e=Se();e.paused&&(e.muted=!0,e.src=le("role-mafia"),(a=(t=e.play())==null?void 0:t.then)==null||a.call(t,()=>{e.muted&&(e.pause(),e.muted=!1)},()=>{G=!1,e.muted=!1}))}function Ke(){if(B())for(const e of Ue)try{fetch(le(e),{priority:"low"}).catch(()=>{})}catch{}}function Te(){z=[],S&&(S.pause(),S.removeAttribute("src"))}function _e(e,t=!1){!e.length||!B()||!K(t)||(Te(),z=[...e],ae())}const Ee="mafia.v1",oe=4,Be=12;function xe(){try{const e=JSON.parse(localStorage.getItem(Ee)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t}}catch{return{name:"",rooms:{}}}}const v=xe(),de=()=>{try{localStorage.setItem(Ee,JSON.stringify(v))}catch{}},d=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),x=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),D=document.querySelector("#app");D.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <a class="back" href="/">← Arcade</a>
      <h1 class="title">${l.mask(22)} Mafia</h1>
      <div class="top-actions"><button type="button" class="icon-btn" id="voice"></button></div>
    </header>
    <div id="screen" class="screen"></div>
  </div>
  <div class="reveal" id="reveal" hidden></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;const f=D.querySelector("#screen"),X=D.querySelector("#toast"),j=D.querySelector("#voice"),C=D.querySelector("#reveal");let ye=0;function E(e){X.textContent=e,X.classList.add("show"),clearTimeout(ye),ye=window.setTimeout(()=>X.classList.remove("show"),2800)}let r=null,g=null,h=null,V=0,ge=!1,ne="",H=!1,se=0,re=null,k=null,W=x()?"join":"host";function ue(){const e=K(r==null?void 0:r.moderated);j.innerHTML=e?l.speaker():l.muted(),j.setAttribute("aria-pressed",String(e)),j.title=e?"Narrator voice on":"Narrator voice off",j.setAttribute("aria-label",j.title),j.hidden=!B()}document.addEventListener("pointerdown",ce,{capture:!0});document.addEventListener("keydown",ce,{capture:!0});let ve=!1;j.addEventListener("click",()=>{const e=!K(r==null?void 0:r.moderated);ze(e),ue(),E(e?"Narrator voice on":"Narrator voice off"),e&&r&&r.phase!=="lobby"&&(ce(),_e(we(r),r.moderated))});const We=e=>(e*67+12)%360,F=(e,t="")=>{var a;return`<span class="av${t}" style="--h:${We(e.seat)}" aria-hidden="true">${d(((a=[...e.name][0])==null?void 0:a.toUpperCase())??"?")}</span>`},Le=e=>e.me.host&&(!e.moderated||e.phase==="lobby"||e.phase==="over");function Ae(e,t){if(!e.me.host||t.seat===e.me.seat)return"";const a=e.moderated?"moderator":"host";if(k===t.seat)return`<span class="confirm-host" role="group" aria-label="Make ${d(t.name)} the ${a}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${t.seat}">Make ${a}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${t.seat}" aria-label="Cancel">${l.close()}</button></span>`;const o=Le(e)?`<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${t.seat}" aria-label="Make ${d(t.name)} the ${a}" title="Make ${a}">${l.crown(16)}</button>`:"",n=e.phase==="lobby"?`<button type="button" class="kick" data-action="kick" data-seat="${t.seat}" aria-label="Remove ${d(t.name)}" title="Remove">${l.close()}</button>`:"";return o+n}const T=e=>{var t;return((t=r==null?void 0:r.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},qe=(e,t)=>{const a=(e.settings[e.phase]??60)*1e3;return Math.max(0,Math.min(1,t/a)).toFixed(4)},Ce=e=>e>0&&e<=1e4,je=()=>r!=null&&r.deadline?Math.max(0,r.deadline-(Date.now()+V)):0,Pe=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},Fe=e=>e&&e in w?w[e].name:"Unknown",he=e=>{var t;return e?`<span class="role-tag r-${d(e)}">${((t=P[e])==null?void 0:t.call(P,13))??""}${d(Fe(e))}</span>`:""};function Je(e){if(e<oe)return"";const t=e>=10?3:e>=7?2:1,a=e-t-2;return`${t} Mafia · 1 Doctor · 1 Detective · ${a} Villager${a===1?"":"s"}`}function Ze(e){return`${location.origin}/mafia/?room=${e}`}function me(e){const t=e?`${location.pathname}?room=${e}`:location.pathname;try{history.replaceState(null,"",t)}catch{}}let $e=Promise.resolve();function b(e,t){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0);const a=$e.then(()=>Ge(e,t));return $e=a.catch(()=>{}),a}async function Ge(e,t){t==null||t.classList.add("loading"),t&&(t.disabled=!0);try{return await e()}catch(a){a instanceof R&&a.code==="not_in_room"?pe("You are no longer in that room."):E(a instanceof Error?a.message:"Something went wrong.");return}finally{t==null||t.classList.remove("loading"),t!=null&&t.isConnected&&(t.disabled=!1)}}function Ye(){if(clearTimeout(se),!g)return;const t=document.visibilityState==="hidden"?15e3:h!=null&&h.connected?7e3:2500;se=window.setTimeout(()=>{L()},t)}let O=null;function L(){if(!g)return Promise.resolve();if(O)return O;const e=g;return O=$.state(e).then(t=>{g===e&&M(t)}).catch(t=>{t instanceof R&&t.code==="not_in_room"&&g===e&&pe((r==null?void 0:r.phase)==="lobby"?"You were removed from the room.":"That room has closed.")}).finally(()=>{O=null,Ye()}),O}function M(e,t=!1){const a=r,o=e.now-Date.now();if(V=!ge||Math.abs(o-V)>5e3?o:Math.max(V,o),ge=!0,a&&e.version<a.version&&e.code===a.code)return;r=e,(!h||(a==null?void 0:a.channel)!==e.channel)&&(h==null||h.close(),h=null,De(e.channel,()=>{L()}).then(s=>{(r==null?void 0:r.channel)===e.channel&&g?h=s:s.close()})),t&&(h==null||h.ping()),a&&a.code===e.code&&!a.me.host&&e.me.host&&E(e.moderated?"You are now the moderator.":"You are now the host."),k!==null&&(!Le(e)||!e.players.some(s=>s.seat===k))&&(k=null),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&be(),e.phase!=="lobby"&&_e(we(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&be(),e.deadline!==(a==null?void 0:a.deadline)&&(re=null),!ve&&K(e.moderated)&&(ve=!0,Ke()),ue(),_()}function Q(e,t){v.rooms[e]=t,de(),g=t,me(e),L()}function pe(e){if(r)delete v.rooms[r.code];else for(const[t,a]of Object.entries(v.rooms))a===g&&delete v.rooms[t];de(),h==null||h.close(),h=null,clearTimeout(se),g=null,r=null,ne="",me(null),_(),e&&E(e)}setInterval(()=>{var o;if(!(r!=null&&r.deadline))return;const e=je(),t=f.querySelector("#timer"),a=f.querySelector("#timer-bar");t&&(t.textContent=Pe(e)),a&&(a.style.transform=`scaleX(${qe(r,e)})`),(o=f.querySelector(".clock"))==null||o.classList.toggle("urgent",Ce(e)),e===0&&re!==r.deadline&&(re=r.deadline,setTimeout(()=>{L()},250+Math.random()*600))},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?L():Ye()});addEventListener("pageshow",()=>{L()});function be(){const e=r==null?void 0:r.me.role;if(!e)return;H=!1;const t=w[e],a=e==="mafia"?r.players.filter(o=>o.role==="mafia"&&o.seat!==r.me.seat):[];C.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${P[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${a.length?`<p class="partners">Your partner${a.length>1?"s":""}: <strong>${a.map(o=>d(o.name)).join(", ")}</strong></p>`:""}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it to yourself."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,C.hidden=!1,C.querySelector("#reveal-ok").focus()}C.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===C)&&(C.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!C.hidden&&(C.hidden=!0)});function Xe(){const e=x(),t=d(v.name),a=W;return`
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
              pattern="[A-Za-z]{5}" placeholder="ABCDE" value="${d(e)}" required /></label>`:""}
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
          <li class="r-${o}"><span class="ic">${P[o](22)}</span><div><strong>${w[o].name}</strong><p>${w[o].blurb}</p></div></li>`).join("")}
      </ul>
    </section>`}function Qe(e){return`<span class="code-tiles" aria-label="Room code ${d(e.split("").join(" "))}">${[...e].map(t=>`<span>${d(t)}</span>`).join("")}</span>`}function et(e){const t=e.players.filter(i=>!(e.moderated&&i.host)),a=e.me.host,o=e.players.find(i=>i.host),n=Math.max(0,oe-t.length),s=e.settings,c=[60,120,180,300];return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${Qe(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${l.share()} Invite friends</button>
            <button type="button" class="btn" data-action="copy-code">${l.copy()} Copy code</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${Be}</span></div>
          <ul class="people">
            ${e.players.map(i=>`
              <li class="person${i.seat===e.me.seat?" me":""}">
                ${F(i)}
                <span class="pname">${d(i.name)}${i.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${i.host?`<span class="badge host">${l.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${i.online?" on":""}" title="${i.online?"Online":"Away"}"></span>
                ${a?Ae(e,i):""}
              </li>`).join("")}
          </ul>
          ${a?`<button type="button" class="btn primary wide" data-action="start" ${n?"disabled":""}>${n?`Waiting for ${n} more player${n===1?"":"s"}`:"Start game"}</button>`:`<p class="waiting">Waiting for ${d((o==null?void 0:o.name)??"the host")} to start…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narration</dt><dd>${e.moderated?`${d((o==null?void 0:o.name)??"Host")} moderates`:"The app narrates"}</dd></div>
            <div><dt>Roles</dt><dd>${Je(t.length)||`Needs ${oe}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Discussion time</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${c.map(i=>`<button type="button" data-action="day" data-value="${i}" aria-pressed="${s.day===i}" ${a?"":"disabled"}>${i/60}m</button>`).join("")}
            </div>
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${s.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles when players are out</span>
          </label>
        </div>
        <button type="button" class="btn ghost wide" data-action="leave">Leave room</button>
      </aside>
    </section>`}function tt(e){switch(e.phase){case"night":return{icon:l.moon(18),label:`Night ${e.round}`};case"day":return{icon:l.sun(18),label:`Day ${e.round}`};case"vote":return{icon:l.ballot(18),label:`Vote ${e.round}`};default:return{icon:l.trophy(18),label:"Game over"}}}function U(e,t,a,o){return`<div class="picks" role="group">
    ${t.map(n=>{var u,p;const s=((u=o.marks)==null?void 0:u.get(n.seat))??[],c=((p=o.counts)==null?void 0:p.get(n.seat))??0,i=o.lockSelf&&n.seat===e.me.seat;return`<button type="button" class="pick${a===n.seat?" sel":""}${i?" self":""}" data-action="${o.action}" data-seat="${n.seat}"
        aria-pressed="${a===n.seat}" ${o.disabled||i?"disabled":""}>
        ${F(n," lg")}
        <span class="pick-name">${d(n.name)}${n.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${o.counts?`<span class="tally" aria-label="${c} vote${c===1?"":"s"}">${c}</span>`:""}
        ${s.length?`<span class="marks">${s.map(y=>d(y)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function at(e){var n;const t=e.me,a=e.players.filter(s=>s.alive&&s.role!=="moderator"),o=((n=e.actions.find(s=>s.actor===t.seat))==null?void 0:n.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(c=>{const i=e.players.filter(u=>u.role===c&&u.alive);return i.length?i.map(u=>{const p=e.actions.find(y=>y.actor===u.seat);return`<li>${he(c)}<span>${d(u.name)}</span><span class="arrow">→</span><strong>${p?d(T(p.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">The night ends when everyone has chosen or the timer runs out.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${l.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"The Mafia, Doctor and Detective are choosing. Stay quiet until morning.":"Watch quietly — no hints on the call."}</p>
    </div>`;if(t.role==="mafia"){const s=new Map;for(const i of e.actions)i.kind!=="kill"||i.target===null||i.actor===t.seat||s.set(i.target,[...s.get(i.target)??[],T(i.actor)]);const c=e.players.filter(i=>i.role==="mafia"&&i.seat!==t.seat&&i.alive);return`<div class="panel"><h3>${l.target(18)} Choose your target</h3>
      <p class="muted">${c.length?`Agree with ${c.map(i=>d(i.name)).join(" and ")}. A tie is settled at random.`:"Pick someone to eliminate tonight."}</p>
      ${U(e,a.filter(i=>i.role!=="mafia"),o,{action:"act",marks:s})}
      ${o!==null?`<p class="locked">Target: <strong>${d(T(o))}</strong>. You can change it until night ends.</p>`:""}</div>`}return t.role==="doctor"?`<div class="panel"><h3>${l.shield(18)} Protect someone</h3>
      <p class="muted">If the Mafia picks them tonight, they survive. You can pick yourself.</p>
      ${U(e,a,o,{action:"act"})}
      ${o!==null?`<p class="locked">Protecting <strong>${d(T(o))}</strong>.</p>`:""}</div>`:`<div class="panel"><h3>${l.search(18)} Investigate someone</h3>
    <p class="muted">You'll learn at dawn whether they are Mafia.</p>
    ${U(e,a.filter(s=>s.seat!==t.seat),o,{action:"act"})}
    ${o!==null?`<p class="locked">Investigating <strong>${d(T(o))}</strong>.</p>`:""}</div>`}function ot(e){const t=q(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?l.skull(30):t.kind==="saved"?l.shield(30):l.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${d(N(t,e.players))}</p></div>`}function nt(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${l.search(18)}
    <span>Your investigation: <strong>${d(T(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function st(e){const t=e.me.host;return`<div class="panel">
    ${ot(e)}
    ${nt(e)}
    <h3>Discuss</h3>
    <p class="muted">Talk it over on your call. Who is lying? Voting opens when the timer ends.</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Start the vote now</button>':""}
  </div>`}function rt(e){const t=e.me,a=e.players.filter(u=>u.alive&&u.role!=="moderator"),o=e.votes.find(u=>u.actor===t.seat),n=new Map,s=new Map;for(const u of e.votes)u.target!==null&&(n.set(u.target,(n.get(u.target)??0)+1),s.set(u.target,[...s.get(u.target)??[],T(u.actor)]));const c=e.votes.filter(u=>u.target===null).map(u=>T(u.actor)),i=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${l.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${i?"Most votes is out. A tie, or as many skips as top votes, means nobody leaves.":"Watching the vote."}</p>
    ${U(e,a,o?o.target:null,{action:"act",counts:n,marks:s,disabled:!i,lockSelf:!0})}
    <div class="skip-row">
      ${i?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${l.skip()} Skip vote</button>`:""}
      ${c.length?`<span class="muted">Skipped: ${c.map(d).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function it(e){var n;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?w[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?l.sun(40):l.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(s=>s.role!=="moderator").map(s=>`
        <li class="person${s.alive?"":" dead"}">${F(s)}<span class="pname">${d(s.name)}</span>${he(s.role)}</li>`).join("")}
    </ul>
    <div class="row">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${d(((n=e.players.find(s=>s.host))==null?void 0:n.name)??"the host")} to start another round…</p>`}
      <button type="button" class="btn ghost" data-action="leave">Leave</button>
    </div>
  </div>`}function lt(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${P.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud. You can move night and vote on early.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=t==="mafia"?e.players.filter(n=>n.role==="mafia"&&n.seat!==e.me.seat):[],o=H||e.phase==="over";return`<div class="card role-card r-${t}${o?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${o}">
      <span class="role-face">${o?P[t](26):l.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${o?w[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${o?`<p class="muted small">${w[t].blurb}</p>
      ${a.length?`<p class="small">Partners: <strong>${a.map(n=>d(n.name)).join(", ")}</strong></p>`:""}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function ct(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${F(o)}<span class="pname">${d(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}${o.host?`<span class="host-mark" title="Host" aria-label="Host">${l.crown(13)}</span>`:""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?he(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out">${l.skull(14)}</span>`}
          ${Ae(e,o)}
        </li>`).join("")}
    </ul>
  </div>`}function dt(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${d(N(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function ut(e){const t=tt(e),a=e.phase!=="over"&&e.deadline,o=je(),n=Ve(e),s=e.phase==="night"?at(e):e.phase==="day"?st(e):e.phase==="vote"?rt(e):it(e);return`
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock${Ce(o)?" urgent":""}"><span id="timer">${Pe(o)}</span></span>`:""}
          </div>
          ${a?`<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${qe(e,o)})"></span></div>`:""}
          ${n?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${d(n)}</p>`:""}
        </div>
        ${!e.me.alive&&e.phase!=="over"&&e.me.role!=="moderator"?'<div class="notice">You were eliminated. Keep watching, but no hints on the call.</div>':""}
        ${s}
      </div>
      <aside class="side-col">
        ${lt(e)}
        ${ct(e)}
        ${dt(e)}
      </aside>
    </section>`}function ht(e){if(!e)return`home:${W}`;const{now:t,...a}=e;return JSON.stringify([a,H,k])}function _(){var o,n;document.body.dataset.phase=(r==null?void 0:r.phase)??"home";const e=ht(r);if(e===ne)return;ne=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(f.innerHTML=r?r.phase==="lobby"?et(r):ut(r):Xe(),a&&((n=f.querySelector(a))==null||n.focus({preventScroll:!0})),!r){const s=f.querySelector(W==="join"&&!x()?"#code":"#name");s&&matchMedia("(hover: hover)").matches&&s.focus({preventScroll:!0})}}f.addEventListener("click",e=>{var c,i,u;const t=e.target.closest("[data-tab]");if(t){const p=(c=f.querySelector("#name"))==null?void 0:c.value;p!==void 0&&(v.name=p.slice(0,16)),W=t.dataset.tab==="join"?"join":"host",_();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled||!r||!g)return;const o=Number(a.dataset.seat),n=g,s=p=>{const{phase:y,round:A}=r;b(async()=>{try{M(await $.act(n,p,y,A),!0)}catch(J){throw J instanceof R&&J.code==="phase_closed"&&L(),J}},a)};switch(a.dataset.action){case"act":if(r.phase==="vote"&&o===r.me.seat)return;s(o);break;case"skip":s(null);break;case"start":b(async()=>M(await $.host(n,"start"),!0),a);break;case"advance":{const{phase:p,round:y}=r;b(async()=>{try{M(await $.host(n,"advance",{phase:p,round:y}),!0)}catch(A){throw A instanceof R&&A.code==="phase_closed"&&L(),A}},a);break}case"rematch":b(async()=>M(await $.host(n,"rematch"),!0),a);break;case"kick":b(async()=>M(await $.host(n,"kick",{seat:o}),!0),a);break;case"offer-host":k=o,_(),(i=f.querySelector(`[data-action="transfer"][data-seat="${o}"]`))==null||i.focus();break;case"cancel-transfer":k=null,_(),(u=f.querySelector(`[data-action="offer-host"][data-seat="${o}"]`))==null||u.focus();break;case"transfer":{const p=T(o),y=r.moderated?"moderator":"host";b(async()=>{try{M(await $.host(n,"transfer",{seat:o}),!0),E(`${p} is now the ${y}.`)}finally{k=null,_()}},a);break}case"day":b(async()=>M(await $.host(n,"settings",{day:Number(a.dataset.value)}),!0),a);break;case"toggle-role":H=!H,_();break;case"share":mt(r.code);break;case"copy-code":Ne(r.code,"Room code copied");break;case"leave":b(async()=>{await $.leave(n),h==null||h.ping(),pe("You left the room.")},a);break}});f.addEventListener("keydown",e=>{var a;if(e.key!=="Escape"||k===null)return;const t=k;k=null,_(),(a=f.querySelector(`[data-action="offer-host"][data-seat="${t}"]`))==null||a.focus()});f.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&r&&g){const a=g;b(async()=>M(await $.host(a,"settings",{reveal:t.checked}),!0))}});f.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});f.addEventListener("submit",e=>{var s,c,i,u,p;e.preventDefault();const t=e.target,a=(((s=t.querySelector("#name"))==null?void 0:s.value)??"").trim(),o=(((c=t.querySelector("#code"))==null?void 0:c.value)??"").trim().toUpperCase(),n=t.querySelector('button[type="submit"]');if(!a){E("Enter your name first."),(i=t.querySelector("#name"))==null||i.focus();return}if(v.name=a.slice(0,16),de(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){E("Room codes are 5 letters."),(u=t.querySelector("#code"))==null||u.focus();return}if(v.rooms[o]){Q(o,v.rooms[o]);return}b(async()=>{const y=await $.join(o,a);Q(y.code,y.token)},n)}else{const y=((p=t.querySelector('input[name="mode"]:checked'))==null?void 0:p.value)==="moderator";b(async()=>{const A=await $.create(a,y);Q(A.code,A.token)},n)}});async function Ne(e,t){try{await navigator.clipboard.writeText(e),E(t)}catch{E(e)}}async function mt(e){const t=Ze(e),a=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:a,url:t});return}catch(o){if((o==null?void 0:o.name)==="AbortError")return}await Ne(t,"Invite link copied")}ue();const ie=x(),ee=ie?v.rooms[ie]:q(Object.values(v.rooms));ee?(g=ee,ie||me(Object.keys(v.rooms).find(e=>v.rooms[e]===ee)??null),f.innerHTML='<div class="loading-screen"><span class="spinner"></span>Rejoining your room…</div>',L()):_();
