/**
 * The model of the home page's hero drawing (src/components/PeerMirror.astro, which tells its
 * story): its geometry, and when each sign appears, travels or happens, in seconds of the story
 * (src/data/hero-story.ts) or of its loop.
 *
 * Two readers. The component draws what stays: the two organizations, their two teams, their charts,
 * the value chain of the workers from its cross to its check, the line between the leads, and the
 * links of each person, the lead first, to their team's orchestrator; that is the still picture, the one shown with
 * reduced motion. Its script (src/scripts/peer-mirror.ts) adds what moves, where motion is
 * accepted: the lights that travel, the work of the agents, the decisions of the people, the
 * echoes that build the agents. Some two hundred elements are so written by the browser rather than carried by the
 * page, which keeps the home page within its weight budget.
 */
import { heroStory } from './hero-story.ts';

/* ---- geometry, in units of the drawing ------------------------------------------------- */
/** As wide as the part of it every screen shows: nothing is cut on its sides (Clément Cazaud, 29 November 2026). */
export const WIDTH = 760;
export const HEIGHT = 500;
/** The line between the people, above, and the agents, below. Not a mirror (Clément Cazaud, 29 November 2026): the
 * agentic organization is a hierarchy as the human one is, each team's orchestrator on top. */
export const MIRROR = 250;
export const CENTRE = WIDTH / 2;
const LEAD_Y = 44;
export const ROW_Y = 164;
/** The orchestrators, just under the line, and their agents under them: the same charts as the people's, the same way up. */
const ORCHESTRATOR_Y = 336;
const AGENT_Y = 456;
const DOWN = ORCHESTRATOR_Y - LEAD_Y;
/** The workers, people and agents, are drawn smaller than their node's 50 units; the leads and the orchestrators
 * larger than the workers. */
const NODE_SCALE = 0.85;
const LEAD_SCALE = 0.95;
/** The value chain of the workers, end to end across the two teams (Clément Cazaud, 29 November 2026): it starts at a
 * cross, what is to be done, and ends at a check, what is done. */
export const CROSS = 36;
export const CHECK = WIDTH - 36;
/** Two teams (Clément Cazaud, 29 November 2026), each a lead and four workers above the line, an orchestrator and
 * four agents below it. The eight workers are spread evenly over the width, the teams side by side; each lead is in
 * the middle of its workers. */
export interface Team { lead: number; members: number[] }
const STEP = 80;
const FIRST = (WIDTH - 7 * STEP) / 2;
export const columns = Array.from({ length: 8 }, (_, i) => FIRST + i * STEP);
export const teams: Team[] = [columns.slice(0, 4), columns.slice(4)].map((members) => ({ lead: (members[0] + members[3]) / 2, members }));
const teamOf = (x: number) => teams.find((team) => team.members.includes(x))!;

type Point = [number, number];
/** A branch of a team's chart, from its lead to a person; `below`, from its orchestrator to an agent. */
const BRANCH = { from: 76, to: ROW_Y - 29 };
export const branch = (x: number, below = false): Point[] => {
  const { lead } = teamOf(x);
  const from = x < lead ? lead - 11 : lead + 11;
  const middle = (BRANCH.from + BRANCH.to) / 2;
  const points: Point[] = [[from, BRANCH.from], [from, middle], [x, middle], [x, BRANCH.to]];
  return below ? points.map(([px, py]) => [px, py + DOWN]) : points;
};
export const curve = (p: Point[]) => `M${p[0].join(' ')}C${p.slice(1).map((point) => point.join(' ')).join(' ')}`;
const curveLength = (p: Point[]) => {
  let length = 0;
  let previous = p[0];
  for (let i = 1; i <= 48; i++) {
    const t = i / 48;
    const u = 1 - t;
    const at = [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]) as Point;
    length += Math.hypot(at[0] - previous[0], at[1] - previous[1]);
    previous = at;
  }
  return length;
};
/** From a person down to their team's orchestrator, across the line: not to their agent directly. */
export const LINK = { from: ROW_Y + 28, to: ORCHESTRATOR_Y - 30 };
const linkCurve = (x: number): Point[] => {
  const { lead } = teamOf(x);
  const end = lead + (x - lead) * 0.08;
  return [[x, LINK.from], [x, MIRROR], [end, MIRROR + 20], [end, LINK.to]];
};
export const link = (x: number) => curve(linkCurve(x));
/** From a lead down to their team's orchestrator: one orchestrator for the other, at the scope of the team. */
const SPINE = { from: 78, to: ORCHESTRATOR_Y - 30 };
export const spine = (team: Team) => `M${team.lead} ${SPINE.from}V${SPINE.to}`;
/** The two leads talk to each other (Clément Cazaud, 29 November 2026). */
const LEAD_GAP = 32;
export const leadLine = `M${teams[0].lead + LEAD_GAP} ${LEAD_Y}H${teams[1].lead - LEAD_GAP}`;
/** The value chain: from the cross to the first worker, from each worker to the next, the fourth to the fifth across
 * the teams, and from the last to the check. The agents have no such line: they never talk to one another, only to
 * their orchestrator (Clément Cazaud, 29 November 2026). */
