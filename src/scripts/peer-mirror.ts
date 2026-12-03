/**
 * peer-mirror.ts — the motion of the home page's hero drawing (src/components/PeerMirror.astro).
 *
 * The page carries the still picture; where motion is accepted, this script adds what moves, from
 * the same model (src/data/peer-mirror.ts), at the places the picture leaves for it: the lights that
 * travel, between the links and the agents; the work of each agent, around its box; the decisions of
 * each person, around their disc; the echoes of the mirroring, above everything; the way from a
 * worker to their peer, lit while they interact. The elements are the ones the page would otherwise
 * carry, in the same order. With motion or without, it shows the name of the node under the pointer.
 *
 * The story plays while its drawing is on screen and waits while it is not; it has no controls
 * (Clément Cazaud, 29 November 2026). Until this script has run, the story waits
 * (`data-story="off"` on the page), so that what it adds starts with the rest.
 */
import { agents, at, branch, curve, echoes, link, loopStyles, people, pulses, routeRun, routes, seconds, short, type Answer, type Moment } from '../data/peer-mirror.ts';

const SVG = 'http://www.w3.org/2000/svg';
const draw = (tag: string, attributes: Record<string, string>) => {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
};
const classes = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');
const once = (moment: Moment) => moment.once && 'is-once';
/** What a node does, on its left corner, in its own colour (Clément Cazaud, 1 December 2026): an agent's pencil while it
 * writes its draft; a person's word as it leaves them for the orchestrator, its equivalent for a person. */
const act = (node: Element, href: string, moment: Moment) => {
  node.append(draw('use', { class: 'peers__mark peers__mark--act is-write', href, style: `--at:${seconds(moment.at)}` }));
};
/** A reviewer's answer, on the right corner, an agent's or a person's: a thumb up, in green, or a thumb down, in red,
 * that shakes its head as a person's cross does. */
const verdict = (node: Element, id: string, reply: Answer) => {
  const mark = reply.down ? { class: 'peers__mark is-refuse', href: `#${id}-thumb-down` } : { class: 'peers__mark is-check', href: `#${id}-thumb-up` };
  node.append(draw('use', { class: mark.class, href: mark.href, style: `--at:${seconds(reply.at)}` }));
};

