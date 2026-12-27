// Opens each old Save to link URL in the lab, in headless Chromium, and checks that the lab
// lands on the same piece the lab before the module split opened. Needs playwright-core and
// its Chromium: npx playwright-core install chromium-headless-shell
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openLab, readState } from './harness.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const links = JSON.parse(readFileSync(new URL('./fixtures/links.json', import.meta.url)));

for (const { name, hash, opens } of links) {
  test(`the lab opens old link "${name}"`, async () => {
    const { page, errors, close } = await openLab(root, { hash });
    try {
      const s = await readState(page);
      assert.deepEqual(errors, []);
      assert.deepEqual({ view: s.view, mark: s.mark, wall: s.wall, shape: s.shape, tex: s.tex, gradient: s.list[s.sel], name: s.names[s.sel] }, opens);
      // Save to link on the opened piece gives back the link it came from.
      await page.click('#saveLink');
      if (opens.shape.vary !== 'saved') assert.equal(await page.evaluate(() => location.hash.slice(1)), hash);
    } finally {
      await close();
    }
  });
}
