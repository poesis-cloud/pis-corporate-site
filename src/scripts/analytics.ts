/**
 * analytics.ts — what a visitor does on the site, for Google Analytics 4 (Clément Cazaud, 3 December 2026: "make GA
 * analytics follow precisely the flows of the users: which CTA they take, which path, etc.; we want to analyse
 * everything").
 *
 * Consent first, as before: nothing leaves the browser until the visitor accepts analytics (public/consent.js). Until
 * then the events of the page wait here, in order, and leave once GA4 is configured (`poesis:analytics`, fired by
 * `poesisLoadGA4` in src/layouts/BaseLayout.astro); a visitor who never accepts sends nothing. No event carries what a
 * visitor typed: names, addresses, messages and search words stay in the page.
 *
 * Every event carries where it happened: the page (page_path, page_type, page_area, set on the configuration with its
 * content group) and the place on it (`location`: the header, its menu, the Services panel, the trail, the docs menu,
 * the footer, or the id of the section of the page). The events (the measurement plan, src/data/site.ts):
 *   <data-track>         a call to action of the plan (business_*, developer_*, audience_*), with its id, its text and
 *                        its kind (primary, ghost, link)
 *   cta_click            any other button that leads somewhere
 *   navigation_click     any other link: menus, panel, trail, docs menu and pager, footer, links in the text
 *   demo_cta_click       a call to the demo in Knowledge (data-demo-cta)
 *   section_view         a section of the page seen for the first time, with its order: the path through a page
 *   scroll_depth         25, 50, 75 and 100 % of the page
 *   menu_open            the Services panel, or the folded menu on a phone, opened
 *   faq_open             a question of an FAQ opened
 *   deck_select          a card picked in a deck: a concern, a way of the community
 *   use_case_select      a profile or a workflow picked in the demo of the use cases
 *   use_case_review      the artifact at a gate of the demo, reviewed (src/scripts/agent-prompt.ts)
 *   use_case_decision    the visitor's decision at a gate of the demo: cta_id accept or feedback
 *   use_case_step        a step of the workflow of the demo, played again from its start: cta_id its name, such as
 *                        challenge (src/scripts/agent-prompt.ts)
 *   use_case_continue    the way on taken at the end of a session of the demo: cta_id hand-off, next-workflow or
 *                        next-profile, use_case the workflow it leads to
 *   domain_select        a domain chosen, for the use cases or the paths
 *   theme_change         the theme switched
 *   form_submit, form_error, business_contact_*   the steps of a form (src/scripts/contact-form.ts)
 */
type Value = string | number | boolean | undefined;
export type Params = Record<string, Value>;

interface Analytics {
  gtag?: (...parameters: unknown[]) => void;
  __poesisGA4Loaded?: boolean;
}
const host = window as unknown as Analytics;
const pending: [string, Params][] = [];

