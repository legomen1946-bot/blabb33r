const $ = (s) => document.querySelector(s);
const state = { sources: [], digests: new Map(), loading: new Set(), selected: '' };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function ago(iso) {
  if (!iso) return '';
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function visibleSources() {
  const lang = $('#lang').value;
  return state.sources.filter((s) => (!state.selected || s.id === state.selected) && (!lang || s.lang === lang));
}

function matches(a, q) {
  return !q || (a.title + ' ' + a.summary).toLowerCase().includes(q);
}

function renderNav() {
  $('#nav-list').innerHTML = state.sources.map((s) => {
    const d = state.digests.get(s.id);
    const cls = state.loading.has(s.id) ? 'load' : d ? (d.error ? 'bad' : 'ok') : '';
    return `<button class="nav ${state.selected === s.id ? 'active' : ''}" data-id="${s.id}" title="${esc(d?.error || s.url)}">
      <i class="dot ${cls}"></i><span>${s.flag} ${esc(s.name)}</span><em>${d && !d.error ? d.articles.length : ''}</em></button>`;
  }).join('');
  $('#nav-all').classList.toggle('active', !state.selected);
  let total = 0;
  state.digests.forEach((d) => (total += d.articles.length));
  $('#total').textContent = total;
}

function render() {
  const q = $('#search').value.trim().toLowerCase();
  const list = visibleSources();
  let idx = '', html = '', shown = 0;

  for (const s of list) {
    const d = state.digests.get(s.id);
    const arts = d ? d.articles.filter((a) => matches(a, q)) : [];
    if (q && !arts.length && !(d && d.error)) continue;
    shown += arts.length;
    idx += `<button class="chip" data-jump="${s.id}">${s.flag} ${esc(s.name)}<small>${d ? (d.error ? '!' : arts.length) : '…'}</small></button>`;
    html += `<section class="paper" id="p-${s.id}">
      <div class="paper-head"><h2>${s.flag} ${esc(s.name)}</h2><small>${d && !d.error ? arts.length + ' articles' : ''}</small>
        <button data-remove="${s.id}" title="Remove this source">✕</button></div>`;
    if (!d) html += `<p class="empty">Loading…</p>`;
    else if (d.error) html += `<p class="err">Could not load this feed: ${esc(d.error)}. <button class="ghost" data-retry="${s.id}">Retry</button></p>`;
    else html += arts.map((a) => `<button class="art" data-url="${esc(a.link)}">
        <span class="t">${esc(a.title)}</span>${a.summary ? `<span class="s">${esc(a.summary)}</span>` : ''}
        <span class="m">${esc(s.name)}${a.date ? ' · ' + ago(a.date) : ''}</span></button>`).join('');
    html += '</section>';
  }
  $('#index').innerHTML = idx;
  $('#index-box').hidden = !idx;
  $('#content').innerHTML = html || '<p class="empty">No articles match.</p>';
  renderNav();
}

async function refresh(id) {
  const targets = state.sources.filter((s) => !id || s.id === id);
  targets.forEach((s) => state.loading.add(s.id));
  $('#refresh').disabled = true;
  render();
  await (id ? window.api.fetchOne(id) : window.api.fetchAll());
  $('#refresh').disabled = false;
}

async function reloadSources(list) {
  state.sources = list ?? (await window.api.sources());
  for (const k of [...state.digests.keys()]) if (!state.sources.some((s) => s.id === k)) state.digests.delete(k);
  if (state.selected && !state.sources.some((s) => s.id === state.selected)) state.selected = '';
}

window.api.onResult((r) => {
  state.loading.delete(r.source.id);
  state.digests.set(r.source.id, r);
  if (!state.loading.size) $('#refresh').disabled = false;
  render();
});

document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-url],[data-jump],[data-id],[data-remove],[data-retry]');
  if (!t) return;
  if (t.dataset.url) return window.api.open(t.dataset.url);
  if (t.dataset.jump) return document.getElementById('p-' + t.dataset.jump)?.scrollIntoView();
  if (t.dataset.retry) return refresh(t.dataset.retry);
  if (t.dataset.remove) {
    const s = state.sources.find((x) => x.id === t.dataset.remove);
    if (confirm(`Remove "${s.name}" from your press review?`)) { await reloadSources(await window.api.removeSource(s.id)); render(); }
    return;
  }
  if (t.dataset.id !== undefined) { state.selected = t.dataset.id; render(); $('main').scrollTo(0, 0); }
});

$('#search').addEventListener('input', render);
$('#lang').addEventListener('change', render);
$('#refresh').addEventListener('click', () => refresh());
$('#reset-btn').addEventListener('click', async () => {
  if (!confirm('Restore the default newspaper list and remove custom sources?')) return;
  await reloadSources(await window.api.resetSources());
  await refresh();
});
$('#add-btn').addEventListener('click', () => { $('#add-err').textContent = ''; $('#add-form').reset(); $('#dlg').showModal(); });
$('#add-form').addEventListener('submit', async (e) => {
  if (e.submitter?.value !== 'ok') return;
  e.preventDefault();
  const f = new FormData($('#add-form'));
  try {
    await reloadSources(await window.api.addSource({ name: f.get('name').trim(), url: f.get('url').trim(), lang: f.get('lang') }));
    $('#dlg').close();
    const added = state.sources[state.sources.length - 1];
    await refresh(added.id);
  } catch (err) { $('#add-err').textContent = err.message.replace(/^.*Error: /, ''); }
});

$('#today').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
(async () => { await reloadSources(); render(); await refresh(); setInterval(() => refresh(), 15 * 60 * 1000); })();
