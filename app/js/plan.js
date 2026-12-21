/* Plan view, one column, open work first: what /plan proposed (accept or reject), features in
   progress with their stories, stories without a feature, then shipped work folded away.
   Drag a story onto another feature to re-parent it. */
(function () {
  const S = window.Scrawl;
  const { el } = S.util;
  const store = S.store;

  let dragging = false;
  let pending = false;
  const sortables = [];
  const shipOpen = new Set(); // shipped features whose stories are shown (this session)
  const doneOpen = new Set(); // features in progress whose finished stories are shown (this session)

  // Proposed items live in the lane, rejected ones nowhere; the tree shows everything else.
  const inTree = (i) => i.meta.status !== 'proposed' && i.meta.status !== 'wontfix';
  const label = (status) => (store.config.columns.find((c) => c.status === status) || {}).label;

  function accept(item) {
    const where = label('backlog');
    return store.update(item.file, (d) => { d.meta.status = 'backlog'; }, { activity: `Accepted${where ? ` (${where})` : ''}` });
  }

  function reject(item) {
    return store.update(item.file, (d) => { d.meta.status = 'wontfix'; }, { activity: 'Rejected (wontfix)' });
  }

  function row(item, ...extra) {
    const m = item.meta;
    return el('div', {
      class: `plan-row type-${m.type || 'story'}`,
      tabindex: 0,
      'aria-label': `#${item.id} ${m.type}: ${m.title || 'untitled'}`,
      onclick: () => S.drawer.open(item.file),
      onkeydown: (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) S.drawer.open(item.file); },
    },
    el('span', { class: 'num' }, `#${item.id}`),
    el('span', { class: 'kind', title: m.type }, S.board.TYPE_ICON[m.type] || '•'),
    el('span', { class: 'plan-title' }, m.title || '(untitled)'),
    m.size ? el('span', { class: 'size', title: 'size' }, m.size) : null,
    ...extra);
  }

  const pill = (item) => el('span', { class: `pill pill-${item.meta.status}` }, label(item.meta.status) || item.meta.status);

  // A proposed feature and its proposed stories, accepted in one go (after a big /plan run).
  async function acceptAll(item, kids) {
    await accept(item);
    for (const kid of kids) await accept(kid);
    S.util.toast(`Accepted #${item.id} and ${kids.length} ${kids.length === 1 ? 'story' : 'stories'}`);
  }

  function decide(item, kids = []) {
    const click = (fn) => (e) => { e.stopPropagation(); fn(item); };
    return el('span', { class: 'decide' },
      kids.length
        ? el('button', {
          class: 'btn btn-ship', title: `Accept #${item.id} and its ${kids.length} proposed ${kids.length === 1 ? 'story' : 'stories'}`,
          onclick: (e) => { e.stopPropagation(); acceptAll(item, kids); },
        }, `✔ all (${kids.length + 1})`)
        : null,
      el('button', { class: 'btn btn-ship', title: 'Accept: move to the Someday pile', onclick: click(accept) }, '✔ accept'),
      el('button', { class: 'btn btn-reject', title: 'Reject: mark wontfix', onclick: click(reject) }, '✗'));
  }

  // Sections link to each other from the summary strip.
  const jump = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const sectionHead = (title, count, ...extra) =>
    el('header', { class: 'plan-head' }, el('h2', {}, title), count === null ? null : el('span', { class: 'count' }, String(count)), ...extra);

  function proposedSection(items) {
    if (!items.length) {
      return el('p', { id: 'plan-proposed', class: 'muted plan-hint' }, 'Nothing waiting for a decision. Run /plan in Claude Code and its proposals land here.');
    }
    const ids = new Set(items.map((i) => i.id));
    const shown = new Set();

    // A proposed feature carries its proposed stories; anything else stands alone with a note
    // saying where it would go.
    function entry(item) {
      shown.add(item.id);
      const kids = items.filter((i) => i.meta.parent === item.id && !shown.has(i.id));
      const parent = !ids.has(item.meta.parent) && item.meta.parent ? store.byId(item.meta.parent) : null;
      return el('li', {},
        row(item, decide(item, kids)),
        parent ? el('p', { class: 'muted plan-under' }, `under #${parent.id} ${parent.meta.title || ''}`) : null,
        kids.length ? el('ul', { class: 'plan-list' }, kids.map(entry)) : null);
    }

    const tops = items.filter((i) => !ids.has(i.meta.parent)).map(entry);
    const rest = items.filter((i) => !shown.has(i.id)).map(entry); // parent loops: still show them
    return el('section', { id: 'plan-proposed', class: 'plan-section plan-band' },
      sectionHead('Needs a decision', items.length),
      el('ul', { class: 'plan-list' }, tops, rest));
  }

  // Story counts per status, drawn as one bar: the done part green, the rest in each status's colour.
  const SEGMENTS = ['done', 'resolved', 'review', 'doing', 'ready', 'backlog'];
  function progress(kids) {
    const done = kids.filter((k) => k.meta.status === 'done').length;
    const counts = SEGMENTS.map((s) => [s, kids.filter((k) => k.meta.status === s).length]).filter(([, n]) => n);
    return el('span', { class: 'plan-progress', title: counts.map(([s, n]) => `${n} ${label(s) || s}`).join(' · ') },
      el('span', { class: 'plan-bar', 'aria-hidden': 'true' },
        counts.map(([s, n]) => el('span', { class: `seg seg-${s}`, style: `flex-grow:${n}` }))),
      el('span', {}, kids.length ? `${done}/${kids.length} done` : 'no stories yet'));
  }

  // A drop target holding stories; data-parent is the feature they move under (0: none).
  const children = (parent, kids, cls = '') => el('ul', { class: `plan-list plan-children ${cls}`, dataset: { parent: String(parent) } },
    kids.map((i) => el('li', { dataset: { file: i.file } }, row(i, pill(i)))));

  function openFeature(f, kids, waiting) {
    const unfinished = kids.filter((k) => k.meta.status !== 'done');
    const finished = kids.filter((k) => k.meta.status === 'done');
    const showDone = doneOpen.has(f.id);
    const toggle = finished.length
      ? el('button', {
        class: 'fold-btn plan-done-toggle', 'aria-expanded': String(showDone),
        onclick: () => { if (showDone) doneOpen.delete(f.id); else doneOpen.add(f.id); render(); },
      }, showDone ? `▾ hide ${finished.length} done` : `▸ +${finished.length} done`)
      : null;
    return el('article', { class: 'plan-feature type-feature' },
      row(f, pill(f),
        waiting ? el('span', { class: 'plan-waiting', title: 'proposed stories waiting for a decision' }, `+${waiting} proposed`) : null,
        progress(kids)),
      children(f.id, showDone ? [...unfinished, ...finished] : unfinished, !unfinished.length && finished.length ? 'all-done' : ''),
      toggle ? el('footer', { class: 'plan-feature-foot' }, toggle) : null);
  }

  function shippedFeature(f, kids) {
    const open = shipOpen.has(f.id);
    return el('li', { class: 'plan-ship' },
      el('div', { class: 'plan-ship-line' },
        el('button', {
          class: 'plan-chevron', 'aria-expanded': String(open), disabled: !kids.length,
          title: kids.length ? (open ? 'Hide its stories' : 'Show its stories') : 'No stories',
          onclick: () => { if (open) shipOpen.delete(f.id); else shipOpen.add(f.id); render(); },
        }, open ? '▾' : '▸'),
        row(f, el('span', { class: 'muted plan-ship-meta' },
          [plural(kids.length, 'story', 'stories'), f.meta.updated ? `updated ${String(f.meta.updated).slice(0, 10)}` : ''].filter(Boolean).join(' · ')))),
      open ? el('ul', { class: 'plan-list plan-ship-kids' }, kids.map((k) => el('li', {}, row(k, pill(k))))) : null);
  }

  function isShippedOpen() {
    try { return localStorage.getItem('scrawl-plan-shipped') === '1'; } catch { return false; }
  }
  function setShippedOpen(open) {
    try { localStorage.setItem('scrawl-plan-shipped', open ? '1' : '0'); } catch { /* private window */ }
    render();
  }

  function sections() {
    const all = store.list();
    const proposed = all.filter((i) => i.meta.status === 'proposed').sort(store.compareRank);
    const items = all.filter(inTree);
    const features = items.filter((i) => i.meta.type === 'feature').sort(store.compareRank);
    const featureIds = new Set(features.map((f) => f.id));
    const kidsOf = (id) => items.filter((i) => i.meta.parent === id && i.meta.type !== 'feature').sort(store.compareRank);
    const shipped = (i) => i.meta.status === 'done';

    const openFeatures = features.filter((f) => !shipped(f));
    const doneFeatures = features.filter(shipped);
    const loose = items.filter((i) => i.meta.type === 'story' && !featureIds.has(i.meta.parent)).sort(store.compareRank);
    const looseOpen = loose.filter((i) => !shipped(i));
    const looseDone = loose.filter(shipped);
    const stories = items.filter((i) => i.meta.type === 'story');
    const openStories = stories.filter((i) => !shipped(i)).length;
    const shippedStories = stories.filter((s) => shipped(s) && (!featureIds.has(s.meta.parent) || shipped(store.byId(s.meta.parent)))).length;

    const stat = (n, text, target, cls = '') => el('button', { class: `plan-stat ${cls}`, onclick: jump(target) }, el('strong', {}, String(n)), ` ${text}`);
    const summary = el('header', { class: 'plan-top' },
      el('h1', { class: 'view-title' }, 'Plan'),
      el('nav', { class: 'plan-stats', 'aria-label': 'Plan summary' },
        stat(proposed.length, 'proposed', 'plan-proposed', proposed.length ? 'is-hot' : ''),
        stat(openFeatures.length, openFeatures.length === 1 ? 'feature in progress' : 'features in progress', 'plan-progress-section'),
        stat(openStories, openStories === 1 ? 'open story' : 'open stories', looseOpen.length && !openFeatures.length ? 'plan-loose' : 'plan-progress-section'),
        stat(doneFeatures.length, 'shipped', 'plan-shipped')));

    const waitingFor = (id) => proposed.filter((p) => p.meta.parent === id).length;
    const progressSection = el('section', { id: 'plan-progress-section', class: 'plan-section' },
      sectionHead('In progress', openFeatures.length,
        openFeatures.length ? el('span', { class: 'muted plan-tip' }, 'drag a story onto another feature to move it') : null),
      openFeatures.length
        ? openFeatures.map((f) => openFeature(f, kidsOf(f.id), waitingFor(f.id)))
        : el('p', { class: 'muted plan-empty' }, 'No features in progress. Accept a proposal, or add a feature on the board.'));

    // Always there while features are open: dropping a story here takes it out of its feature.
    const looseSection = looseOpen.length || openFeatures.length
      ? el('section', { id: 'plan-loose', class: 'plan-section' },
        sectionHead('Stories without a feature', looseOpen.length),
        children(0, looseOpen, 'plan-loose-list'))
      : null;

    const shippedOpen = isShippedOpen();
    const shippedSection = el('section', { id: 'plan-shipped', class: `plan-section plan-shipped${shippedOpen ? ' is-open' : ''}` },
      el('header', { class: 'plan-head' },
        el('button', { class: 'plan-fold-head', 'aria-expanded': String(shippedOpen), onclick: () => setShippedOpen(!shippedOpen) },
          el('span', { class: 'plan-chevron-mark', 'aria-hidden': 'true' }, shippedOpen ? '▾' : '▸'),
          el('h2', {}, 'Shipped'),
          el('span', { class: 'muted plan-ship-sum' }, `${plural(doneFeatures.length, 'feature', 'features')} · ${plural(shippedStories, 'story', 'stories')}`))),
      shippedOpen
        ? [doneFeatures.length ? el('ul', { class: 'plan-list plan-ship-list' }, doneFeatures.map((f) => shippedFeature(f, kidsOf(f.id)))) : null,
          looseDone.length ? el('h3', { class: 'plan-subhead' }, 'Stories without a feature') : null,
          looseDone.length ? el('ul', { class: 'plan-list plan-ship-kids' }, looseDone.map((k) => el('li', {}, row(k, pill(k))))) : null,
          !doneFeatures.length && !looseDone.length ? el('p', { class: 'muted plan-empty' }, 'Nothing shipped yet.') : null]
        : null);

    return [summary, proposedSection(proposed), progressSection, looseSection, shippedSection];
  }

  function render() {
    if (dragging) { pending = true; return; }
    const root = document.getElementById('plan');
    const scroll = root.scrollTop;
    sortables.splice(0).forEach((s) => s.destroy());
    root.replaceChildren(...sections().filter(Boolean));
    for (const list of root.querySelectorAll('.plan-children')) {
      sortables.push(window.Sortable.create(list, {
        group: 'plan',
        sort: false, // order comes from rank on the board; here only the parent changes
        disabled: store.state.readOnly,
        animation: 150,
        ghostClass: 'card-ghost',
        dragClass: 'card-drag',
        forceFallback: true,
        fallbackOnBody: true,
        fallbackTolerance: 4,
        emptyInsertThreshold: 24, // an empty feature is still easy to drop on
        onStart: () => { dragging = true; document.body.classList.add('dragging'); },
        onEnd: onDrop,
      }));
    }
    root.scrollTop = scroll;
  }

  async function onDrop(evt) {
    dragging = false;
    document.body.classList.remove('dragging');
    try {
      if (evt.from === evt.to) return;
      const item = store.get(evt.item.dataset.file);
      const parent = Number(evt.to.dataset.parent);
      const old = item.meta.parent;
      const feature = parent && store.byId(parent);
      const activity = parent
        ? `Moved under #${parent}${feature ? ` (${feature.meta.title})` : ''}`
        : `Taken out of #${old}`;
      await store.update(item.file, (d) => {
        if (parent) d.meta.parent = parent;
        else delete d.meta.parent;
      }, { activity });
    } catch (e) {
      console.error(e);
      S.util.toast(`Couldn't save the move: ${e.message}`, 'warn');
    } finally {
      pending = false;
      render();
    }
  }

  S.plan = { render, accept, reject, acceptAll };
})();
