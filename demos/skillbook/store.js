'use strict';
const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const storageKey = 'skillbook.demo.cart';
const palette = [
  ['#143c35','#e4fa89'], ['#6243ac','#f6eafc'], ['#ffb596','#482718'],
  ['#f7da73','#43321f'], ['#162c5a','#c9ddff'], ['#bbdfd6','#163a2c']
];
const tags = ['Tout', ...new Set(courses.map(c => c.category))];
let active = 'Tout';
let cart = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) cart = new Set(saved.filter(i => Number.isInteger(i) && courses[i]));
} catch {}

function save() {
  try { localStorage.setItem(storageKey,JSON.stringify([...cart])); } catch {}
  render();
}
function openPanel(title, content) {
  $('heading').textContent = title;
  $('panel').innerHTML = content;
  if (!dialog.open) dialog.showModal();
}
function showCart() {
  const total = [...cart].reduce((sum,i)=>sum+courses[i].price,0);
  const items = [...cart].map(i => '<div class="row"><span>'+courses[i].title+
    '<small>'+courses[i].price+' DH</small></span><button data-remove="'+i+'">Retirer</button></div>');
  openPanel('Mon panier', cart.size ? items.join('') +
    '<div class="row"><b>Total fictif</b><b>'+total+' DH</b></div><button class="buy" data-action="order">Simuler la commande</button>' :
    '<p>Votre panier est vide. Ajoutez une formation depuis le catalogue.</p>');
}
function details(i) {
  const c = courses[i];
  openPanel(c.title,'<p class="meta">'+c.category+' · '+c.level+'</p><p>'+c.description+'</p><strong>'+c.price+
    ' DH</strong><button class="buy" data-add="'+i+'">'+(cart.has(i)?'Voir le panier':'Ajouter au panier')+'</button>');
}
function clean(s) { return s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
function render() {
  $('count').textContent = cart.size;
  for (const button of $('categories').children) button.setAttribute('aria-pressed',String(button.textContent===active));
  const query = clean($('search').value);
  $('catalog').innerHTML = courses.map((c,i) => {
    if ((active !== 'Tout' && c.category !== active) || !clean([c.title,c.category,c.description].join(' ')).includes(query)) return '';
    const [bg,fg] = palette[i % palette.length];
    return '<article><button aria-label="Détails de '+c.title+'" class="cover" data-detail="'+i+'" style="--bg:'+bg+';--fg:'+fg+'"><small>SB / 0'+(i+1)+
      '</small><strong>'+c.short+'</strong></button><h3>'+c.title+'</h3><div class="meta">'+c.category+' · '+c.level+
      '</div><div class="row"><b>'+c.price+' DH</b><button class="add" data-add="'+i+'">'+
      (cart.has(i)?'Voir le panier':'＋ Ajouter')+'</button></div></article>';
  }).join('') || '<p>Aucune formation trouvée. Essayez un autre mot-clé ou choisissez « Tout ».</p>';
}
tags.forEach(tag => {
  const button = document.createElement('button');
  button.textContent = tag;
  button.onclick = () => {active = tag; render();};
  $('categories').append(button);
});
$('search').oninput = render;
$('cart').onclick = showCart;
$('close').onclick = () => dialog.close();
document.addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.detail !== undefined) details(Number(data.detail));
  if (data.add !== undefined) {cart.add(Number(data.add));save();showCart();}
  if (data.remove !== undefined) {cart.delete(Number(data.remove));save();showCart();}
  if (data.action === 'order' && cart.size) {
    cart.clear();
    save();
    openPanel('Simulation terminée','<p>Aucun paiement ni envoi de données. Le panier de démonstration a été vidé.</p>');
  }
});
render();
