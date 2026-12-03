/**
 * knowledge-catalog.ts — the query of the Knowledge Catalog (src/pages/knowledge/index.astro).
 *
 * The reader's query is words, types, a solution and a status. The page shows the resources that answer all of it,
 * one section per type of resource, the closest first: those whose name holds the words, then those whose entry
 * holds them, then those whose page holds them (its search index, built by Pagefind over the pages of the
 * resources). Each section shows its first entries, and the rest on request or when the query names its type. Beside
 * each type, solution and status of the query, the number of resources the query would have with it. The query is
 * kept in the address, so that it can be shared, and the menu and the trails can open the catalog with one.
 *
 * A query can also name a source, a resource of the catalog (`?source=product:saf/agentic-harness`): only the
 * resources it relates to answer, as /knowledge/relations.json records them. The views of each type, folded into the
 * catalog on 29 November 2026 (Clément Cazaud), showed them so; every "view all" of a relation leads here.
 */

interface Entry {
  element: HTMLElement;
  /** `<type>:<slug>`, as the relations name it. */
  id: string;
  type: string;
  solutions: string[];
  status: string;
  name: string;
  text: string;
  /** The page of the resource when it has one of its own, for its search index. */
  path: string;
  order: number;
}

interface Query {
  q: string;
  types: string[];
  solution: string;
  status: string;
  /** A resource whose relations the query reads; empty for none. */
  source: string;
}

interface Relations {
  sources: Record<string, { label: string; ids: string[] }>;
}

const PREVIEW = 6;
const root = document.querySelector<HTMLElement>('[data-kc]');
const form = document.querySelector<HTMLFormElement>('#kc-form');

/** Lower case, without accents, words only. */
const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

