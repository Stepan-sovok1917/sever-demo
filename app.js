'use strict';

const $ = (selector) => document.querySelector(selector);
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const photo = (house) => `<img src="assets/${house.id}.webp" alt="${house.alt}" width="${house.width}" height="${house.height}">`;
const catalog = $('#catalog');
const project = $('#project');
const preview = $('#preview');
let viewId;
let previewTrigger;

$('#index-list').innerHTML = houses.map(house => `
  <li><a href="#${house.id}"><span class="index-number">${house.number}</span><span class="index-name">${house.name}<small>${house.floors} · ${house.bedrooms}</small></span><span class="index-area">${house.area} м² ${icon('diagonal')}</span></a></li>`).join('');

$('#cards').innerHTML = houses.map(house => `
  <article class="card">
    <a class="card-link" href="#${house.id}" aria-label="Открыть проект ${house.name}">
      <div class="card-image">${photo(house)}</div>
      <div class="card-heading"><div><span class="card-number">${house.number} /</span><h3>${house.name}</h3></div>${icon('diagonal')}</div>
      <p class="card-meta">${house.area} м² <span></span> ${house.floors} <span></span> ${house.bedrooms}</p>
      <p class="card-note">${house.outdoor}</p>
    </a>
  </article>`).join('');

const metrics = [
  ['Площадь', house => `${house.area} м²`], ['Этажи', house => house.floors],
  ['Спальни', house => house.bedrooms], ['На улице', house => house.outdoor],
];
$('#compare-table').innerHTML = `
  <thead><tr><th scope="col"><span class="visually-hidden">Параметр</span></th>${houses.map(house => `<th scope="col"><a href="#${house.id}">${house.name} ${icon('diagonal')}</a></th>`).join('')}</tr></thead>
  <tbody>${metrics.map(([label, value]) => `<tr><th scope="row">${label}</th>${houses.map(house => `<td>${value(house)}</td>`).join('')}</tr>`).join('')}</tbody>`;

function drawing(plan) {
  const rooms = plan.rooms.map(([, x, y, w, h, kind = 'room', [labelX, labelY] = [x + w / 2, y + h / 2]], index) => `
    <rect class="zone zone-${kind}" x="${x}" y="${y}" width="${w}" height="${h}"/>
    ${kind === 'stairs' ? `<path class="stairs" d="${Array.from({ length: 9 }, (_, i) => `M${x + 5} ${y + 10 + i * 14}h${w - 10}`).join(' ')}"/>` : ''}
    <g class="room-number" transform="translate(${labelX} ${labelY})"><circle r="12"/><text y="4">${index + 1}</text></g>`).join('');
  const doors = plan.doors.map(([x, y, orientation, reverse = false]) => {
    const line = orientation === 'h' ? 'h22' : 'v22';
    const swing = orientation === 'h' ? 'M0 0v-22a22 22 0 0 1 22 22' : 'M0 0h22a22 22 0 0 1 -22 22';
    const mirror = reverse ? (orientation === 'h' ? ' scale(1 -1)' : ' scale(-1 1)') : '';
    return `<path class="gap" d="M${x} ${y}${line}"/><path class="door" d="${swing}" transform="translate(${x} ${y})${mirror}"/>`;
  }).join('');
  const windows = plan.windows.map(([x1, y1, x2, y2]) => `<path class="window" d="M${x1} ${y1}L${x2} ${y2}"/>`).join('');
  return `<figure class="plan">
    <figcaption>${plan.floor} <span>Схема помещений</span></figcaption>
    <svg class="drawing" viewBox="-24 -24 432 288" role="img" aria-label="${plan.floor}: ${plan.rooms.map(room => room[0]).join(', ')}">
      <path class="guide" d="M0-6V-17M384-6V-17M0-12h384M-6 0H-17M-6 240H-17M-12 0v240M0 246v11M384 246v11M0 252h384"/>
      ${rooms}${doors}${windows}
    </svg>
    <ol class="plan-key">${plan.rooms.map(([name], i) => `<li><span aria-hidden="true">${i + 1}</span>${name}</li>`).join('')}</ol>
  </figure>`;
}

