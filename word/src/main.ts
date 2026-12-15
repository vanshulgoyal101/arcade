import { beginRun, completeRun, resetRunTracking } from '../../shared/telemetry';
import './styles.css';
import { makeDismissable } from '../../shared/overlay';
import { fmtScore } from '../../shared/format';
import * as sfx from '../../shared/sfx';
import {
  dailyWord,
  dailyOptions,
  todayKey,
  nextDailyStreak,
  PracticeGame,
  type Mode,
  type Option,
} from './game';
import type { Word } from './content';
import { loadStore, saveStore } from './storage';
import { dailyShareCard, practiceShareCard, shareResult, shareToast } from './share';
import { canvasToBlob } from '../../shared/card';
import { restoreGame, submitScore, mountRank } from '../../shared/cloud';
import { answerHtml } from '../../shared/reveal';
import { ICON_WORD, muteIcon, livesHtml, ICON_TROPHY } from '../../shared/icons';
import { mountRails } from '../../shared/layout';

const store = loadStore();
const MUTE_KEY = 'word.muted';
sfx.setMuted(sfx.loadMuted(MUTE_KEY));
let mode: Mode = 'today';
const practice = new PracticeGame(store.practiceBest);
let practiceLock = false;
let viewId = 0;

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div class="topbar">
    <a class="back" href="/">← Arcade</a>
    <h1 class="title">${ICON_WORD} Word</h1>
    <button class="icon-btn" id="mute" title="Toggle sound" aria-label="Toggle sound"></button>
  </div>

  <div class="tabs-wrap">
    <div class="tabs" id="tabs">
      <button class="tab active" data-tab="today">Today</button>
      <button class="tab" data-tab="practice">Practice</button>
    </div>
  </div>

  <div class="hud" id="hud"></div>
  <div id="view"></div>

  <div class="overlay" id="overlay"><div class="modal" id="modal"></div></div>
  <div class="toast" id="toast"></div>
