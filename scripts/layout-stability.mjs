import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { transformWithEsbuild } from 'vite';
import sharp from 'sharp';

// Use the real content lists, including the longest names, not a hand-picked subset.
async function dataModule(file) {
  const { code } = await transformWithEsbuild(await readFile(new URL(file, import.meta.url), 'utf8'), file, { loader: 'ts' });
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}
const { COUNTRIES } = await dataModule('../where/src/content.ts');
const { PASSAGES } = await dataModule('../flash/src/content.ts');
const { WORDS } = await dataModule('../word/src/content.ts');

async function boxes(page, selectors) {
  return page.evaluate(selectors => selectors.map(selector => {
    const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
    return { x, y, width, height };
  }), selectors);
}

function sameBoxes(before, after, label) {
  before.forEach((box, i) => {
    for (const key of ['x', 'y', 'width', 'height']) {
      assert(Math.abs(box[key] - after[i][key]) < 1, `${label}: box ${i} ${key} changed from ${box[key]} to ${after[i][key]}`);
    }
  });
}

async function verifyFlags(context, base) {
  const page = await context.newPage();
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  const images = {};
  for (const [name, height] of [['wide', 160], ['square', 320], ['tall', 390]]) {
    images[name] = await sharp({ create: { width: 320, height, channels: 3, background: '#60a5fa' } }).png().toBuffer();
  }
  await page.route('https://flagcdn.com/**', async route => {
    await ready;
    const name = new URL(route.request().url()).pathname.split('/').pop().replace('.png', '');
    if (name === 'missing') return route.abort();
    await route.fulfill({ contentType: 'image/png', body: images[name] || images.wide });
  });
  await page.goto(`${base}/where/`, { waitUntil: 'domcontentloaded' });
  await page.locator('.flag-img').waitFor();
  const selectors = ['#prompt', '#options', ...[1, 2, 3, 4].map(n => `.opt:nth-child(${n})`)];
  const before = await boxes(page, selectors);
  release();
  await page.locator('.flag-img').evaluate(img => img.decode());
  sameBoxes(before, await boxes(page, selectors), 'delayed flag');
  for (const name of ['square', 'tall', 'wide']) {
    await page.locator('.flag-img').evaluate(async (img, name) => {
      img.removeAttribute('srcset');
      img.src = `https://flagcdn.com/w320/${name}.png`;
      await img.decode();
    }, name);
    sameBoxes(before, await boxes(page, selectors), `${name} flag`);
    assert.equal(await page.locator('.flag-img').evaluate(img => getComputedStyle(img).objectFit), 'contain', 'flags must not be cropped or stretched');
  }
  await page.locator('.flag-img').evaluate(img => { img.src = 'https://flagcdn.com/w320/missing.png'; });
  await page.locator('.flag-img').waitFor({ state: 'detached' });
  sameBoxes(before, await boxes(page, selectors), 'failed flag fallback');

  const labelFailures = await page.evaluate(countries => {
    const opts = [...document.querySelectorAll('.opt')];
    const original = opts.map(el => el.getBoundingClientRect().height);
    return countries.filter(country => {
      opts.forEach(el => { el.textContent = country.name; });
      return opts.some((el, i) => Math.abs(el.getBoundingClientRect().height - original[i]) > 1 || el.scrollWidth > el.clientWidth);
    }).map(country => country.name);
  }, COUNTRIES);
  assert.deepEqual(labelFailures, [], 'all country names must fit without moving answer targets');
  await page.locator('[data-mode="capital"]').click();
  sameBoxes(before.slice(0, 2), await boxes(page, ['#prompt', '#options']), 'flags to capitals');
  const capitals = await page.evaluate(countries => {
    const capital = document.querySelector('.capital');
    const label = capital.querySelector('small');
    const prompt = document.querySelector('#prompt');
    const height = prompt.getBoundingClientRect().height;
    return countries.filter(country => {
      capital.replaceChildren(label, document.createTextNode(country.capital));
      return Math.abs(prompt.getBoundingClientRect().height - height) > 1 || capital.scrollWidth > capital.clientWidth;
    }).map(country => country.capital);
  }, COUNTRIES);
  assert.deepEqual(capitals, [], 'all capitals must fit the same prompt');
  await page.close();
}

