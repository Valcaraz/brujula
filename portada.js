(() => {
  const { areas, groups, resources, resultsUrl } = window.Brujula;
  const params = new URLSearchParams(location.search);
  if (['search', 'activity', 'topic', 'area', 'group'].some(key => params.has(key))) {
    location.replace(resultsUrl(params));
    return;
  }

  const grid = document.querySelector('#browse-grid');
  const switches = [...document.querySelectorAll('[data-browse]')];
  document.querySelector('#library-size').textContent = resources.length + ' recursos para el aula';

  function render(mode) {
    const themes = mode === 'temas';
    for (const button of switches) button.setAttribute('aria-pressed', String(button.dataset.browse === mode));
    grid.replaceChildren(...Object.entries(themes ? groups : areas).map(([key, [name, description, visual]]) => {
      const count = resources.filter(item => item[themes ? 'group' : 'area'] === key).length;
      const link = document.createElement('a');
      link.className = 'browse-card';
      link.href = resultsUrl(new URLSearchParams({ [themes ? 'group' : 'area']: key }));
      if (themes) {
        const cover = document.createElement('span');
        cover.className = 'browse-cover';
        cover.style.setProperty('--column', visual % 5);
        cover.style.setProperty('--row', Math.floor(visual / 5));
        cover.setAttribute('aria-hidden', 'true');
        link.append(cover);
      } else {
        link.classList.add('area-' + visual);
      }
      const body = document.createElement('span');
      body.className = 'browse-card-body';
      const title = document.createElement('strong');
      title.textContent = name;
      const detail = document.createElement('span');
      detail.textContent = description;
      const total = document.createElement('small');
      total.textContent = count + (count === 1 ? ' recurso' : ' recursos');
      const arrow = document.createElement('span');
      arrow.className = 'browse-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      body.append(title, detail, total);
      link.append(body, arrow);
      return link;
    }));
  }

  for (const button of switches) button.addEventListener('click', () => render(button.dataset.browse));
  render(params.get('vista') === 'temas' ? 'temas' : 'areas');
})();
