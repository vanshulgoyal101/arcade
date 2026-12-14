(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const n of s)if(n.type==="childList")for(const l of n.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function a(s){const n={};return s.integrity&&(n.integrity=s.integrity),s.referrerPolicy&&(n.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?n.credentials="include":s.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(s){if(s.ep)return;s.ep=!0;const n=a(s);fetch(s.href,n)}})();const $e="https://tmngedsmgcgbkbkmsnsw.supabase.co",be="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",ke="/assets/vendor/supabase.js",de={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first."};class Y extends Error{constructor(t){super(de[t]??"Connection problem. Check your internet and try again."),this.code=t}}let U=null;function B(){return U??(U=import(ke).then(e=>e.createClient($e,be,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw U=null,e})),U}async function j(e,t){let a;try{a=await(await B()).rpc(e,t)}catch{throw new Y("network")}if(a.error){const o=Object.keys(de).find(s=>{var n,l;return(l=(n=a.error)==null?void 0:n.message)==null?void 0:l.includes(s)})??"network";throw new Y(o)}return a.data}const v={create:(e,t)=>j("mafia_create",{p_name:e,p_moderated:t}),join:(e,t)=>j("mafia_join",{p_code:e,p_name:t}),state:e=>j("mafia_state",{p_token:e}),act:(e,t,a,o)=>j("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>j("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>j("mafia_leave",{p_token:e})};async function we(e,t){let a=!1,o=!1,s=null;try{s=(await B()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),s.on("broadcast",{event:"sync"},()=>t()),s.subscribe(l=>{a=l==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var n,l;a&&!o&&((l=s==null?void 0:(n=s.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||l.call(n,()=>{}))},close(){o=!0,a=!1,s&&B().then(n=>n.removeChannel(s)).catch(()=>{})}}}const h=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,c={mask:(e=20)=>h('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>h('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>h('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>h('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>h('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>h('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>h('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>h('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>h('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>h('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>h('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>h('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>h('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>h('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>h('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>h('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>h('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),skip:(e=18)=>h('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},E={mafia:c.mask,doctor:c.shield,detective:c.search,villager:c.person,moderator:c.eye},k={mafia:{name:"Mafia",team:"mafia",blurb:"Each night, pick someone to eliminate with your partners. By day, blend in."},doctor:{name:"Doctor",team:"town",blurb:"Each night, protect one player (you can pick yourself). Not the same person two nights running."},detective:{name:"Detective",team:"town",blurb:"Each night, investigate one player to learn whether they are Mafia."},villager:{name:"Villager",team:"town",blurb:"No night power. Listen closely, find the Mafia and vote them out."},moderator:{name:"Moderator",team:"none",blurb:"You run the game. You see every role; read the script aloud and move phases on."}},C=e=>e[e.length-1],Me=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},re=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function A(e,t){const a=Me(t,e.seat),o=e.role&&e.role in k?k[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${re(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${re(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function F(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=C(t.filter(s=>s.kind==="lynch"||s.kind==="novote"));return`${a&&e.round>1?`${A(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=C(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?A(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=C(e.log.filter(n=>n.kind==="lynch"||n.kind==="death")),o=e.log.find(n=>n.kind==="win");return`${a&&a.round===e.round?`${A(a,e.players)} `:""}${o?A(o,e.players):""}`.trim()}default:return""}}const ue="mafia.voice";function X(e=!1){let t=null;try{t=localStorage.getItem(ue)}catch{}return t?t==="on":!e}function Se(e){try{localStorage.setItem(ue,e?"on":"off")}catch{}!e&&Q()&&speechSynthesis.cancel()}function Q(){return typeof speechSynthesis<"u"&&typeof SpeechSynthesisUtterance<"u"}function pe(e,t=!1){if(!(!e||!Q()||!X(t)))try{speechSynthesis.cancel();const a=new SpeechSynthesisUtterance(e);a.rate=.95,a.pitch=.9;const o=speechSynthesis.getVoices(),s=o.find(n=>/^en(-|_)(GB|US|IN)/i.test(n.lang)&&/natural|premium|enhanced|google/i.test(n.name))??o.find(n=>/^en/i.test(n.lang));s&&(a.voice=s),speechSynthesis.speak(a)}catch{}}const he="mafia.v1",x=4,_e=12;function Te(){try{const e=JSON.parse(localStorage.getItem(he)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t}}catch{return{name:"",rooms:{}}}}const f=Te(),ee=()=>{try{localStorage.setItem(he,JSON.stringify(f))}catch{}},u=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),D=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),R=document.querySelector("#app");R.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <a class="back" href="/">← Arcade</a>
      <h1 class="title">${c.mask(22)} Mafia</h1>
      <div class="top-actions"><button type="button" class="icon-btn" id="voice"></button></div>
    </header>
    <div id="screen" class="screen"></div>
  </div>
  <div class="reveal" id="reveal" hidden></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;const g=R.querySelector("#screen"),V=R.querySelector("#toast"),T=R.querySelector("#voice"),S=R.querySelector("#reveal");let ie=0;function L(e){V.textContent=e,V.classList.add("show"),clearTimeout(ie),ie=window.setTimeout(()=>V.classList.remove("show"),2800)}let r=null,m=null,p=null,me=0,W="",q=!1,G=0,J=null,H=D()?"join":"host";function te(){const e=X(r==null?void 0:r.moderated);T.innerHTML=e?c.speaker():c.muted(),T.setAttribute("aria-pressed",String(e)),T.title=e?"Narrator voice on":"Narrator voice off",T.setAttribute("aria-label",T.title),T.hidden=!Q()}T.addEventListener("click",()=>{const e=!X(r==null?void 0:r.moderated);Se(e),te(),L(e?"Narrator voice on":"Narrator voice off"),e&&r&&r.phase!=="lobby"&&pe(F(r),r.moderated)});const Ee=e=>(e*67+12)%360,I=(e,t="")=>{var a;return`<span class="av${t}" style="--h:${Ee(e.seat)}" aria-hidden="true">${u(((a=[...e.name][0])==null?void 0:a.toUpperCase())??"?")}</span>`},M=e=>{var t;return((t=r==null?void 0:r.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},fe=()=>r!=null&&r.deadline?Math.max(0,r.deadline-(Date.now()+me)):0,ye=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},Le=e=>e&&e in k?k[e].name:"Unknown",ae=e=>{var t;return e?`<span class="role-tag r-${u(e)}">${((t=E[e])==null?void 0:t.call(E,13))??""}${u(Le(e))}</span>`:""};function je(e){if(e<x)return"";const t=e>=10?3:e>=7?2:1,a=e-t-2;return`${t} Mafia · 1 Doctor · 1 Detective · ${a} Villager${a===1?"":"s"}`}function Ae(e){return`${location.origin}/mafia/?room=${e}`}function oe(e){const t=e?`${location.pathname}?room=${e}`:location.pathname;try{history.replaceState(null,"",t)}catch{}}let le=Promise.resolve();function b(e,t){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0);const a=le.then(()=>Pe(e,t));return le=a.catch(()=>{}),a}async function Pe(e,t){t==null||t.classList.add("loading"),t&&(t.disabled=!0);try{return await e()}catch(a){a instanceof Y&&a.code==="not_in_room"?se("You are no longer in that room."):L(a instanceof Error?a.message:"Something went wrong.");return}finally{t==null||t.classList.remove("loading"),t!=null&&t.isConnected&&(t.disabled=!1)}}function ge(){if(clearTimeout(G),!m)return;const t=document.visibilityState==="hidden"?15e3:p!=null&&p.connected?7e3:2500;G=window.setTimeout(()=>{_()},t)}let P=null;function _(){if(!m)return Promise.resolve();if(P)return P;const e=m;return P=v.state(e).then(t=>{m===e&&w(t)}).catch(t=>{t instanceof Y&&t.code==="not_in_room"&&m===e&&se((r==null?void 0:r.phase)==="lobby"?"You were removed from the room.":"That room has closed.")}).finally(()=>{P=null,ge()}),P}function w(e,t=!1){const a=r;if(me=e.now-Date.now(),a&&e.version<a.version&&e.code===a.code)return;r=e,(!p||(a==null?void 0:a.channel)!==e.channel)&&(p==null||p.close(),p=null,we(e.channel,()=>{_()}).then(s=>{(r==null?void 0:r.channel)===e.channel&&m?p=s:s.close()})),t&&(p==null||p.ping()),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&ce(),e.phase!=="lobby"&&pe(F(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&ce(),e.deadline!==(a==null?void 0:a.deadline)&&(J=null),te(),N()}function z(e,t){f.rooms[e]=t,ee(),m=t,oe(e),_()}function se(e){if(r)delete f.rooms[r.code];else for(const[t,a]of Object.entries(f.rooms))a===m&&delete f.rooms[t];ee(),p==null||p.close(),p=null,clearTimeout(G),m=null,r=null,W="",oe(null),N(),e&&L(e)}setInterval(()=>{var o;if(!(r!=null&&r.deadline))return;const e=fe(),t=g.querySelector("#timer"),a=g.querySelector("#timer-bar");if(t&&(t.textContent=ye(e)),a){const s=(r.settings[r.phase]??60)*1e3;a.style.transform=`scaleX(${Math.min(1,e/s)})`}(o=g.querySelector(".clock"))==null||o.classList.toggle("urgent",e>0&&e<=1e4),e===0&&J!==r.deadline&&(J=r.deadline,setTimeout(()=>{_()},250+Math.random()*600))},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?_():ge()});addEventListener("pageshow",()=>{_()});function ce(){const e=r==null?void 0:r.me.role;if(!e)return;q=!1;const t=k[e],a=e==="mafia"?r.players.filter(o=>o.role==="mafia"&&o.seat!==r.me.seat):[];S.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${E[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${a.length?`<p class="partners">Your partner${a.length>1?"s":""}: <strong>${a.map(o=>u(o.name)).join(", ")}</strong></p>`:""}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it to yourself."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,S.hidden=!1,S.querySelector("#reveal-ok").focus()}S.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===S)&&(S.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!S.hidden&&(S.hidden=!0)});function Ce(){const e=D(),t=u(f.name),a=H;return`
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
              pattern="[A-Za-z]{5}" placeholder="ABCDE" value="${u(e)}" required /></label>`:""}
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
          <li class="r-${o}"><span class="ic">${E[o](22)}</span><div><strong>${k[o].name}</strong><p>${k[o].blurb}</p></div></li>`).join("")}
      </ul>
    </section>`}function Ye(e){return`<span class="code-tiles" aria-label="Room code ${u(e.split("").join(" "))}">${[...e].map(t=>`<span>${u(t)}</span>`).join("")}</span>`}function qe(e){const t=e.players.filter(i=>!(e.moderated&&i.host)),a=e.me.host,o=e.players.find(i=>i.host),s=Math.max(0,x-t.length),n=e.settings,l=[60,120,180,300];return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${Ye(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${c.share()} Invite friends</button>
            <button type="button" class="btn" data-action="copy-code">${c.copy()} Copy code</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${_e}</span></div>
          <ul class="people">
            ${e.players.map(i=>`
              <li class="person${i.seat===e.me.seat?" me":""}">
                ${I(i)}
                <span class="pname">${u(i.name)}${i.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${i.host?`<span class="badge host">${c.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${i.online?" on":""}" title="${i.online?"Online":"Away"}"></span>
                ${a&&!i.host?`<button type="button" class="kick" data-action="kick" data-seat="${i.seat}" aria-label="Remove ${u(i.name)}">${c.close()}</button>`:""}
              </li>`).join("")}
          </ul>
          ${a?`<button type="button" class="btn primary wide" data-action="start" ${s?"disabled":""}>${s?`Waiting for ${s} more player${s===1?"":"s"}`:"Start game"}</button>`:`<p class="waiting">Waiting for ${u((o==null?void 0:o.name)??"the host")} to start…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narration</dt><dd>${e.moderated?`${u((o==null?void 0:o.name)??"Host")} moderates`:"The app narrates"}</dd></div>
            <div><dt>Roles</dt><dd>${je(t.length)||`Needs ${x}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Discussion time</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${l.map(i=>`<button type="button" data-action="day" data-value="${i}" aria-pressed="${n.day===i}" ${a?"":"disabled"}>${i/60}m</button>`).join("")}
            </div>
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${n.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles when players are out</span>
          </label>
        </div>
        <button type="button" class="btn ghost wide" data-action="leave">Leave room</button>
      </aside>
    </section>`}function Ne(e){switch(e.phase){case"night":return{icon:c.moon(18),label:`Night ${e.round}`};case"day":return{icon:c.sun(18),label:`Day ${e.round}`};case"vote":return{icon:c.ballot(18),label:`Vote ${e.round}`};default:return{icon:c.trophy(18),label:"Game over"}}}function O(e,t,a,o){return`<div class="picks" role="group">
    ${t.map(s=>{var d,$;const n=((d=o.marks)==null?void 0:d.get(s.seat))??[],l=(($=o.counts)==null?void 0:$.get(s.seat))??0,i=o.lockSelf&&s.seat===e.me.seat;return`<button type="button" class="pick${a===s.seat?" sel":""}${i?" self":""}" data-action="${o.action}" data-seat="${s.seat}"
        aria-pressed="${a===s.seat}" ${o.disabled||i?"disabled":""}>
        ${I(s," lg")}
        <span class="pick-name">${u(s.name)}${s.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${o.counts?`<span class="tally" aria-label="${l} vote${l===1?"":"s"}">${l}</span>`:""}
        ${n.length?`<span class="marks">${n.map(y=>u(y)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function Re(e){var s;const t=e.me,a=e.players.filter(n=>n.alive&&n.role!=="moderator"),o=((s=e.actions.find(n=>n.actor===t.seat))==null?void 0:s.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(l=>{const i=e.players.filter(d=>d.role===l&&d.alive);return i.length?i.map(d=>{const $=e.actions.find(y=>y.actor===d.seat);return`<li>${ae(l)}<span>${u(d.name)}</span><span class="arrow">→</span><strong>${$?u(M($.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">The night ends when everyone has chosen or the timer runs out.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${c.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"The Mafia, Doctor and Detective are choosing. Stay quiet until morning.":"Watch quietly — no hints on the call."}</p>
    </div>`;if(t.role==="mafia"){const n=new Map;for(const i of e.actions)i.kind!=="kill"||i.target===null||i.actor===t.seat||n.set(i.target,[...n.get(i.target)??[],M(i.actor)]);const l=e.players.filter(i=>i.role==="mafia"&&i.seat!==t.seat&&i.alive);return`<div class="panel"><h3>${c.target(18)} Choose your target</h3>
      <p class="muted">${l.length?`Agree with ${l.map(i=>u(i.name)).join(" and ")}. A tie is settled at random.`:"Pick someone to eliminate tonight."}</p>
      ${O(e,a.filter(i=>i.role!=="mafia"),o,{action:"act",marks:n})}
      ${o!==null?`<p class="locked">Target: <strong>${u(M(o))}</strong>. You can change it until night ends.</p>`:""}</div>`}return t.role==="doctor"?`<div class="panel"><h3>${c.shield(18)} Protect someone</h3>
      <p class="muted">If the Mafia picks them tonight, they survive. You can pick yourself.</p>
      ${O(e,a,o,{action:"act"})}
      ${o!==null?`<p class="locked">Protecting <strong>${u(M(o))}</strong>.</p>`:""}</div>`:`<div class="panel"><h3>${c.search(18)} Investigate someone</h3>
    <p class="muted">You'll learn at dawn whether they are Mafia.</p>
    ${O(e,a.filter(n=>n.seat!==t.seat),o,{action:"act"})}
    ${o!==null?`<p class="locked">Investigating <strong>${u(M(o))}</strong>.</p>`:""}</div>`}function Oe(e){const t=C(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?c.skull(30):t.kind==="saved"?c.shield(30):c.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${u(A(t,e.players))}</p></div>`}function De(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${c.search(18)}
    <span>Your investigation: <strong>${u(M(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function He(e){const t=e.me.host;return`<div class="panel">
    ${Oe(e)}
    ${De(e)}
    <h3>Discuss</h3>
    <p class="muted">Talk it over on your call. Who is lying? Voting opens when the timer ends.</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Start the vote now</button>':""}
  </div>`}function Ie(e){const t=e.me,a=e.players.filter(d=>d.alive&&d.role!=="moderator"),o=e.votes.find(d=>d.actor===t.seat),s=new Map,n=new Map;for(const d of e.votes)d.target!==null&&(s.set(d.target,(s.get(d.target)??0)+1),n.set(d.target,[...n.get(d.target)??[],M(d.actor)]));const l=e.votes.filter(d=>d.target===null).map(d=>M(d.actor)),i=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${c.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${i?"Most votes is out. A tie, or as many skips as top votes, means nobody leaves.":"Watching the vote."}</p>
    ${O(e,a,o?o.target:null,{action:"act",counts:s,marks:n,disabled:!i,lockSelf:!0})}
    <div class="skip-row">
      ${i?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${c.skip()} Skip vote</button>`:""}
      ${l.length?`<span class="muted">Skipped: ${l.map(u).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function Ue(e){var s;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?k[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?c.sun(40):c.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(n=>n.role!=="moderator").map(n=>`
        <li class="person${n.alive?"":" dead"}">${I(n)}<span class="pname">${u(n.name)}</span>${ae(n.role)}</li>`).join("")}
    </ul>
    <div class="row">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${u(((s=e.players.find(n=>n.host))==null?void 0:s.name)??"the host")} to start another round…</p>`}
      <button type="button" class="btn ghost" data-action="leave">Leave</button>
    </div>
  </div>`}function Ve(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${E.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud. You can move night and vote on early.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=t==="mafia"?e.players.filter(s=>s.role==="mafia"&&s.seat!==e.me.seat):[],o=q||e.phase==="over";return`<div class="card role-card r-${t}${o?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${o}">
      <span class="role-face">${o?E[t](26):c.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${o?k[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${o?`<p class="muted small">${k[t].blurb}</p>
      ${a.length?`<p class="small">Partners: <strong>${a.map(s=>u(s.name)).join(", ")}</strong></p>`:""}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function ze(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${I(o)}<span class="pname">${u(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?ae(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out">${c.skull(14)}</span>`}
        </li>`).join("")}
    </ul>
  </div>`}function Ke(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${u(A(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function Be(e){const t=Ne(e),a=e.phase!=="over"&&e.deadline,o=F(e),s=e.phase==="night"?Re(e):e.phase==="day"?He(e):e.phase==="vote"?Ie(e):Ue(e);return`
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock"><span id="timer">${ye(fe())}</span></span>`:""}
          </div>
          ${a?'<div class="timer-track"><span id="timer-bar"></span></div>':""}
          ${o?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${u(o)}</p>`:""}
        </div>
        ${!e.me.alive&&e.phase!=="over"&&e.me.role!=="moderator"?'<div class="notice">You were eliminated. Keep watching, but no hints on the call.</div>':""}
        ${s}
      </div>
      <aside class="side-col">
        ${Ve(e)}
        ${ze(e)}
        ${Ke(e)}
      </aside>
    </section>`}function xe(e){if(!e)return`home:${H}`;const{now:t,...a}=e;return JSON.stringify([a,q])}function N(){var o,s;document.body.dataset.phase=(r==null?void 0:r.phase)??"home";const e=xe(r);if(e===W)return;W=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(g.innerHTML=r?r.phase==="lobby"?qe(r):Be(r):Ce(),a&&((s=g.querySelector(a))==null||s.focus({preventScroll:!0})),!r){const n=g.querySelector(H==="join"&&!D()?"#code":"#name");n&&matchMedia("(hover: hover)").matches&&n.focus({preventScroll:!0})}}g.addEventListener("click",e=>{var l;const t=e.target.closest("[data-tab]");if(t){const i=(l=g.querySelector("#name"))==null?void 0:l.value;i!==void 0&&(f.name=i.slice(0,16)),H=t.dataset.tab==="join"?"join":"host",N();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled||!r||!m)return;const o=Number(a.dataset.seat),s=m,n=i=>{const{phase:d,round:$}=r;b(async()=>{try{w(await v.act(s,i,d,$),!0)}catch(y){throw y instanceof Y&&y.code==="phase_closed"&&_(),y}},a)};switch(a.dataset.action){case"act":if(r.phase==="vote"&&o===r.me.seat)return;n(o);break;case"skip":n(null);break;case"start":b(async()=>w(await v.host(s,"start"),!0),a);break;case"advance":b(async()=>w(await v.host(s,"advance"),!0),a);break;case"rematch":b(async()=>w(await v.host(s,"rematch"),!0),a);break;case"kick":b(async()=>w(await v.host(s,"kick",{seat:o}),!0),a);break;case"day":b(async()=>w(await v.host(s,"settings",{day:Number(a.dataset.value)}),!0),a);break;case"toggle-role":q=!q,N();break;case"share":We(r.code);break;case"copy-code":ve(r.code,"Room code copied");break;case"leave":b(async()=>{await v.leave(s),p==null||p.ping(),se("You left the room.")},a);break}});g.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&r&&m){const a=m;b(async()=>w(await v.host(a,"settings",{reveal:t.checked}),!0))}});g.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});g.addEventListener("submit",e=>{var n,l,i,d,$;e.preventDefault();const t=e.target,a=(((n=t.querySelector("#name"))==null?void 0:n.value)??"").trim(),o=(((l=t.querySelector("#code"))==null?void 0:l.value)??"").trim().toUpperCase(),s=t.querySelector('button[type="submit"]');if(!a){L("Enter your name first."),(i=t.querySelector("#name"))==null||i.focus();return}if(f.name=a.slice(0,16),ee(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){L("Room codes are 5 letters."),(d=t.querySelector("#code"))==null||d.focus();return}if(f.rooms[o]){z(o,f.rooms[o]);return}b(async()=>{const y=await v.join(o,a);z(y.code,y.token)},s)}else{const y=(($=t.querySelector('input[name="mode"]:checked'))==null?void 0:$.value)==="moderator";b(async()=>{const ne=await v.create(a,y);z(ne.code,ne.token)},s)}});async function ve(e,t){try{await navigator.clipboard.writeText(e),L(t)}catch{L(e)}}async function We(e){const t=Ae(e),a=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:a,url:t});return}catch(o){if((o==null?void 0:o.name)==="AbortError")return}await ve(t,"Invite link copied")}te();const Z=D(),K=Z?f.rooms[Z]:C(Object.values(f.rooms));K?(m=K,Z||oe(Object.keys(f.rooms).find(e=>f.rooms[e]===K)??null),g.innerHTML='<div class="loading-screen"><span class="spinner"></span>Rejoining your room…</div>',_()):N();
