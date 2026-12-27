// Save to link URLs made by the lab before the module split (test/fixtures/links.json) still decode
// to the piece the old lab opened, and encoding the decoded piece gives back the same URL.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeLink, encodeLink, packStops, unpackStops, SHAPE_DEFAULTS, TEXTURE_DEFAULTS, WALL_DEFAULTS } from '../src/index.js';

const links = JSON.parse(readFileSync(new URL('./fixtures/links.json', import.meta.url)));

for (const { name, hash, opens } of links) {
  test(`old link "${name}" decodes to the piece the old lab opened`, () => {
    const d = decodeLink(hash);
    assert.ok(d, 'decodes');
    assert.equal(d.view, opens.view);
    assert.equal(d.mark, opens.mark);
    assert.deepEqual({ phone: { ...WALL_DEFAULTS.phone, ...d.wall.phone }, mac: { ...WALL_DEFAULTS.mac, ...d.wall.mac } }, opens.wall);
    assert.deepEqual({ ...TEXTURE_DEFAULTS, ...d.tex }, opens.tex);
    // The lab turns a link with several gradients into the Saved set; every other shape setting comes straight from the link.
    const { vary, saved, ...shape } = opens.shape;
    assert.deepEqual({ ...SHAPE_DEFAULTS, ...d.shape, vary }, { ...shape, vary });
    if (saved) assert.deepEqual(d.colors, saved);
    assert.equal(packStops(d.colors[0]), packStops(opens.gradient));
  });

  test(`old link "${name}" encodes back to the same URL`, () => {
    const d = decodeLink(hash);
    assert.equal(encodeLink(d), hash);
  });
}

test('decodeLink accepts a leading #', () => {
  assert.deepEqual(decodeLink('#' + links[0].hash), decodeLink(links[0].hash));
});

test('decodeLink returns null for anything that is not a v1 link with a gradient', () => {
  for (const bad of [undefined, '', 'v2-abc', 'v1-%%%', 'v1-' + btoa('[]'), 'v1-' + btoa(JSON.stringify({ s: [], t: [], g: ['zz'] }))]) {
    assert.equal(decodeLink(bad), null, String(bad));
  }
});

test('decodeLink keeps only values their controls accept, and clamps numbers', () => {
  const d = decodeLink(encodeLink({ shape: { kind: 'stars', count: 99, ground: '#ABCDEF', rseed: -123456.7 }, tex: { grain: 5, scolor: 'red' }, colors: [unpackStops('ff000000000ff02s')], wall: { phone: { scale: 9000 } } }));
  assert.equal(d.shape.kind, undefined);
  assert.equal(d.shape.count, 12);
  assert.equal(d.shape.ground, '#abcdef');
  assert.equal(d.shape.rseed, 23456);
  assert.equal(d.tex.grain, 1);
  assert.equal(d.tex.scolor, undefined);
  assert.equal(d.wall.phone.scale, 400);
});

test('packStops and unpackStops round-trip, sorted by position', () => {
  const st = [{ c: '#0000ff', p: 100 }, { c: '#ff0000', p: 0 }];
  assert.equal(packStops(st), 'ff0000000000ff2s');
  assert.deepEqual(unpackStops(packStops(st)), [st[1], st[0]]);
  assert.equal(unpackStops('ff000000'), null);
});
