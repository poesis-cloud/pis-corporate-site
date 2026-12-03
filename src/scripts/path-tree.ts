/**
 * path-tree.ts — the domain of "Get started" and its three situations, paths until the night of 2 December 2026
 * (Clément Cazaud, 28 November 2026): no domain is chosen beforehand, and the situation that starts from a ready-made
 * organization (A) is greyed out, still shown, its guides no longer followed, until a domain a ready-made organization
 * covers is chosen; a note says why, and, for a domain none covers, which situations remain. The domain follows the use
 * cases' (src/scripts/domain-choice.ts), as theirs follows it. Without this script, every situation stays open.
 */
document.querySelectorAll<HTMLElement>('[data-tree]').forEach((tree) => {
  const select = tree.querySelector<HTMLSelectElement>('[data-tree-domain]');
  const none = tree.querySelector<HTMLElement>('[data-tree-none]');
  const cards = [...tree.querySelectorAll<HTMLElement>('[data-path-card][data-ready-made]')];
  if (!select) return;
  const update = () => {
    const unset = !select.value;
    const uncovered = select.selectedOptions[0]?.dataset.ready === 'none';
    const unavailable = unset || uncovered;
    if (none) none.hidden = !uncovered;
    for (const card of cards) {
      card.classList.toggle('is-unavailable', unavailable);
      const note = card.querySelector<HTMLElement>('[data-path-none]');
      if (note) {
        note.hidden = !unavailable;
        note.textContent = (unset ? note.dataset.unsetText : note.dataset.noneText) ?? note.textContent;
      }
      // The guide of the path (its only button since the night of 2 December 2026).
      for (const link of card.querySelectorAll<HTMLAnchorElement>('[data-path-link]')) {
        if (unavailable) {
          link.setAttribute('aria-disabled', 'true');
          link.tabIndex = -1;
        } else {
          link.removeAttribute('aria-disabled');
          link.removeAttribute('tabindex');
        }
      }
    }
  };
  select.addEventListener('change', update);
  // A guide that is greyed out is not followed.
  tree.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[aria-disabled="true"]') : null;
    if (link) event.preventDefault();
  });
  update();
});
