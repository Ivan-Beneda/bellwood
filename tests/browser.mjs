import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { fresh, places } from '../src/world.ts';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const remote = process.env.QA_BASE?.replace(/\/$/, '');
const shots = process.env.CAPTURE_DIR;
async function withPage(run, { width = 1400, height = 800, touch = false, reduce = true } = {}) {
  const server = remote ? null : await (await import('../scripts/serve.mjs')).listen();
  const base = remote
    ? remote + '/play/bellwood/'
    : 'http://127.0.0.1:' + server.address().port + '/';
  let browser;
  try {
    browser = await chromium.launch({
      channel: process.env.CHANNEL || undefined,
      args: ['--disable-gpu'],
      timeout: 90000,
    });
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      reducedMotion: reduce ? 'reduce' : 'no-preference',
    });
    page.setDefaultTimeout(45000);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('requestfailed', (req) => errors.push(req.url() + ' failed'));
    const el = (s) => page.locator(s);
    const click = async (selector) => {
      if (touch) await el(selector).tap();
      else await el(selector).click();
    };
    const scene = async (name) => el('#app[data-scene="' + name + '"]').waitFor();
    const at = async (name) => el('#app[data-scene=play][data-place="' + name + '"]').waitFor();
    const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('bellwood.v1.journey')));
    const go = async (lang = 'en') => {
      await page.goto(base + '?lang=' + lang, { waitUntil: 'domcontentloaded' });
      await el('body[data-ready=true]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await el('html').getAttribute('lang'), lang);
      const code = lang === 'sk' ? 'EN' : 'SK';
      const action = lang === 'sk' ? 'Prepnúť na angličtinu' : 'Switch to Slovak';
      const switcher = page.getByRole('button', { name: code + ' · ' + action, exact: true });
      assert.equal(await switcher.innerText(), code);
    };
    const check = async () => {
      const issues = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
        const dups = ids.filter((s, i) => ids.indexOf(s) !== i);
        if (document.documentElement.scrollWidth > innerWidth + 1) dups.push('root overflow');
        for (const e of document.querySelectorAll('.ornate')) {
          if (e.scrollWidth > e.clientWidth + 2) dups.push(e.className + ' overflow');
        }
        for (const e of document.querySelectorAll('button:not([hidden])')) {
          if (!e.innerText.trim() && !e.getAttribute('aria-label'))
            dups.push('nameless ' + e.outerHTML);
        }
        return dups;
      });
      assert.deepEqual(issues, []);
    };
    const capture = async (name) => {
      await check();
      if (!shots) return;
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(430);
      await mkdir(shots, { recursive: true });
      const client = await page.context().newCDPSession(page);
      const { data } = await client.send('Page.captureScreenshot', { format: 'webp', quality: 94 });
      const file = join(shots, name + '.webp');
      const buffer = Buffer.from(data, 'base64');
      await writeFile(file, buffer);
      assert.ok(buffer.length < 3_000_000 && (await readFile(file)).equals(buffer));
      await client.detach();
    };
    const replies = async (...steps) => {
      for (const i of steps) {
        await scene('talk');
        await click('[data-answer="' + i + '"]');
      }
    };
    const seek = async (name = 'talk') => {
      await scene('play');
      await click('#seek');
      await scene(name);
    };
    const door = async (place) => {
      await click('#seek');
      await at(place);
      assert.equal((await save()).place, place);
    };
    await run({ page, el, go, click, check, capture, scene, at, save, replies, seek, door, base });
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server?.closeAllConnections();
    server?.close();
  }
}

