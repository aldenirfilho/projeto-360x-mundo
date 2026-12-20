(() => {
  'use strict';
  const panel = document.querySelector('#painel-propostas');
  if (!panel) return;

  const filter = panel.querySelector('form');
  const cards = [...panel.querySelectorAll('.proposta-mapa')];
  const selectors = [...filter.querySelectorAll('select')];
  const query = filter.querySelector('#painel-termo');
  const onlySaved = filter.querySelector('#painel-salvas');
  const counter = panel.querySelector('#painel-quantos');
  const key = 'projeto-360x-propostas-acompanhadas';
  const known = new Set(cards.map(card => card.id));
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const searchable = new Map(cards.map(card => [card, normalize(card.textContent)]));
  let watching;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    watching = new Set(Array.isArray(saved) ? saved.filter(id => known.has(id)) : []);
  } catch {
    watching = new Set();
  }

  function applyFilters() {
    const term = normalize(query.value.trim());
    let count = 0;
    cards.forEach(card => {
      const passes = selectors.every(select => !select.value || card.dataset[select.name] === select.value);
      card.hidden = !(passes && searchable.get(card).includes(term) && (!onlySaved.checked || watching.has(card.id)));
      if (!card.hidden) count++;
    });
    counter.textContent = count
      ? count + ' de ' + cards.length + ' propostas'
      : 'Nenhuma proposta corresponde aos filtros.';
  }

  function syncButton(card) {
    const button = card.querySelector('.acompanhar');
    const selected = watching.has(card.id);
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? '★ Acompanhando' : '☆ Acompanhar';
  }

  for (const card of cards) {
    const button = card.querySelector('.acompanhar');
    button.hidden = false;
    syncButton(card);
    button.addEventListener('click', () => {
      if (watching.has(card.id)) watching.delete(card.id);
      else watching.add(card.id);
      syncButton(card);
      applyFilters();
      if (card.hidden && document.activeElement === button) onlySaved.focus();
      try {
        localStorage.setItem(key, JSON.stringify([...watching]));
      } catch {
        counter.textContent += ' · A lista vale nesta sessão.';
      }
    });
  }

  filter.hidden = false;
  filter.addEventListener('submit', event => event.preventDefault());
  filter.addEventListener('input', applyFilters);
  filter.addEventListener('reset', event => {
    event.preventDefault();
    selectors.forEach(select => { select.selectedIndex = 0; });
    query.value = '';
    onlySaved.checked = false;
    applyFilters();
  });
  const queryParams = new URLSearchParams(location.search);
  selectors.forEach(select => {
    const requested = queryParams.get(select.name);
    if ([...select.options].some(option => option.value === requested)) select.value = requested;
  });
  applyFilters();

  function openCard() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.marco-item')) {
      target.open = true;
      target.scrollIntoView({block: 'start'});
      return;
    }
    if (!target?.matches('.proposta-mapa, .plano-acao, .plano-rodadas')) return;
    const card = target.closest('.proposta-mapa');
    if (card.hidden) filter.reset();
    const details = target.closest('.plano-acao') || card.querySelector('details');
    details.open = true;
    target.scrollIntoView({block: 'start'});
  }
  window.addEventListener('hashchange', openCard);
  openCard();
})();