const clip = (text: string | null | undefined, max = 100) => (text ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** Sends an event, now if GA4 is configured, else once it is. */
export function send(name: string, params: Params = {}): void {
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
  if (host.__poesisGA4Loaded && host.gtag) host.gtag('event', name, clean);
  else pending.push([name, clean]);
}
document.addEventListener('poesis:analytics', () => {
  for (const [name, params] of pending.splice(0)) host.gtag?.('event', name, params);
});

/** Where an element is on the page: a region of the chrome, else the section of the page that holds it. */
export function locationOf(element: Element): string {
  if (element.closest('.nav-group__panel')) return 'services-menu';
  if (element.closest('.site-header')) return element.closest('.nav-links') ? 'menu' : 'header';
  if (element.closest('.kb-trail')) return 'trail';
  if (element.closest('.docs-nav')) return 'docs-menu';
  if (element.closest('.docs-toc')) return 'docs-toc';
  if (element.closest('.docs-pager')) return 'docs-pager';
  if (element.closest('.footer-bottom')) return 'footer-actions';
  if (element.closest('.site-footer')) return 'footer';
  if (element.closest('#consent-banner')) return 'consent';
  const section = element.closest<HTMLElement>('main section[id], main [data-section]');
  if (section) return section.id || section.dataset.section || 'section';
  if (element.closest('.docs-content')) return 'docs-article';
  if (element.closest('article')) return 'article';
  return element.closest('main') ? 'main' : 'page';
}

/** The words of an element as written, not as styled (a card set in capitals says its name as it is). */
const textOf = (element: Element) => clip(element.textContent || element.getAttribute('aria-label') || element.getAttribute('title'));

const variantOf = (element: Element): string => {
  if (element.matches('.btn-primary')) return 'primary';
  if (element.matches('.btn-ghost')) return 'ghost';
  if (element.matches('.btn-quiet')) return 'quiet';
  if (element.matches('.btn, .nav-link--cta, .nav-cta')) return 'button';
  return 'link';
};

const linkTypeOf = (link: HTMLAnchorElement): string => {
  if (link.hasAttribute('download')) return 'download';
  const href = link.getAttribute('href') ?? '';
  if (href.startsWith('mailto:')) return 'email';
  if (href.startsWith('tel:')) return 'phone';
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return 'external';
  if (url.pathname === location.pathname && url.hash) return 'anchor';
  return 'internal';
};

// Clicks: every call to action and every link, with where it is and where it leads.
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const deckCard = target.closest('[data-deck-card]');
  if (deckCard) {
    send('deck_select', { deck: deckCard.closest('[data-community]') ? 'community' : 'concerns', card: textOf(deckCard), location: locationOf(deckCard) });
    return;
  }
  const workflow = target.closest('.prompt__workflow, .prompt__profile');
  if (workflow) {
    send('use_case_select', { use_case: textOf(workflow), location: locationOf(workflow) });
    return;
  }
  if (target.closest('[data-theme-switch]')) {
    // The switch changes the theme on the same click: the theme it leads to is the other one.
    send('theme_change', { theme: document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', location: 'theme-switch' });
    return;
  }
  const element = target.closest<HTMLElement>('a[href], button.btn, [data-track]');
  if (!element) return;
  const link = element.closest<HTMLAnchorElement>('a[href]');
  const tracked = element.closest<HTMLElement>('[data-track]');
  const params: Params = {
    location: locationOf(element),
    link_text: textOf(element),
    link_url: link ? link.href : undefined,
    link_type: link ? linkTypeOf(link) : 'button',
    cta_variant: variantOf(element),
    cta_id: tracked?.dataset.trackId,
  };
  const demo = element.closest<HTMLElement>('[data-demo-cta]');
  if (demo) send('demo_cta_click', { ...params, cta_id: demo.dataset.demoCta });
  if (tracked?.dataset.track) send(tracked.dataset.track, params);
  else if (variantOf(element) !== 'link') send('cta_click', params);
  else if (link) send('navigation_click', params);
}, { capture: true });

// The path through a page: each section, the first time half of it (or half of the screen) is in view, in its order.
const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')];
const seen = new Set<string>();
if ('IntersectionObserver' in window && sections.length) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const section = entry.target as HTMLElement;
      if (seen.has(section.id) || !entry.isIntersecting) continue;
      if (entry.intersectionRect.height < Math.min(entry.boundingClientRect.height, innerHeight) * 0.5) continue;
      seen.add(section.id);
      const heading = section.querySelector('h1, h2');
      send('section_view', { section_id: section.id, section_index: sections.indexOf(section) + 1, section_title: clip(heading?.textContent, 80) });
      observer.unobserve(section);
    }
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  for (const section of sections) observer.observe(section);
}

// How far down the page: 25, 50, 75 and 100 %, once each.
const depths = [25, 50, 75, 100];
let measuring = false;
const measure = () => {
  measuring = false;
  const height = document.documentElement.scrollHeight;
  const reached = height <= innerHeight ? 100 : Math.round(((scrollY + innerHeight) / height) * 100);
  while (depths.length && reached >= depths[0] - 1) send('scroll_depth', { percent: depths.shift() });
};
addEventListener('scroll', () => { if (!measuring) { measuring = true; requestAnimationFrame(measure); } }, { passive: true });

// Menus: the Services panel and the folded menu, when they open.
const menus: [string, string][] = [['[data-nav-toggle]', 'services'], ['.nav-toggle', 'main']];
for (const [selector, menu] of menus) {
  for (const button of document.querySelectorAll<HTMLElement>(selector)) {
    new MutationObserver(() => {
      if (button.getAttribute('aria-expanded') === 'true') send('menu_open', { menu, location: locationOf(button) });
    }).observe(button, { attributes: true, attributeFilter: ['aria-expanded'] });
  }
}

// The questions of an FAQ, when one is opened.
document.addEventListener('toggle', (event) => {
  const details = event.target instanceof HTMLDetailsElement ? event.target : null;
  if (!details?.open || !details.closest('.faq')) return;
  send('faq_open', { question: clip(details.querySelector('summary')?.textContent, 120), location: locationOf(details) });
}, true);

// A domain chosen, for the use cases or the paths: one of the listed domains, not typed.
document.addEventListener('change', (event) => {
  const select = event.target instanceof HTMLSelectElement ? event.target : null;
  if (!select?.matches('[data-domain-choice]')) return;
  send('domain_select', { domain: select.value, location: locationOf(select) });
});
