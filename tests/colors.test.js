const { test } = require('node:test');
const assert = require('node:assert/strict');
const { hex, luminance, contrast, suggest, css } = require('../colors.js');

test('canonical shorthand and full HEX', () => {
  assert.equal(hex(' #aBc '), '#AABBCC');
  assert.equal(hex('80Ffee'), '#80FFEE');
});
test('reject alpha and invalid CSS rather than silently dropping it', () => {
  for (const bad of ['#ffff', '#12345678', '##000', 'red', 'GGG', '#fff;']) {
    assert.throws(() => hex(bad));
  }
});
test('sRGB primary coefficients and transfer function', () => {
  assert.equal(luminance('#F00'), 0.2126);
  assert.ok(Math.abs(luminance('#808080') - 0.21586) < 0.00001);
});
test('ratio is symmetric and bounded at extremes', () => {
  assert.equal(contrast('fff', '000'), 21);
  assert.equal(contrast('eee', 'eee'), 1);
  assert.equal(contrast('abc', '123'), contrast('123', 'abc'));
});
test('no rounding up to pass AA', () => {
  assert.ok(contrast('#777', '#fff') < 4.5);
  assert.equal(suggest('#777', '#fff', 4.5), '#767676');
});
test('white and black cannot always hit 7', () => {
  assert.equal(suggest('#555', '#777', 7), null);
  assert.throws(() => suggest('#000', '#fff', 6));
});
test('AA suggestion works on both dark and light backgrounds', () => {
  for (const color of ['eee', '0af', '321', 'af2', '444', '888', '757575']) {
    assert.ok(contrast(suggest(color, color, 4.5), color) >= 4.5);
  }
});
test('preserve passing ink and export valid CSS', () => {
  assert.equal(suggest('fff', '000', 7), '#FFFFFF');
  assert.match(css('fff', '008'), /--paper: #000088;/);
  assert.throws(() => css('red;', '008'));
});
