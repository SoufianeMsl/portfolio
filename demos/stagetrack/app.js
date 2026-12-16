'use strict';
const $ = selector => document.querySelector(selector);
const form = $('#record');
const dialog = $('#editor');
const storageKey = 'stagetrack.v1';
const periods = ['Tous les stages', 'En cours', 'À venir', 'Terminés'];
const views = {stages:'Stages', entreprises:'Entreprises', notes:'Notes'};
let filter = 0;
let editing = -1;

function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), ...[date.getMonth()+1, date.getDate()].map(n => String(n).padStart(2, '0'))].join('-');
}

function examples() {
  return [
    ['Salma Amrani','Atlas Studio','Interface React',-19,32,'','Tests sur mobile à prévoir.'],
    ['Yassine Naji','Pixel Nord','API en PHP',-12,45,'',''],
    ['Nour Idrissi','Atlas Studio','Maquettes Figma',8,60,'',''],
    ['Mehdi Alaoui','Rivage Digital','Base de données',-79,-8,'16','Soutenance validée.'],
    ['Lina Fahmi','Pixel Nord','Tests fonctionnels',14,54,'','']
  ].map(([person,company,mission,a,b,grade,memo]) =>
    ({person,company,mission,start:day(a),end:day(b),grade,memo}));
}

let records;
try { records = JSON.parse(localStorage.getItem(storageKey)); } catch {}
if (!Array.isArray(records)) records = examples();

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(records)); }
  catch { $('#local').textContent = 'Stockage indisponible. Modifications temporaires.'; }
}

const text = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const normalize = value => value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const period = item => item.start > day() ? 2 : item.end < day() ? 3 : 1;
const pretty = date => new Date(date+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});

function render() {
  const page = Object.hasOwn(views, location.hash.slice(1)) ? location.hash.slice(1) : 'stages';
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#'+page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  $('#stats').innerHTML = periods.map((name,i) => {
    const count = records.filter(r => !i || period(r) === i).length;
    return '<button data-filter="'+i+'" aria-pressed="'+(i === filter)+'">'+name+'<strong>'+count+'</strong></button>';
  }).join('');
  const query = normalize($('#search').value);
  const visible = records.filter(r => (!filter || period(r)===filter) &&
    normalize([r.person,r.mission,r.company].join(' ')).includes(query));
  let rows;
  if (page === 'entreprises') {
    const firms = [...new Set(visible.map(r => r.company))];
    rows = firms.map(company => {
      const people = visible.filter(r => r.company === company);
      return '<div class="row company"><b>'+text(company)+'</b><span>'+text(people.map(r=>r.person).join(', '))+
        '</span><button class="edit" data-firm="'+records.indexOf(people[0])+'">Voir les stages →</button></div>';
    });
  } else {
    rows = visible.map(r => {
      const status = period(r);
      const initials = r.person.trim().split(/\s+/).map(n => n[0]).slice(0,2).join('').toUpperCase();
      const who = '<div class="person"><span class="avatar">'+text(initials)+'</span><b>'+text(r.person)+'</b></div>';
      const edit = '<button class="edit" data-edit="'+records.indexOf(r)+'">Modifier ↗</button>';
      if (page === 'notes') return '<div class="row notes">'+who+'<div><b>'+(r.grade === ''?'À évaluer':text(r.grade)+' / 20')+'</b><sub>'+text(r.memo)+'</sub></div>'+edit+'</div>';
      return '<div class="row">'+who+'<div>'+text(r.company)+'<sub>'+text(r.mission)+'</sub></div><div>'+
        pretty(r.start)+'<sub>au '+pretty(r.end)+'</sub></div><span class="tag s'+status+'">'+
        (status===3?'Terminé':periods[status])+'</span>'+edit+'</div>';
    });
  }
  $('#view').textContent = views[page]+' ('+rows.length+')';
  $('#results').innerHTML = rows.join('') || '<p class="tools">Aucun résultat. Changez le filtre ou ajoutez un stage.</p>';
}

function openRecord(index = -1) {
  editing = index;
  form.reset();
  const data = records[index] || {start:day(),end:day(30)};
  for (const [key,value] of Object.entries(data)) form.elements.namedItem(key).value = value;
  $('#remove').hidden = index < 0;
  $('#heading').textContent = index < 0 ? 'Nouveau stage' : 'Modifier le stage';
  form.elements.end.min = form.elements.start.value;
  dialog.showModal();
}
form.elements.start.onchange = () => { form.elements.end.min = form.elements.start.value; };
function update() {
  persist();
  dialog.close();
  filter = 0;
  $('#search').value = '';
  render();
}
form.onsubmit = event => {
  event.preventDefault();
  const data = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  if (editing < 0) records.unshift(data);
  else records[editing] = data;
  update();
};
$('#add').onclick = () => openRecord();
$('[data-close]').onclick = () => dialog.close();
$('#remove').onclick = () => {
  if (editing >= 0 && confirm('Supprimer ce stage et son évaluation ?')) {
    records.splice(editing, 1);
    update();
  }
};
$('#reset').onclick = () => {
  if (confirm('Remplacer les données locales par les cinq exemples ?')) {
    records = examples();
    update();
  }
};
$('#search').oninput = render;
$('#stats').onclick = e => {
  const button = e.target.closest('button');
  if (button) { filter = Number(button.dataset.filter); render(); }
};
$('#results').onclick = e => {
  const action = e.target.dataset;
  if (action.edit !== undefined) openRecord(Number(action.edit));
  if (action.firm !== undefined) {
    $('#search').value = records[action.firm].company;
    location.hash = 'stages';
  }
};
window.addEventListener('hashchange',render);
render();
