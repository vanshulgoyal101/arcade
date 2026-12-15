import { beginRun, completeRun, track } from '../../shared/telemetry';
import './styles.css';
import { makeDismissable } from '../../shared/overlay';
import { DigitGame, type Mode } from './game';
import { loadStore, saveStore } from './storage';
import * as sfx from './audio';
import { digitShareText, digitShareCard, shareResult, shareToast } from './share';
import { canvasToBlob } from '../../shared/card';
import { restoreGame, submitScore, mountRank } from '../../shared/cloud';
import { ICON_DIGIT_SPAN, muteIcon, ICON_TROPHY } from '../../shared/icons';
import { mountRails } from '../../shared/layout';

const game = new DigitGame();
sfx.setMuted(game.store.muted);

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div class="topbar">
    <a class="back" href="/">← Arcade</a>
    <h1 class="title">${ICON_DIGIT_SPAN} Digit Span</h1>
    <button class="icon-btn" id="mute" title="Toggle sound"></button>
  </div>

  <div class="controls">
    <div class="toggle" id="modeToggle">
      <button data-mode="forward" class="active">Forward</button>
      <button data-mode="reverse">Reverse</button>
    </div>
  </div>

  <div class="hud">
    <div class="pill"><span class="k">Span</span><span class="v" id="span">0</span></div>
    <div class="pill"><span class="k">Best</span><span class="v" id="best">0</span></div>
  </div>

  <div class="stage" id="stage">
    <div class="msg" id="msg">Memorise the digits, then type them back.</div>
  </div>

  <div class="center" id="startWrap">
    <button class="btn" id="startBtn">Start</button>
  </div>

  <div class="keypad hidden locked" id="keypad">
    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="key" data-k="${n}">${n}</button>`).join('')}
    <button class="key" data-k="back" aria-label="Delete">⌫</button>
    <button class="key" data-k="0">0</button>
    <button class="key enter" data-k="enter" aria-label="Submit">✓</button>
  </div>

  <p class="center hint" id="hint">Reverse mode: type the digits backwards.</p>

  <div class="overlay" id="overlay"><div class="modal" id="modal"></div></div>
  <div class="toast" id="toast"></div>
`;

const modeToggle = app.querySelector<HTMLDivElement>('#modeToggle')!;
const spanEl = app.querySelector<HTMLSpanElement>('#span')!;
const bestEl = app.querySelector<HTMLSpanElement>('#best')!;
const stage = app.querySelector<HTMLDivElement>('#stage')!;
const msg = app.querySelector<HTMLDivElement>('#msg')!;
const startWrap = app.querySelector<HTMLDivElement>('#startWrap')!;
const startBtn = app.querySelector<HTMLButtonElement>('#startBtn')!;
const keypad = app.querySelector<HTMLDivElement>('#keypad')!;
const hint = app.querySelector<HTMLParagraphElement>('#hint')!;
const overlay = app.querySelector<HTMLDivElement>('#overlay')!;
const resultOverlay = makeDismissable(overlay, () => startRun());
const modal = app.querySelector<HTMLDivElement>('#modal')!;
const toast = app.querySelector<HTMLDivElement>('#toast')!;
const muteBtn = app.querySelector<HTMLButtonElement>('#mute')!;

let entry: number[] = [];
let accepting = false;
let running = false;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function showToast(m: string): void {
  toast.textContent = m;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1500);
}
function renderMute(): void {
  muteBtn.innerHTML = muteIcon(sfx.isMuted());
}
function renderHud(): void {
  spanEl.textContent = String(game.level);
  bestEl.textContent = String(game.best);
}
function setKeypad(on: boolean): void {
  keypad.classList.remove('hidden');
  keypad.classList.toggle('locked', !on);
  keypad.querySelectorAll<HTMLButtonElement>('button').forEach(button => { button.disabled = !on; });
}

function renderEntry(bad = false): void {
  stage.innerHTML = `
    <div class="entry cells${bad ? ' bad' : ''}">
      ${game.sequence.map((_, i) =>
        `<span class="cell${i < entry.length ? ' filled' : i === entry.length ? ' active' : ''}">${entry[i] ?? ''}</span>`
      ).join('')}
    </div>`;
  const active = stage.querySelector<HTMLElement>('.active, .cell:last-child');
  if (active) stage.scrollTop = Math.max(0, active.offsetTop + active.offsetHeight - stage.clientHeight + 20);
}

async function showSequence(): Promise<void> {
  accepting = false;
  setKeypad(false);
  const dur = game.flashDuration();
  for (const d of game.sequence) {
    stage.innerHTML = `<div class="digit show">${d}</div>`;
    sfx.digit(d);
    await wait(dur);
    stage.innerHTML = `<div class="digit">&nbsp;</div>`;
    await wait(220);
  }
  entry = [];
  renderEntry();
  msg.textContent = '';
  setKeypad(true);
  accepting = true;
  hint.textContent = 'Type all the digits, then press ✓ (or Enter).';
}

