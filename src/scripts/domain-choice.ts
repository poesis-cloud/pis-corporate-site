/**
 * domain-choice.ts — one domain choice for the whole page (Clément Cazaud, 26 November 2026): the
 * domain chosen in the use case or in "Find your path" holds for both. Every select marked
 * data-domain-choice follows the one the visitor changed; the change it receives is marked as
 * followed, so that it is not taken for the visitor's own.
 */
export interface Followed {
  followed: true;
}

/** Whether a change was passed on from another select, rather than made by the visitor. */
export const isFollowed = (event: Event) => event instanceof CustomEvent && (event.detail as Followed | null)?.followed === true;

document.addEventListener('change', (event) => {
  const select = event.target;
  if (!(select instanceof HTMLSelectElement) || !select.matches('[data-domain-choice]') || isFollowed(event)) return;
  for (const other of document.querySelectorAll<HTMLSelectElement>('[data-domain-choice]')) {
    if (other === select || other.value === select.value) continue;
    other.value = select.value;
    other.dispatchEvent(new CustomEvent<Followed>('change', { bubbles: true, detail: { followed: true } }));
  }
});

/** Takes the visitor to "Get started" (the former "Find your path"), on this page, as a link to it would. */
export function goToFinder() {
  const target = document.getElementById('get-started');
  if (!target) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  history.pushState(null, '', `${location.pathname}${location.search}#get-started`);
}
