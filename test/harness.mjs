// Opens the lab in headless Chromium without a local server: every request to
// http://lab.test/ is answered from the files in `root`. Math.random is seeded,
// so a scripted session rolls the same pieces every time.
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { chromium } from 'playwright-core';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
export const ORIGIN = 'http://lab.test/';

// Each page gets its own browser, so no state carries over between them.
// Set PW_SINGLE_PROCESS=1 where a sandbox stops Chromium from starting its helper processes.
export async function openLab(root, { width = 1280, height = 800, seed = 1, hash = '' } = {}) {
  const browser = await chromium.launch({ args: process.env.PW_SINGLE_PROCESS ? ['--single-process', '--disable-gpu'] : [] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.addInitScript(s => {
    let a = s;
    Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }, seed);
  await context.route(ORIGIN + '**', async route => {
    const path = new URL(route.request().url()).pathname;
    const file = join(root, path.endsWith('/') ? path + 'index.html' : path);
    try {
      await route.fulfill({ body: await readFile(file), contentType: TYPES[extname(file)] || 'application/octet-stream' });
    } catch {
      await route.fulfill({ status: 404, body: 'not found' });
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(ORIGIN + (hash ? '#' + hash : ''));
  await page.waitForSelector('#view > *');
  await page.evaluate(() => document.fonts.ready);
  return { page, errors, close: () => browser.close() };
}

// The lab keeps its whole state in localStorage when the page hides, so this reads it back.
export async function readState(page) {
  return page.evaluate(() => {
    dispatchEvent(new Event('pagehide'));
    return JSON.parse(localStorage.getItem('gradient-lab'));
  });
}