`;

const tabs = app.querySelector<HTMLDivElement>('#tabs')!;
const hud = app.querySelector<HTMLDivElement>('#hud')!;
const view = app.querySelector<HTMLDivElement>('#view')!;
const overlay = app.querySelector<HTMLDivElement>('#overlay')!;
const modal = app.querySelector<HTMLDivElement>('#modal')!;
const toast = app.querySelector<HTMLDivElement>('#toast')!;
const muteBtn = app.querySelector<HTMLButtonElement>('#mute')!;

const resultOverlay = makeDismissable(overlay, () => startPractice());

function renderMute(): void {
  muteBtn.innerHTML = muteIcon(sfx.isMuted());
}
muteBtn.addEventListener('click', () => {
  const next = !sfx.isMuted();
  sfx.setMuted(next);
  sfx.saveMuted(MUTE_KEY, next);
  renderMute();
});

// ---- helpers ----
function showToast(msg: string): void {
  toast.textContent = msg;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 1600);
}

function onView(ms: number, fn: () => void): void {
  const id = viewId;
  window.setTimeout(() => { if (id === viewId) fn(); }, ms);
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
}

function wordHead(w: Word): string {
  return `
    <h2 class="word">${esc(w.word)}</h2>
    <div class="word-meta">
      <span class="say">${esc(w.say)}</span>
      <span class="pos">${esc(w.pos)}</span>
    </div>`;
}

function details(w: Word): string {
  return `
    <p class="definition">${esc(w.definition)}</p>
    <div class="section-label">Examples</div>
    <ul class="examples">${w.examples.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
    <div class="section-label">Synonyms</div>
    <div class="chips">${w.synonyms.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>
    <div class="section-label">Origin</div>
    <p class="origin">${esc(w.origin)}</p>`;
}

// ---- tabs ----
tabs.querySelectorAll<HTMLButtonElement>('.tab').forEach((b) => {
  b.addEventListener('click', () => {
    sfx.click();
    switchTab(b.dataset.tab as Mode);
  });
});

function switchTab(next: Mode): void {
  if (next === mode) return;
  resetRunTracking();
  mode = next;
  resultOverlay.reset();
  tabs.querySelectorAll<HTMLButtonElement>('.tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === mode);
  });
  if (mode === 'today') {
    viewId++;
    renderToday();
  }
  else startPractice();
}

// ---- HUD ----
function renderHud(): void {
  if (mode === 'today') {
    const d = store.daily;
    hud.innerHTML = `
      <div class="pill"><span class="k">Streak</span><span class="v">${d.streak} 🔥</span></div>
      <div class="pill"><span class="k">Best</span><span class="v">${d.maxStreak}</span></div>
      <div class="pill"><span class="k">Learned</span><span class="v">${store.learnedIds.length}</span></div>`;
  } else {
    hud.innerHTML = `
      <div class="pill"><span class="k">Score</span><span class="v">${fmtScore(practice.score)}</span></div>
      <div class="pill"><span class="k">Lives</span><span class="v hearts">${livesHtml(practice.lives, 3)}</span></div>
      <div class="pill"><span class="k">Streak</span><span class="v">${practice.streak}</span></div>
      <div class="pill"><span class="k">Best</span><span class="v">${fmtScore(practice.best)}</span></div>`;
  }
}

// ---- Today ----
function renderToday(): void {
  renderHud();
  const w = dailyWord();
  const doneToday = store.daily.lastKey === todayKey();

  if (doneToday) {
    view.innerHTML = `
      <div class="card">
        ${wordHead(w)}
        ${details(w)}
      </div>
      <p class="hint">You’ve learned today’s word. Come back tomorrow for a new one — or try Practice.</p>
      <div class="actions">
        <button class="btn ghost" id="share">Share</button>
        <button class="btn" id="toPractice">Practice</button>
      </div>`;
    view.querySelector<HTMLButtonElement>('#share')!.onclick = shareDaily;
    view.querySelector<HTMLButtonElement>('#toPractice')!.onclick = () => switchTab('practice');
    return;
  }

  const opts = dailyOptions();
  view.innerHTML = `
    <div class="card">
      ${wordHead(w)}
      <p class="prompt">What does it mean?</p>
      <div class="options" id="options">
        ${opts.map((o, i) => `<button class="option" data-i="${i}">${esc(o.text)}</button>`).join('')}
      </div>
    </div>
    <p class="hint">Pick the meaning to reveal the full card and keep your daily streak.</p>`;

  const optionsEl = view.querySelector<HTMLDivElement>('#options')!;
  optionsEl.querySelectorAll<HTMLButtonElement>('.option').forEach((btn) => {
    btn.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || event.isPrimary === false) return;
      answerToday(Number(btn.dataset.i), opts, w, optionsEl);
    });
    btn.addEventListener('click', (event) => {
      if (event.detail === 0) answerToday(Number(btn.dataset.i), opts, w, optionsEl);
    });
  });
}


function answerToday(i: number, opts: Option[], w: Word, optionsEl: HTMLDivElement): void {
  if (store.daily.lastKey === todayKey()) return;
  beginRun();
  completeRun();
  const correctIndex = opts.findIndex((o) => o.correct);
  const correct = i === correctIndex;
  sfx.select();
  const buttons = optionsEl.querySelectorAll<HTMLButtonElement>('.option');
  buttons.forEach((b, idx) => {
    b.disabled = true;
    if (idx === correctIndex) b.classList.add('correct');
    else if (idx === i) b.classList.add('wrong');
  });
  onView(120, () => (correct ? sfx.correct(store.daily.streak) : sfx.wrong()));

  completeDaily(correct, w.word);

  onView(700, () => {
    const card = view.querySelector<HTMLDivElement>('.card')!;
    const extra = document.createElement('div');
    extra.className = 'reveal-anim';
    extra.innerHTML = details(w);
    card.appendChild(extra);
    sfx.reveal();
    renderHud();

    const hint = view.querySelector<HTMLParagraphElement>('.hint');
    if (hint) hint.textContent = correct ? 'Nice — you knew it! 🎉' : 'Now you know it. It’ll stick.';

    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.innerHTML = `
      <button class="btn ghost" id="share">Share</button>
      <button class="btn" id="toPractice">Practice</button>`;
    view.appendChild(actions);
    actions.querySelector<HTMLButtonElement>('#share')!.onclick = shareDaily;
    actions.querySelector<HTMLButtonElement>('#toPractice')!.onclick = () => switchTab('practice');
  });
}

function completeDaily(correct: boolean, word: string): void {
  if (store.daily.lastKey === todayKey()) return;
  const next = nextDailyStreak(store.daily, correct);
  store.daily.streak = next.streak;
  store.daily.maxStreak = next.maxStreak;
  store.daily.lastKey = next.lastKey;
  if (!store.learnedIds.includes(word)) store.learnedIds.push(word);
  saveStore(store);
  // Back up the streak to the cloud now, so it survives even for players who
  // only do the daily and never return to the hub (where the main sync runs).
  void submitScore('word', store.practiceBest, { backup: true });
}

async function shareDaily(): Promise<void> {
  const blob = await canvasToBlob(dailyShareCard(dailyWord(), store.daily.streak));
  const outcome = await shareResult({
    title: 'Word of the Day',
    url: 'https://games.vanshul.com/word/',
    blob,
    filename: 'word.png',
  });
  const msg = shareToast(outcome);
  if (msg) showToast(msg);
}

// ---- Practice ----
function startPractice(): void {
  resetRunTracking();
  viewId++;
  resultOverlay.reset();
  practiceLock = false;
  practice.reset();
  renderPractice();
}

function renderPractice(): void {
  renderHud();
  const { word, options } = practice.round;
  view.innerHTML = `
    <div class="card">
      ${wordHead(word)}
      <p class="prompt">Choose the correct meaning</p>
      <div class="options" id="options">
        ${options.map((o, i) => `<button class="option" data-i="${i}">${esc(o.text)}</button>`).join('')}
      </div>
    </div>
    <p class="hint">Three lives. A right answer builds your streak and score.</p>`;

  const optionsEl = view.querySelector<HTMLDivElement>('#options')!;
  optionsEl.querySelectorAll<HTMLButtonElement>('.option').forEach((btn) => {
    btn.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || event.isPrimary === false) return;
      answerPractice(Number(btn.dataset.i), optionsEl);
    });
    btn.addEventListener('click', (event) => {
      if (event.detail === 0) answerPractice(Number(btn.dataset.i), optionsEl);
    });
  });
}

function answerPractice(i: number, optionsEl: HTMLDivElement): void {
  if (practiceLock) return;
  beginRun();
  practiceLock = true;
  sfx.select();
  const answered = practice.round.word;
  const res = practice.answer(i);
  const buttons = optionsEl.querySelectorAll<HTMLButtonElement>('.option');
  buttons.forEach((b, idx) => {
    b.disabled = true;
    if (idx === res.correctIndex) b.classList.add('correct');
    else if (idx === i && !res.correct) b.classList.add('wrong');
  });
  onView(120, () => (res.correct ? sfx.correct(practice.streak) : sfx.wrong()));
  renderHud();

  // Reveal the word's full meaning so every round teaches something.
  const card = view.querySelector<HTMLDivElement>('.card')!;
  const extra = document.createElement('div');
  extra.className = 'reveal-anim';
  extra.innerHTML = details(answered);
  card.appendChild(extra);
  onView(220, () => sfx.reveal());

  const hint = view.querySelector<HTMLParagraphElement>('.hint');
  if (hint) hint.textContent = res.correct ? 'Correct! 🎉' : 'Not quite — now you know it.';

  if (res.over) {
    onView(900, () => {
      sfx.gameOver();
      practiceOver(res.newBest);
    });
    return;
  }

  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.innerHTML = `<button class="btn" id="p-next">Next word →</button>`;
  view.appendChild(actions);
  const nextBtn = actions.querySelector<HTMLButtonElement>('#p-next')!;
  nextBtn.onclick = () => {
    sfx.click();
    practice.next();
    practiceLock = false;
    renderPractice();
  };
  nextBtn.focus();
}

function practiceOver(newBest: boolean): void {
  completeRun();
  store.practiceBest = practice.best;
  saveStore(store);
  modal.innerHTML = `
    <h2>Round over</h2>
    <p class="sub">Score</p>
    <div class="big">${fmtScore(practice.score)}</div>
    <p class="sub">Best ${fmtScore(practice.best)}</p>
    ${answerHtml('The word was', practice.round.word.word)}
    ${newBest ? `<p class="newbest">${ICON_TROPHY} New best!</p>` : ''}
    <div class="row">
      <button class="btn ghost" id="m-share">Share</button>
      <button class="btn" id="m-again">Play again</button>
    </div>`;
  overlay.classList.add('show');
  void submitScore('word', practice.best);
  mountRank(modal, 'word', practice.best);
  modal.querySelector<HTMLButtonElement>('#m-share')!.onclick = async () => {
    const blob = await canvasToBlob(practiceShareCard(practice.round.word, practice.score, practice.best));
    const outcome = await shareResult({
      title: 'Word of the Day',
      url: 'https://games.vanshul.com/word/',
      blob,
      filename: 'word.png',
    });
    const msg = shareToast(outcome);
    if (msg) showToast(msg);
  };
  modal.querySelector<HTMLButtonElement>('#m-again')!.onclick = startPractice;
}

// ---- boot ----
renderMute();
renderToday();
// On load, pull this player's saved best down from the cloud (signed-in only).
void restoreGame('word').then((updated) => {
  if (!updated) return;
  Object.assign(store, loadStore());
  practice.best = Math.max(practice.best, store.practiceBest);
  if (mode === 'today') {
    viewId++;
    renderToday();
  } else {
    renderHud();
  }
});

mountRails('word', [['Tab', 'Move between buttons'], ['Enter / Space', 'Press the focused button'], ['Esc', 'Close the result']]);