const RAIL_GAP = 29;
const MARK_GAP = 18;
const gap = (x: number) => (x === CROSS || x === CHECK ? MARK_GAP : RAIL_GAP);
export const rail = (from: number, to: number) => `M${from + gap(from)} ${ROW_Y}H${to - gap(to)}`;
const chain = [CROSS, ...columns, CHECK];
export const rails = chain.slice(0, -1).map((x, i) => [x, chain[i + 1]] as [number, number]);

/** A line something can travel along, with its length, which sizes what travels. */
interface Wire { d: string; length: number }
const wire = {
  spine: (team: Team): Wire => ({ d: spine(team), length: SPINE.to - SPINE.from }),
  leads: { d: leadLine, length: teams[1].lead - teams[0].lead - 2 * LEAD_GAP } as Wire,
  link: (x: number): Wire => ({ d: link(x), length: curveLength(linkCurve(x)) }),
  branch: (x: number, below = false): Wire => ({ d: curve(branch(x, below)), length: curveLength(branch(x, below)) }),
  rail: (from: number, to: number): Wire => ({ d: rail(from, to), length: to - from - gap(from) - gap(to) }),
};

/* ---- the story, played once: when each sign appears, in seconds ------------------------- */
const fromCentre = (x: number) => Math.round(Math.abs(x - CENTRE) / 100 + 0.5);
const { organization, mirror, supervise } = heroStory;
export const appear = {
  lead: organization.people,
  branches: organization.people + 0.3,
  person: (x: number) => organization.people + 0.5 + fromCentre(x) * 0.1,
  handRail: organization.people + 0.9,
  mirror: mirror.line,
  echo: (x: number) => mirror.echoes + columns.indexOf(x) * 0.08,
  leadEcho: mirror.echoes,
  agent: (x: number) => mirror.agents + columns.indexOf(x) * 0.08,
  orchestrator: mirror.agents + 0.4,
  below: mirror.agents + 0.7,
  /** Each person's link to the orchestrator of their peer's workflows, drawn down to it once it is there, the leads'
   * first, then the workers', as their agents' chart is drawn (Clément Cazaud, 1 December 2026: the links showed before
   * the agents, which looked broken). */
  leadLink: mirror.agents + 0.55,
  link: (x: number) => mirror.agents + 0.7 + columns.indexOf(x) * 0.05,
  ring: (x: number) => supervise.rings + 0.07 + columns.indexOf(x) * 0.05,
  leadRing: supervise.rings,
};
/** When the loop starts. */
export const INTRO = supervise.work;

/* ---- what travels: a light along a line -------------------------------------------------
   `hand`: work passed by hand, before; `word`: a person's intent, brief or decision;
   `draft`: an agent's draft, on its way to its person; `work`: the work, from an orchestrator to an agent.
   A light plays once, at a time of the story, or in every loop, at a time of the loop. */
export interface Pulse { kind: 'hand' | 'word' | 'draft' | 'work'; d: string; dash: number; at: number; run: string; once: boolean }
export const pulses: Pulse[] = [];
/** What travels is an artefact, which swells the line where it passes (Clément Cazaud, 29 November 2026): a short,
 * thick bead, this long in units of the drawing before its round ends. */