test('Full journey through the UI, six echoes, three skills, four endings and a saved epilogue', () =>
  withPage(async ({ page, el, go, click, capture, scene, at, save, replies, seek, door }) => {
    const echo = async () => {
      await click('#listen');
      await seek();
      await replies(0);
      await scene('play');
    };
    const map = async (place) => {
      await click('#map');
      await click('.map-place[data-place="' + place + '"]');
      await at(place);
    };
    const gift = async (place, kind = 'gift') => {
      await click('#journal');
      await click('[data-tab=gifts]');
      await click('.journal-go[data-place="' + place + '"][data-kind="' + kind + '"]:enabled');
      await seek();
      await replies(0, 0);
      await scene('play');
    };
    const win = async (tone) => {
      await replies(0);
      await seek();
      await replies(tone, 0);
      await scene('play');
    };
    await go();
    await capture('title');
    await click('#start');
    await at('home');
    await seek();
    await capture('conversation');
    await replies(0, 0, 0, 0, 1, 0);
    assert.equal((await save()).charm, 'hare');
    await echo();
    await door('river');
    await echo();
    await seek();
    await replies(2, 0, 0);
    await seek('trial');
    await capture('sluice');
    await click('#hint');
    await click('.dial.hinted');
    await click('#reset');
    for (let i = 0; i < 3; i++) {
      await click('#hint');
      await click('.dial.hinted');
    }
    await win(0);
    assert.equal((await save()).tones.river, 'soft');
    await door('home');
    await door('wood');
    await echo();
    await capture('forest');
    await gift('wood');
    await door('glade');
    await echo();
    await seek();
    await replies(0, 0);
    await seek('trial');
    await click('[data-turn="15"]');
    assert.match(await el('.result').innerText(), /empty loop/);
    await click('[data-turn="4"]');
    await click('#undo');
    await capture('loom');
    for (const i of [4, 8, 12, 13, 9, 5, 1, 2, 6, 10, 14, 15, 11, 7, 3])
      await click('[data-turn="' + i + '"]');
    await win(1);
    assert.equal((await save()).tones.glade, 'clear');
    await door('wood');
    await door('peak');
    await echo();
    await seek();
    await replies(0, 0);
    await seek('trial');
    await click('#score');
    await capture('pipes');
    await click('[data-turn="0"]');
    assert.match(await el('.result').innerText(), /first note/);
    for (const i of [1, 3, 2, 1, 2, 0, 1, 3, 2, 1, 0, 1]) await click('[data-turn="' + i + '"]');
    await win(0);
    assert.equal((await save()).tones.peak, 'soft');
    await map('home');
    await gift('home');
    await map('river');
    await gift('river');
    assert.equal((await save()).gifts.length, 3);
    await map('wood');
    await capture('stag');
    await gift('wood', 'actor');
    assert.equal((await save()).blessed, true);
    await door('home');
    await door('bell');
    await echo();
    assert.equal((await save()).memories.length, 6);
    await capture('belfry');
    const beforeRibbon = await save();
    await click('#journal');
    await click('[data-tab=echoes]');
    await capture('patches');
    await click('[data-action=ribbon]');
    await capture('ribbon');
    await page.keyboard.press('1');
    await page.keyboard.press('2');
    assert.equal(await el('[data-piece="0"] canvas').getAttribute('data-cloth'), 'wood');
    await page.keyboard.press('Backspace');
    assert.equal(await el('[data-piece="0"] canvas').getAttribute('data-cloth'), 'glade');
    await click('[data-action=tune]');
    await el('[data-piece].singing').waitFor();
    await click('[data-action=tune]');
    assert.equal(await el('[data-piece].singing').count(), 0);
    for (let i = 0; i < 5 && (await el('[data-complete=false]').count()); i++) {
      await page.keyboard.press('h');
      const pair = await el('.proposed').evaluateAll((all) => all.map((x) => +x.dataset.piece + 1));
      assert.equal(pair.length, 2);
      for (const n of pair) await page.keyboard.press(String(n));
    }
    await el('[data-complete=true]').waitFor();
    await capture('sewn');
    const [print] = await Promise.all([
      page.waitForEvent('download'),
      click('[data-action=stitch-save]'),
    ]);
    assert.equal(print.suggestedFilename(), 'bellwood-ribbon.png');
    const exportBytes = await readFile(await print.path());
    assert.deepEqual([exportBytes.readUInt32BE(16), exportBytes.readUInt32BE(20)], [1920, 720]);
    assert.deepEqual(await save(), beforeRibbon);
    await click('#close');
    await click('#close');
    await click('#map');
    await capture('map');
    await click('#close');
    for (const [i, name] of ['tower', 'quiet', 'round', 'road'].entries()) {
      await seek();
      assert.equal(await el('[data-answer]:enabled').count(), 4);
      if (i === 0) await replies(0, 1);
      await replies(i, 0);
      await scene('end');
      assert.equal((await save()).closing, name);
      if (i < 3) await click('#back-to-bell');
    }
    await capture('dawn');
    await click('#panorama');
    await capture('road');
    const [download] = await Promise.all([page.waitForEvent('download'), click('#postcard')]);
    assert.match(download.suggestedFilename(), /^bellwood-road\.(webp|png)$/);
    const file = await readFile(await download.path());
    assert.ok(file.length > 20000 && file.length < 3_000_000);
    if (shots) {
      const out = join(shots, download.suggestedFilename());
      await writeFile(out, file);
      assert.ok((await readFile(out)).equals(file));
    }
    await page.keyboard.press('Escape');
    await scene('end');
    await go('sk');
    await click('#resume');
    await scene('end');
    assert.match(await el('#heading').innerText(), /Zvon na cestách/);
    await click('#back-to-bell');
    await click('#journal');
    await click('[data-tab=endings]');
    assert.equal(await el('.keepsake').count(), 4);
    await click('#close');
    await click('#pause');
    await click('#title');
    await click('#again');
    await click('#cancel');
    await click('#again');
    await click('#start');
    const fresh = await save();
    assert.equal(fresh.gallery.length, 4);
    assert.deepEqual(fresh.memories, []);
    assert.equal(fresh.charm, null);
  }));