/** Adds what moves to the still picture; `id` prefixes the ids of the picture's definitions. */
const animate = (svg: SVGSVGElement, id: string) => {
  const style = draw('style', {});
  style.textContent = loopStyles;
  svg.prepend(style);

  // The way from a worker to their peer, by the agent coordinator, lit while they interact: the worker's link, in the
  // colours of the link, and the peer's branch.
  const ways = svg.querySelector('[data-peers-routes]');
  for (const r of routes) {
    const style = `--at:${seconds(r.at)};--run:${routeRun(r)}`;
    ways?.append(draw('path', { class: 'peers__route', style, d: link(r.x), stroke: `url(#${id}-link)` }));
    ways?.append(draw('path', { class: 'peers__route peers__route--branch', style, d: curve(branch(r.x, true)) }));
  }

  // What travels: work passed by hand and a person's word (the people's ink), a draft (sand), the agents' work (teal).
  const lights = svg.querySelector('[data-peers-lights]');
  for (const p of pulses) {
    lights?.append(draw('path', { class: classes('peers__pulse', `is-${p.kind}`, p.once && 'is-once'), style: `--at:${seconds(p.at)};--dash:${short(p.dash)};--run:${p.run}`, d: p.d, pathLength: '1' }));
  }

  // The AI agents: a halo when they work, under the box; the turn of their work, over it.
  svg.querySelectorAll('[data-agent]').forEach((node, index) => {
    const box = node.querySelector('.peers__body');
    for (const moment of agents[index]?.work ?? []) {
      node.insertBefore(draw('circle', { class: classes('peers__halo peers__halo--work is-flash', once(moment)), r: '60', fill: `url(#${id}-halo)`, style: `--at:${seconds(moment.at)}` }), box);
    }
    for (const moment of agents[index]?.work ?? []) {
      node.append(draw('circle', { class: classes('peers__spin is-spin', once(moment)), r: '33', style: `--at:${seconds(moment.at)}` }));
    }
    // On its corners (Clément Cazaud, 1 December 2026): the pencil of the peer writing its draft, on the left; a
    // challenger's answer to the orchestrator, on the right.
    for (const moment of agents[index]?.writes ?? []) act(node, `#${id}-write`, moment);
    for (const reply of agents[index]?.answers ?? []) verdict(node, id, reply);
  });

  // The people: the ring a decision sends out, under the disc; the flash of the decision, and its tick, over it, or
  // its cross when it sends the work back; the flash of a neighbour asked to review the work, and their answer, a thumb;
  // their word as it leaves them for the orchestrator, on the left (Clément Cazaud, 1 December 2026).
  svg.querySelectorAll('[data-person]').forEach((node, index) => {
    const decisions = people[index]?.decisions ?? [];
    const reviews = people[index]?.reviews ?? [];
    for (const moment of people[index]?.says ?? []) act(node, `#${id}-say`, moment);
    for (const reply of people[index]?.answers ?? []) verdict(node, id, reply);
    const disc = node.querySelector('.peers__body');
    for (const moment of decisions.filter((decision) => !decision.once)) {
      node.insertBefore(draw('circle', { class: 'peers__ripple is-ripple', r: '31', style: `--at:${seconds(moment.at)}` }), disc);
    }
    for (const moment of [...decisions, ...reviews]) {
      node.append(draw('circle', { class: classes('peers__ring-flash is-flash', once(moment)), r: '31', style: `--at:${seconds(moment.at)}` }));
    }
    for (const moment of decisions) {
      const mark = moment.sentBack ? { class: 'peers__check is-refuse', href: `#${id}-sent-back` } : { class: 'peers__check is-check', href: `#${id}-tick` };
      node.append(draw('use', { class: classes(mark.class, once(moment)), href: mark.href, style: `--at:${seconds(moment.at + 0.08)}` }));
    }
  });

  // The mirroring: each person is echoed through the mirror, into an agent.
  for (const echo of echoes) {
    const group = draw('g', { transform: at(echo.x, echo.y, echo.scale) });
    group.append(draw('rect', { class: 'peers__echo', x: '-25', y: '-25', width: '50', height: '50', rx: '25', style: `--d:${seconds(echo.at)};--seconds:${seconds(echo.seconds)};--travel:${Math.round(echo.travel)}px` }));
    svg.append(group);
  }
};

/** The name of the node under the pointer, over it; with a touch, for a moment. */
const name = (figure: HTMLElement, svg: SVGSVGElement) => {
  const tip = figure.querySelector<HTMLElement>('[data-peers-tip]');
  if (!tip) return;
  let timer = 0;
  const hide = () => { tip.hidden = true; };
  svg.addEventListener('pointerover', (event) => {
    const node = (event.target as Element).closest<SVGGElement>('[data-name]');
    const body = node?.querySelector('.peers__body') ?? node;
    if (!node || !body) return;
    tip.textContent = node.dataset.name ?? '';
    tip.hidden = false;
    const box = figure.getBoundingClientRect();
    const target = body.getBoundingClientRect();
    const left = target.left + target.width / 2 - box.left - tip.offsetWidth / 2;
    const above = target.top - box.top - tip.offsetHeight - 6;
    tip.style.left = `${Math.max(0, Math.min(left, box.width - tip.offsetWidth))}px`;
    tip.style.top = `${above >= 0 ? above : target.bottom - box.top + 6}px`;
    clearTimeout(timer);
    if (event.pointerType === 'touch') timer = window.setTimeout(hide, 2000);
  });
  svg.addEventListener('pointerout', (event) => {
    if (event.pointerType !== 'touch' && !(event.relatedTarget as Element | null)?.closest?.('[data-name]')) hide();
  });
};

const moving = window.matchMedia('(prefers-reduced-motion: no-preference)');
document.querySelectorAll<HTMLElement>('[data-peers]').forEach((figure) => {
  // The words around the drawing play with it: the state is written on the story they share.
  const story = figure.closest<HTMLElement>('[data-story]') ?? figure;
  const svg = figure.querySelector<SVGSVGElement>('svg');
  if (svg && moving.matches) animate(svg, figure.dataset.peers || 'peers');
  if (svg) name(figure, svg);
  let visible = !('IntersectionObserver' in window);
  const show = () => { story.dataset.story = visible ? 'on' : 'off'; };
  show();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      show();
    }, { threshold: [0, 0.15] }).observe(figure);
  }
});
