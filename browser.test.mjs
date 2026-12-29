// Usage: node browser.test.mjs [chromium|webkit] [path/to/index.html]
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium, webkit } = createRequire(import.meta.url)('playwright');
const engines = { chromium, webkit };
const args = process.argv.slice(2);
const selected = Object.hasOwn(engines, args[0]) ? [args.shift()] : Object.keys(engines);
if (args.length > 1) throw new Error('Expected an optional engine and one local HTML path.');
const file = resolve(args[0] ?? 'index.html');
await access(file);

async function checkPointer(page) {
  const calcium = page.locator('#el-Ca');
  const scandium = page.locator('#el-Sc');
  const original = await calcium.boundingBox();
  await calcium.hover();
  await waitForScale(page, 'Ca', 1.35);
  assert.deepEqual(await calcium.boundingBox(), original, 'Hover changed the hit area');

  // A magnified face may overlap the next tile, but must never steal its clicks.
  const { x, y, height } = await scandium.boundingBox();
  await page.mouse.move(x + 2, y + height / 2);
  assert.deepEqual(await page.locator('.is-hot .sym').allTextContents(), ['Sc']);
  await page.mouse.click(x + 2, y + height / 2);
  await waitForScale(page, 'Sc', 3);
  assert.equal(await scandium.getAttribute('aria-expanded'), 'true');
  assert.deepEqual(await scandium.locator('.shells span').allTextContents(), ['2', '8', '9', '2']);

  const ring = scandium.locator('.ring').first();
  const initial = await ring.evaluate((node) => getComputedStyle(node).transform);
  await page.waitForFunction((previous) => {
    const node = document.querySelector('#el-Sc .ring');
    return getComputedStyle(node).transform !== previous;
  }, initial);

  await scandium.locator('.nm').click();
  assert.equal(await page.locator('#name').innerText(), 'Scandium');
  assert.equal(await page.locator('#facts dd').count(), 6);
  await page.locator('#close').click();
  assert.ok(await page.locator('#curtain').isHidden());
  await page.mouse.click(4, 4);
  assert.equal(await page.locator('.is-open').count(), 0);
  await waitForScale(page, 'Sc', 1);
  await page.locator('.orbits').waitFor({ state: 'detached' });
}

async function waitForScale(page, symbol, scale) {
  await page.waitForFunction(
    ({ symbol, scale }) => {
      const cell = document.getElementById('el-' + symbol);
      const box = cell.getBoundingClientRect();
      const face = cell.querySelector('.face').getBoundingClientRect();
      return Math.abs(face.width / box.width - scale) < 0.01;
    },
    { symbol, scale },
  );
}

async function checkControls(page) {
  const calciumValue = page.locator('#el-Ca .val');
  const metric = page.locator('#metric');
  const options = page.locator('#chooser button');
  await metric.click();
  assert.equal(await options.count(), 6);
  await options.filter({ hasText: 'Discovery year' }).click();
  assert.equal(await calciumValue.innerText(), '1808');
  await metric.click();
  await options.filter({ hasText: 'Atomic mass' }).click();
  assert.match(await calciumValue.innerText(), /^40\.078/);

  const group = page.locator('#legend button').filter({ hasText: /lanthan/i });
  const visible = page.locator('.cell:not(.muted)');
  await group.hover();
  assert.equal(await visible.count(), 15);
  await group.click();
  await page.mouse.move(5, 5);
  assert.equal(await group.getAttribute('aria-pressed'), 'true');
  assert.equal(await visible.count(), 15, 'Pinned group was lost on pointer exit');
  await page.mouse.click(5, 5);
  assert.equal(await visible.count(), 118);
}