async function verifyDigits(context, base) {
  const page = await context.newPage();
  await page.addInitScript(() => { Math.random = () => .2; });
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.goto(`${base}/digit-span/`);
  await page.locator('#startBtn').click();
  const before = await boxes(page, ['#stage', '#keypad']);
  for (let level = 1; level <= 20; level++) {
    await page.clock.runFor(25_000);
    sameBoxes(before, await boxes(page, ['#stage', '#keypad']), `digit playback ${level}`);
    assert.equal(await page.locator('.cell').count(), level, 'one visible answer slot per digit');
    await page.keyboard.type('2'.repeat(level));
    assert.equal(await page.locator('.cell.filled').count(), level);
    sameBoxes(before, await boxes(page, ['#stage', '#keypad']), `digit entry ${level}`);
    const visible = await page.evaluate(() => {
      const cell = document.querySelector('.cell:last-child').getBoundingClientRect();
      const stage = document.querySelector('#stage').getBoundingClientRect();
      return cell.top >= stage.top && cell.bottom <= stage.bottom;
    });
    assert(visible, `digit ${level}: current entry must stay visible inside its scrollable stage`);
    await page.keyboard.press('Enter');
    sameBoxes(before, await boxes(page, ['#stage', '#keypad']), `digit feedback ${level}`);
    await page.clock.runFor(500);
  }
  await page.close();
}

async function verifyReader(context, base) {
  const page = await context.newPage();
  await page.addInitScript(() => { Math.random = () => window.passageChoice || 0; });
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  for (let passage = 0; passage < PASSAGES.length; passage++) {
    await page.goto(`${base}/flash/`);
    await page.evaluate(value => { window.passageChoice = value; }, (passage + .5) / PASSAGES.length);
    await page.evaluate(() => {
      window.readerChecks = { words: 0, failures: [] };
      const reader = document.querySelector('.reader');
      let lastHeight;
      new MutationObserver(() => {
        if (!reader.textContent.trim() || !reader.getBoundingClientRect().width) return;
        const frame = document.querySelector('.reader-frame').getBoundingClientRect();
        const pivot = reader.querySelector('.pivot').getBoundingClientRect();
        const left = reader.querySelector('.left').getBoundingClientRect();
        const right = reader.querySelector('.right').getBoundingClientRect();
        const checks = window.readerChecks;
        checks.words++;
        if (Math.abs(pivot.x + pivot.width / 2 - frame.x - frame.width / 2) > 1 ||
            left.left < frame.left || right.right > frame.right ||
            (lastHeight && Math.abs(lastHeight - frame.height) > 1)) {
          checks.failures.push(reader.textContent.trim());
        }

        lastHeight = frame.height;
      }).observe(reader, { subtree: true, childList: true });
    });
    await page.locator('#startBtn').click();
    await page.clock.runFor(120_000);
    const checks = await page.evaluate(() => window.readerChecks);
    assert(checks.words > 50, 'must check a real passage, not just the initial reader');
    assert.deepEqual(checks.failures, [], 'reading pivot, frame, and full words must stay in place');
  }
  await page.close();
}

async function verifyEcho(context, base) {
  const page = await context.newPage();
  await page.goto(`${base}/echo/`);
  const selectors = ['#pads', '#status', '#startBtn', '.about'];
  const four = await boxes(page, selectors);
  await page.locator('[data-pads="6"]').click();
  sameBoxes(four, await boxes(page, selectors), 'Echo 4/6 pad mode');
  for (const message of [
    'Press Start and watch the pattern.',
    'Watch…',
    'Your turn — repeat it!',
    'Nice! 🎉',
    'Oops! 3 lives left — watch again.',
    'That was the one you needed.',
  ]) {
    await page.locator('#status').evaluate((element, text) => { element.textContent = text; }, message);
    sameBoxes(four.slice(1), await boxes(page, selectors.slice(1)), `Echo status: ${message}`);
  }
  await page.close();
}

async function verifyQuestionCorpora(context, base) {
  const page = await context.newPage();
  await page.goto(`${base}/flash/`);
  const flash = await page.evaluate(passages => {
    const panel = document.querySelector('#panel-quiz');
    const questions = document.querySelector('#questions');
    panel.classList.remove('hidden');
    return passages.map(passage => {
      questions.innerHTML = passage.questions.map((question, index) =>
        `<div class="question"><div class="qtext">${index + 1}. ${question.q}</div><div class="options">` +
        question.options.map(option => `<button class="option">${option}</button>`).join('') +
        `</div></div>`
      ).join('');
      const options = [...questions.querySelectorAll('.option')];
      return {
        height: questions.getBoundingClientRect().height,
        overflow: options.some(option => option.scrollWidth > option.clientWidth || option.scrollHeight > option.clientHeight),
        uneven: passage.questions.some((_, index) => {
          const heights = [...questions.querySelectorAll('.question')][index].querySelectorAll('.option');
          return new Set([...heights].map(option => option.getBoundingClientRect().height)).size > 1;
        }),
      };
    });
  }, PASSAGES);
  assert.equal(new Set(flash.map(result => Math.round(result.height))).size, 1, 'every Flash passage must reserve the same quiz height');
  assert(!flash.some(result => result.overflow || result.uneven), 'Flash quiz copy must fit equal answer targets');

  await page.goto(`${base}/word/`);
  const word = await page.evaluate(words => {
    const view = document.querySelector('#view');
    return words.map((entry, index) => {
      const options = Array.from({ length: 4 }, (_, offset) => words[(index + offset) % words.length].definition);
      view.innerHTML = `<div class="card"><h2 class="word">${entry.word}</h2><p class="prompt">Choose the correct meaning</p>` +
        `<div class="options">${options.map(option => `<button class="option">${option}</button>`).join('')}</div></div>`;
      const buttons = [...view.querySelectorAll('.option')];
      return {
        heading: view.querySelector('.word').getBoundingClientRect().height,
        headingOverflow: view.querySelector('.word').scrollWidth > view.querySelector('.word').clientWidth,
        options: buttons.map(button => button.getBoundingClientRect().height),
        overflow: buttons.some(button => button.scrollWidth > button.clientWidth || button.scrollHeight > button.clientHeight),
      };
    });
  }, WORDS);
  assert.equal(new Set(word.map(result => Math.round(result.heading))).size, 1, 'every word must reserve the same heading height');
  assert(!word.some(result => result.headingOverflow || result.overflow || new Set(result.options.map(Math.round)).size > 1), 'Word headings and definitions must fit equal targets');
  await page.close();
}

