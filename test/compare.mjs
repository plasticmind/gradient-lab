// Screenshots two copies of the lab with the same pieces and compares them pixel by pixel.
// Each piece opens from a Save to link URL in test/fixtures/links.json, at desktop and
// phone widths. The screenshots and a summary go to <output folder>.
//
// Usage: node test/compare.mjs <before folder> <after folder> <output folder>
import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openLab } from './harness.mjs';

const [before, after, out] = process.argv.slice(2);
if (!out) { console.error('Usage: node test/compare.mjs <before folder> <after folder> <output folder>'); process.exit(1); }
await mkdir(out, { recursive: true });

const links = JSON.parse(readFileSync(new URL('./fixtures/links.json', import.meta.url)));
const pieces = [{ name: 'first-visit', hash: '' }, ...links];
const SIZES = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];

async function shoot(root, hash, size) {
  const { page, errors, close } = await openLab(root, { ...size, hash });
  const png = await page.screenshot();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  await close();
  return { png, errors, overflow };
}

// Count differing pixels by drawing both screenshots in a page.
async function diff(a, b, size) {
  const { page, close } = await openLab(before, size);
  const n = await page.evaluate(async ([a, b]) => {
    const load = async s => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
    const [x, y] = await Promise.all([load(a), load(b)]);
    if (x.length !== y.length) return -1;
    let d = 0; for (let i = 0; i < x.length; i += 4) if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2] || x[i + 3] !== y[i + 3]) d++;
    return d;
  }, [a.toString('base64'), b.toString('base64')]);
  await close();
  return n;
}

const rows = [];
for (const p of pieces) for (const size of SIZES) {
  const [a, b] = [await shoot(before, p.hash, size), await shoot(after, p.hash, size)];
  const changed = a.png.equals(b.png) ? 0 : await diff(a.png, b.png, size);
  const file = `${p.name}-${size.width}`;
  await writeFile(join(out, file + '-before.png'), a.png);
  await writeFile(join(out, file + '-after.png'), b.png);
  rows.push({ piece: p.name, width: size.width, changedPixels: changed, errors: [...a.errors, ...b.errors], overflowAfter: b.overflow });
  console.log(file.padEnd(20), changed === 0 ? 'identical' : changed + ' pixels differ', b.errors.length ? 'ERRORS ' + b.errors.join('; ') : '', b.overflow ? 'OVERFLOW' : '');
}
// The Export tab: the code it shows for each option, and the wallpaper file it downloads.
async function exports(root, hash) {
  const { page, close } = await openLab(root, { hash });
  await page.click('#tab-export');
  const code = {};
  for (const what of ['block', 'filter', 'one', 'vars']) { await page.selectOption('#what', what); code[what] = await page.textContent('#code'); }
  const view = await page.evaluate(() => document.querySelector('[data-view][aria-pressed="true"]').dataset.view);
  let wallpaper = null;
  if (view !== 'lab') {
    // Catch the file as the lab hands it to the browser to download.
    await page.evaluate(() => { const make = URL.createObjectURL; URL.createObjectURL = b => { window.wallpaper = b; return make(b); }; });
    await page.click('#wallSave');
    await page.waitForFunction(() => window.wallpaper, null, { timeout: 120000 });
    wallpaper = Buffer.from(await page.evaluate(async () => [...new Uint8Array(await window.wallpaper.arrayBuffer())]));
  }
  await close();
  return { code, wallpaper };
}
for (const name of ['iphone', 'mac-rotated', 'stipple', 'circles-next']) {
  const { hash } = links.find(l => l.name === name);
  const [a, b] = [await exports(before, hash), await exports(after, hash)];
  const sameCode = JSON.stringify(a.code) === JSON.stringify(b.code);
  const sameWall = a.wallpaper === b.wallpaper || (a.wallpaper && b.wallpaper && a.wallpaper.equals(b.wallpaper));
  if (b.wallpaper) await writeFile(join(out, name + '-wallpaper-after.jpg'), b.wallpaper);
  rows.push({ piece: name, export: true, sameCode, sameWallpaper: sameWall, wallpaperBytes: b.wallpaper ? b.wallpaper.length : 0, changedPixels: sameCode && sameWall ? 0 : 1, errors: [] });
  console.log((name + ' export').padEnd(20), sameCode ? 'same code' : 'CODE DIFFERS', b.wallpaper ? (sameWall ? 'same wallpaper file' : 'WALLPAPER DIFFERS') : '');
}

await writeFile(join(out, 'summary.json'), JSON.stringify(rows, null, 1) + '\n');
const bad = rows.filter(r => r.changedPixels !== 0 || r.errors.length || r.overflowAfter);
console.log(bad.length ? bad.length + " of " + rows.length + " checks changed" : "All " + rows.length + " checks match: screenshots pixel-identical, export code and wallpaper files byte-identical");
process.exit(bad.length ? 1 : 0);