async function checkHost(page) {
  const meter = page.locator('#frame-test');
  const pointer = page.locator('#pointer-test');
  assert.ok((await meter.isHidden()) && (await pointer.isHidden()));
  // Exercise the host bridge without requiring a wallpaper app or a high refresh display.
  await page.evaluate(() => {
    const host = window.wallpaperPropertyListener;
    host.applyGeneralProperties({ fps: 120 });
    host.applyUserProperties({ frame_test: { value: true }, pointer_test: { value: true } });
  });
  await page.locator('#el-Fe').hover();
  assert.match(await pointer.innerText(), /Moves: [1-9]\d*.*Element: Fe/);
  await page.waitForFunction(() =>
    /Page: [1-9]\d* fps.*Host: 120/.test(document.querySelector('#frame-test').textContent),
  );
  await page.locator('#el-Fe').click();
  const ring = page.locator('#el-Fe .ring').first();
  for (const paused of [true, false]) {
    await page.evaluate((value) => window.wallpaperPropertyListener.setPaused(value), paused);
    const state = await ring.evaluate((node) => getComputedStyle(node).animationPlayState);
    assert.equal(state, paused ? 'paused' : 'running');
  }
  await page.keyboard.press('Escape');
  await page.evaluate(() =>
    window.wallpaperPropertyListener.applyUserProperties({
      frame_test: { value: false },
      pointer_test: { value: false },
    }),
  );
  assert.ok((await meter.isHidden()) && (await pointer.isHidden()));
  await page.locator('.orbits').waitFor({ state: 'detached' });
}

async function checkLayout(page) {
  // Use reduced motion for geometry checks after testing the live transitions.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [1280, 800],
    [1920, 1080],
    [3440, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    for (const symbol of ['H', 'He', 'Ac', 'Lr']) {
      const cell = page.locator('#el-' + symbol);
      await cell.click();
      await waitForScale(page, symbol, 3);
      const box = await cell.locator('.face').boundingBox();
      assert.ok(
        box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height,
        symbol + ' clipped at ' + width + 'x' + height,
      );
      await page.keyboard.press('Escape');
    }
  }
  const rows = await page.locator('.cell').evaluateAll((cells) =>
    cells.map((cell) => {
      cell.click();
      const counts = (selector) => Array.from(cell.querySelectorAll(selector));
      const row = {
        z: Number(cell.querySelector('.no').textContent),
        symbol: cell.querySelector('.sym').textContent,
        expanded: cell.getAttribute('aria-expanded'),
        shells: counts('.shells span').map((node) => Number(node.textContent)),
        rings: counts('.ring')
          .map((node) => node.querySelectorAll('.electron').length)
          .reverse(),
      };
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      return row;
    }),
  );
  assert.equal(new Set(rows.map((row) => row.symbol)).size, 118);
  for (const [index, row] of rows.entries()) {
    assert.equal(row.z, index + 1);
    assert.equal(row.expanded, 'true', row.symbol);
    assert.deepEqual(row.rings, row.shells, row.symbol);
    assert.equal(
      row.rings.reduce((sum, n) => sum + n, 0),
      row.z,
      row.symbol,
    );
  }
}

for (const name of selected) {
  const options =
    name === 'chromium' && process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {};
  const browser = await engines[name].launch(options);
  try {
    const page = await browser.newPage({
      viewport: { width: 1512, height: 982 },
      deviceScaleFactor: 2,
      reducedMotion: 'no-preference',
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(6000);
    const errors = [];
    const network = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route(/^https?:/i, (route) => {
      network.push(route.request().url());
      return route.abort();
    });
    await page.goto(pathToFileURL(file).href);
    await page.locator('#el-Ca').waitFor();
    assert.equal(await page.locator('.cell').count(), 118);
    await checkPointer(page);
    await checkControls(page);
    await checkHost(page);
    await checkLayout(page);
    assert.deepEqual(errors, [], 'Uncaught page errors');
    assert.deepEqual(network, [], 'Unexpected external requests');
    console.log(
      name + ' passed: 118 elements, interaction, host controls, layout and offline use.',
    );
  } finally {
    await browser.close();
  }
}