const ARTEFACT = 9;
const pulse = (kind: Pulse['kind'], line: Wire, at: number, seconds: number, { back = false, once = false } = {}) =>
  pulses.push({ kind, d: line.d, dash: Math.min(1, Math.round((ARTEFACT / line.length) * 1000) / 1000), at, run: `peers-${back ? 'b' : 'a'}${Math.round(seconds * 100)}`, once });
/** The way from a worker to their peer, by their team's agent coordinator (the orchestrator), lit from the moment the
 * worker's word leaves them until the work is back with them (Clément Cazaud, 29 November 2026): the worker's link and
 * the peer's branch. */
export interface Route { x: number; at: number; until: number }
export const routes: Route[] = [];
const route = (x: number, at: number, until: number) => routes.push({ x, at, until });
/** What happens on a node: at a time of the loop, or once, at a time of the story; a person's decision can send
 * the work back rather than approve it. */
export interface Moment { at: number; once?: boolean; sentBack?: boolean }

/* ---- 1. the organization alone: the work passes from hand to hand, from the cross to the check ---- */
const HAND = 0.3;
rails.forEach(([from, to], i) => pulse('hand', wire.rail(from, to), organization.handOffs + i * HAND, HAND, { once: true }));

/* ---- one turn of a worker and their peer (Clément Cazaud, 29 November 2026) -------------
   A worker works with the orchestrator of the workflows their peer is in, their team's, which answers only a person
   who has messaged it. The orchestrator hands the work to the peer, and takes its draft back; it has the agent before
   the peer in the team challenge it, and takes its challenge back, then the agent after it, the same way, where there
   is one, never an agent of the other team (Clément Cazaud, 1 December 2026: "human worker n, orchestrator agent,
   worker agent n, orchestrator agent, worker agent n-1, orchestrator agent, worker agent n+1; isolated in each team");
   then it returns the whole to the worker. Each challenger answers the orchestrator with a thumb up or a thumb down
   (the same day: "thumb up or thumb down as return to the coordinator; if thumb down, the coordinator resends to the
   initial worker, and redoes the cycle; the same cycle principle as the human gate"): on a thumb down the orchestrator
   hands the work to the peer again, takes its new draft back, and the challenges start over. The agents never talk to one another: everything below passes by the orchestrator. Before deciding, the
   worker reviews the work with their first neighbours on the value chain, the worker before them and the worker after
   them (Clément Cazaud, 29 November 2026): the work goes to each, and a thumb up or a thumb down comes back (1 December
   2026: "the human reviewer also thumb up or down"). When the worker decides, the
   orchestrator calls the next peer, while the worker hands over to the next worker. Times from the turn's start; how
   long each light takes. */
const TURN = { work: 0.4, draft: 0.75, ask: 1.15, challenge: 1.55, challenges: 1.85, submit: 2.25, review: 2.85, reply: 3.25, decide: 3.65, decision: 3.8, length: 4.3 };
const PACE = { branch: 0.4, spine: 1, link: 0.55, decision: 0.45, handOver: 0.4, leads: 0.8, review: 0.3 };
/** The first neighbours of a worker on the value chain: the cross and the check are not people. */
const neighboursOf = (x: number) => [columns[columns.indexOf(x) - 1], columns[columns.indexOf(x) + 1]].filter((n) => n !== undefined);
const reviews = new Map<number, Moment[]>(columns.map((x) => [x, []]));
/** A reviewer's answer to the worker, a thumb up or a thumb down, as a challenger's to the orchestrator. */
const replies = new Map<number, Answer[]>(columns.map((x) => [x, []]));
/** The agents who challenge a peer's work, one after the other: the one before it in its team, then the one after it,
 * where there is one; never an agent of the other team. */
const challengersOf = (x: number) => {
  const { members } = teamOf(x);
  const i = members.indexOf(x);
  return [members[i - 1], members[i + 1]].filter((m) => m !== undefined);
};
/** One round of a challenge, from the orchestrator's ask to the challenge back with it. */
const ROUND = TURN.challenges + PACE.branch - TURN.ask;
/** The challenger who turns a peer's first draft down, by its round, once in each team in every loop: the agent after
 * the second peer, the agent before the seventh. */
