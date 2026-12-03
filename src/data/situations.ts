/**
 * situations.ts — where an organization starts its agentic transformation, A, B and C, shown in "The paths" on the home
 * page, each entering the path at one of its stages: the visitor selects their path from their starting point (Clément
 * Cazaud, the night of 2 December 2026, when the section was "The situations" for an hour, then "The paths" again). Each
 * card leads to the guide only, the page of the stage it enters at; its second button, "Take it with Poesis", was removed
 * the same night: each stage page leads to the offer of Poesis at its stage.
 *
 * Later that night (Clément Cazaud): a card stays a situation, "Situation A", but its title says the transformation it
 * leads to, the path that follows from its starting point ("a link between the title of these cards and the concept of
 * transformation"); its name since 28 November 2026 says, under it, what it does. Where it starts is marked by a pin,
 * as on a map, not by a flag, which marks a finish.
 *
 * Clément Cazaud, 2 December 2026, the night: the paths were starting points, not paths ("links from one path to
 * another make no sense": the guide of path C sent its reader to path B to learn what an organization is made of, then
 * to path A to install it). They are situations, distinct starting points; the path is the agentic transformation, its
 * stages Design, Pilot and Scale (src/data/services.ts), not the same for every organization (he corrected it the same
 * night: where it enters them and what each holds depend on its situation), each a page of the SAF
 * documentation that leads to the next (src/content/docs/saf/agentic-transformation/design.md, pilot.md, scale.md). A
 * situation enters the path earlier or later: C and B at the design, A at the pilot. A page sums the path up
 * (agentic-transformation/README.md), for reading only: no situation leads to it. Since 3 December 2026 a Discovery
 * comes first, the same stage in every situation (Clément Cazaud: "we miss a discovery phase"): its needs, its
 * objectives, its scope and the success criteria of its pilot; a situation's entry is the stage it calls for after it. The lifecycle of each scope, build, integrate and run, keeps its own pages.
 * Until then each path had a guide of its own (src/content/docs/saf/path-*.md, 29 November to 2 December 2026, and a
 * page of its own before that, /path-a-install-ready-made/ and the like, never published: their addresses forward no
 * more since 3 December 2026).
 *
 * Decided by Clément Cazaud, 28 November 2026: a decision tree of two layers.
 *
 *   1. What you do with an agentic organization: adopt a ready-made one, or generate a new one.
 *   2. How your human organization is defined: explicitly (written down: procedures, templates, role
 *      descriptions) or implicitly (in people's heads and habits).
 *
 * Its edges were the paths, now the situations: A, adopt a ready-made organization as it is (no second choice); B,
 * generate a new one from the explicit definition; C, generate a new one from the implicit definition. Adapting a
 * ready-made organization, to an explicit or an implicit organization (paths B and D for a few hours),
 * was dropped the same day, and the paths lettered again.
 *
 * Every path can be taken with the community, free, or with Poesis (src/data/services.ts; Clément Cazaud, 2 December
 * 2026): the offers of Poesis at the stages of a transformation, Design, Pilot, Scale, each scope through the lifecycle
 * of its agentic organization, Build, Integrate, Run (the same day: two dimensions, agnostic of the service offer); on
 * every path a pilot, its scaling and support; its design where an organization is generated, recommended where it
 * lives in people's heads:
 * path C, whose page says what Poesis architects bring ("our services include architects specialized in such agentic
 * transformations ... even if the organization is not obliged to"), your own architects able to take it with the
 * community. Until then Poesis services took every path but A. Path A starts from a ready-made organization, so it
 * needs one that covers the visitor's domain.
 *
 * Later the same day, Clément Cazaud named the paths as their cards say them, and dropped the situation each one
 * said it fits ("your way of working is close to a standard method", and the like), which "should not always be
 * the case to take that path": a path says what it does, never who it is for. Its page was cut down to that, its
 * facts and three steps of one sentence each ("way too verbose"); the detail is in the rest of the SAF documentation.
 *
 * This replaces the map of four paths with its sliders, its situation and its satisfaction scale
 * (23–27 November 2026), dropped with the path guide on 28 November 2026.
 */
import { serviceOrder, services, stages, type PhaseKey, type ServiceKey, type StageKey } from './services.ts';

export type SituationKey = 'A' | 'B' | 'C';
/** The first layer of the tree: what you do with an agentic organization. */
export type Move = 'adopt' | 'generate';
/** The second layer: how your human organization is defined. */
export type Definition = 'explicit' | 'implicit';

export interface Situation {
  key: SituationKey;
  move: Move;
  /** None for A: adopting a ready-made organization as it is does not depend on how yours is defined. */
  definition?: Definition;
  /** Its title, on its card, on the pages of the offers and in the documentation: the transformation from its starting
   * point (Clément Cazaud, 2 December 2026, late). */
  title: string;
  /** Its name (Clément Cazaud, 28 November 2026), what it does, said under its title. */
  name: string;
  /** How long building it takes, in a few words, on its card; the documentation says where the figure comes from. */
  time: string;
  /** The stage of the path it enters at, after the discovery, which every situation goes through first: the page of that
   * stage in the SAF documentation is where its guide starts. */
  entry: StageKey;
  /** What each stage of the transformation holds in this situation (src/data/services.ts), whoever leads it, the phases
   * of the lifecycle it goes through, or why it is not needed there. */
  stages: Record<StageKey, { says: string; needed: boolean; phases: PhaseKey[] }>;
  /** The offers of Poesis in this situation: what each does there; an offer it does not bring here is absent, and
   * `notNeeded` says why. */
  poesis: Partial<Record<ServiceKey, string>>;
  /** Why each offer Poesis does not bring in this situation is not needed. */
  notNeeded?: Partial<Record<ServiceKey, string>>;
  /** The offer recommended on it, if any. */
  recommended?: ServiceKey;
  /** Whether the situation starts from a ready-made organization, which must cover the visitor's domain. */
  readyMade: boolean;
}