async function verifyLargeTiles(context, base) {
  const page = await context.newPage();
  await page.goto(`${base}/2048/`);
  const board = await boxes(page, ['#board']);
  const failures = await page.evaluate(values => {
    const tiles = document.querySelector('.tiles');
    return values.filter(value => {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.v = String(Math.min(2048, value));
      tile.dataset.digits = String(String(value).length);
      tile.textContent = String(value);
      tiles.replaceChildren(tile);
      return tile.scrollWidth > tile.clientWidth || tile.scrollHeight > tile.clientHeight;
    });
  }, Array.from({ length: 30 }, (_, exponent) => 2 ** (exponent + 1)));
  assert.deepEqual(failures, [], 'large 2048 tiles must fit their cells');
  sameBoxes(board, await boxes(page, ['#board']), 'large 2048 values');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const effect of ['fresh', 'merged']) {
    const motion = await page.locator('.tile').evaluate((tile, effect) => {
      tile.className = `tile ${effect}`;
      const animation = tile.getAnimations()[0];
      return {
        duration: animation?.effect.getTiming().duration,
        frames: animation?.effect.getKeyframes(),
      };
    }, effect);
    assert.equal(motion.duration, 100, `2048 ${effect} feedback must be brief`);
    assert(motion.frames?.every(frame => !('scale' in frame) && !('transform' in frame)),
      `2048 ${effect} feedback must not bounce or interfere with sliding`);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.tile').evaluate(tile => tile.getAnimations().length), 0,
    '2048 reduced motion must disable tile feedback');
  await page.close();
}

async function verifyHub(context, base, width) {
  const page = await context.newPage();
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/art/*.svg', async route => { await ready; await route.continue(); });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.locator('.card-art img').evaluateAll(images => images.forEach(img => { img.loading = 'eager'; }));
  const selectors = Array.from({ length: 10 }, (_, i) => `.grid > .card:nth-child(${i + 1})`);
  const unloaded = await boxes(page, selectors);
  release();
  await page.locator('.card-art img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
  const cards = await boxes(page, selectors);
  sameBoxes(unloaded, cards, 'delayed hub artwork');
  const columns = width >= 1200 ? 4 : width >= 620 ? 2 : 1;
  assert.equal(cards.filter(card => Math.abs(card.y - cards[0].y) < 1).length, columns);
  if (columns === 4) assert(Math.abs((cards[8].x + cards[9].x + cards[9].width) / 2 - width / 2) < 1, 'final pair is centred');
  const footers = await boxes(page, Array.from({ length: 10 }, (_, i) => `.grid > .card:nth-child(${i + 1}) .card-foot`));
  cards.forEach((card, i) => {
    assert(card.x >= 0 && card.x + card.width <= width, 'card fits viewport');
    cards.forEach((other, j) => {
      if (Math.abs(card.y - other.y) < 1) assert(Math.abs(footers[i].y - footers[j].y) < 1, 'card footers align');
    });
  });
  await page.close();
}

export async function verifyLayoutStability(browser, base) {
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    for (const theme of ['refined', 'classic']) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
      await context.route('https://**', route => route.abort());
      await context.addInitScript(theme => {
        localStorage.setItem('arcade.theme', theme);
        localStorage.setItem('arcade.analytics.disabled', '1');
      }, theme);
      try {
        await verifyFlags(context, base);
        await verifyDigits(context, base);
        await verifyReader(context, base);
        await verifyEcho(context, base);
        await verifyQuestionCorpora(context, base);
        await verifyLargeTiles(context, base);
        await verifyHub(context, base, width);
        console.log(`PASS layout stability ${width}px ${theme}: flags, ${COUNTRIES.length} places, 20 digit rounds, Echo modes/status, ${PASSAGES.length} Flash passages, ${WORDS.length} words, large 2048 tiles, delayed hub art`);
      } finally {
        await context.close();
      }
    }
  }
}
