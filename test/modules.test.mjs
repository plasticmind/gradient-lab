// The gradient and grain modules return the same CSS and SVG the lab has always drawn with.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultGradients, GRADIENT_NAMES, stops, gradientCss, fillStyle, grainFilter, screenMasks, dotScreenStyle, shapeCount, TEXTURE_PRESETS } from '../src/index.js';

const st = stops('#ff0000', 0, '#0000ff', 100);

test('the default library has one name per gradient, and each call returns a fresh copy', () => {
  assert.equal(defaultGradients().length, 49);
  assert.equal(GRADIENT_NAMES.length, 49);
  const a = defaultGradients(); a[0][0].c = '#123456';
  assert.notEqual(defaultGradients()[0][0].c, '#123456');
});

test('gradientCss writes a linear gradient, with the color space when it is not sRGB', () => {
  assert.equal(gradientCss(st), 'linear-gradient(to bottom, #ff0000 0%, #0000ff 100%)');
  assert.equal(gradientCss(st, { direction: 'to right', space: 'oklch' }), 'linear-gradient(to right in oklch, #ff0000 0%, #0000ff 100%)');
});

test('fillStyle shifts each shape further along the gradient', () => {
  assert.deepEqual(fillStyle(st, { shape: { fill: 'across', shift: 100 } }, 1, 3), {
    background: 'linear-gradient(to right, #ff0000 0%, #0000ff 50%, #0000ff 50%, #ff0000 100%)',
    backgroundSize: '200% 100%', backgroundPosition: '50% 0' });
  assert.equal(fillStyle(st, { shape: { fill: 'conic', seam: 'wrap' } }).background, 'conic-gradient(from 0deg, #ff0000 0%, #0000ff 80%, #ff0000 100%)');
});

test('grainFilter takes an id and scales the scatter', () => {
  const svg = grainFilter({ scatter: 40, seed: 4 }, { id: 'paper', scale: 2 });
  assert.match(svg, /<filter id="paper"/);
  assert.match(svg, /feDisplacementMap in="SourceGraphic" in2="vmap" scale="80"/);
  assert.match(svg, /seed="9"/);
  assert.doesNotMatch(svg, /thresh/);
  assert.match(grainFilter({ fade: 40 }), /result="thresh"/);
});

test('screens: fine lines become a mask, dots a layer', () => {
  const lines = { ...TEXTURE_PRESETS.lines };
  assert.deepEqual(screenMasks({ shape: { fill: 'down' }, tex: lines }), ['repeating-linear-gradient(0deg, #000 0 3.3px, transparent 3.3px 4px)']);
  assert.match(screenMasks({ shape: { kind: 'rings' }, tex: lines })[0], /^repeating-radial-gradient/);
  assert.equal(dotScreenStyle(TEXTURE_PRESETS.dots).background, 'radial-gradient(circle, rgba(255, 255, 255, 0.45) 0 0.9px, transparent 1.6px) 0 0 / 3px 3px');
});

test('shapeCount counts the shapes a composition draws', () => {
  assert.equal(shapeCount({ kind: 'bleed', count: 5 }), 1);
  assert.equal(shapeCount({ kind: 'pills', count: 5 }), 5);
  assert.equal(shapeCount({ kind: 'circles', count: 10, rows: 3 }), 24);
});
