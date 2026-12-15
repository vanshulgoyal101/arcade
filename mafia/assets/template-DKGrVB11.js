(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const n of s)if(n.type==="childList")for(const u of n.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&o(u)}).observe(document,{childList:!0,subtree:!0});function a(s){const n={};return s.integrity&&(n.integrity=s.integrity),s.referrerPolicy&&(n.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?n.credentials="include":s.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(s){if(s.ep)return;s.ep=!0;const n=a(s);fetch(s.href,n)}})();const Ie="https://tmngedsmgcgbkbkmsnsw.supabase.co",Ve="sb_publishable_qFZySs9l19_7bISrvmLHIw_vwt-DUdx",Ue="/assets/vendor/supabase.js",_e={phase_closed:"Too late — that phase had already ended.",name_required:"Enter a name first.",name_taken:"Someone in this room already has that name.",room_not_found:"No room with that code. Check it and try again.",slow_down:"Too many wrong codes. Wait a few minutes and try again.",removed:"The host removed you from this room.",game_started:"That game has already started.",room_full:"That room is full (12 players).",need_players:"You need at least 4 players to start.",busy:"Too many games are being created right now. Try again in a minute.",not_in_room:"You are no longer in this room.",host_only:"Only the host can do that.",same_save:"You cannot protect the same person two nights in a row.",bad_target:"You cannot pick that player.",cannot_act:"You cannot act right now.",cannot_advance:"This phase cannot be skipped.",game_running:"Wait for the game to finish first."};class Y extends Error{constructor(t){super(_e[t]??"Connection problem. Check your internet and try again."),this.code=t}}let X=null;function oe(){return X??(X=import(Ue).then(e=>e.createClient(Ie,Ve,{auth:{persistSession:!1,autoRefreshToken:!1,detectSessionInUrl:!1,storageKey:"mafia-guest"}})).catch(e=>{throw X=null,e})),X}async function N(e,t){let a;try{a=await(await oe()).rpc(e,t)}catch{throw new Y("network")}if(a.error){const o=Object.keys(_e).find(s=>{var n,u;return(u=(n=a.error)==null?void 0:n.message)==null?void 0:u.includes(s)})??"network";throw new Y(o)}return a.data}const v={create:(e,t)=>N("mafia_create",{p_name:e,p_moderated:t}),join:async(e,t)=>{const a=await N("mafia_join",{p_code:e,p_name:t});if("error"in a)throw new Y(a.error);return a},state:e=>N("mafia_state",{p_token:e}),act:(e,t,a,o)=>N("mafia_act",{p_token:e,p_target:t,p_phase:a,p_round:o}),host:(e,t,a={})=>N("mafia_host",{p_token:e,p_command:t,p_arg:a}),leave:e=>N("mafia_leave",{p_token:e})};async function ze(e,t){let a=!1,o=!1,s=null;try{s=(await oe()).channel(`mafia-${e}`,{config:{broadcast:{self:!1}}}),s.on("broadcast",{event:"sync"},()=>t()),s.subscribe(u=>{a=u==="SUBSCRIBED",a&&t()})}catch{}return{get connected(){return a&&!o},ping(){var n,u;a&&!o&&((u=s==null?void 0:(n=s.send({type:"broadcast",event:"sync",payload:{}})).catch)==null||u.call(n,()=>{}))},close(){o=!0,a=!1,s&&oe().then(n=>n.removeChannel(s)).catch(()=>{})}}}const p=(e,t=20,a="")=>`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${a}>${e}</svg>`,d={mask:(e=20)=>p('<path d="M3 7.5c3-1.6 6-1.6 9 0 3-1.6 6-1.6 9 0 0 6-3.2 9.5-6.2 9.5-1.4 0-2-1.4-2.8-1.4s-1.4 1.4-2.8 1.4C6.2 17 3 13.5 3 7.5z"/><path d="M7 11.2c.9-.7 2-.7 2.9 0M14.1 11.2c.9-.7 2-.7 2.9 0"/>',e),moon:(e=20)=>p('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',e),sun:(e=20)=>p('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',e),ballot:(e=20)=>p('<path d="M4 13h16v7H4z"/><path d="m8.5 9 2.5 2.5L16.5 6"/><path d="M7 13V4h10v9"/>',e),trophy:(e=20)=>p('<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 13v3.2M9 19.5h6"/>',e),target:(e=20)=>p('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>',e),shield:(e=20)=>p('<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6z"/>',e),search:(e=20)=>p('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',e),person:(e=20)=>p('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',e),crown:(e=14)=>p('<path d="m3.5 8 4 3.5L12 5l4.5 6.5 4-3.5-1.8 10H5.3z"/>',e),skull:(e=20)=>p('<path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V19h10v-3.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z"/><circle cx="9" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.4" fill="currentColor" stroke="none"/><path d="M10.5 19v-2M13.5 19v-2"/>',e),share:(e=18)=>p('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V20h14v-7.5"/>',e),copy:(e=18)=>p('<rect x="8" y="8" width="12" height="12" rx="2.2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',e),close:(e=14)=>p('<path d="M6 6l12 12M18 6 6 18"/>',e,' stroke-width="2"'),speaker:(e=18)=>p('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',e),muted:(e=18)=>p('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',e),eye:(e=18)=>p('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',e),skip:(e=18)=>p('<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>',e)},P={mafia:d.mask,doctor:d.shield,detective:d.search,villager:d.person,moderator:d.eye},M={mafia:{name:"Mafia",team:"mafia",blurb:"Each night, pick someone to eliminate with your partners. By day, blend in."},doctor:{name:"Doctor",team:"town",blurb:"Each night, protect one player (you can pick yourself). Not the same person two nights running."},detective:{name:"Detective",team:"town",blurb:"Each night, investigate one player to learn whether they are Mafia."},villager:{name:"Villager",team:"town",blurb:"No night power. Listen closely, find the Mafia and vote them out."},moderator:{name:"Moderator",team:"none",blurb:"You run the game. You see every role; read the script aloud and move phases on."}},A=e=>e[e.length-1],Ke=(e,t)=>{var a;return((a=e.find(o=>o.seat===t))==null?void 0:a.name)??"Someone"},be=e=>/^mafia$/i.test(e)?"":/^[aeiou]/i.test(e)?"an ":"a ";function H(e,t){const a=Ke(t,e.seat),o=e.role&&e.role in M?M[e.role].name:null;switch(e.kind){case"start":return"The game began.";case"death":return o?`${a} was killed in the night. They were ${be(o)}${o}.`:`${a} was killed in the night.`;case"saved":return"The Mafia struck, but the Doctor saved their target.";case"quiet":return"A quiet night. Nobody was attacked.";case"lynch":return o?`The town voted out ${a}. They were ${be(o)}${o}.`:`The town voted out ${a}.`;case"novote":return"The town could not agree. Nobody was voted out.";case"win":return e.role==="town"?"The town wins. Every Mafia member is gone.":"The Mafia wins. They now control the town."}}function xe(e){const t=e.log.filter(a=>a.round===e.round||e.phase==="night"&&a.round===e.round-1);switch(e.phase){case"night":{const a=A(t.filter(s=>s.kind==="lynch"||s.kind==="novote"));return`${a&&e.round>1?`${H(a,e.players)} `:""}Night ${e.round} falls. Everyone, close your eyes. Mafia, choose your target. Doctor, choose someone to protect. Detective, choose someone to investigate.`}case"day":{const a=A(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));return`Morning comes. ${a?H(a,e.players):""} Discuss who you suspect.`.replace(/\s+/g," ")}case"vote":return"Time to vote. Pick who you think is Mafia, or skip.";case"over":{const a=A(e.log.filter(n=>n.kind==="lynch"||n.kind==="death")),o=e.log.find(n=>n.kind==="win");return`${a&&a.round===e.round?`${H(a,e.players)} `:""}${o?H(o,e.players):""}`.trim()}default:return""}}const Be=["night-first","night","morning-death","morning-saved","morning-quiet","discuss","vote","lynch","novote","role-mafia","role-doctor","role-detective","role-villager","town-wins","mafia-wins"],U=e=>e&&["mafia","doctor","detective","villager"].includes(e)?[`role-${e}`]:[];function Ee(e){const t=o=>A(e.log.filter(s=>s.round===o&&(s.kind==="lynch"||s.kind==="novote"))),a=o=>o?o.kind==="novote"?["novote"]:["lynch",...U(o.role)]:[];switch(e.phase){case"night":return e.round<=1?["night-first"]:[...a(t(e.round-1)),"night"];case"day":{const o=A(e.log.filter(n=>n.round===e.round&&["death","saved","quiet"].includes(n.kind)));return[...o?o.kind==="death"?["morning-death",...U(o.role)]:o.kind==="saved"?["morning-saved"]:["morning-quiet"]:[],"discuss"]}case"vote":return["vote"];case"over":{const o=A(e.log.filter(n=>n.round===e.round&&["death","lynch"].includes(n.kind)));return[...o?o.kind==="lynch"?["lynch",...U(o.role)]:["morning-death",...U(o.role)]:[],e.winner==="mafia"?"mafia-wins":"town-wins"]}default:return[]}}const Le="mafia.voice";function B(e=!1){let t=null;try{t=localStorage.getItem(Le)}catch{}return t?t==="on":!e}function We(e){try{localStorage.setItem(Le,e?"on":"off")}catch{}e||he()}function W(){return typeof Audio<"u"}const ue=e=>`/mafia/voice/${e}.m4a`;let S=null,x=[],Q=!1,D=0,se;function je(){return S||(S=new Audio,S.preload="auto",S.addEventListener("ended",()=>{const e=D;clearTimeout(se),se=setTimeout(()=>{e===D&&ne()},220)}),S.addEventListener("error",()=>ne())),S}function ne(){var o,s;const e=x.shift();if(!e)return;const t=je();t.muted=!1,t.src=ue(e);const a=D;(s=(o=t.play())==null?void 0:o.catch)==null||s.call(o,()=>{a===D&&(x=[])})}function me(){var t,a;if(Q||!W())return;Q=!0;const e=je();e.paused&&(e.muted=!0,e.src=ue("role-mafia"),(a=(t=e.play())==null?void 0:t.then)==null||a.call(t,()=>{e.muted&&(e.pause(),e.muted=!1)},()=>{Q=!1,e.muted=!1}))}function Fe(){if(W())for(const e of Be)try{fetch(ue(e),{priority:"low"}).catch(()=>{})}catch{}}function he(){D++,clearTimeout(se),x=[],S&&(S.pause(),S.removeAttribute("src"))}function Ae(e,t=!1){!e.length||!W()||!B(t)||(he(),x=[...e],ne())}const Ce="mafia.v1",z=4,Je=12;function Ze(){try{const e=JSON.parse(localStorage.getItem(Ce)||"{}"),t={};for(const[a,o]of Object.entries(e.rooms??{}))/^[A-Z]{5}$/.test(a)&&typeof o=="string"&&/^[0-9a-f-]{36}$/i.test(o)&&(t[a]=o);return{name:typeof e.name=="string"?e.name.slice(0,16):"",rooms:t}}catch{return{name:"",rooms:{}}}}const $=Ze(),pe=()=>{try{localStorage.setItem(Ce,JSON.stringify($))}catch{}},m=e=>String(e??"").replace(/[&<>"']/g,t=>`&#${t.charCodeAt(0)};`),F=()=>(new URLSearchParams(location.search).get("room")??"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),V=document.querySelector("#app");V.innerHTML=`
  <div class="shell">
    <header class="topbar">
      <a class="back" href="/">← Arcade</a>
      <h1 class="title">${d.mask(22)} Mafia</h1>
      <div class="top-actions"><button type="button" class="icon-btn" id="voice"></button></div>
    </header>
    <div id="screen" class="screen"></div>
  </div>
  <div class="reveal" id="reveal" hidden></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;const f=V.querySelector("#screen"),ee=V.querySelector("#toast"),q=V.querySelector("#voice"),C=V.querySelector("#reveal");let ke=0;function E(e){ee.textContent=e,ee.classList.add("show"),clearTimeout(ke),ke=window.setTimeout(()=>ee.classList.remove("show"),2800)}let r=null,g=null,h=null,O=0,we=!1,re="",I=!1,ie=0,le=null,k=null,J=F()?"join":"host";function fe(){const e=B(r==null?void 0:r.moderated);q.innerHTML=e?d.speaker():d.muted(),q.setAttribute("aria-pressed",String(e)),q.title=e?"Narrator voice on":"Narrator voice off",q.setAttribute("aria-label",q.title),q.hidden=!W()}document.addEventListener("pointerdown",me,{capture:!0});document.addEventListener("keydown",me,{capture:!0});let Me=!1;q.addEventListener("click",()=>{const e=!B(r==null?void 0:r.moderated);We(e),fe(),E(e?"Narrator voice on":"Narrator voice off"),e&&r&&r.phase!=="lobby"&&(me(),Ae(Ee(r),r.moderated))});const Ge=e=>(e*67+12)%360,Z=(e,t="")=>{var a;return`<span class="av${t}" style="--h:${Ge(e.seat)}" aria-hidden="true">${m(((a=[...e.name][0])==null?void 0:a.toUpperCase())??"?")}</span>`},ce=e=>e.me.host&&(!e.moderated||e.phase==="lobby"||e.phase==="over");function ye(e,t){if(!e.me.host)return"";if(t.seat===e.me.seat){const n=(ce(e)?1:0)+(e.phase==="lobby"?1:0);return'<span class="kick-slot" aria-hidden="true"></span>'.repeat(n)}const a=e.moderated?"moderator":"host";if(k===t.seat)return`<span class="confirm-host" role="group" aria-label="Make ${m(t.name)} the ${a}?">
      <button type="button" class="btn tiny primary" data-action="transfer" data-seat="${t.seat}">Make ${a}</button>
      <button type="button" class="kick" data-action="cancel-transfer" data-seat="${t.seat}" aria-label="Cancel">${d.close()}</button></span>`;const o=ce(e)?`<button type="button" class="kick crown-btn" data-action="offer-host" data-seat="${t.seat}" aria-label="Make ${m(t.name)} the ${a}" title="Make ${a}">${d.crown(16)}</button>`:"",s=e.phase==="lobby"?`<button type="button" class="kick" data-action="kick" data-seat="${t.seat}" aria-label="Remove ${m(t.name)}" title="Remove">${d.close()}</button>`:"";return o+s}const T=e=>{var t;return((t=r==null?void 0:r.players.find(a=>a.seat===e))==null?void 0:t.name)??"Someone"},qe=(e,t)=>{const a=(e.settings[e.phase]??60)*1e3;return Math.max(0,Math.min(1,t/a)).toFixed(4)},Pe=e=>e>0&&e<=1e4,Ye=()=>r!=null&&r.deadline?Math.max(0,r.deadline-(Date.now()+O)):0,Ne=e=>{const t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`},Xe=e=>e&&e in M?M[e].name:"Unknown",ge=e=>{var t;return e?`<span class="role-tag r-${m(e)}">${((t=P[e])==null?void 0:t.call(P,13))??""}${m(Xe(e))}</span>`:""},He=e=>Math.max(1,Math.min(4,Math.ceil(e/3),Math.floor((e-1)/2))),Qe=e=>e>=10?3:e>=7?2:1,et=(e,t=0)=>Math.min(t||Qe(e),He(e));function tt(e,t=0){if(e<z)return"";const a=et(e,t),o=e-a-2;return`${a} Mafia · 1 Doctor · 1 Detective · ${o} Villager${o===1?"":"s"}`}function at(e){return`${location.origin}/mafia/?room=${e}`}function $e(e){const t=e?`${location.pathname}?room=${e}`:location.pathname;try{history.replaceState(null,"",t)}catch{}}let Se=Promise.resolve();function b(e,t){if(t!=null&&t.classList.contains("loading"))return Promise.resolve(void 0);t==null||t.classList.add("loading"),t&&(t.disabled=!0);const a=Se.then(()=>ot(e,t));return Se=a.catch(()=>{}),a}async function ot(e,t){t==null||t.classList.add("loading"),t&&(t.disabled=!0);try{return await e()}catch(a){a instanceof Y&&a.code==="not_in_room"?ve("You are no longer in that room."):E(a instanceof Error?a.message:"Something went wrong.");return}finally{t==null||t.classList.remove("loading"),t!=null&&t.isConnected&&(t.disabled=!1)}}function Re(){if(clearTimeout(ie),!g)return;const t=document.visibilityState==="hidden"?15e3:h!=null&&h.connected?7e3:2500;ie=window.setTimeout(()=>{L()},t)}let R=null;function L(){if(!g)return Promise.resolve();if(R)return R;const e=g;return R=v.state(e).then(t=>{g===e&&w(t)}).catch(t=>{t instanceof Y&&t.code==="not_in_room"&&g===e&&ve((r==null?void 0:r.phase)==="lobby"?"You were removed from the room.":"That room has closed.")}).finally(()=>{R=null,Re()}),R}function w(e,t=!1){const a=r,o=e.now-Date.now();if(O=!we||o>O+5e3||o<O-1e3?o:Math.max(O,o),we=!0,a&&e.version<a.version&&e.code===a.code)return;r=e,(!h||(a==null?void 0:a.channel)!==e.channel)&&(h==null||h.close(),h=null,ze(e.channel,()=>{L()}).then(n=>{(r==null?void 0:r.channel)===e.channel&&g?h=n:n.close()})),t&&(h==null||h.ping()),a&&a.code===e.code&&!a.me.host&&e.me.host&&E(e.moderated?"You are now the moderator.":"You are now the host."),k!==null&&((a==null?void 0:a.code)!==e.code||!ce(e)||!e.players.some(n=>n.seat===k))&&(k=null),a&&(a.phase!==e.phase||a.round!==e.round)?(a.phase==="lobby"&&e.phase==="night"&&Te(),e.phase!=="lobby"&&Ae(Ee(e),e.moderated),navigator.vibrate&&e.phase!=="lobby"&&navigator.vibrate(60)):!a&&e.phase==="night"&&e.round===1&&e.log.length<=1&&Te(),e.deadline!==(a==null?void 0:a.deadline)&&(le=null),!Me&&B(e.moderated)&&(Me=!0,Fe()),fe(),_()}function te(e,t){$.rooms[e]=t,pe(),g=t,$e(e),L()}function ve(e){if(r)delete $.rooms[r.code];else for(const[t,a]of Object.entries($.rooms))a===g&&delete $.rooms[t];pe(),h==null||h.close(),h=null,clearTimeout(ie),g=null,r=null,re="",k=null,he(),$e(null),_(),e&&E(e)}setInterval(()=>{var o;if(!(r!=null&&r.deadline))return;const e=Ye(),t=f.querySelector("#timer"),a=f.querySelector("#timer-bar");t&&(t.textContent=Ne(e)),a&&(a.style.transform=`scaleX(${qe(r,e)})`),(o=f.querySelector(".clock"))==null||o.classList.toggle("urgent",Pe(e)),e===0&&le!==r.deadline&&(le=r.deadline,setTimeout(()=>{L()},250+Math.random()*600))},250);document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?L():Re()});addEventListener("pageshow",()=>{L()});function Te(){const e=r==null?void 0:r.me.role;if(!e)return;I=!1;const t=M[e],a=e==="mafia"?r.players.filter(o=>o.role==="mafia"&&o.seat!==r.me.seat):[];C.innerHTML=`
    <div class="reveal-card r-${e}" role="dialog" aria-modal="true" aria-labelledby="reveal-title">
      <p class="eyebrow">Your secret role</p>
      <div class="reveal-icon">${P[e](44)}</div>
      <h2 id="reveal-title">${t.name}</h2>
      <p>${t.blurb}</p>
      ${a.length?`<p class="partners">Your partner${a.length>1?"s":""}: <strong>${a.map(o=>m(o.name)).join(", ")}</strong></p>`:""}
      <p class="hint">${e==="moderator"?"Players see only their own role.":"Keep it to yourself."}</p>
      <button type="button" class="btn primary" id="reveal-ok">Got it</button>
    </div>`,C.hidden=!1,C.querySelector("#reveal-ok").focus()}C.addEventListener("click",e=>{(e.target.closest("#reveal-ok")||e.target===C)&&(C.hidden=!0)});document.addEventListener("keydown",e=>{e.key==="Escape"&&!C.hidden&&(C.hidden=!0)});function st(){const e=F(),t=m($.name),a=J;return`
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
          <li class="r-${o}"><span class="ic">${P[o](22)}</span><div><strong>${M[o].name}</strong><p>${M[o].blurb}</p></div></li>`).join("")}
      </ul>
    </section>`}function nt(e){return`<span class="code-tiles" aria-label="Room code ${m(e.split("").join(" "))}">${[...e].map(t=>`<span>${m(t)}</span>`).join("")}</span>`}function rt(e){const t=e.players.filter(i=>!(e.moderated&&i.host)),a=e.me.host,o=e.players.find(i=>i.host),s=Math.max(0,z-t.length),n=e.settings,u=[60,120,180,300],l=n.mafia??0,c=He(Math.max(t.length,z));return`
    <section class="lobby layout">
      <div class="main-col">
        <div class="card room-card">
          <p class="eyebrow">Room code</p>
          ${nt(e.code)}
          <div class="row">
            <button type="button" class="btn primary" data-action="share">${d.share()} Invite friends</button>
            <button type="button" class="btn" data-action="copy-code">${d.copy()} Copy code</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Players</h3><span class="count">${t.length}/${Je}</span></div>
          <ul class="people">
            ${e.players.map(i=>`
              <li class="person${i.seat===e.me.seat?" me":""}">
                ${Z(i)}
                <span class="pname">${m(i.name)}${i.seat===e.me.seat?" <em>(you)</em>":""}</span>
                ${i.host?`<span class="badge host">${d.crown()} ${e.moderated?"Moderator":"Host"}</span>`:""}
                <span class="dot${i.online?" on":""}" title="${i.online?"Online":"Away"}"></span>
                ${a?ye(e,i):""}
              </li>`).join("")}
          </ul>
          ${a?`<button type="button" class="btn primary wide" data-action="start" ${s?"disabled":""}>${s?`Waiting for ${s} more player${s===1?"":"s"}`:"Start game"}</button>`:`<p class="waiting">Waiting for ${m((o==null?void 0:o.name)??"the host")} to start…</p>`}
        </div>
      </div>
      <aside class="side-col">
        <div class="card">
          <h3>Game setup</h3>
          <dl class="setup">
            <div><dt>Narration</dt><dd>${e.moderated?`${m((o==null?void 0:o.name)??"Host")} moderates`:"The app narrates"}</dd></div>
            <div><dt>Roles</dt><dd>${tt(t.length,l).split(" · ").filter(Boolean).map(i=>`<span class="nowrap">${i}</span>`).join(" · ")||`Needs ${z}+ players`}</dd></div>
          </dl>
          <div class="setting">
            <span class="label">Discussion time</span>
            <div class="seg" role="group" aria-label="Discussion time">
              ${u.map(i=>`<button type="button" data-action="day" data-value="${i}" aria-pressed="${n.day===i}" ${a?"":"disabled"}>${i/60}m</button>`).join("")}
            </div>
          </div>
          <div class="setting">
            <span class="label">Mafia</span>
            <div class="seg seg-5" role="group" aria-label="Number of Mafia">
              <button type="button" data-action="mafia" data-value="0" aria-pressed="${l===0}" ${a?"":"disabled"}>Auto</button>
              ${[1,2,3,4].map(i=>`<button type="button" data-action="mafia" data-value="${i}" aria-pressed="${l!==0&&Math.min(l,c)===i}" ${a&&i<=c?"":"disabled"}${i>c?` class="na" title="Needs ${Math.max(3*i-2,2*i+1)}+ players"`:""}>${i}</button>`).join("")}
            </div>
          </div>
          <label class="toggle">
            <input type="checkbox" data-action="reveal" ${n.reveal?"checked":""} ${a?"":"disabled"} />
            <span>Reveal roles when players are out</span>
          </label>
        </div>
        <button type="button" class="btn ghost wide" data-action="leave">Leave room</button>
      </aside>
    </section>`}function it(e){switch(e.phase){case"night":return{icon:d.moon(18),label:`Night ${e.round}`};case"day":return{icon:d.sun(18),label:`Day ${e.round}`};case"vote":return{icon:d.ballot(18),label:`Vote ${e.round}`};default:return{icon:d.trophy(18),label:"Game over"}}}function K(e,t,a,o){return`<div class="picks" role="group">
    ${t.map(s=>{var c,i;const n=((c=o.marks)==null?void 0:c.get(s.seat))??[],u=((i=o.counts)==null?void 0:i.get(s.seat))??0,l=o.lockSelf&&s.seat===e.me.seat;return`<button type="button" class="pick${a===s.seat?" sel":""}${l?" self":""}" data-action="${o.action}" data-seat="${s.seat}"
        aria-pressed="${a===s.seat}" ${o.disabled||l?"disabled":""}>
        ${Z(s," lg")}
        <span class="pick-name">${m(s.name)}${s.seat===e.me.seat?" <em>(you)</em>":""}</span>
        ${o.counts?`<span class="tally" aria-label="${u} vote${u===1?"":"s"}">${u||""}</span>`:""}
        ${n.length?`<span class="marks">${n.map(y=>m(y)).join(", ")}</span>`:""}
      </button>`}).join("")}
  </div>`}function lt(e){var s;const t=e.me,a=e.players.filter(n=>n.alive&&n.role!=="moderator"),o=((s=e.actions.find(n=>n.actor===t.seat))==null?void 0:s.target)??null;if(t.role==="moderator")return`<div class="panel"><h3>Night actions</h3><ul class="mod-actions">${["mafia","doctor","detective"].map(u=>{const l=e.players.filter(c=>c.role===u&&c.alive);return l.length?l.map(c=>{const i=e.actions.find(y=>y.actor===c.seat);return`<li>${ge(u)}<span>${m(c.name)}</span><span class="arrow">→</span><strong>${i?m(T(i.target)):'<em class="pending">choosing…</em>'}</strong></li>`}).join(""):""}).join("")}</ul>
      <p class="muted">The night ends when everyone has chosen or the timer runs out.</p></div>`;if(!t.alive||!t.role||t.role==="villager")return`<div class="panel sleep">
      <div class="sleep-icon">${d.moon(48)}</div>
      <h3>${t.alive?"Close your eyes":"You are out"}</h3>
      <p class="muted">${t.alive?"The Mafia, Doctor and Detective are choosing. Stay quiet until morning.":"Watch quietly — no hints on the call."}</p>
    </div>`;if(t.role==="mafia"){const n=new Map;for(const l of e.actions)l.kind!=="kill"||l.target===null||l.actor===t.seat||n.set(l.target,[...n.get(l.target)??[],T(l.actor)]);const u=e.players.filter(l=>l.role==="mafia"&&l.seat!==t.seat&&l.alive);return`<div class="panel"><h3>${d.target(18)} Choose your target</h3>
      <p class="muted">${u.length?`Agree with ${u.map(l=>m(l.name)).join(" and ")}. A tie is settled at random.`:"Pick someone to eliminate tonight."}</p>
      ${K(e,a.filter(l=>l.role!=="mafia"),o,{action:"act",marks:n})}
      <p class="locked">${o!==null?`Target: <strong>${m(T(o))}</strong>. You can change it until night ends.`:"Tap a player to choose your target."}</p></div>`}return t.role==="doctor"?`<div class="panel"><h3>${d.shield(18)} Protect someone</h3>
      <p class="muted">If the Mafia picks them tonight, they survive. You can pick yourself.</p>
      ${K(e,a,o,{action:"act"})}
      <p class="locked">${o!==null?`Protecting <strong>${m(T(o))}</strong>.`:"Tap a player to protect them."}</p></div>`:`<div class="panel"><h3>${d.search(18)} Investigate someone</h3>
    <p class="muted">You'll learn at dawn whether they are Mafia.</p>
    ${K(e,a.filter(n=>n.seat!==t.seat),o,{action:"act"})}
    <p class="locked">${o!==null?`Investigating <strong>${m(T(o))}</strong>.`:"Tap a player to investigate them."}</p></div>`}function Oe(e){const t=A(e.log.filter(o=>o.round===e.round&&["death","saved","quiet"].includes(o.kind)));if(!t)return"";const a=t.kind==="death"?d.skull(30):t.kind==="saved"?d.shield(30):d.sun(30);return`<div class="headline k-${t.kind}"><span class="hl-icon">${a}</span><p>${m(H(t,e.players))}</p></div>`}function ct(e){const t=e.checks.find(a=>a.round===e.round);return!t||e.me.role!=="detective"?"":`<div class="secret ${t.mafia?"is-mafia":"is-town"}">${d.search(18)}
    <span>Your investigation: <strong>${m(T(t.seat))}</strong> ${t.mafia?"is <b>Mafia</b>.":"is <b>not</b> Mafia."}</span></div>`}function dt(e){const t=e.me.host;return`<div class="panel">
    ${Oe(e)}
    ${ct(e)}
    <h3>Discuss</h3>
    <p class="muted">Talk it over on your call. Who is lying? Voting opens when the timer ends.</p>
    ${t?'<button type="button" class="btn primary" data-action="advance">Start the vote now</button>':""}
  </div>`}function ut(e){const t=e.me,a=e.players.filter(c=>c.alive&&c.role!=="moderator"),o=e.votes.find(c=>c.actor===t.seat),s=new Map,n=new Map;for(const c of e.votes)c.target!==null&&(s.set(c.target,(s.get(c.target)??0)+1),n.set(c.target,[...n.get(c.target)??[],T(c.actor)]));const u=e.votes.filter(c=>c.target===null).map(c=>T(c.actor)),l=t.alive&&t.role!=="moderator";return`<div class="panel">
    <div class="card-head"><h3>${d.ballot(18)} Vote someone out</h3><span class="count">${e.votes.length}/${a.length} voted</span></div>
    <p class="muted">${l?"Most votes is out. A tie, or as many skips as top votes, means nobody leaves.":"Watching the vote."}</p>
    ${K(e,a,o?o.target:null,{action:"act",counts:s,marks:n,disabled:!l,lockSelf:!0})}
    <div class="skip-row">
      ${l?`<button type="button" class="btn${o&&o.target===null?" sel":""}" data-action="skip" aria-pressed="${!!o&&o.target===null}">${d.skip()} Skip vote</button>`:""}
      ${u.length?`<span class="muted">Skipped: ${u.map(m).join(", ")}</span>`:""}
    </div>
    ${e.moderated&&t.role==="moderator"?'<button type="button" class="btn primary" data-action="advance">Close the vote</button>':""}
  </div>`}function mt(e){var s;const t=e.winner==="town",a=e.me.role,o=a&&a!=="moderator"?M[a].team===e.winner:null;return`<div class="panel over ${t?"town":"mafia"}">
    <div class="winner">${t?d.sun(40):d.mask(40)}
      <h3>${t?"The town wins":"The Mafia wins"}</h3>
      ${o===null?"":`<p>${o?"You won.":"You lost this one."}</p>`}</div>
    <ul class="people reveal-all">
      ${e.players.filter(n=>n.role!=="moderator").map(n=>`
        <li class="person${n.alive?"":" dead"}${n.seat===e.me.seat?" me":""}">${Z(n)}<span class="pname">${m(n.name)}${n.seat===e.me.seat?" <em>(you)</em>":""}${n.host?`<span class="host-mark" title="Host" aria-label="Host">${d.crown(13)}</span>`:""}</span>${ge(n.role)}${ye(e,n)}</li>`).join("")}
    </ul>
    <div class="row over-actions">
      ${e.me.host?'<button type="button" class="btn primary" data-action="rematch">Play again</button>':`<p class="waiting">Waiting for ${m(((s=e.players.find(n=>n.host))==null?void 0:s.name)??"the host")} to start another round…</p>`}
      <button type="button" class="btn ghost" data-action="leave">Leave</button>
    </div>
  </div>`}function ht(e){const t=e.me.role;if(!t)return"";if(t==="moderator")return`<div class="card role-card r-moderator"><div class="role-face">${P.moderator(26)}<div><p class="eyebrow">You are</p><strong>Moderator</strong></div></div>
      <p class="muted small">Read the script aloud. You can move night and vote on early.</p>
      ${e.phase==="night"?'<button type="button" class="btn wide" data-action="advance">End the night now</button>':""}</div>`;const a=t==="mafia"?e.players.filter(s=>s.role==="mafia"&&s.seat!==e.me.seat):[],o=I||e.phase==="over";return`<div class="card role-card r-${t}${o?" open":""}">
    <button type="button" class="role-toggle" data-action="toggle-role" aria-expanded="${o}">
      <span class="role-face">${o?P[t](26):d.eye(22)}
        <span><span class="eyebrow">Your role</span><strong>${o?M[t].name:"Tap to reveal"}</strong></span></span>
    </button>
    ${o?`<p class="muted small">${M[t].blurb}</p>
      ${a.length?`<p class="small">Partners: <strong>${a.map(s=>m(s.name)).join(", ")}</strong></p>`:""}`:""}
    ${!e.me.alive&&e.phase!=="over"?'<p class="out-note">You are out of the game.</p>':""}
  </div>`}function pt(e){const t=e.players.filter(o=>o.role!=="moderator");return`<div class="card">
    <div class="card-head"><h3>Players</h3><span class="count">${t.filter(o=>o.alive).length} alive</span></div>
    <ul class="people compact">
      ${t.map(o=>`
        <li class="person${o.alive?"":" dead"}${o.seat===e.me.seat?" me":""}">
          ${Z(o)}<span class="pname">${m(o.name)}${o.seat===e.me.seat?" <em>(you)</em>":""}${o.host?`<span class="host-mark" title="Host" aria-label="Host">${d.crown(13)}</span>`:""}</span>
          ${o.role&&(o.seat!==e.me.seat||e.phase==="over")?ge(o.role):""}
          ${o.alive?`<span class="dot${o.online?" on":""}" title="${o.online?"Online":"Away"}"></span>`:`<span class="out">${d.skull(14)}</span>`}
          ${ye(e,o)}
        </li>`).join("")}
    </ul>
  </div>`}function ft(e){const t=e.log.filter(a=>a.kind!=="start"&&a.kind!=="win");return t.length?`<div class="card"><h3>Story so far</h3><ol class="story">
    ${t.slice().reverse().map(a=>`<li class="k-${a.kind}"><span class="when">${a.kind==="lynch"||a.kind==="novote"?"Day":"Night"} ${a.round}</span>${m(H(a,e.players))}</li>`).join("")}
  </ol></div>`:""}function yt(e){const t=it(e),a=e.phase!=="over"&&e.deadline,o=Ye(),s=e.phase==="day"&&e.me.role!=="moderator"&&Oe(e)?"Morning comes. Discuss who you suspect.":xe(e),n=e.phase==="night"?lt(e):e.phase==="day"?dt(e):e.phase==="vote"?ut(e):mt(e);return`
    <section class="game layout">
      <div class="main-col">
        <div class="status card">
          <div class="status-top">
            <span class="phase-pill p-${e.phase}">${t.icon}${t.label}</span>
            ${a?`<span class="clock${Pe(o)?" urgent":""}"><span id="timer">${Ne(o)}</span></span>`:""}
          </div>
          ${a?`<div class="timer-track" aria-hidden="true"><span id="timer-bar" style="transform:scaleX(${qe(e,o)})"></span></div>`:""}
          ${s?`<p class="script${e.me.role==="moderator"?" read":""}">${e.me.role==="moderator"?'<span class="eyebrow">Read aloud</span>':""}${m(s)}</p>`:""}
        </div>
        ${!e.me.alive&&e.phase!=="over"&&e.me.role!=="moderator"?'<div class="notice">You were eliminated. Keep watching, but no hints on the call.</div>':""}
        ${n}
      </div>
      <aside class="side-col">
        ${ht(e)}
        ${e.phase==="over"?"":pt(e)}
        ${ft(e)}
      </aside>
    </section>`}function gt(e){if(!e)return`home:${J}`;const{now:t,...a}=e;return JSON.stringify([a,I,k])}function _(){var o,s;document.body.dataset.phase=(r==null?void 0:r.phase)??"home";const e=gt(r);if(e===re)return;re=e;const t=(o=document.activeElement)==null?void 0:o.closest("[data-action][data-seat], [data-action]"),a=t?`[data-action="${t.dataset.action}"]${t.dataset.seat?`[data-seat="${t.dataset.seat}"]`:""}${t.dataset.value?`[data-value="${t.dataset.value}"]`:""}`:null;if(f.innerHTML=r?r.phase==="lobby"?rt(r):yt(r):st(),a&&((s=f.querySelector(a))==null||s.focus({preventScroll:!0})),!r){const n=f.querySelector(J==="join"&&!F()?"#code":"#name");n&&matchMedia("(hover: hover)").matches&&n.focus({preventScroll:!0})}}f.addEventListener("click",e=>{var u,l,c;const t=e.target.closest("[data-tab]");if(t){const i=(u=f.querySelector("#name"))==null?void 0:u.value;i!==void 0&&($.name=i.slice(0,16)),J=t.dataset.tab==="join"?"join":"host",_();return}const a=e.target.closest("button[data-action]");if(!a||a.disabled||!r||!g)return;const o=Number(a.dataset.seat),s=g,n=i=>{const{phase:y,round:j}=r;b(async()=>{try{w(await v.act(s,i,y,j),!0)}catch(G){throw G instanceof Y&&G.code==="phase_closed"&&L(),G}},a)};switch(a.dataset.action){case"act":if(r.phase==="vote"&&o===r.me.seat)return;n(o);break;case"skip":n(null);break;case"start":b(async()=>w(await v.host(s,"start"),!0),a);break;case"advance":{const{phase:i,round:y}=r;b(async()=>{try{w(await v.host(s,"advance",{phase:i,round:y}),!0)}catch(j){throw j instanceof Y&&j.code==="phase_closed"&&L(),j}},a);break}case"rematch":b(async()=>w(await v.host(s,"rematch"),!0),a);break;case"kick":b(async()=>w(await v.host(s,"kick",{seat:o}),!0),a);break;case"offer-host":k=o,_(),(l=f.querySelector(`[data-action="transfer"][data-seat="${o}"]`))==null||l.focus();break;case"cancel-transfer":k=null,_(),(c=f.querySelector(`[data-action="offer-host"][data-seat="${o}"]`))==null||c.focus();break;case"transfer":{const i=T(o),y=r.moderated?"moderator":"host";b(async()=>{try{w(await v.host(s,"transfer",{seat:o}),!0),E(`${i} is now the ${y}.`)}finally{k=null,_()}},a);break}case"day":b(async()=>w(await v.host(s,"settings",{day:Number(a.dataset.value)}),!0),a);break;case"mafia":b(async()=>w(await v.host(s,"settings",{mafia:Number(a.dataset.value)}),!0),a);break;case"toggle-role":I=!I,_();break;case"share":$t(r.code);break;case"copy-code":De(r.code,"Room code copied");break;case"leave":b(async()=>{await v.leave(s),h==null||h.ping(),ve("You left the room.")},a);break}});f.addEventListener("keydown",e=>{var a;if(e.key!=="Escape"||k===null)return;const t=k;k=null,_(),(a=f.querySelector(`[data-action="offer-host"][data-seat="${t}"]`))==null||a.focus()});f.addEventListener("change",e=>{const t=e.target;if(t.dataset.action==="reveal"&&r&&g){const a=g;b(async()=>w(await v.host(a,"settings",{reveal:t.checked}),!0))}});f.addEventListener("input",e=>{const t=e.target;t.id==="code"&&(t.value=t.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5))});f.addEventListener("submit",e=>{var n,u,l,c,i;e.preventDefault();const t=e.target,a=(((n=t.querySelector("#name"))==null?void 0:n.value)??"").trim(),o=(((u=t.querySelector("#code"))==null?void 0:u.value)??"").trim().toUpperCase(),s=t.querySelector('button[type="submit"]');if(!a){E("Enter your name first."),(l=t.querySelector("#name"))==null||l.focus();return}if($.name=a.slice(0,16),pe(),t.dataset.mode==="join"){if(!/^[A-Z]{5}$/.test(o)){E("Room codes are 5 letters."),(c=t.querySelector("#code"))==null||c.focus();return}if($.rooms[o]){te(o,$.rooms[o]);return}b(async()=>{const y=await v.join(o,a);te(y.code,y.token)},s)}else{const y=((i=t.querySelector('input[name="mode"]:checked'))==null?void 0:i.value)==="moderator";b(async()=>{const j=await v.create(a,y);te(j.code,j.token)},s)}});async function De(e,t){try{await navigator.clipboard.writeText(e),E(t)}catch{E(e)}}async function $t(e){const t=at(e),a=`Join my Mafia game on Tiny Arcade. Room code: ${e}`;if(navigator.share)try{await navigator.share({title:"Mafia — Tiny Arcade",text:a,url:t});return}catch(o){if((o==null?void 0:o.name)==="AbortError")return}await De(t,"Invite link copied")}fe();const de=F(),ae=de?$.rooms[de]:A(Object.values($.rooms));ae?(g=ae,de||$e(Object.keys($.rooms).find(e=>$.rooms[e]===ae)??null),f.innerHTML='<div class="loading-screen"><span class="spinner"></span>Rejoining your room…</div>',L()):_();