/** The first layer, in the order a visitor reads it. */
export const moves: { key: Move; name: string }[] = [
  { key: 'adopt', name: 'Adopt ready-made' },
  { key: 'generate', name: 'Generate new agentic organization' },
];

/** The second layer: how the human organization is defined, and what that means. */
export const definitions: { key: Definition; name: string; hint: string }[] = [
  { key: 'explicit', name: 'Explicit definition', hint: 'Written down: procedures, templates, role descriptions.' },
  { key: 'implicit', name: 'Implicit definition', hint: 'In people’s heads and habits, much of it not written down.' },
];

/** The offers of Poesis in a situation, in the order of the stages, support last. */
export const phasesOn = (situation: Situation) => serviceOrder.filter((key) => key in situation.poesis);
/** Who can take it, said under its name (Clément Cazaud, 28 November 2026; since 2 December 2026, the offers of Poesis
 * in it, stage by stage): with the community, free; with Poesis, its offers in that situation. */
export const poesisOn = (situation: Situation) => {
  const offers = phasesOn(situation).map((key) => `${services[key].inSentence}${situation.recommended === key ? ' (recommended)' : ''}`);
  return offers.length > 1 ? `${offers.slice(0, -1).join(', ')} and ${offers.at(-1)}` : offers[0];
};
/** The whole line, in words. */
export const whoCanTake = (situation: Situation) => `With the community, free; by Poesis, ${poesisOn(situation)}`;
/** The stage of the path a situation enters at, with the page of its guide. */
export const entryOf = (situation: Situation) => stages.find((stage) => stage.key === situation.entry)!;
/** The lifecycle of a scope where an organization is generated, and where it is ready-made. */
const generated: PhaseKey[] = ['build', 'integrate', 'run'];
const readyMade: PhaseKey[] = ['integrate', 'run'];
/** What premium support brings, in any situation. */
const support = 'Answers within an agreed response time; each new version taken in with you.';

export const situations: Situation[] = [
  {
    key: 'A',
    move: 'adopt',
    title: 'Transformation from a ready-made organization',
    name: 'Adopt ready-made',
    time: 'Nothing to build: ready-made',
    entry: 'pilot',
    stages: {
      discovery: { says: 'Your needs, context and objectives; one team, and a ready-made organization that covers your domain; the success criteria of its pilot.', needed: true, phases: [] },
      design: { says: 'Not needed: the ready-made organization comes designed.', needed: false, phases: [] },
      pilot: { says: 'One team runs the ready-made organization, judged against the criteria of the discovery.', needed: true, phases: readyMade },
      scale: { says: 'Team after team, each integrated and run.', needed: true, phases: readyMade },
    },
    poesis: {
      pilot: 'The ready-made organization on one team, by Poesis.',
      scale: 'Poesis integrates it team after team, with your tools and your models.',
      support,
    },
    notNeeded: { design: 'Not needed: it comes designed.' },
    readyMade: true,
  },
  {
    key: 'B',
    move: 'generate',
    definition: 'explicit',
    title: 'Transformation from your documentation',
    name: 'Generate new agentic organization from explicit definition',
    time: '15 to 30 days to build',
    entry: 'design',
    stages: {
      discovery: { says: 'Your needs, context and objectives; one scope your documentation covers; the success criteria of its pilot.', needed: true, phases: [] },
      design: { says: 'Gather the definition your documentation holds, and fill its gaps.', needed: true, phases: [] },
      pilot: { says: 'One scope, built from your documentation, judged against the criteria of the discovery.', needed: true, phases: generated },
      scale: { says: 'Scope after scope, other teams and organizations.', needed: true, phases: generated },
    },
    poesis: {
      design: 'Poesis reads your documentation with you, and fills its gaps.',
      pilot: 'One scope, by Poesis, judged against the criteria of its proposal.',
      scale: 'Poesis architects design, build and integrate each next scope with you.',
      support,
    },
    readyMade: false,
  },
  {
    key: 'C',
    move: 'generate',
    definition: 'implicit',
    title: 'Transformation from how your people work',
    name: 'Generate new agentic organization from implicit definition',
    time: '30 to 60 days to build',
    entry: 'design',
    stages: {
      discovery: { says: 'Your needs, context and objectives; one scope, and the people who do its work; the success criteria of its pilot.', needed: true, phases: [] },
      design: { says: 'Map how your people really work, and write it down as it is.', needed: true, phases: [] },
      pilot: { says: 'One scope, built from what was written down, judged against the criteria of the discovery.', needed: true, phases: generated },
      scale: { says: 'Scope after scope, other teams and organizations.', needed: true, phases: generated },
    },
    poesis: {
      design: 'Poesis architects map how your people really work, and write it down with them.',
      pilot: 'One scope, by Poesis, judged against the criteria of its proposal.',
      scale: 'Poesis architects design, build and integrate each next scope with you.',
      support,
    },
    recommended: 'design',
    readyMade: false,
  },
];

/** The situation at an edge of the tree. */
export const situationAt = (move: Move, definition?: Definition): Situation => situations.find((situation) => situation.move === move && (move === 'adopt' || situation.definition === definition))!;
