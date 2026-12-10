/**
 * outcome-deck.ts — the outcomes as a deck of cards (Clément Cazaud, 28 November 2026;
 * src/components/OutcomeDeck.astro), and the open source community the same way (the same day). A card picked in the row leaves it and moves to the table, where
 * it opens on all it holds; the card that was on the table goes back to its place in the row. Sober,
 * not a game (the same day): straight moves, no tilt, no turning over. The first card is open from the
 * start (Clément Cazaud, 5 December 2026: "Make first card open by default"; dealt when the deck first came
 * into view until then); nothing moves by itself. The card open stays whole in its row, marked as the one
 * open, its state its aria-selected (the same day: "Don't make them dim, but you can mark them
 * differently"; its place left empty until then).
 *
 * The cards are tabs on the ARIA pattern: arrows, Home and End move from card to card. The moves are
 * drawn by a stand-in of the card (only its box and its opacity change), so the face itself never
 * distorts; with reduced motion, the card is simply on the table. Without this script every face
 * shows, one under the other, and the hand stays hidden.
 *
 * A face of the concerns opens on its synthesis; its points unfold under the button beneath its name, and fold again
 * (Clément Cazaud, 10 December 2026: « Pour chaque carte sur laquelle on clique, on a la synthèse [...] il faudrait un
 * moyen pour l'utilisateur, s'il souhaite encore en savoir davantage, de lui afficher le reste »). Each card picked
 * opens folded.
 */
type Box = { left: number; top: number; width: number; height: number };

const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const px = (box: Box) => ({ left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });

