const params = new URLSearchParams(location.search);
const returnFilters = new URLSearchParams();
for (const key of ['area', 'group', 'search', 'activity', 'areaFilter', 'skill', 'topic', 'page']) {
  if (params.has(key)) returnFilters.set(key, params.get(key));
}
document.querySelector('#return-link').href = window.Brujula.resultsUrl(returnFilters);

const resource = window.Brujula.resources.find(item => item.id === params.get('id'));
const source = resource?.href || resource?.previewHref;
if (source) {
  const frame = document.querySelector('#activity-frame');
  const direct = document.querySelector('#open-direct');
  document.title = resource.title + ' · Brújula';
  document.querySelector('#activity-title').textContent = resource.title;
  frame.title = resource.title;
  frame.src = source+'?v=mov1';
  frame.hidden = false;
  direct.href = frame.src;
  direct.hidden = false;
} else {
  document.querySelector('#activity-error').hidden = false;
}
