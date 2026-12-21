(() => {
  const { areas, groups, skills, resources, normalize, topicLabel, resultsUrl } = window.Brujula;
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const areaKey = Object.hasOwn(areas, params.get('area')) ? params.get('area') : '';
  const groupKey = !areaKey && Object.hasOwn(groups, params.get('group')) ? params.get('group') : '';
  const scoped = Boolean(areaKey || groupKey);
  const scope = areaKey ? areas[areaKey] : groups[groupKey];
  const collection = resources.filter(resource =>
    (!areaKey || resource.area === areaKey) && (!groupKey || resource.group === groupKey)
  );
  const search = byId('search');
  const area = byId('area');
  const skill = byId('skill');
  const topic = byId('topic');
  const cards = byId('cards');
  const count = byId('result-count');
  const pageSize = 12;
  let page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);

  function setOptions(select, values, label, current) {
    while (select.options.length > 1) select.remove(1);
    const ordered = [...new Set(values)].sort((a, b) => label(a).localeCompare(label(b), 'es'));
    for (const value of ordered) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label(value);
      select.append(option);
    }
    select.value = ordered.includes(current) ? current : '';
  }

  function refineOptions() {
    const allowed = collection.filter(item => !area.value || item.area === area.value);
    setOptions(skill, allowed.map(item => item.skill), value => skills[value][0], skill.value);
    setOptions(topic, allowed.map(item => item.topic), topicLabel, topic.value);
  }

  function currentParams() {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries({
      area: areaKey, group: groupKey, search: search.value.trim(), areaFilter: area.value,
      skill: skill.value, topic: topic.value, page: page > 1 ? String(page) : ''
    })) if (value) next.set(key, value);
    return next;
  }

  function showPreview(item, target) {
    const dlg=document.createElement('dialog');
    dlg.className='resource-preview';
    dlg.setAttribute('aria-labelledby','peek-title');
    const bar=document.createElement('div');
    bar.className='peek-bar';
    const title=document.createElement('h2');
    title.id='peek-title';
    title.textContent=item.title;
    const close=document.createElement('button');
    close.className='peek';
    close.textContent='Cerrar';
    close.autofocus=true;
    close.onclick=()=>dlg.close();
    const start=document.createElement('a');
    start.href=target;
    start.textContent='Abrir actividad';
    const frame=document.createElement('iframe');
    frame.title='Vista previa de '+item.title;
    frame.src=item.href+'?v=mov1';
    frame.setAttribute('allow','camera \'none\'; microphone \'none\'; autoplay \'none\'');
    const phone=document.createElement('button');
    phone.type='button';
    phone.className='peek phone-size';
    phone.textContent='Vista móvil';
    phone.setAttribute('aria-pressed','false');
    phone.onclick=()=>phone.setAttribute('aria-pressed',String(dlg.classList.toggle('phone')));
    bar.append(title,phone,start,close);
    dlg.append(bar,frame);
    document.body.append(dlg);
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});
    dlg.showModal();
  }

  function card(item) {
    const article = document.createElement('article');
    article.className = 'card';
    const head = document.createElement('div');
    head.className = 'card-head';
    const img = document.createElement('img');
    img.src = item.cover || (skills[item.skill][1] + '.png');
    img.alt = '';
    img.width = img.height = 104;
    img.loading = 'lazy';
    img.decoding = 'async';
    const detail = document.createElement('div');
    const tags = document.createElement('p');
    tags.className = 'card-tags';
    tags.textContent = skills[item.skill][0] + (item.topic === 'Transversal' ? '' : ' · ' + topicLabel(item.topic));
    const title = document.createElement('h2');
    title.textContent = item.title;
    detail.append(tags, title);
    head.append(img, detail);
    article.append(head);
    if (item.description) {
      const description = document.createElement('p');
      description.className = 'card-description';
      description.textContent = item.description;
      article.append(description);
    }
    const footer = document.createElement('div');
    footer.className = 'card-footer';
    if (item.href || item.previewHref) {
      const link = document.createElement('a');
      const query = currentParams();
      query.set('id', item.id);
      link.href = 'actividad.html?' + query.toString();
      link.textContent = item.href ? 'Abrir actividad' : 'Probar actividad';
      link.setAttribute('aria-label', link.textContent + ': ' + item.title);
      footer.append(link);
      const preview = document.createElement('button');
      preview.type='button';
      preview.className='peek';
      preview.textContent='Vista previa';
      preview.setAttribute('aria-label','Vista previa de '+item.title);
      preview.addEventListener('click',()=>showPreview(item, link.href));
      footer.append(preview);
    } else {
      footer.textContent = 'Pendiente de revisión';
    }
    article.append(footer);
    return article;
  }

  function draw() {
    const words = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const selected = collection.filter(item => {
      if (area.value && item.area !== area.value || skill.value && item.skill !== skill.value || topic.value && item.topic !== topic.value) return false;
      const text = normalize([item.title, item.keywords, item.description, item.topic, topicLabel(item.topic), skills[item.skill][0], areas[item.area][0]].join(' '));
      return words.every(word => text.includes(word));
    }).sort((a, b) => a.title.localeCompare(b.title, 'es'));
    const pages = Math.max(1, Math.ceil(selected.length / pageSize));
    page = Math.min(page, pages);
    const start = (page - 1) * pageSize;
    cards.replaceChildren(...selected.slice(start, start + pageSize).map(card));
    count.textContent = selected.length + (selected.length === 1 ? ' recurso' : ' recursos');
    byId('empty').hidden = selected.length > 0;
    byId('pager').hidden = pages === 1;
    byId('previous').disabled = page === 1;
    byId('next').disabled = page === pages;
    byId('page-number').textContent = 'Página ' + page + ' de ' + pages;
    byId('reset').disabled = !search.value && !area.value && !skill.value && !topic.value;
    try {
      history.replaceState(null, '', resultsUrl(currentParams()));
    } catch {
      // Los enlaces de actividad también conservan el estado cuando se abre mediante file://.
    }
  }

  if (scope) {
    byId('results-title').textContent = scope[0];
    document.title = scope[0] + ' · Brújula';
    byId('results-description').textContent = scope[1];
    byId('results-description').hidden = false;
    byId('all-link').hidden = false;
    if (areaKey) byId('area-filter').hidden = true;
    if (groupKey) byId('back-home').href = 'index.html?vista=temas#explorar';
  }
  setOptions(area, collection.map(item => item.area), value => areas[value][0], areaKey ? '' : params.get('areaFilter'));
  const allowed = collection.filter(item => !area.value || item.area === area.value);
  const legacySkill = allowed.find(item => item.activity === params.get('activity'))?.skill;
  setOptions(skill, allowed.map(item => item.skill), value => skills[value][0], params.get('skill') || legacySkill);
  setOptions(topic, allowed.map(item => item.topic), topicLabel, params.get('topic'));
  search.value = params.get('search') || '';

  function refilter() { page = 1; draw(); }
  search.addEventListener('input', refilter);
  skill.addEventListener('change', refilter);
  topic.addEventListener('change', refilter);
  area.addEventListener('change', () => { refineOptions(); refilter(); });
  byId('filters').addEventListener('submit', event => { event.preventDefault(); refilter(); });
  byId('reset').addEventListener('click', () => {
    search.value = area.value = skill.value = topic.value = '';
    refineOptions();
    refilter();
    search.focus();
  });

  for (const [id, step] of [['previous', -1], ['next', 1]]) {
    byId(id).addEventListener('click', () => {
      page += step;
      draw();
      count.focus();
      count.scrollIntoView({ block: 'start' });
    });
  }
  draw();
})();