document.querySelectorAll<HTMLElement>('[data-deck]').forEach((root) => {
  // One hand, or several, each a list of cards (the community's: what it gives you, how you give back).
  const hands = [...root.querySelectorAll<HTMLElement>('[data-deck-hand]')];
  const table = root.querySelector<HTMLElement>('[data-deck-table]');
  const cards = [...root.querySelectorAll<HTMLButtonElement>('[data-deck-card]')];
  const faces = [...root.querySelectorAll<HTMLElement>('[data-deck-face]')];
  // A note written once for every card, which follows the card that is open, at its foot (the concerns: what "without
  // Poesis" compares with, Clément Cazaud, 2 December 2026).
  const footnote = root.querySelector<HTMLElement>('[data-deck-footnote]');
  if (hands.length === 0 || !table || cards.length === 0 || cards.length !== faces.length) return;

  // What unfolds the points of a face, where it has one: shown by the script, which alone can fold them.
  const toggles = faces.map((face) => face.querySelector<HTMLButtonElement>('[data-deck-more]'));
  const unfold = (index: number, open: boolean) => {
    const toggle = toggles[index];
    if (!toggle) return;
    faces[index].classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggles.forEach((toggle, i) => {
    if (!toggle) return;
    toggle.hidden = false;
    toggle.addEventListener('click', () => unfold(i, toggle.getAttribute('aria-expanded') !== 'true'));
  });

  for (const hand of hands) hand.setAttribute('role', 'tablist');
  cards.forEach((card, i) => {
    card.id = `${faces[i].id}-card`;
    card.setAttribute('role', 'tab');
    card.setAttribute('aria-selected', 'false');
    card.setAttribute('aria-controls', faces[i].id);
    card.tabIndex = i === 0 ? 0 : -1;
    faces[i].setAttribute('role', 'tabpanel');
    faces[i].setAttribute('aria-labelledby', card.id);
    faces[i].tabIndex = 0;
    // A face of the community wears the icon of its card, copied from it: the page carries it once. A face of the
    // outcomes is a table, under the name of its card alone (Clément Cazaud, 30 November 2026: no icon there).
    const glyph = card.querySelector('svg');
    const title = faces[i].querySelector('.deck__title');
    if (glyph && title && faces[i].classList.contains('deck__face--plain')) {
      const suit = document.createElement('span');
      suit.className = 'deck__suit';
      suit.append(glyph.cloneNode(true));
      title.prepend(suit);
    }
  });

  /** Where an element stands in the deck. */
  const boxOf = (element: HTMLElement): Box => {
    const outer = root.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return { left: rect.left - outer.left, top: rect.top - outer.top, width: rect.width, height: rect.height };
  };

  /** A stand-in of the card, drawn as it is in the hand, for the flight. */
  const standIn = (card: HTMLElement, box: Box) => {
    const proxy = document.createElement('div');
    proxy.className = 'deck__proxy';
    proxy.setAttribute('aria-hidden', 'true');
    proxy.innerHTML = card.innerHTML;
    Object.assign(proxy.style, px(box));
    root.append(proxy);
    return proxy;
  };

  let current = -1;
  /** Each choice starts a new generation: what an older flight still has to do is dropped. */
  let generation = 0;
  const settle = () => {
    generation += 1;
    for (const animation of root.getAnimations({ subtree: true })) animation.finish();
    for (const proxy of root.querySelectorAll('.deck__proxy')) proxy.remove();
    for (const face of faces) face.classList.remove('is-arriving');
  };
  const done = async (animation: Animation, token: number) => {
    try { await animation.finished; } catch { return false; }
    return token === generation;
  };

  /** The card picked moves from the row to the table, growing as it goes; there, it fades into its
   * face, which shows all it holds, line after line. */
  const deal = async (index: number, token: number) => {
    const card = cards[index];
    const face = faces[index];
    const from = boxOf(card);
    const to = boxOf(face);
    const proxy = standIn(card, from);
    const move = proxy.animate([px(from), px(to)], { duration: 460, easing: 'cubic-bezier(.25, .8, .25, 1)', fill: 'forwards' });
    if (!(await done(move, token))) return;
    face.classList.remove('is-arriving', 'is-dealt');
    void face.offsetWidth;
    face.classList.add('is-dealt');
    const fade = proxy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
    if (!(await done(fade, token))) return;
    proxy.remove();
  };

  /** The card that was on the table goes back to its place in the hand. */
  const putBack = async (index: number, from: Box, token: number) => {
    const card = cards[index];
    const to = boxOf(card);
    const proxy = standIn(card, from);
    const move = proxy.animate([px(from), px(to)], { duration: 380, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
    if (!(await done(move, token))) return;
    proxy.remove();
  };

  const select = (index: number, how: { focus?: boolean; animate?: boolean } = {}) => {
    if (how.focus) cards[index].focus({ preventScroll: true });
    if (index === current) return;
    settle();
    const token = generation;
    const previous = current;
    const back = previous >= 0 ? boxOf(faces[previous]) : null;
    // The table takes the height of the card picked: eased from the height it had, so that the page slides.
    const before = table.offsetHeight;
    // The card picked opens on its synthesis.
    faces.forEach((_, i) => unfold(i, false));
    current = index;
    root.classList.add('has-card');
    cards.forEach((card, i) => {
      const on = i === index;
      card.setAttribute('aria-selected', String(on));
      card.tabIndex = on ? 0 : -1;
    });
    faces.forEach((face, i) => face.classList.toggle('is-on', i === index));
    if (footnote) faces[index].append(footnote);
    if (how.animate === false || !motion.matches) return;
    const after = table.offsetHeight;
    if (after !== before) table.animate([{ height: `${before}px` }, { height: `${after}px` }], { duration: 360, easing: 'cubic-bezier(.4, 0, .2, 1)' });
    faces[index].classList.add('is-arriving');
    if (previous >= 0 && back) void putBack(previous, back, token);
    void deal(index, token);
  };

  cards.forEach((card, i) => card.addEventListener('click', () => select(i)));
  root.addEventListener('keydown', (event) => {
    const at = cards.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: cards.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select((next + cards.length) % cards.length, { focus: true });
  });

  root.classList.add('is-enhanced');
  // The first card is open from the start, on the table as the page shows it.
  select(0, { animate: false });
});