test('Keyboard movement, pause, localization during dialogue and options persistence', () =>
  withPage(
    async ({ page, el, go, click, check, capture, scene, save }) => {
      await go('sk');
      await click('#sound');
      await click('#settings');
      assert.equal(await el('#sound').getAttribute('aria-pressed'), 'false');
      await click('#music');
      await click('#motion');
      await click('#close');
      await click('#start');
      await scene('play');
      await capture('preview');
      await page.keyboard.down('a');
      await page.waitForFunction(
        () => parseFloat(document.querySelector('[data-spot="1550"]').style.left) > 989
      );
      await page.keyboard.up('a');
      await page.keyboard.press('p');
      await scene('pause');
      assert.ok((await save()).x < 1320);
      await page.keyboard.press('Escape');
      await page.keyboard.press('e');
      await scene('talk');
      await page.keyboard.press('2');
      assert.match(await el('#words').innerText(), /pôrodu/);
      await page.keyboard.press('p');
      await click('#settings');
      await click('#language');
      await click('#close');
      await click('#return');
      await scene('talk');
      assert.match(await el('#words').innerText(), /deliver a baby/);
      for (const i of [1, 1, 1, 1]) await page.keyboard.press(String(i));
      await scene('play');
      assert.equal((await save()).charm, 'copper');
      await page.keyboard.press('q');
      await page.keyboard.press('f');
      await scene('talk');
      await page.keyboard.press('1');
      await scene('play');
      assert.deepEqual((await save()).memories, ['home']);
      await page.keyboard.press('m');
      await scene('map');
      await el('#where').selectOption('glade');
      assert.match(await el('#crossing').innerText(), /Stillford → Maplewood → Fairy Meadow/);
      assert.equal(await el('.road.picked').count(), 2);
      assert.equal(await el('.road.picked[data-open=false]').count(), 0);
      await click('[data-place=glade].map-place');
      assert.match(await el('#seek').innerText(), /Meadow/);
      await page.keyboard.press('j');
      await scene('journal');
      await check();
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      await scene('pause');
      await go('en');
      await click('#settings');
      for (const key of ['sound', 'music'])
        assert.equal(await el('#' + key).getAttribute('aria-pressed'), 'false');
      assert.equal(await el('#motion').getAttribute('aria-pressed'), 'true');
    },
    { reduce: false }
  ));

test('Touch navigation from a 320 px viewport, responsive layouts and interrupted motion', () =>
  withPage(
    async ({ page, el, go, click, check, capture, scene, save, replies }) => {
      await go('sk');
      for (const [width, height] of [
        [1200, 680],
        [882, 680],
        [715, 720],
        [670, 370],
        [520, 650],
        [390, 740],
        [320, 600],
      ]) {
        await page.setViewportSize({ width, height });
        await check();
        const c = await el('#start').boundingBox();
        assert.ok(c.x >= 0 && c.x + c.width <= width + 1 && c.y >= 0 && c.y + c.height <= height);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await capture('phone-title');
      await click('#start');
      await capture('phone');
      const initialX = (await save()).x;
      assert.doesNotMatch(await el('#toast').innerText(), /stlač E/);
      await click('[data-spot="1550"]');
      await capture('phone-talk');
      await replies(1, 0, 0, 0, 0);
      await scene('play');
      await click('#map');
      await el('#where').selectOption('peak');
      assert.equal(await el('#take-path').getAttribute('data-place'), 'peak');
      await capture('phone-map');
      await click('#close');
      await click('#journal');
      await click('[data-tab=echoes]');
      assert.equal(await el('[data-action=ribbon]').count(), 0);
      await click('[data-action=find-echo]');
      await scene('play');
      assert.ok((await save()).known.includes('home'));
      const client = await page.context().newCDPSession(page);
      const r = await el('[data-dir="-1"]').boundingBox();
      const pos = { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), id: 5 };
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pos] });
      await el('[data-held=true]').waitFor();
      await page.waitForTimeout(430);
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      await scene('pause');
      assert.ok((await save()).x < initialX);
      await click('#return');
      assert.equal(await el('[data-held=true]').count(), 0);
      await click('#journal');
      for (const key of ['voices', 'gifts', 'echoes', 'endings']) {
        await click('[data-tab=' + key + ']');
        await check();
      }
      await client.detach();
    },
    { width: 320, height: 693, touch: true }
  ));

