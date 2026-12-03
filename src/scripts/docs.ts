/**
 * docs.ts — what moves on a page of the documentation (src/layouts/DocsLayout.astro). Without it, every page reads
 * in full: the menu is open above the page, the sections are listed, the diagrams show their source.
 *   - On a narrow screen, the menu folds under its button.
 *   - In the menu, the pages of each product fold under the button beside its name, and the current page is in view.
 *   - The search of the documentation, its own index (/docs/pagefind/, built by `npm run build`).
 *   - A link beside each section title, to point at it.
 *   - In "On this page", the section being read.
 *   - A button to copy each block of code.
 *   - The diagrams written in Mermaid, drawn in the colours of the theme, and drawn again when it changes.
 */

const docs = document.querySelector<HTMLElement>('[data-docs]');

if (docs) {
  foldMenu();
  foldProducts();
  search();
  anchors();
  sectionRead();
  copyButtons();
  void diagrams();
}

function foldMenu() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-docs-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-docs-menu]');
  if (!toggle || !menu) return;
  toggle.hidden = false;
  menu.dataset.folded = 'true';
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    menu.dataset.folded = String(!open);
  });
}

/** The pages of a product fold and unfold under the button beside its name; the current page is brought into view. */
function foldProducts() {
  document.querySelectorAll<HTMLButtonElement>('[data-docs-toggle]').forEach((button) => {
    const group = button.closest<HTMLElement>('.docs-nav__group');
    if (!group) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      group.toggleAttribute('data-open', open);
    });
  });
  const nav = document.querySelector<HTMLElement>('[data-docs-nav]');
  const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
  if (nav && current && nav.scrollHeight > nav.clientHeight) {
    const top = current.offsetTop - nav.offsetTop;
    if (top > nav.clientHeight - 48) nav.scrollTop = top - nav.clientHeight / 3;
  }
}

function search() {
  const target = document.querySelector<HTMLElement>('[data-docs-search]');
  if (!target) return;
  const script = document.createElement('script');
  script.src = '/docs/pagefind/pagefind-ui.js';
  script.async = true;
  script.onload = () => {
    const PagefindUI = (window as unknown as { PagefindUI?: new (options: Record<string, unknown>) => unknown }).PagefindUI;
    if (!PagefindUI) return;
    target.hidden = false;
    new PagefindUI({
      element: '#docs-search',
      bundlePath: '/docs/pagefind/',
      // The index holds the addresses from the root of the site (/docs/saf/…): without this, Pagefind would put them
      // under the folder of the index, /docs/docs/saf/….
      baseUrl: '/',
      showImages: false,
      showSubResults: true,
      resetStyles: false,
      excerptLength: 18,
      translations: {
        placeholder: 'Search the documentation',
        zero_results: 'No result for [SEARCH_TERM]',
        many_results: '[COUNT] results',
        one_result: '1 result',
      },
    });
    // The results close when the focus or a click leaves the search, and with Escape.
    const input = target.querySelector<HTMLInputElement>('input');
    const close = () => target.classList.remove('is-open');
    target.addEventListener('focusin', () => target.classList.add('is-open'));
    document.addEventListener('click', (event) => { if (!target.contains(event.target as Node)) close(); });
    target.addEventListener('keydown', (event) => { if (event.key === 'Escape') { close(); input?.blur(); } });
    // "/" goes to the search, as on most documentation sites, unless a field is being typed in.
    document.addEventListener('keydown', (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement as HTMLElement | null;
      if (active && (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName))) return;
      event.preventDefault();
      input?.focus();
    });
  };
  document.head.appendChild(script);
}

function anchors() {
  document.querySelectorAll<HTMLHeadingElement>('.docs-content :is(h2, h3, h4)[id]').forEach((heading) => {
    const link = document.createElement('a');
    link.className = 'docs-anchor';
    link.href = `#${heading.id}`;
    link.textContent = '#';
    link.setAttribute('aria-label', `Link to the section ${heading.textContent?.trim() ?? ''}`);
    heading.append(link);
  });
}

