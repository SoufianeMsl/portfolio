'use strict';
const el = id => document.getElementById(id);
const inputs = [...document.querySelectorAll('input')];
const members = ['Aya El Fassi','Omar Bennani','Inès Amrani','Younes Tazi','Rania Saidi'];
const samples = [
  [[14,13,16,15,2],[17,14,16,18,0],[9,11,10,8,6],[11,12,13,12,3],[19,16,15,17,0]],
  [[17,18,15,16,0],[14,16,16,15,2],[15,13,12,15,1],[11,10,10,9,2],[13,14,16,14,2]]
];
const storage = 'carnet.dd101.v1';
let grades = structuredClone(samples);
try {
  const previous = JSON.parse(localStorage.getItem(storage));
  if (previous?.length === 2 && previous.every(group => group.length === members.length &&
    group.every(row => row.length === 5 && row.every(Number.isFinite)))) grades = previous;
} catch {}
let selected = 0;
let current = 0;
let dirty = false;
const average = ([a,b,c,efm]) => ((a+b+c)/3 + 2*efm)/3;
const display = value => value.toLocaleString('fr-FR', {minimumFractionDigits:2,maximumFractionDigits:2});

function calculate() {
  const values = inputs.slice(0,4).map(field => field.valueAsNumber);
  const valid = values.every(n => n >= 0 && n <= 20);
  const result = valid ? average(values) : 0;
  el('average').textContent = valid ? display(result)+' / 20' : '—';
  el('status').textContent = valid ? (result >= 10 ? 'Validé' : 'Non validé') : 'Notes de 0 à 20';
  el('status').classList.toggle('low',result < 10);
  document.querySelector('progress').value = result;
}

function show() {
  el('students').replaceChildren();
  members.forEach((name,i) => {
    const button = document.createElement('button');
    button.className = 'person';
    button.textContent = name;
    const result = document.createElement('span');
    result.textContent = display(average(grades[current][i]));
    button.append(result);
    button.setAttribute('aria-pressed',String(i === selected));
    button.onclick = () => change(i,current);
    el('students').append(button);
  });
  el('student').textContent = members[selected];
  el('mat').textContent = 'STG-00'+(selected+1);
  inputs.forEach((field,i) => { field.value = grades[current][selected][i]; });
  dirty = false;
  calculate();
}

function change(i,group) {
  if (dirty && !confirm('Abandonner les modifications non enregistrées ?')) {
    el('module').selectedIndex = current;
    return;
  }
  el('feedback').textContent = '';
  current = group;
  selected = i;
  show();
}
el('module').onchange = event => change(selected,event.target.selectedIndex);
document.querySelector('form').oninput = () => {
  dirty = true;
  el('feedback').textContent = '';
  calculate();
};
document.querySelector('form').onsubmit = event => {
  event.preventDefault();
  grades[current][selected] = inputs.map(field => field.valueAsNumber);
  show();
  try {
    localStorage.setItem(storage,JSON.stringify(grades));
    el('feedback').textContent = 'Résultats enregistrés pour '+members[selected]+'.';
  } catch { el('feedback').textContent = 'Modifications en mémoire pour cette session uniquement.'; }
};
el('reset').onclick = () => {
  if (!confirm('Restaurer les résultats fictifs de départ ?')) return;
  try { localStorage.removeItem(storage); } catch {}
  grades = structuredClone(samples);
  el('feedback').textContent = 'Démonstration réinitialisée.';
  show();
};
show();
