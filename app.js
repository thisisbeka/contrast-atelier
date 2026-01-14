'use strict';
const $ = id => document.getElementById(id);
const palettes = [
  ['Киноварь', 'A22716', 'FFE6CA'], ['Туман', '778392', 'EDF1FC'],
  ['Мох', 'DDFF99', '23352A'], ['Электрик', '3427D4', 'F2EEFF'],
  ['Графит', '262838', 'FDFBF4'], ['Сирень', 'FFDAFB', '491249']
];
let ink, paper, next;

function render() {
  const ratio = Colors.contrast(ink, paper);
  $('ratio').textContent = ratio.toFixed(2).replace('.', ',') + ' ∶ 1';
  $('preview').style.color = ink;
  $('preview').style.backgroundColor = paper;
  $('ink').value = ink;
  $('paper').value = paper;
  for (const cell of document.querySelectorAll('[data-target]')) {
    const ok = ratio >= Number(cell.dataset.target);
    cell.textContent = ok ? '✓ Да' : '× Нет';
    cell.className = ok ? 'pass' : 'fail';
  }
  next = Colors.suggest(ink, paper, Number($('target').value));
  $('fix').textContent = !next ? 'Измените фон' : next === ink ? '✓ Цель достигнута' : 'Применить ' + next;
  $('fix').disabled = !next || next === ink;
}

function setPair(a, b) {
  ink = Colors.hex(a);
  paper = Colors.hex(b);
  $('inkHex').value = ink;
  $('paperHex').value = paper;
  $('error').textContent = '';
  $('save').disabled = $('swap').disabled = $('target').disabled = false;
  render();
}

function edit() {
  try {
    const a = Colors.hex($('inkHex').value), b = Colors.hex($('paperHex').value);
    ink = a;
    paper = b;
    $('error').textContent = '';
    $('save').disabled = $('swap').disabled = $('target').disabled = false;
    render();
  } catch (error) {
    $('error').textContent = error.message + '. Показана последняя корректная пара.';
    $('save').disabled = $('swap').disabled = $('target').disabled = $('fix').disabled = true;
  }
}
for (const key of ['ink', 'paper']) {
  $(key).oninput = () => {
    $(key + 'Hex').value = $(key).value.toUpperCase();
    edit();
  };
  $(key + 'Hex').oninput = edit;
  $(key + 'Hex').onchange = () => {
    if (!$('error').textContent) setPair(ink, paper);
  };
}
$('swap').onclick = () => setPair(paper, ink);
$('target').onchange = render;
$('fix').onclick = () => setPair(next, paper);
$('save').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([Colors.css(ink, paper)], {type: 'text/css'}));
  link.download = 'contrast.css';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
for (const [title, a, b] of palettes) {
  const button = document.createElement('button');
  button.onclick = () => setPair(a, b);
  button.style.color = '#' + a;
  button.style.backgroundColor = '#' + b;
  button.textContent = 'Aa';
  button.title = title;
  button.setAttribute('aria-label', title);
  $('palettes').append(button);
}
setPair(...palettes[0].slice(1));