const TURNED_DOWN = new Map<number, number>([[columns[1], 1], [columns[6], 0]]);
/** The passes of a turn, by the number of challenges each holds: one, or two when a challenger turns the first draft
 * down, the first pass stopping at that challenge. */
const passesOf = (x: number) => {
  const down = TURNED_DOWN.get(x);
  return down === undefined ? [challengersOf(x).length] : [down + 1, challengersOf(x).length];
};
/** How much longer a turn is than one with a single challenge: a round for each challenge more, a pass for each draft
 * turned down. */
const lateOf = (x: number) => passesOf(x).reduce((sum, rounds) => sum + TURN.ask + rounds * ROUND, 0) - TURN.submit;
/** A reviewer's answer, an agent's or a person's, by the moment it leaves them: a thumb up, or a thumb down. */
export interface Answer { at: number; down: boolean }
const answers = new Map<number, Answer[]>(columns.map((x) => [x, []]));
/** A peer at work again, after a thumb down. */
const reworks = new Map<number, Moment[]>(columns.map((x) => [x, []]));
const challenges = new Map<number, Moment[]>(columns.map((x) => [x, []]));
/** Sometimes the worker sends their peer's work back rather than approving it (Clément Cazaud, 29 November 2026):
 * the framework does its job at run time. The third worker and the sixth, one in each team, in every loop, each after a
 * reviewer's thumb down (1 December 2026): the worker after the third, the worker before the sixth. */
const SENT_BACK = new Map<number, number>([[columns[2], columns[3]], [columns[5], columns[4]]]);
const sentBack = (x: number) => SENT_BACK.has(x);
/** Sent back: the worker's word goes down to the orchestrator, which hands the work to the peer again, takes its new
 * draft back and returns it to the worker, who decides again. Times from the decision that sent it back; the last is
 * how much longer the turn is. */
const REDO = { word: 0.15, work: 0.65, draft: 1.4, submit: 1.9, decide: 2.55 };
const redoes = new Map<number, Moment[]>(columns.map((x) => [x, []]));
const orchestratorRedo: Moment[][] = teams.map(() => []);
const redo = (x: number, at: number) => {
  pulse('word', wire.link(x), at + REDO.word, PACE.decision);
  pulse('work', wire.branch(x, true), at + REDO.work, PACE.branch);
  pulse('draft', wire.branch(x, true), at + REDO.draft, PACE.branch, { back: true });
  pulse('draft', wire.link(x), at + REDO.submit, PACE.link, { back: true });
  redoes.get(x)!.push({ at: at + REDO.work + PACE.branch });
  route(x, at + REDO.word, at + REDO.submit + PACE.link);
  orchestratorRedo[teams.indexOf(teamOf(x))].push({ at: at + REDO.word + PACE.decision }, { at: at + REDO.draft + PACE.branch });
};
const extraOf = (x: number) => (sentBack(x) ? REDO.decide : 0);
/** One turn; what the orchestrator receives, by the moment it arrives, is returned for its node. */
const turn = (x: number, start: number) => {
  const late = lateOf(x);
  const challengers = challengersOf(x);
  const passes = passesOf(x);
  const received: Moment[] = [];
  let pass = start;
  passes.forEach((rounds, p) => {
    pulse('work', wire.branch(x, true), pass, PACE.branch);
    if (p > 0) reworks.get(x)!.push({ at: pass + TURN.work });
    pulse('draft', wire.branch(x, true), pass + TURN.draft, PACE.branch, { back: true });
    received.push({ at: pass + TURN.draft + PACE.branch });
    for (let k = 0; k < rounds; k += 1) {
      const n = challengers[k];
      const round = k * ROUND;
      // The last challenge of a pass that is not the last is the one turned down: back in the sand of what is not done.
      const down = p < passes.length - 1 && k === rounds - 1;
      challenges.get(n)!.push({ at: pass + TURN.challenge + round });
      pulse('draft', wire.branch(n, true), pass + TURN.ask + round, PACE.branch);
      pulse(down ? 'draft' : 'work', wire.branch(n, true), pass + TURN.challenges + round, PACE.branch, { back: true });
      answers.get(n)!.push({ at: pass + TURN.challenges + round, down });
      received.push({ at: pass + TURN.challenges + round + PACE.branch });
    }
    pass += TURN.ask + rounds * ROUND;
  });
  pulse('draft', wire.link(x), start + TURN.submit + late, PACE.link, { back: true });
  for (const n of neighboursOf(x)) {
    const after = n > x;
    const line = after ? wire.rail(x, n) : wire.rail(n, x);
    pulse('draft', line, start + TURN.review + late, PACE.review, { back: !after });
    reviews.get(n)!.push({ at: start + TURN.review + late + PACE.review });
    pulse('word', line, start + TURN.reply + late, PACE.review, { back: after });
    replies.get(n)!.push({ at: start + TURN.reply + late, down: SENT_BACK.get(x) === n });
  }
  if (sentBack(x)) redo(x, start + TURN.decide + late);
  pulse('word', wire.link(x), start + TURN.decision + late + extraOf(x), PACE.decision);
  return received;
};

