// Records Save to link URLs from a copy of the lab, with the state each one opens to.
// The fixtures in test/fixtures/links.json came from the lab as it was before the
// code moved into modules (commit d9780be), so link.test.mjs proves old links still open.
//
// Usage: node test/make-fixtures.mjs <lab folder> [output.json]
import { writeFile } from 'node:fs/promises';
import { openLab, readState } from './harness.mjs';

const [root, out = 'test/fixtures/links.json'] = process.argv.slice(2);
if (!root) { console.error('Usage: node test/make-fixtures.mjs <lab folder> [output.json]'); process.exit(1); }

// Each scenario rolls a piece with a seeded Surprise me, then adjusts it the way a visitor would.
const SCENARIOS = [
  { name: 'defaults', seed: 1, rolls: 0 },
  ...Array.from({ length: 10 }, (_, i) => ({ name: 'surprise-' + (i + 1), seed: 100 + i, rolls: 1 + i % 3 })),
  { name: 'iphone', seed: 21, rolls: 1, view: 'phone' },
  { name: 'mac-rotated', seed: 22, rolls: 2, view: 'mac', rotate: true },
  { name: 'dots-screen', seed: 23, rolls: 1, preset: 'dots' },
  { name: 'fine-lines', seed: 24, rolls: 1, preset: 'lines' },
  { name: 'stipple', seed: 25, rolls: 1, preset: 'stipple', ground: '#1a1a1a' },
  { name: 'conic-oklch', seed: 26, rolls: 1, select: { s_fill: 'conic', s_seam: 'mirror', t_space: 'oklch' } },
  { name: 'rings-radial', seed: 27, rolls: 1, select: { s_kind: 'rings', s_fill: 'radial' } },
  { name: 'circles-next', seed: 28, rolls: 1, select: { s_kind: 'circles', s_vary: 'next' } },
  { name: 'no-mark', seed: 29, rolls: 1, mark: false },
];

const fixtures = [];
for (const s of SCENARIOS) {
  const { page, close, errors } = await openLab(root, { seed: s.seed });
  for (let i = 0; i < s.rolls; i++) await page.click('#surprise');
  if (s.preset) { await page.click('#tab-texture'); await page.click(`[data-preset="${s.preset}"]`); }
  if (s.ground) { await page.click("#tab-colors"); await page.click(`[data-ground="${s.ground}"]`); }
  for (const [id, value] of Object.entries(s.select || {})) {
    await page.click(id.startsWith('t_') ? '#tab-texture' : id === 's_vary' ? '#tab-colors' : '#tab-shape');
    await page.selectOption('#' + id, value);
  }
  if (s.view || s.mark === false) await page.click('#tab-export');
  if (s.view) await page.click(`[data-view="${s.view}"]`);
  if (s.rotate) await page.check('#w_rotate');
  if (s.mark === false) await page.uncheck('#mark');
  await page.click('#saveLink');
  const hash = await page.evaluate(() => location.hash.slice(1));
  await close();

  // Open the link in a fresh browser, as someone it was sent to would.
  const opened = await openLab(root, { seed: 1, hash });
  const state = await readState(opened.page);
  await opened.close();
  if (errors.length || opened.errors.length) throw new Error(s.name + ': ' + [...errors, ...opened.errors].join('; '));
  fixtures.push({ name: s.name, hash, opens: {
    view: state.view, mark: state.mark, wall: state.wall, shape: state.shape, tex: state.tex,
    gradient: state.list[state.sel], name: state.names[state.sel],
  } });
  console.log(s.name.padEnd(14), hash.length, 'chars');
}
await writeFile(out, JSON.stringify(fixtures, null, 1) + '\n');
console.log('Wrote', fixtures.length, 'links to', out);
