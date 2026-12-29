// Run from the repository root with Playwright, Chromium and sharp >= 0.34.3 installed.
// Usage: node demo.mjs [index.html] [preview.gif]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');
const source = pathToFileURL(resolve(process.argv[2] ?? 'index.html'));
const target = resolve(process.argv[3] ?? 'preview.gif');
const width = 1120;
const height = 640;
const frameMs = 60;

async function capture(page) {
  // Drive the real CSS transitions at deterministic times even on slow machines.
  await page.route(/^https?:/i, route => route.abort());
  await page.goto(source.href);
  await page.locator('#el-Co').waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const session = await page.context().newCDPSession(page);
  await session.send('Animation.enable');
  await session.send('Animation.setPlaybackRate', { playbackRate: 0 });

  // Chromium screenshots omit the system cursor. Draw one at the real input position.
  await page.evaluate(() => {
    const cursor = document.createElement('div');
    cursor.id = 'demo-cursor';
    cursor.style.cssText = 'pointer-events:none;position:fixed;top:0;left:0;z-index:100;';
    cursor.innerHTML = '<svg width="16" height="22" viewBox="0 0 16 22">' +
      '<path d="M1 1V18L5.5 13.5L9 21L12 19.5L8.6 12H15Z" ' +
      'fill="white" stroke="#101318" stroke-linejoin="round"/></svg>';
    document.body.append(cursor);
  });

  const fe = await page.locator('#el-Fe').boundingBox();
  const co = await page.locator('#el-Co').boundingBox();
  const origin = [co.x + co.width * 0.6, co.y - co.height * 1.8];
  const iron = [fe.x + fe.width * 0.65, fe.y + fe.height * 0.48];
  const cobalt = [co.x + co.width * 0.64, co.y + co.height * 0.48];
  const blank = [co.x + co.width * 2.55, co.y - co.height * 1.55];
  const moves = [
    [0, origin], [8, iron], [13, iron], [19, cobalt], [29, cobalt],
    [38, blank], [75, blank], [84, origin], [88, origin]
  ];
  const frames = [];
  for (let i = 0; i < moves.at(-1)[0]; i++) {
    const k = moves.findIndex(([frame]) => frame > i);
    const [start, a] = moves[k - 1];
    const [end, b] = moves[k];
    const fraction = (i - start) / (end - start);
    const ease = fraction * fraction * (3 - 2 * fraction);
    const [x, y] = a.map((value, axis) => value + (b[axis] - value) * ease);
    if (i === 24 || i === 72) await page.mouse.click(x, y);
    else await page.mouse.move(x, y);

    await page.evaluate(({ x, y, now }) => {
      document.getElementById('demo-cursor').style.transform = 'translate(' + x + 'px,' + y + 'px)';
      for (const animation of document.getAnimations()) {
        if (animation.demoStart === undefined) {
          animation.pause();
          animation.demoStart = now;
        }
        animation.currentTime = now - animation.demoStart;
      }
    }, { x, y, now: i * frameMs });
    if (i === 11) assert.equal(await page.locator('#el-Fe.is-hot').count(), 1);
    if (i === 48) assert.equal(await page.locator('#el-Co.is-open .electron').count(), 27);
    if (i === 87) assert.equal(await page.locator('.is-open, .is-hot').count(), 0);

    const png = await page.screenshot();
    frames.push(await sharp(png).removeAlpha().raw().toBuffer());
  }
  return frames;
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
let frames;
try {
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: 1,
    serviceWorkers: 'block', reducedMotion: 'no-preference'
  });
  frames = await capture(page);
} finally {
  await browser.close();
}

const delay = frames.map((_, i) => i === 0 ? 1000 : frameMs);
const raw = { width, height: frames.length * height, pageHeight: height, channels: 3 };
const result = await sharp(Buffer.concat(frames), { raw })
  .gif({ delay, loop: 0, dither: 0, effort: 5, interFrameMaxError: 4 })
  .toFile(target);
console.log('GIF:', width, 'x', height, result.size, 'bytes');