/* ---- 3. Run: each person receives the ring of a supervisor, then the work starts, in the loop below. No exchange
   of every worker with their peer all together before it (Clément Cazaud, 29 November 2026). */

/* ---- 4. the work, in a loop: one value chain, end to end, across the two teams -----------
   The orchestrator never messages a person who has not messaged it first (Clément Cazaud, 29 November 2026). The
   first lead tells the second, and each lead asks their orchestrator. The work enters the chain at the cross; the
   first worker sends their peer a word by the orchestrator. Then each worker and their peer in turn; a worker who
   receives the hand-over, the fifth from the fourth across the teams, sends their own word to their orchestrator,
   which only then can return their peer's work to them. The last worker of each team reports to its lead, and its
   orchestrator returns the result to the lead, who asked it, and decides; the last worker's hand-over reaches the
   check, and the second lead tells the first. */
const TALK = 0.3;
const ENTER = 0.5;
const FIRST_WORD = ENTER + PACE.handOver;
const DISPATCH = FIRST_WORD + PACE.decision + 0.1;
const turnOf = (x: number) => DISPATCH + columns.slice(0, columns.indexOf(x)).reduce((sum, y) => sum + TURN.length + lateOf(y) + extraOf(y), 0);
/** When a worker decides, and when their decision leaves: later when they sent the work back first. */
const decideOf = (x: number) => turnOf(x) + TURN.decide + lateOf(x) + extraOf(x);
const decisionOf = (x: number) => turnOf(x) + TURN.decision + lateOf(x) + extraOf(x);
/** When a worker, handed over to, sends their own word to the orchestrator. */
const wordOf = (x: number) => decisionOf(columns[columns.indexOf(x) - 1]) + PACE.handOver;
const orchestratorWork: Moment[][] = teams.map(() => []);
const leadDecision: number[] = [];
pulse('word', wire.leads, TALK, PACE.leads);
pulse('word', wire.spine(teams[0]), TALK, PACE.spine);
pulse('word', wire.spine(teams[1]), TALK + PACE.leads, PACE.spine);
/** When each lead's word leaves them for their orchestrator. */
const leadWords = [TALK, TALK + PACE.leads];
orchestratorWork[0].push({ at: TALK + PACE.spine });
orchestratorWork[1].push({ at: TALK + PACE.leads + PACE.spine });
pulse('word', wire.rail(CROSS, columns[0]), ENTER, PACE.handOver);
pulse('word', wire.link(columns[0]), FIRST_WORD, PACE.decision);
orchestratorWork[0].push({ at: FIRST_WORD + PACE.decision });
columns.forEach((x, i) => {
  const work = orchestratorWork[teams.indexOf(teamOf(x))];
  const received = turn(x, turnOf(x));
  route(x, i === 0 ? FIRST_WORD : wordOf(x), turnOf(x) + TURN.submit + lateOf(x) + PACE.link);
  work.push(...received, { at: decisionOf(x) + PACE.decision });
  const next = columns[i + 1] ?? CHECK;
  pulse('word', wire.rail(x, next), decisionOf(x), PACE.handOver);
  if (next === CHECK) return;
  pulse('word', wire.link(next), wordOf(next), PACE.decision);
  orchestratorWork[teams.indexOf(teamOf(next))].push({ at: wordOf(next) + PACE.decision });
});
teams.forEach((team, t) => {
  const last = team.members[team.members.length - 1];
  pulse('word', wire.branch(last), decisionOf(last), 0.7, { back: true });
  const resultAt = decisionOf(last) + PACE.decision + 0.2;
  pulse('draft', wire.spine(team), resultAt, PACE.spine, { back: true });
  leadDecision.push(resultAt + PACE.spine + 0.15);
});
/** The check lights up when the last hand-over reaches it; then the second lead tells the first. */
export const done = decisionOf(columns[columns.length - 1]) + PACE.handOver;
pulse('word', wire.leads, leadDecision[1] + 0.2, PACE.leads, { back: true });
export const LOOP = Math.ceil(leadDecision[1] + 0.2 + PACE.leads + 0.8);
/** The cross lights up as the work enters the chain. */
export const start = ENTER;