test('The same-origin embedded game reports its live height and survives unavailable browser storage', () =>
  withPage(
    async ({ page, base }) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          configurable: true,
          get() {
            throw new Error('Unavailable');
          },
        });
        window.sizes = [];
        window.addEventListener('message', (e) => {
          if (e.origin === location.origin && e.data?.kind === 'lab-height')
            window.sizes.push(e.data.value);
        });
      });
      const host = new URL('test-parent', base).href;
      await page.route(host, (r) =>
        r.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><iframe width="760" height="700" src="./?lang=sk"></iframe>',
        })
      );
      await page.goto(host);
      const frame = page.frameLocator('iframe');
      await frame.locator('body[data-ready=true]').waitFor();
      await frame.locator('#app').evaluate(async (node) => {
        node.hidden = true;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        node.hidden = false;
      });
      await page.waitForFunction(() => window.sizes.length > 0);
      assert.match(await frame.locator('.notice').innerText(), /Úložisko/);
      await page.locator('iframe').evaluate((f) => (f.width = '1100'));
      await page.waitForFunction(() => window.sizes.at(-1) > 610);
      const height = await frame
        .locator('#app')
        .evaluate((node) => Math.ceil(node.getBoundingClientRect().height));
      assert.equal(await page.evaluate(() => window.sizes.at(-1)), height);
      await frame.locator('#start').click();
      await frame.locator('#app[data-scene=play]').waitFor();
    },
    { width: 1320, height: 910 }
  ));

test('Touch swaps and a local PNG on a 320 pixel screen, with a completed memory fixture', () =>
  withPage(
    async ({ page, go, click, el, check, save }) => {
      const s = {
        ...fresh(),
        visited: [...places],
        memories: [...places],
        known: [...places],
        met: ['zofa'],
        charm: 'hare',
      };
      await page.addInitScript((s) => {
        localStorage.setItem('bellwood.v1.journey', JSON.stringify(s));
        localStorage.setItem('bellwood.v1.options', JSON.stringify({ muted: true }));
      }, s);
      await go('sk');
      await click('#resume');
      await click('#journal');
      await click('[data-tab=echoes]');
      await click('[data-action=ribbon]');
      await check();
      await click('[data-piece="0"]');
      assert.equal(await el('[data-piece="0"]').getAttribute('aria-pressed'), 'true');
      await click('[data-piece="0"]');
      assert.equal(await el('[data-piece="0"]').getAttribute('aria-pressed'), 'false');
      for (let i = 0; i < 5 && (await el('[data-complete=false]').count()); i++) {
        await click('[data-action=stitch-hint]');
        const pair = await el('.proposed').evaluateAll((els) => els.map((e) => e.dataset.piece));
        for (const n of pair) await click('[data-piece="' + n + '"]');
      }
      await el('[data-complete=true]').waitFor();
      await check();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        click('[data-action=stitch-save]'),
      ]);
      assert.equal(download.suggestedFilename(), 'bellwood-stuha.png');
      const bytes = await readFile(await download.path());
      assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
      assert.ok(bytes.length > 80000);
      assert.deepEqual((await save()).memories, s.memories);
      await page.setViewportSize({ width: 720, height: 370 });
      await check();
      await click('#close');
      await click('#close');
      await click('#map');
      await el('#where').selectOption('glade');
      await check();
      await click('#take-path');
      assert.equal((await save()).place, 'glade');
    },
    { touch: true, width: 320, height: 650 }
  ));