function renderProject(house) {
  project.innerHTML = `
    <a class="back-link" href="#projects">${icon('back')} К каталогу</a>
    <section class="project-intro" aria-labelledby="project-title">
      <div class="project-copy">
        <div class="project-title"><span>${house.number} /</span><h1 id="project-title" tabindex="-1">${house.name}</h1></div>
        <p class="project-type">${house.type}</p><p class="project-description">${house.intro}</p>
        <ul id="project-facts" class="facts"><li>${house.area} м²</li><li>${house.floors}</li><li>${house.bedrooms}</li></ul>
        <a class="button button-dark quote-link" href="#${house.id}/smeta">К заявке на смету ${icon('down')}</a>
      </div>
      <figure class="project-photo">${photo(house)}<figcaption>Архитектурная визуализация</figcaption></figure>
    </section>
    <section id="floorplans" class="section" aria-labelledby="plans-title">
      <div class="section-head"><h2 id="plans-title">Планировка</h2><span>Эскиз · не рабочий чертёж</span></div>
      <div class="plans ${house.plans.length > 1 ? 'plans-double' : ''}">${house.plans.map(drawing).join('')}</div>
    </section>
    <section class="section estimate" aria-labelledby="estimate-title">
      <div class="estimate-intro"><h2 id="estimate-title" tabindex="-1">Запросить смету</h2><p>Выберите, в каком виде хотите получить дом. На этом сайте заявка только демонстрационная: она никуда не уйдёт.</p><span class="estimate-house">${house.number} / ${house.name} · ${house.area} м²</span></div>
      <form id="estimate" autocomplete="off">
        <fieldset><legend>Комплектация</legend><div class="kits">${kits.map((kit, i) => `
          <label class="kit"><input type="radio" name="kit" value="${kit.id}" aria-labelledby="kit-${kit.id}" aria-describedby="kit-${kit.id}-description" ${i === 0 ? 'checked required' : ''}>
            <span><strong id="kit-${kit.id}">${kit.name}</strong><small id="kit-${kit.id}-description">${kit.description}</small></span></label>`).join('')}</div></fieldset>
        <label class="contact">Демо-контакт<input type="email" readonly value="${demoContact}" aria-describedby="contact-note"></label>
        <p class="contact-note" id="contact-note">Подставлен пример. Вводить свои данные не нужно.</p>
        <button type="submit" class="button button-dark">Оставить демо-заявку ${icon('arrow')}</button>
        <div class="success" id="success" hidden>
          <div role="status" id="success-status"></div>
          <button type="button" class="button button-outline" id="preview-trigger">Что увидит менеджер ${icon('diagonal')}</button>
        </div>
      </form>
    </section>`;

  const form = $('#estimate');
  const success = $('#success');
  const status = $('#success-status');
  const trigger = $('#preview-trigger');
  let submitted;
  form.addEventListener('change', () => {
    submitted = undefined;
    success.hidden = true;
    status.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const kit = kits.find(option => option.id === new FormData(form).get('kit'));
    if (!kit) return;
    submitted = { house: house.name, kit: kit.name, contact: demoContact };
    success.hidden = false;
    status.textContent = 'Демо-заявка готова';
    trigger.focus();
  });
  trigger.addEventListener('click', () => {
    if (!submitted) return;
    Object.entries(submitted).forEach(([key, value]) => { $(`[data-preview="${key}"]`).textContent = value; });
    previewTrigger = trigger;
    preview.showModal();
  });
}

function showLocation({ initial = false } = {}) {
  const [target, section] = location.hash.slice(1).split('/');
  const house = houses.find(entry => entry.id === target);
  if (preview.open) preview.close();
  if (house) {
    const changed = viewId !== house.id;
    if (changed) renderProject(house);
    viewId = house.id;
    catalog.hidden = true;
    project.hidden = false;
    document.title = `${house.name} — Север`;
    if (section === 'smeta') {
      const heading = $('#estimate-title');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    } else if (changed || !initial) {
      $('#project-title').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  } else {
    const changed = Boolean(viewId);
    viewId = undefined;
    project.hidden = true;
    catalog.hidden = false;
    document.title = 'Север — каталог загородных домов';
    const headings = { projects: '#projects-title', compare: '#compare-title', catalog: '#catalog-title', main: '#catalog-title' };
    const heading = Object.hasOwn(headings, target) ? headings[target] : undefined;
    if (heading && (changed || target !== 'catalog' || !initial)) {
      $(heading).focus({ preventScroll: true });
      if (target === 'catalog' || target === 'main') window.scrollTo(0, 0);
      else $(heading).scrollIntoView({ block: 'start' });
    } else if (changed) {
      $('#catalog-title').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
}

$('#close-preview').addEventListener('click', () => preview.close());
preview.addEventListener('close', () => {
  if (previewTrigger?.isConnected && !project.hidden) previewTrigger.focus();
  previewTrigger = undefined;
});
window.addEventListener('hashchange', () => showLocation());
showLocation({ initial: true });