/** Each person, with their decisions, the reviews they are asked for and their answers, and when their word leaves them
 * for the orchestrator: their intent, a worker's as their turn begins, a lead's as the loop does (Clément Cazaud,
 * 1 December 2026: the equivalent of the agent's pencil for a person). */
export const people: { x: number; y: number; name: string; scale: number; appear: number; ring: number; says: Moment[]; decisions: Moment[]; reviews: Moment[]; answers: Answer[] }[] = [
  ...teams.map((team, t) => ({ x: team.lead, y: LEAD_Y, name: 'Human coordinator', scale: LEAD_SCALE, appear: appear.lead, ring: appear.leadRing, says: [{ at: leadWords[t] }], decisions: [{ at: leadDecision[t] }], reviews: [], answers: [] })),
  ...columns.map((x, i) => ({ x, y: ROW_Y, name: 'Human worker', scale: NODE_SCALE, appear: appear.person(x), ring: appear.ring(x), says: [{ at: i === 0 ? FIRST_WORD : wordOf(x) }], reviews: reviews.get(x)!, answers: replies.get(x)!, decisions: sentBack(x)
    ? [{ at: turnOf(x) + TURN.decide + lateOf(x), sentBack: true }, { at: decideOf(x) }]
    : [{ at: decideOf(x) }] })),
];
export const agents: { x: number; y: number; name: string; scale: number; appear: number; phase: number; work: Moment[]; writes: Moment[]; answers: Answer[] }[] = [
  ...teams.map((team, t) => ({ x: team.lead, y: ORCHESTRATOR_Y, name: 'Orchestrator agent', scale: LEAD_SCALE, appear: appear.orchestrator, phase: t, work: [...orchestratorWork[t], ...orchestratorRedo[t]], writes: [], answers: [] })),
  ...columns.map((x, i) => ({
    x, y: AGENT_Y, name: 'Agent worker', scale: NODE_SCALE, appear: appear.agent(x), phase: i + 2,
    work: [{ at: turnOf(x) + TURN.work }, ...challenges.get(x)!, ...redoes.get(x)!, ...reworks.get(x)!],
    // The peer writing its draft: the first, again after a thumb down, again when its person sends the work back.
    writes: [{ at: turnOf(x) + TURN.work }, ...reworks.get(x)!, ...redoes.get(x)!],
    answers: answers.get(x)!,
  })),
];
/** Build: each person is echoed down into an agent, and each lead into their team's orchestrator. */
export const echoes = [
  ...teams.map((team) => ({ x: team.lead, y: LEAD_Y, scale: LEAD_SCALE, at: appear.leadEcho, seconds: 1.35, travel: DOWN / LEAD_SCALE })),
  ...columns.map((x) => ({ x, y: ROW_Y, scale: NODE_SCALE, at: appear.echo(x), seconds: 1.2, travel: (AGENT_Y - ROW_Y) / NODE_SCALE })),
];

/* ---- the keyframes of what travels and what happens, generated from times in seconds ----
   Each sign plays its part at the start of its own loop, then stays invisible: its last keyframe
   sets `opacity: 0`, which is also its style at rest, so nothing needs saying until 100%. */
