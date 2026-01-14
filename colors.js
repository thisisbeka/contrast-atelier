/** WCAG 2.2 contrast for opaque sRGB. Browser + Node, no dependencies. */
(function (root) {
  'use strict';
  function hex(value) {
    const match = /^#?([a-f\d]{3}|[a-f\d]{6})$/i.exec(String(value).trim());
    if (!match) throw new Error('Нужен цвет вида #ABC или #AABBCC');
    const digits = match[1];
    return '#' + (digits.length === 3 ? digits.replace(/./g, '$&$&') : digits).toUpperCase();
  }

  function rgb(color) {
    return hex(color).slice(1).match(/../g).map(c => Number.parseInt(c, 16));
  }

  function luminance(color) {
    const [r, g, b] = rgb(color).map(n => n / 255)
      .map(s => s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const [x, y] = [luminance(a), luminance(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  /** Try uniform steps from the chosen ink to each end of the grey axis.
   * Check the rounded 8-bit result, including the endpoints.
   */
  function suggest(ink, paper, threshold) {
    if (![3, 4.5, 7].includes(threshold)) throw new RangeError('Неизвестный порог');
    const source = rgb(ink);
    for (let step = 0; step <= 255; step++) {
      for (const end of [0, 255]) {
        const mix = source.map(v => Math.round(v + (end - v) * step / 255));
        const result = '#' + mix.map(v => v.toString(16).padStart(2, '0')).join('');
        if (contrast(result, paper) >= threshold) return hex(result);
      }
    }
    return null;
  }

  function css(ink, paper) {
    return [':root {', '  --ink: ' + hex(ink) + ';', '  --paper: ' + hex(paper) + ';',
      '}', '', '.sample {', '  color: var(--ink);', '  background-color: var(--paper);', '}', ''].join('\n');
  }
  const api = { hex, luminance, contrast, suggest, css };
  if (typeof module === 'object') module.exports = api;
  else root.Colors = api;
})(globalThis);