function sectionRead() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-docs-toc] a')];
  const sections = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  if (!links.length) return;
  let frame = 0;
  const mark = () => {
    frame = 0;
    const line = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 96) + 8;
    let read = 0;
    sections.forEach((section, index) => { if (section && section.getBoundingClientRect().top <= line) read = index; });
    links.forEach((link, index) => (index === read ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current')));
  };
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(mark); }, { passive: true });
  mark();
}

function copyButtons() {
  document.querySelectorAll<HTMLPreElement>('.docs-content pre.astro-code').forEach((pre) => {
    const frame = document.createElement('div');
    frame.className = 'docs-code';
    pre.before(frame);
    frame.append(pre);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'docs-code__copy';
    button.textContent = 'Copy';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ''));
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Select and copy';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    });
    frame.append(button);
  });
}

async function diagrams() {
  const blocks = [...document.querySelectorAll<HTMLElement>('.docs-content pre > code.language-mermaid')];
  if (!blocks.length) return;
  // A diagram fits the width of the page; "Expand" shows it at its own size, in a dialog that scrolls.
  const dialog = document.createElement('dialog');
  dialog.className = 'docs-diagram-dialog';
  dialog.setAttribute('aria-label', 'Diagram');
  dialog.innerHTML = '<div class="docs-diagram-dialog__bar"><span>Diagram</span><button type="button" class="docs-code__copy" data-close>Close</button></div><div class="docs-diagram-dialog__body"></div>';
  document.body.append(dialog);
  const body = dialog.querySelector<HTMLElement>('.docs-diagram-dialog__body')!;
  let shown: { svg: SVGSVGElement; figure: HTMLElement; width: string } | undefined;
  const restore = () => {
    if (!shown) return;
    shown.svg.style.width = '';
    shown.svg.style.maxWidth = shown.width;
    shown.figure.append(shown.svg);
    shown = undefined;
  };
  dialog.addEventListener('close', restore);
  dialog.addEventListener('click', (event) => { if (event.target === dialog || (event.target as Element).closest('[data-close]')) dialog.close(); });
  const expand = (figure: HTMLElement) => {
    const svg = figure.querySelector('svg');
    if (!svg || typeof dialog.showModal !== 'function') return;
    shown = { svg, figure, width: svg.style.maxWidth };
    svg.style.width = shown.width;
    svg.style.maxWidth = 'none';
    body.replaceChildren(svg);
    dialog.showModal();
  };
  const figures = blocks.map((code) => {
    const frame = document.createElement('div');
    frame.className = 'docs-code';
    const figure = document.createElement('div');
    figure.className = 'docs-diagram';
    figure.dataset.source = code.textContent ?? '';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'docs-code__copy';
    button.textContent = 'Expand';
    button.addEventListener('click', () => expand(figure));
    frame.append(figure, button);
    code.parentElement?.replaceWith(frame);
    return figure;
  });
  const { default: mermaid } = await import('mermaid');
  const draw = async () => {
    if (dialog.open) dialog.close();
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => css.getPropertyValue(name).trim();
    const light = document.documentElement.dataset.theme === 'light';
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: getComputedStyle(document.body).fontFamily,
      themeVariables: {
        darkMode: !light,
        fontSize: '14px',
        background: token('--surface'),
        primaryColor: token('--surface-2'),
        primaryTextColor: token('--ink'),
        primaryBorderColor: token('--accent'),
        secondaryColor: token('--bg-soft'),
        tertiaryColor: token('--surface'),
        lineColor: token('--muted'),
        textColor: token('--ink-soft'),
        clusterBkg: token('--bg-soft'),
        clusterBorder: token('--line-strong'),
        edgeLabelBackground: token('--surface'),
      },
    });
    for (const figure of figures) {
      figure.removeAttribute('data-processed');
      figure.textContent = figure.dataset.source ?? '';
      figure.classList.add('mermaid');
    }
    await mermaid.run({ nodes: figures });
  };
  try {
    await draw();
    new MutationObserver(() => void draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  } catch (error) {
    console.error('A diagram could not be drawn', error);
  }
}
