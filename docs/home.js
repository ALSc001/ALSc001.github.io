'use strict';

const comparison = document.querySelector('.comparison');
const split = document.getElementById('water-split');
const choices = comparison.querySelectorAll('[data-compare]');
let previousSplit = Number(split.value);

function setSplit(value) {
  split.value = value;
  comparison.style.setProperty('--split', value + '%');
  split.setAttribute('aria-valuetext', '参考 ' + value + '%，重建 ' + (100 - value) + '%');
  if (value > 0 && value < 100) previousSplit = value;
  choices.forEach(choice => {
    choice.setAttribute('aria-pressed', String(Number(choice.dataset.compare) === value));
  });
}

split.addEventListener('input', () => setSplit(Number(split.value)));
choices.forEach(choice => {
  choice.addEventListener('click', () => {
    const target = Number(choice.dataset.compare);
    setSplit(Number(split.value) === target ? previousSplit : target);
  });
});

const nativeDialog = document.getElementById('native-dialog');
const nativeLink = document.getElementById('open-native');
nativeLink.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (typeof nativeDialog.showModal !== 'function') return;
  event.preventDefault();
  nativeDialog.showModal();
});
nativeDialog.addEventListener('click', event => {
  if (event.target !== nativeDialog) return;
  const rect = nativeDialog.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right ||
    event.clientY < rect.top || event.clientY > rect.bottom;
  if (outside) nativeDialog.close();
});
window.addEventListener('hashchange', () => {
  if (nativeDialog.open) nativeDialog.close();
});