if (root && form) {
  const total = Number(root.dataset.kcTotal);
  // The words are typed in the bar of the trail, in a field that belongs to this form (KnowledgeTrail.astro).
  const input = document.querySelector<HTMLInputElement>('.kb-trail__search input[name="q"]')!;
  const summary = document.querySelector<HTMLElement>('#kc-summary')!;
  const empty = document.querySelector<HTMLElement>('#kc-empty')!;
  const reset = form.querySelector<HTMLButtonElement>('[data-kc-reset]')!;
  const sections = [...root.querySelectorAll<HTMLElement>('[data-kc-section]')];
  const entries: Entry[] = [...root.querySelectorAll<HTMLElement>('[data-kc-entry]')].map((element, order) => ({
    element,
    id: element.dataset.id ?? '',
    type: element.dataset.type ?? '',
    solutions: (element.dataset.solutions ?? '').split(' ').filter(Boolean),
    status: element.dataset.status ?? '',
    name: normalize(element.querySelector('.kc-entry__name')?.textContent ?? ''),
    text: normalize(`${element.textContent ?? ''} ${element.dataset.terms ?? ''}`),
    path: element.dataset.path ?? '',
    order,
  }));
  const typeLabels = new Map([...form.querySelectorAll<HTMLInputElement>('input[name="type"]')].map((control) => [control.value, control.closest('label')?.querySelector('.kc-types__label')?.textContent ?? control.value]));
  const solutionLabels = new Map([...form.querySelectorAll<HTMLInputElement>('input[name="solution"]')].map((control) => [control.value, form.querySelector(`label[for="${control.id}"]`)?.childNodes[0]?.textContent ?? control.value]));
  const statusLabels = new Map([...form.querySelectorAll<HTMLInputElement>('input[name="status"]')].map((control) => [control.value, form.querySelector(`label[for="${control.id}"]`)?.textContent ?? control.value]));
  /** The sections the reader opened in full. */
  const expanded = new Set<string>();
  /** The pages whose search index holds the words of the query. */
  let inPages = new Set<string>();
  /** The source of the query, and what it relates to once the relations are read (undefined while they are read). */
  let source = '';
  let related: Set<string> | undefined;
  let sourceLabel = '';
  const sourceNote = document.querySelector<HTMLElement>('#kc-source')!;
  let relations: Promise<Relations | null> | null = null;
  const loadRelations = () => (relations ??= fetch(new URL('/knowledge/relations.json', location.href)).then((response) => (response.ok ? response.json() : null)).catch(() => null));
  const readSource = async (name: string) => {
    source = name;
    related = name ? undefined : new Set();
    sourceLabel = '';
    if (!name) return;
    const data = await loadRelations();
    if (source !== name) return;
    const record = data && Object.hasOwn(data.sources, name) ? data.sources[name] : undefined;
    related = new Set(record?.ids ?? []);
    sourceLabel = record ? record.label : `${name} (unknown)`;
  };

  const fromAddress = (): Query => {
    const params = new URLSearchParams(location.search);
    const known = (values: string[], allowed: Map<string, string>) => values.filter((value) => allowed.has(value));
    return {
      q: params.get('q') ?? '',
      types: known(params.getAll('type').flatMap((value) => value.split(',')), typeLabels),
      solution: known([params.get('solution') ?? ''], solutionLabels)[0] ?? '',
      status: known([params.get('status') ?? ''], statusLabels)[0] ?? '',
      source: params.get('source') ?? '',
    };
  };
  const fromForm = (): Query => ({
    q: input.value,
    types: [...form.querySelectorAll<HTMLInputElement>('input[name="type"]:checked')].map((control) => control.value),
    solution: form.querySelector<HTMLInputElement>('input[name="solution"]:checked')?.value ?? '',
    status: form.querySelector<HTMLInputElement>('input[name="status"]:checked')?.value ?? '',
    source,
  });
  const toForm = (query: Query) => {
    input.value = query.q;
    for (const control of form.querySelectorAll<HTMLInputElement>('input[name="type"]')) control.checked = query.types.includes(control.value);
    for (const control of form.querySelectorAll<HTMLInputElement>('input[name="solution"]')) control.checked = control.value === query.solution;
    for (const control of form.querySelectorAll<HTMLInputElement>('input[name="status"]')) control.checked = control.value === query.status;
  };
  const toAddress = (query: Query) => {
    const url = new URL(location.href);
    url.search = '';
    if (query.q.trim()) url.searchParams.set('q', query.q.trim());
    for (const type of query.types) url.searchParams.append('type', type);
    if (query.solution) url.searchParams.set('solution', query.solution);
    if (query.status) url.searchParams.set('status', query.status);
    if (query.source) url.searchParams.set('source', query.source);
    if (url.href !== location.href) history.replaceState(null, '', url);
  };

  /** 0: the name holds every word; 1: the entry does; 2: only the page does; -1: none. */
  const closeness = (entry: Entry, terms: string[]) => {
    if (!terms.length) return 0;
    if (terms.every((term) => entry.name.includes(term))) return 0;
    if (terms.every((term) => entry.text.includes(term))) return 1;
    return entry.path && inPages.has(entry.path) ? 2 : -1;
  };

  /** An entry found by the words of its page only says so, since its entry does not show them. */
  const found = (entry: Entry, inPage: boolean) => {
    let note = entry.element.querySelector<HTMLElement>('.kc-entry__found');
    if (!inPage) { if (note) note.hidden = true; return; }
    if (!note) {
      note = document.createElement('span');
      note.className = 'kc-entry__found';
      note.textContent = 'Found in its page';
      let meta = entry.element.querySelector('.kc-entry__meta');
      if (!meta) { meta = document.createElement('span'); meta.className = 'kc-entry__meta'; entry.element.prepend(meta); }
      meta.append(note);
    }
    note.hidden = false;
  };

  const render = (query: Query) => {
    const terms = normalize(query.q).split(' ').filter(Boolean);
    const typeCounts = new Map<string, number>();
    const solutionCounts = new Map<string, number>();
    const statusCounts = new Map<string, number>();
    const shown = new Map<string, { entry: Entry; rank: number }[]>();
    for (const entry of entries) {
      const rank = closeness(entry, terms);
      const words = rank >= 0 && (!query.source || Boolean(related?.has(entry.id)));
      const type = !query.types.length || query.types.includes(entry.type);
      const solution = !query.solution || entry.solutions.includes(query.solution);
      const status = !query.status || entry.status === query.status;
      if (words && solution && status) typeCounts.set(entry.type, (typeCounts.get(entry.type) ?? 0) + 1);
      if (words && type && status) {
        solutionCounts.set('', (solutionCounts.get('') ?? 0) + 1);
        for (const slug of entry.solutions) solutionCounts.set(slug, (solutionCounts.get(slug) ?? 0) + 1);
      }
      if (words && type && solution) {
        statusCounts.set('', (statusCounts.get('') ?? 0) + 1);
        if (entry.status) statusCounts.set(entry.status, (statusCounts.get(entry.status) ?? 0) + 1);
      }
      const match = words && type && solution && status;
      entry.element.hidden = !match;
      found(entry, match && rank === 2);
      if (match) shown.set(entry.type, [...(shown.get(entry.type) ?? []), { entry, rank }]);
    }

    let count = 0;
    for (const section of sections) {
      const type = section.dataset.kcSection ?? '';
      const matches = (shown.get(type) ?? []).sort((left, right) => left.rank - right.rank || left.entry.order - right.entry.order);
      count += matches.length;
      section.hidden = matches.length === 0;
      const full = expanded.has(type) || query.types.includes(type) || Boolean(query.source);
      matches.forEach(({ entry }, position) => {
        entry.element.style.order = String(position);
        entry.element.toggleAttribute('data-folded', !full && position >= PREVIEW);
      });
      section.querySelector<HTMLElement>('[data-kc-count]')!.textContent = String(matches.length);
      const more = section.querySelector<HTMLButtonElement>('[data-kc-more]');
      if (more) {
        more.hidden = query.types.includes(type) || matches.length <= PREVIEW;
        more.setAttribute('aria-expanded', String(full));
        more.textContent = full ? 'Show fewer' : `Show all ${matches.length} ${(typeLabels.get(type) ?? '').toLowerCase()}`;
      }
    }

    for (const [type] of typeLabels) {
      const n = typeCounts.get(type) ?? 0;
      const option = form.querySelector<HTMLElement>(`[data-kc-type-option="${type}"]`);
      option?.querySelector('[data-kc-type-count]')?.replaceChildren(String(n));
      option?.toggleAttribute('data-empty', n === 0);
    }
    for (const control of form.querySelectorAll<HTMLInputElement>('input[name="solution"], input[name="status"]')) {
      const counts = control.name === 'solution' ? solutionCounts : statusCounts;
      const label = form.querySelector<HTMLElement>(`label[for="${control.id}"]`);
      label?.toggleAttribute('data-empty', (counts.get(control.value) ?? 0) === 0 && !control.checked);
    }

    const active = Boolean(terms.length || query.types.length || query.solution || query.status || query.source);
    sourceNote.hidden = !query.source;
    sourceNote.querySelector('[data-kc-source-label]')!.textContent = sourceLabel || 'the resource';
    const parts = [
      terms.length ? `“${query.q.trim()}”` : '',
      query.types.length ? query.types.map((type) => typeLabels.get(type)).join(', ') : '',
      query.solution ? solutionLabels.get(query.solution) ?? '' : '',
      query.status ? statusLabels.get(query.status) ?? '' : '',
    ].filter(Boolean);
    summary.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = String(count);
    const loading = Boolean(query.source) && related === undefined;
    summary.append(strong, active ? ` of ${total} resources${parts.length ? ` · ${parts.join(' · ')}` : ''}` : ` resources`);
    if (loading) summary.replaceChildren('Reading the relations…');
    root.toggleAttribute('data-kc-loading', loading);
    empty.hidden = count > 0 || loading;
    reset.hidden = !active;
  };

  /* The pages of the resources hold more than their entries: their search index finds the words there too. */
  let pagefind: Promise<{ search: (term: string) => Promise<{ results: { data: () => Promise<{ url: string }> }[] } | null> } | null> | null = null;
  const loadPagefind = () => (pagefind ??= import(/* @vite-ignore */ new URL('/pagefind/pagefind.js', location.href).href).catch(() => null));
  let sequence = 0;
  const searchPages = async (query: Query) => {
    const current = ++sequence;
    const term = query.q.trim();
    if (normalize(term).length < 3) { if (inPages.size) { inPages = new Set(); render(fromForm()); } return; }
    const index = await loadPagefind();
    if (!index || current !== sequence) return;
    try {
      const found = await index.search(term);
      if (!found || current !== sequence) return;
      const pages = await Promise.all(found.results.slice(0, 40).map((result) => result.data()));
      if (current !== sequence) return;
      inPages = new Set(pages.map((page) => new URL(page.url, location.href).pathname.replace(/\/+$/, '').replace(/\.html$/, '')));
      render(fromForm());
    } catch {
      /* the index is unavailable: the entries alone answer */
    }
  };

  let typing: number | undefined;
  const update = (deferred: boolean) => {
    const query = fromForm();
    toAddress(query);
    render(query);
    window.clearTimeout(typing);
    typing = window.setTimeout(() => searchPages(query), deferred ? 250 : 0);
  };

  input.addEventListener('input', () => update(true));
  form.addEventListener('change', (event) => { if (event.target !== input) update(false); });
  form.addEventListener('submit', (event) => { event.preventDefault(); update(false); input.blur(); });
  form.addEventListener('reset', (event) => { event.preventDefault(); toForm({ q: '', types: [], solution: '', status: '', source: '' }); source = ''; related = new Set(); expanded.clear(); update(false); });
  sourceNote.querySelector('[data-kc-source-clear]')?.addEventListener('click', () => { source = ''; related = new Set(); update(false); });
  document.querySelector('[data-kc-clear]')?.addEventListener('click', () => form.reset());
  for (const section of sections) {
    section.querySelector('[data-kc-more]')?.addEventListener('click', () => {
      const type = section.dataset.kcSection ?? '';
      if (expanded.has(type)) expanded.delete(type); else expanded.add(type);
      render(fromForm());
      if (!expanded.has(type)) section.scrollIntoView({ block: 'start' });
    });
  }

  /* On a narrow screen the filters fold under the search. */
  const toggle = form.querySelector<HTMLButtonElement>('[data-kc-toggle]');
  const facets = form.querySelector<HTMLElement>('[data-kc-facets]');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    facets?.toggleAttribute('data-open', open);
  });

  const restore = () => {
    const query = fromAddress();
    toForm(query);
    // The solution is chosen above the folded filters (2 December 2026): only a type or a status opens them.
    if (query.types.length || query.status) { toggle?.setAttribute('aria-expanded', 'true'); facets?.setAttribute('data-open', ''); }
    readSource(query.source).then(() => { if (source === query.source) render(fromForm()); });
    render(query);
    searchPages(query);
    /* A link to one entry opens its section on it. */
    const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    const section = target?.closest<HTMLElement>('[data-kc-section]');
    if (target && section && target.matches('[data-kc-entry]')) {
      expanded.add(section.dataset.kcSection ?? '');
      render(query);
      if (!target.hidden) target.scrollIntoView({ block: 'center' });
    }
  };
  addEventListener('popstate', restore);
  restore();
}