type Frame = [seconds: number, declarations: string, easing?: string];
const percent = (seconds: number) => `${Math.round((seconds / LOOP) * 100000) / 1000}%`;
const keyframes = (name: string, frames: Frame[]) =>
  `@keyframes ${name}{${frames.map(([seconds, declarations, easing]) => `${percent(seconds)}{${declarations}${easing ? `;animation-timing-function:${easing}` : ''}}`).join('')}}`;
/** A light glides along its line (the easing is on `.peers__pulse`), then goes out. */
const travel = (name: string, seconds: number, from: string, to: string) => keyframes(name, [
  [0, `opacity:1;stroke-dashoffset:${from}`],
  [seconds, `opacity:1;stroke-dashoffset:${to}`],
  [seconds + 0.02, 'opacity:0'],
]);
/** The keyframes' name of a route: how long it stays lit, in hundredths of a second. */
export const routeRun = (r: Route) => `peers-route${Math.round((r.until - r.at) * 100)}`;
export const loopStyles = [
  // A node lights up, then fades.
  keyframes('peers-flash', [[0, 'opacity:0', 'ease-out'], [0.2, 'opacity:1', 'ease-in'], [1.15, 'opacity:0']]),
  // A decision: a ring leaves the person.
  keyframes('peers-ripple', [[0, 'opacity:.85;transform:scale(1)', 'ease-out'], [1.3, 'opacity:0;transform:scale(1.65)']]),
  // A decision that sends the work back: a cross, which shakes its head, and goes before the new draft comes back.
  keyframes('peers-refuse', [[0, 'opacity:0;transform:scale(.3)', 'ease-out'], [0.26, 'opacity:1;transform:scale(1.2)'], [0.44, 'opacity:1;transform:scale(1)'], [0.56, 'transform:translateX(-2.5px)'], [0.68, 'transform:translateX(2.5px)'], [0.8, 'transform:translateX(0)'], [1.6, 'opacity:1'], [2, 'opacity:0']]),
  // The pencil of an agent writing: in, held while it writes, out.
  keyframes('peers-write', [[0, 'opacity:0;transform:scale(.3)', 'ease-out'], [0.22, 'opacity:1;transform:scale(1.15)'], [0.38, 'opacity:1;transform:scale(1)'], [1.1, 'opacity:1'], [1.5, 'opacity:0']]),
  // The tick of a decision.
  keyframes('peers-check', [[0, 'opacity:0;transform:scale(.3)', 'ease-out'], [0.26, 'opacity:1;transform:scale(1.2)'], [0.44, 'opacity:1;transform:scale(1)'], [2.1, 'opacity:1'], [2.6, 'opacity:0']]),
  // An agent at work.
  keyframes('peers-spin', [[0, 'opacity:0;transform:rotate(0deg)'], [0.15, 'opacity:1'], [0.8, 'opacity:1'], [0.95, 'opacity:0;transform:rotate(380deg)']]),
  // A route lit while a worker's interaction with their peer is under way, one keyframe set per duration in use.
  ...[...new Set(routes.map((r) => routeRun(r)))].map((run) => {
    const lit = Number(run.slice("peers-route".length)) / 100;
    return keyframes(run, [[0, 'opacity:0', 'ease-out'], [0.25, 'opacity:1'], [lit, 'opacity:1', 'ease-in'], [lit + 0.4, 'opacity:0']]);
  }),
  // A light along a line (`a`) or against it (`b`), one keyframe set per duration in use, in hundredths of a second.
  ...[...new Set(pulses.map((p) => p.run))].map((run) => {
    const seconds = Number(run.slice(7)) / 100;
    return run[6] === 'b' ? travel(run, seconds, '-1', 'var(--dash)') : travel(run, seconds, 'var(--dash)', '-1');
  }),
].join('');

/** A number as CSS writes it shortest: no leading zero. */
export const short = (value: number) => String(Math.round(value * 1000) / 1000).replace(/^0\./, '.');
export const seconds = (value: number) => `${short(value)}s`;
export const at = (x: number, y: number, scale = 1) => `translate(${x} ${y})${scale === 1 ? '' : ` scale(${scale})`}`;