function nextRound(): void {
  game.addDigit();
  renderHud();
  msg.textContent = 'Watch…';
  stage.innerHTML = `<div class="msg">Watch…</div>`;
  void showSequence();
}

function typeDigit(n: number): void {
  if (!accepting) return;
  if (entry.length >= game.sequence.length) return;
  entry.push(n);
  sfx.key();
  renderEntry();
}
function backspace(): void {
  if (!accepting) return;
  entry.pop();
  renderEntry();
}
function check(): void {
  if (game.check(entry)) {
    sfx.correct();
    flashOk();
    window.setTimeout(nextRound, 500);
  } else {
    sfx.wrong();
    renderEntry(true);
    gameOver();
  }
}
function flashOk(): void {
  stage.innerHTML = `<div class="digit" style="color:var(--accent)">✓</div>`;
}


function gameOver(): void {
  completeRun();
  running = false;
  accepting = false;
  setKeypad(false);
  const reached = game.sequence.length - 1;
  const newBest = game.recordBest();
  void submitScore('digit-span', Math.max(0, ...Object.values(game.store.best)));
  renderHud();
  modeToggle.classList.remove('locked');
  modal.innerHTML = `
    <h2>Missed it!</h2>
    <p class="sub">You recalled</p>
    <div class="big">${reached}</div>
    <p class="sub">digits · ${game.mode} · Best ${game.best}</p>
    <p class="seqline">Sequence: ${game.expected().join(' ')}</p>
    ${newBest ? `<p class="newbest">${ICON_TROPHY} New best!</p>` : ''}
    <div class="row">
      <button class="btn ghost" id="m-share">Share</button>
      <button class="btn" id="m-again">Play again</button>
    </div>
  `;
  overlay.classList.add('show');
  mountRank(modal, 'digit-span', Math.max(0, ...Object.values(game.store.best)));
  modal.querySelector<HTMLButtonElement>('#m-share')!.onclick = async () => {
    const text = digitShareText(reached, game.mode, game.best, newBest);
    const blob = await canvasToBlob(digitShareCard(game.expected(), reached, game.mode, game.best));
    const outcome = await shareResult({
      title: 'Digit Span',
      text,
      url: 'https://games.vanshul.com/digit-span/',
      blob,
      filename: 'digit-span.png',
    });
    showToast(shareToast(outcome));
  };
  modal.querySelector<HTMLButtonElement>('#m-again')!.onclick = () => {
    overlay.classList.remove('show');
    startRun();
  };
}

function startRun(): void {
  if (running) return;
  beginRun();
  running = true;
  resultOverlay.reset();
  startWrap.classList.add('hidden');
  modeToggle.classList.add('locked');
  game.reset();
  renderHud();
  nextRound();
}

// ---- input ----
keypad.querySelectorAll<HTMLButtonElement>('.key').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.k!;
    if (k === 'back') backspace();
    else if (k === 'enter') submit();
    else typeDigit(Number(k));
  });
});

document.addEventListener('keydown', (e) => {
  if (!running || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const target = e.target;
  if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable]')) return;
  if (target instanceof HTMLElement && target.closest('button, a') && !keypad.contains(target) && (e.key === 'Enter' || e.key === ' ')) return;
  if (!/^[0-9]$/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Enter') return;
  e.preventDefault();
  if (e.repeat && e.key !== 'Backspace') return;
  if (e.key >= '0' && e.key <= '9') typeDigit(Number(e.key));
  else if (e.key === 'Backspace') backspace();
  else if (e.key === 'Enter') submit();
});

function submit(): void {
  // Only submit once the full span has been entered.
  if (!accepting || entry.length !== game.sequence.length) return;
  accepting = false;
  setKeypad(false);
  check();
}

modeToggle.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
  b.addEventListener('click', () => {
    if (modeToggle.classList.contains('locked')) return;
    game.setMode(b.dataset.mode as Mode);
    track('game_setting', `mode-${game.mode}`);
    modeToggle.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    renderHud();
    hint.textContent =
      game.mode === 'reverse' ? 'Reverse mode: type the digits backwards.' : 'Forward mode: type the digits in order.';
  });
});

startBtn.addEventListener('click', startRun);

muteBtn.addEventListener('click', () => {
  const next = !sfx.isMuted();
  sfx.setMuted(next);
  game.store.muted = next;
  saveStore(game.store);
  renderMute();
});

// ---- boot ----
renderMute();
renderHud();
// On load, pull this player's saved best down from the cloud (signed-in only).
void restoreGame('digit-span').then((updated) => { if (updated) { Object.assign(game.store, loadStore()); renderHud(); } });

mountRails('digit-span', [['0–9', 'Enter a digit'], ['Backspace', 'Delete a digit'], ['Enter', 'Submit'], ['Esc', 'Close the result']]);
