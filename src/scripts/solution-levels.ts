/**
 * solution-levels.ts — draws the solution of the home page around the adapter
 * (src/components/SolutionLevels.astro), in the plugin, with the agent runtime under it, and replays a request on
 * it. Clément Cazaud, 6 December 2026, of the three levels of the day before: « trop large, volumineux essaye plutot de
 * mettre l'org en horizontal avec le process harness, plus comme sur l'autre illustration dans cette page en capture,
 * avec au milieu l'adaptateur. Une illustration plus fine, élégante. Ne fait qu'apparaitre temporairement les nouveaux
 * statuts de fonctions. », « enleve l'idée des logs », « quand la commande est appellé, elle laisse place à ce qu'elle
 * fait puis enfin son statut, avent de se ré-afficher.... qq chose de plus compacte », and then « le workspace au
 * centre derrière l'adapter. rend les flows, comment ils se joignent, leur courbure, plus élégante comme sur la piece
 * jointe. l'adapteur au centre du cadre plugin.... enleve les boucle du process agent runtime... ». Of the drawing
 * that followed, the same day: « Très bien. Encore un peu de peaufinement... rend les points/nodes carrés. Rend les flow
 * de l'org agentique et du workspace de la même forme que ceux de l'agentic harness, et supprime le point de join avant
 * l'adapter. Enlève SAF en tant que prefix des 3 composants du plugin. Agent runtime et SAF as plugin: met les en
 * pastille sur le bord de leur cadre respectif, ce qui permettra de gagner de l'espace. les commandes du harness sont
 * auto descriptives, pas besoin de les alterner à l'interaction avec une description! seulement leur statut. » Then:
 * « enlève les labels adapter et artifact i/o. rend l'adapter carré aussi. les flows du worspace se rejoignent trop tard, ce qui enlève de la finesse aux courbes. renomme artifacts schemas & templates: artifact schemas. Enlève le (ACL) à la suite de Access Control List. Renomme reference framework: ref framework. »
 * And, that evening: « au bord du cadre de plugin, là ou ce trouve le carré "port" des flows entre le runtime et le plugin, intègre lui l'icone de la prise du carré au centre actuellement des flows du plugin. dans ce carré au centre, à la place de l'icone de prise, intègre lui l'icone de Poesis. Agrandit un peu le carré du port, pas trop, pas tant que celui du l'icone du logo Poesis »
 *
 * The markup places the names and, for each node, an empty mark; this script reads where the marks stand and draws
 * over them. Every node is a square, the adapter too; you, a diamond. Three fans leave the adapter, each from one side and
 * all of one shape, the curves of the graph he gave as the model (the drawing of the two processes, of 5 December 2026):
 * the lines of a fan leave the adapter as one line, and part. No point where they meet before it.
 * - At its left, what the organization declares: a line to each constituent.
 * - At its right, the calls: a line to each command.
 * - Over it, your context tools: a line to each. The line of the tool of the agent runtime reaches them behind the
 *   disc of the adapter.
 * - Under it, the agent runtime: a line from each of its hooks, and from its tool, up to the port on the edge of the
 *   plugin, a square with the plug on it, and from there one line up to the adapter.
 * - The agent runtime has its own line, from node to node, without its loops: where it goes back, it goes back along
 *   that line.
 *
 * The replay follows the adapter's table (saf-agentic-harness, def/adapter/github-copilot/spec.md, "Hook → boundary
 * binding"), the sequence of the harness (def/harness.sd.puml) and the outcomes of its functions (def/core/spec.md:
 * "The only status is the function's outcome"). Only the agent runtime moves by itself.
 * - It comes to a hook, which reaches the adapter. The adapter calls each command bound to that hook, in order: the
 *   command lights, and what it takes comes from the organization, along its lines; then, in the place of its name,
 *   its status, for a while; then its name again. Then the answer goes back down to the hook. Nothing is kept.
 * - It comes to its tool: a read comes back from a context tool; a write goes out to one, and stays there as staged
 *   until the harness has checked it, valid (kept) or reverted (the artifact before it is back).
 * - The hooks of a read call no command.
 * Three steps are replayed: the first hook by hook, with a read and a write reverted once; the next two faster. Then
 * the harness has no next step, the agent stops, and the result comes back to you.
 */
type Point = { x: number; y: number };
type Mark = Point & { r: number };
type Box = { l: number; t: number; r: number; b: number; w: number; h: number; cx: number; cy: number };
type Flow = { group: SVGGElement; route: SVGPathElement; pulse: SVGPathElement; length: number };
type Pace = { speed: number; least: number; most: number };
/** A call of a command by the adapter: its status, the outcome of its function; whether it refuses what the hook asks. */
type Call = { command: string; status: string; refused?: boolean };
type Write = { tool: string; resource: string };
/** One move of the agent runtime: the node it comes to; the tool the call is for; the commands the adapter calls there;
 * at its tool, the context tool it reads, or what it writes and where; after a write, what the harness made of it. */
type Beat = {
  gate: string;
  tool?: string;
  calls?: Call[];
  read?: string;
  write?: Write;
  settles?: { tool: string; kept: boolean };
  ask?: boolean;
  back?: boolean;
  quick?: boolean;
};
/** A command that has answered shows its status in the place of its name, for a while: whether it refuses. */
type Said = { refused: boolean };
/** What a context tool shows: its newest artifact; a write on its way, not yet checked. */
type Shelf = { kept: string; staged?: string; state: '' | 'new' | 'reverted' };
/** What is lit: by the replay, or under the pointer. */
type Lit = {
  commands: Set<string>;
  constituents: Set<string>;
  gates: Set<number>;
  /** The lines lit: from the adapter to a command, from a hook to the adapter. */
  called: Set<string>;
  risen: Set<number>;
  tools: Set<string>;
  adapter: boolean;
};

const SVG = 'http://www.w3.org/2000/svg';
const DASH = 10;
/** From the disc of the adapter to where the lines of a fan leave it, as on the model; how far along its way a line
 * keeps the direction it leaves in, and the one it arrives in. */
const LEAVE = 4;
const BEND = .58;
/** Your context tools stand closer to the adapter than the lists at its sides are long: their lines keep together from
 * the adapter longer, and part nearer the tools, so that they meet early, as the lines of the other fans do. */
const JOIN = [.85, .42] as const;
/** The plug, on the port where the agent runtime meets the plugin (it stood on the adapter until 6 December 2026), on a
 * square of 24; the port's side, by the adapter's; the plug's, by the port's. */
const PLUG = 'M12 2.5V7M6.5 16v-5a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v5zM9.5 16v5.5M14.5 16v5.5';
const PORT = .4;
const PLUGGED = .78;
/** How long the result stays with you as the replay ends, before it is replayed. */
const HOLD = 3200;
/** How long a write the harness reverted stays, marked so, before the artifact it replaced is back. */
const REVERTS = 720;

/** Where the agent runtime does not go on to its next node: back to the hook before the next tool call of its
 * subagent, or of its agent; from where its agent stops, back to you; and, when the harness has no next step, straight
 * on to where its agent stops. Each along its own line: its loops are not drawn. */
const WAYS = [
  { from: 'post-subcall', to: 'pre-subcall' },
  { from: 'post-call', to: 'pre-call' },
  { from: 'agent-stop', to: 'you' },
  { from: 'pre-call', to: 'agent-stop' },
];
/** What the steps write, in turn, and the tools of the agent runtime that read and write each context tool (as the
 * drawing of the home page wrote them until 6 December 2026). */
const WRITES: Write[] = [
  { tool: 'backlog', resource: 'https://acme.atlassian.net/PAY-151' },
  { tool: 'code', resource: 'file:///src/pay/guest-pay.ts' },
  { tool: 'backlog', resource: 'https://acme.atlassian.net/PAY-152' },
  { tool: 'code', resource: 'file:///src/pay/guest-pay.test.ts' },
];
const TOOLS: Record<string, { read: string; write?: string }> = {
  backlog: { read: 'getJiraIssue', write: 'createJiraIssue' },
  'reference-framework': { read: 'view' },
  code: { read: 'view', write: 'create' },
};

/** The moves of a request over a workflow of so many steps. */
const replayOf = (steps: number): Beat[] => {
  const ok = (command: string, status: string): Call => ({ command, status });
  const beats: Beat[] = [
    // You ask: the session of the orchestrator opens, then what the workflow declares for it is loaded.
    { gate: 'prompt-submitted', ask: true, calls: [ok('start-session', 'started')] },
    { gate: 'prompt-transformed', calls: [ok('resolve-workflow-instructions', 'resolved'), ok('resolve-workflow-skills', 'resolved')] },
  ];
  for (let step = 1; step <= steps; step += 1) {
    const write = WRITES[(step - 1) % WRITES.length];
    const tool = TOOLS[write.tool]?.write ?? 'create';
    const quick = step > 1;
    beats.push(
      // Two requests to the harness, which the hook runs itself and answers; then the tool that starts a subagent.
      { gate: 'pre-call', tool: 'bash', calls: [ok('resolve-step', 'step-resolution')], quick },
      { gate: 'pre-call', tool: 'bash', calls: [ok('resolve-step-model', 'resolved')], quick },
      { gate: 'pre-call', tool: 'task', calls: [ok('check-step-preconditions', 'pass')], quick },
      { gate: 'subagent-start', tool: 'task', calls: [ok('start-session', 'started'), ok('resolve-step-instructions', 'resolved'), ok('resolve-step-skills', 'resolved')], quick },
    );
    if (step === 1) {
      const read = 'reference-framework';
      const view = TOOLS[read].read;
      beats.push(
        // A read: its hooks call no command.
        { gate: 'pre-subcall', tool: view, calls: [] },
        { gate: 'tool', tool: view, read },
        { gate: 'post-subcall', tool: view, calls: [] },
        // A write the harness reverts.
        { gate: 'pre-subcall', tool, calls: [ok('check-step-authorization', 'allowed')] },
        { gate: 'tool', tool, write },
        { gate: 'post-subcall', tool, calls: [{ command: 'check-step-artifact', status: 'reverted', refused: true }], settles: { tool: write.tool, kept: false } },
      );
    }
    beats.push(
      { gate: 'pre-subcall', tool, calls: [ok('check-step-authorization', 'allowed')], quick },
      { gate: 'tool', tool, write, quick },
      { gate: 'post-subcall', tool, calls: [ok('check-step-artifact', 'valid')], settles: { tool: write.tool, kept: true }, quick },
      { gate: 'subagent-stop', tool: 'task', calls: [ok('end-session', 'ended')], quick },
      { gate: 'post-call', tool: 'task', calls: [ok('check-step-postconditions', 'pass')], quick },
    );
  }
  beats.push(
    // No next step: the agent stops, and the result comes back to you, who decide.
    { gate: 'pre-call', tool: 'bash', calls: [ok('resolve-step', 'no-next-step')] },
    { gate: 'agent-stop', calls: [ok('end-session', 'ended')], back: true },
  );
  return beats;
};

/**
 * How fast things go in a move, each in pixels a millisecond within how long its trip may take: the agent runtime along
 * its line, a hook up to the adapter, the adapter across to a command, what a tool reads or writes. Then how long: you
 * are seen asking; the agent runtime stays where the next tool call fires the same hook; a command works, what it takes
 * lit, before it answers; it shows its status; the adapter waits between two commands, and where it has none to call;
 * between two moves. Whether the answer is seen going back down to the hook. A quick move goes faster.
 */
const TEMPO = {
  full: {
    walk: { speed: 1.3, least: 200, most: 560 }, rise: { speed: 1.4, least: 260, most: 420 }, call: { speed: 1.5, least: 200, most: 320 },
    io: { speed: 1.5, least: 480, most: 780 },
    asks: 460, stay: 150, works: 650, told: 1200, between: 110, idle: 260, rest: 110, back: true,
  },
  quick: {
    walk: { speed: 2.8, least: 100, most: 320 }, rise: { speed: 3, least: 130, most: 220 }, call: { speed: 3, least: 100, most: 170 },
    io: { speed: 3, least: 260, most: 400 },
    asks: 260, stay: 60, works: 300, told: 700, between: 60, idle: 110, rest: 40, back: false,
  },
};
type Tempo = typeof TEMPO.full;

const make = <K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string | number>, parent: Element) => {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  parent.append(element);
  return element;
};

const boxOf = (element: Element, origin: DOMRect): Box => {
  const rect = element.getBoundingClientRect();
  const l = rect.left - origin.left;
  const t = rect.top - origin.top;
  return { l, t, r: l + rect.width, b: t + rect.height, w: rect.width, h: rect.height, cx: l + rect.width / 2, cy: t + rect.height / 2 };
};

const tenth = (value: number) => Math.round(value * 10) / 10;
/** A curve that leaves and arrives across, as those of the model: the lines of a fan leave their point as one line,
 * and part. Straight when its ends stand level. */
const across = (a: Point, b: Point) => {
  const k = tenth((b.x - a.x) * BEND);
  return `M${a.x} ${a.y}C${tenth(a.x + k)} ${a.y} ${tenth(b.x - k)} ${b.y} ${b.x} ${b.y}`;
};
/** The same curve, leaving and arriving up or down; straight when its ends stand one above the other. */
const vertical = (a: Point, b: Point, leaves = BEND, arrives = BEND) => {
  const run = b.y - a.y;
  return `M${a.x} ${a.y}C${a.x} ${tenth(a.y + run * leaves)} ${b.x} ${tenth(b.y - run * arrives)} ${b.x} ${b.y}`;
};
/** A path without its first point: what continues another path that ends there. */
const tail = (d: string) => d.replace(/^M[-\d.]+[ ,][-\d.]+/, '');
/** How long something takes along a flow: by its length, within bounds. */
const tripOf = (item: Flow | undefined, pace: Pace) => (item ? Math.round(Math.min(pace.most, Math.max(pace.least, item.length / pace.speed))) : 0);
/** An artifact by its own name: the last part of its URI. */
const lastOf = (uri: string) => uri.replace(/\/+$/, '').split('/').pop() ?? uri;
/** The name of a tool on two lines, as the agent runtime's names of its hooks: cut before its first capital. */
const linesOf = (name: string) => {
  const cut = name.search(/(?<=[a-z0-9])[A-Z]/);
  return cut > 0 ? [name.slice(0, cut), name.slice(cut)] : [name];
};
const listOf = (value?: string) => (value ?? '').split('|').filter(Boolean);

function setUp(root: HTMLElement) {
  const one = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const all = <T extends Element = HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)];
  const svg = one<SVGSVGElement>('[data-flows]');
  const plugin = one('.plugin');
  const hub = one('[data-hub]');
  const disc = one('[data-hub-at]');
  const commandList = one('[data-commands]');
  const row = one('[data-runtime]');
  const constituents = all('[data-constituent]');
  const tools = all('[data-tool]');
  const commandItems = all('[data-command]');
  const gateItems = all('[data-gate]');
  if (!svg || !plugin || !hub || !disc || !commandList || !row || !constituents.length || !tools.length || commandItems.length < 2 || gateItems.length < 2) return;
  const caption = one('[data-caption]');
  const told = { runtime: one('[data-caption-runtime]'), harness: one('[data-caption-harness]'), takes: one('[data-caption-takes]') };
  const toolLabel = one('[data-gate="tool"] [data-gate-name]');
  const toolWord = toolLabel?.textContent ?? 'tool';
  const yours = all('[data-does]');
  const wide = matchMedia('(min-width: 960px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hovers = matchMedia('(hover: hover)');

  const nameOf = (item: HTMLElement) => item.dataset.constituent ?? '';
  const slugOf = (item: HTMLElement) => item.dataset.command ?? '';
  const toolOf = (item: HTMLElement) => item.dataset.tool ?? '';
  const taken = new Map(commandItems.map((item) => [slugOf(item), listOf(item.dataset.takes)]));
  const takesOf = (command: string | null) => (command ? taken.get(command) ?? [] : []);
  const statusOf = new Map(commandItems.map((item) => [slugOf(item), item.querySelector<HTMLElement>('[data-status]')]));
  const gateOf = (slug: string) => gateItems.findIndex((item) => item.dataset.gate === slug);
  const kindOf = (index: number) => gateItems[index]?.dataset.kind ?? 'hook';
  const callsOf = (index: number) => listOf(gateItems[index]?.dataset.calls);
  const replay = replayOf(3);

  // What the replay has left: what each context tool shows; where the agent runtime is; whether the result is back
  // with you; the tool the call in progress is for.
  const stocked = new Map(tools.map((item) => [toolOf(item), item.querySelector<HTMLElement>('.lv__artifact')?.dataset.uri ?? '']));
  const shelves = new Map<string, Shelf>();
  let head: number | null = null;
  let home = false;
  let toolName = '';
  // What a move lights while it plays: the hook the adapter answers; the command it calls, and its status once it has
  // answered; whether the hook is refused; the adapter with nothing to call; the context tool read or written.
  let firing: number | null = null;
  let acting: string | null = null;
  let answer = '';
  let refused = false;
  let idle = false;
  let touched: string | null = null;
  let reading = false;
  let peek: Lit | null = null;
  // The commands that show their status in the place of their name, and when their name comes back: that outlasts
  // the move.
  const said = new Map<string, Said>();
  const fades = new Map<string, number>();

  const nodes = new Map<string, SVGElement>();
  const declared = new Map<string, Flow>();
  const callTo = new Map<string, Flow>();
  const rise = new Map<number, Flow>();
  const hops = new Map<number, Flow>();
  const ways = new Map<string, Flow>();
  const io = new Map<string, Flow>();
  let youNode: SVGGElement | undefined;
  let frame = 0;

  const draw = () => {
    const origin = root.getBoundingClientRect();
    if (!origin.width || !origin.height) return;
    const box = (element: Element) => boxOf(element, origin);
    const markOf = (item: Element): Mark => {
      const mark = box(item.querySelector('[data-at]') ?? item);
      return { x: tenth(mark.cx), y: tenth(mark.cy), r: tenth(mark.w / 2) };
    };

    svg.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
    svg.replaceChildren();
    for (const map of [nodes, declared, callTo, rise, hops, ways, io]) map.clear();
    youNode = undefined;
    const lines = make('g', {}, svg);
    const led = make('g', {}, svg);
    const dots = make('g', {}, svg);
    /** Lines at rest, all those of one kind in one path: where they run together they draw one line. */
    const faint = (paths: string[], kind = '') => make('path', { class: `lv-line${kind ? ` lv-line--${kind}` : ''}`, d: paths.join('') }, lines);
    /** What travels along a line: its route, lit while something passes or takes part, and the capsule. */
    const flow = (d: string, name: string): Flow => {
      const group = make('g', { class: 'flow flow--travel', 'data-flow': name }, led);
      const route = make('path', { class: 'flow__route', d }, group);
      const pulse = make('path', { class: 'flow__pulse', d }, group);
      const length = route.getTotalLength();
      pulse.style.strokeDasharray = `${DASH} ${length + DASH}`;
      pulse.style.strokeDashoffset = `${DASH}`;
      return { group, route, pulse, length };
    };
    /** A square, by its centre and half its side: every node is one. */
    const square = (name: string, at: Point, half: number) => make('rect', {
      class: name, x: tenth(at.x - half), y: tenth(at.y - half), width: tenth(half * 2), height: tenth(half * 2), rx: half > 3 ? 1 : .6,
    }, dots);
    const node = (key: string, at: Mark) => nodes.set(key, square('lv-node', at, at.r));
    /** The port, where the lines of the agent runtime meet: a square, their ends under it, the plug on it. */
    const plugIn = (key: string, at: Point, half: number) => {
      const port = make('g', { class: 'lv-port' }, make('g', { transform: `translate(${at.x} ${at.y})` }, dots));
      make('rect', { class: 'lv-port__square', x: -half, y: -half, width: half * 2, height: half * 2, rx: 1 }, port);
      make('path', { class: 'lv-port__plug', d: PLUG, 'vector-effect': 'non-scaling-stroke', transform: `scale(${Math.round((half * 2 * PLUGGED * 100) / 24) / 100}) translate(-12 -12)` }, port);
      nodes.set(key, port);
    };

    // The adapter, at the centre of the plugin: where its square stands, and its four sides.
    const at = box(disc);
    const radius = tenth(at.w / 2);
    const centre = { x: tenth(at.cx), y: tenth(at.cy) };
    const west = tenth(centre.x - radius);
    const east = tenth(centre.x + radius);
    const north = tenth(centre.y - radius);
    const south = tenth(centre.y + radius);

    // What the organization declares: a line from the adapter across to each constituent, as the calls at its other
    // side. What a command takes comes back along it.
    const from = constituents.map((item) => markOf(item));
    const reach = { x: tenth(west - LEAVE), y: centre.y };
    faint(constituents.map((item, index) => {
      const d = across(reach, { x: tenth(from[index].x + from[index].r + 2), y: from[index].y });
      declared.set(nameOf(item), flow(d, 'declared'));
      return d;
    }));

    // The calls, as the model draws what leaves its node: from the adapter across to each command.
    const heads = commandItems.map((item) => markOf(item));
    const leave = { x: tenth(east + LEAVE), y: centre.y };
    faint(commandItems.map((item, index) => {
      const d = across(leave, { x: tenth(heads[index].x - heads[index].r - 2), y: heads[index].y });
      callTo.set(slugOf(item), flow(d, 'call'));
      return d;
    }));

    // The process of the agent runtime: one line, from node to node. Where it does not go on to its next node, it goes
    // along that line too.
    const gates = gateItems.map((item) => markOf(item));
    const line = gates[0].y;
    // Half the side of the square of a hook; of the tool, larger; half the diagonal of your diamond.
    const dot = gates.find((_, index) => kindOf(index) === 'hook')?.r ?? gates[0].r;
    const big = tenth(dot * 1.3);
    const span = dot + 2.5;
    const halfOf = (index: number) => (kindOf(index) === 'you' ? span : kindOf(index) === 'tool' ? big : dot);
    const edgeOf = (index: number) => halfOf(index) + 2.5;
    const hop = (first: number, last: number) => {
      const way = Math.sign(last - first);
      return `M${tenth(gates[first].x + way * edgeOf(first))} ${line}H${tenth(gates[last].x - way * edgeOf(last))}`;
    };
    make('path', { class: 'lv-lane', d: gates.slice(1).map((_, index) => hop(index, index + 1)).join('') }, lines);
    gates.slice(1).forEach((_, index) => hops.set(index, flow(hop(index, index + 1), 'lane')));
    for (const { from: last, to: next } of WAYS) {
      const a = gateOf(last);
      const b = gateOf(next);
      if (a >= 0 && b >= 0 && a !== b) ways.set(`${a}>${b}`, flow(hop(a, b), 'lane'));
    }

    // The agent runtime and the plugin: from each hook, and from the tool, up to one point on the edge of the plugin,
    // under the adapter; from there one line up to the adapter.
    const port = { x: centre.x, y: Math.round(box(plugin).b) };
    const trunk = `V${south}`;
    const upFrom = (index: number) => vertical({ x: gates[index].x, y: tenth(line - edgeOf(index)) }, port);
    const toolIndex = gateOf('tool');
    const fired: string[] = [];
    gates.forEach((_, index) => {
      if (kindOf(index) !== 'hook') return;
      const d = upFrom(index);
      rise.set(index, flow(`${d}${trunk}`, 'rise'));
      fired.push(d);
    });
    if (toolIndex >= 0) fired.push(upFrom(toolIndex));
    faint(fired);
    faint([`M${port.x} ${port.y}${trunk}`], 'trunk');

    // Your context tools, over the adapter: a line from it up to each of them, as the calls at its side. The line of
    // the tool of the agent runtime goes on behind its disc, and up one of them.
    const shelvesAt = tools.map((item) => markOf(item));
    const rise0 = { x: centre.x, y: tenth(north - LEAVE) };
    const branches = shelvesAt.map((mark) => vertical(rise0, { x: mark.x, y: tenth(mark.y + mark.r + 2) }, ...JOIN));
    faint(branches);
    if (toolIndex >= 0) {
      const up = upFrom(toolIndex);
      tools.forEach((item, index) => io.set(toolOf(item), flow(`${up}V${rise0.y}${tail(branches[index])}`, 'io')));
    }

    // The nodes, over the lines: a constituent, a command, a context tool, a hook, each a square; the tool of the agent
    // runtime, a larger one; the port where its lines meet on the edge of the plugin, larger still, the plug on it; you,
    // a diamond.
    constituents.forEach((item, index) => node(`constituent:${nameOf(item)}`, from[index]));
    commandItems.forEach((item, index) => node(`command:${slugOf(item)}`, heads[index]));
    tools.forEach((item, index) => node(`tool:${toolOf(item)}`, shelvesAt[index]));
    plugIn('port', port, tenth(radius * PORT));
    gates.forEach((mark, index) => {
      const slug = gateItems[index].dataset.gate ?? '';
      if (kindOf(index) === 'you') {
        const step = make('g', { class: 'lv-step' }, make('g', { transform: `translate(${mark.x} ${mark.y})` }, dots));
        const diamond = `M0 ${-span}L${span} 0L0 ${span}L${-span} 0Z`;
        make('path', { class: 'lv-step__call', d: diamond }, step);
        make('path', { class: 'lv-step__gate', d: diamond }, step);
        youNode = step;
      } else nodes.set(`gate:${slug}`, square('lv-node', mark, halfOf(index)));
    });

    root.classList.add('has-lv-flows');
    paint();
  };

  /** What the replay lights, as it stands: what a command takes, only until it has answered. */
  const live = (): Lit => ({
    commands: new Set(acting ? [acting] : []),
    constituents: new Set(answer ? [] : takesOf(acting)),
    gates: new Set(head === null ? [] : [head]),
    called: new Set(acting ? [acting] : []),
    risen: new Set(firing === null ? [] : [firing]),
    tools: new Set(touched ? [touched] : []),
    adapter: firing !== null,
  });

  const paint = () => {
    const lit = peek ?? live();
    const shown = Boolean(peek);
    for (const item of constituents) {
      const name = nameOf(item);
      const on = lit.constituents.has(name);
      item.classList.toggle('is-on', on);
      nodes.get(`constituent:${name}`)?.classList.toggle('is-on', on);
      declared.get(name)?.group.classList.toggle('is-lit', on);
    }
    for (const item of commandItems) {
      const slug = slugOf(item);
      const its = shown ? undefined : said.get(slug);
      const on = lit.commands.has(slug) || Boolean(its);
      const no = Boolean(its?.refused);
      item.classList.toggle('is-on', on);
      item.classList.toggle('is-told', Boolean(its));
      item.classList.toggle('is-no', no);
      const dot = nodes.get(`command:${slug}`);
      dot?.classList.toggle('is-on', on);
      dot?.classList.toggle('is-no', no);
      callTo.get(slug)?.group.classList.toggle('is-lit', lit.called.has(slug));
    }
    gateItems.forEach((item, index) => {
      const on = lit.gates.has(index);
      const no = on && !shown && refused && index === head;
      item.classList.toggle('is-on', on);
      item.classList.toggle('is-no', no);
      const dot = nodes.get(`gate:${item.dataset.gate}`);
      dot?.classList.toggle('is-on', on);
      dot?.classList.toggle('is-no', no);
      rise.get(index)?.group.classList.toggle('is-lit', lit.risen.has(index));
    });
    nodes.get('port')?.classList.toggle('is-on', lit.risen.size > 0 || lit.tools.size > 0);
    youNode?.classList.toggle('is-home', home);
    for (const item of yours) {
      const mine = (item.dataset.does === '1') === home;
      item.classList.toggle('is-shown', mine);
      item.classList.toggle('is-on', mine && lit.gates.has(0));
    }
    if (toolLabel && toolLabel.dataset.shown !== (toolName || toolWord)) {
      toolLabel.dataset.shown = toolName || toolWord;
      toolLabel.replaceChildren(...linesOf(toolName || toolWord).map((part) => {
        const piece = document.createElement('span');
        piece.textContent = part;
        return piece;
      }));
    }
    hub.classList.toggle('is-on', lit.adapter);
    for (const item of tools) {
      const slug = toolOf(item);
      const on = lit.tools.has(slug);
      item.classList.toggle('is-on', on);
      nodes.get(`tool:${slug}`)?.classList.toggle('is-on', on);
      io.get(slug)?.group.classList.toggle('is-lit', on);
      item.querySelector('.lv__artifact')?.classList.toggle('is-read', on && reading && !shown);
    }

    // Where the nodes have no names, what happens is said under the drawing.
    if (!caption || !told.runtime || !told.harness || !told.takes) return;
    const gate = head === null || shown ? undefined : gateItems[head];
    const kind = gate?.dataset.kind;
    told.runtime.textContent = !gate ? '' : kind === 'you' ? (home ? 'You decide' : 'You ask') : kind === 'tool' ? `tool: ${toolName || toolWord}` : `${gate.dataset.hook ?? ''}${toolName ? ` (${toolName})` : ''}`;
    told.harness.textContent = shown ? '' : acting ? `${acting}${answer ? `: ${answer}` : ''}` : idle ? 'no command' : '';
    const takes = shown || answer ? [] : takesOf(acting);
    told.takes.textContent = takes.length ? `takes ${takes.join(', ')}` : '';
    caption.classList.toggle('is-no', refused && !shown);
  };

  /** A command called again shows its name: the status of its last call leaves at once. */
  const unsay = (command: string) => {
    window.clearTimeout(fades.get(command));
    fades.delete(command);
    said.delete(command);
  };
  /** A command that has answered shows its status in the place of its name, for so long; then its name again. */
  const say = (item: Call, hold: number) => {
    unsay(item.command);
    said.set(item.command, { refused: Boolean(item.refused) });
    const place = statusOf.get(item.command);
    if (place) place.textContent = item.status;
    fades.set(item.command, window.setTimeout(() => {
      fades.delete(item.command);
      said.delete(item.command);
      paint();
    }, hold));
  };
  /** Every command shows its name again. */
  const hush = () => {
    fades.forEach((timer) => window.clearTimeout(timer));
    fades.clear();
    said.clear();
  };
  /** What a context tool shows: a write on its way, or its newest artifact. */
  const shelve = (slug: string) => {
    const shelf = shelves.get(slug);
    const list = tools.find((item) => toolOf(item) === slug)?.querySelector<HTMLElement>('[data-artifacts]');
    if (!shelf || !list) return;
    const lineOf = document.createElement('li');
    lineOf.className = `lv__artifact${shelf.staged ? ` is-staged${shelf.state === 'reverted' ? ' is-no' : ''}` : shelf.state === 'new' ? ' is-new' : ''}`;
    const uri = shelf.staged ?? shelf.kept;
    lineOf.dataset.uri = uri;
    lineOf.title = uri;
    lineOf.textContent = lastOf(uri);
    list.replaceChildren(lineOf);
  };
  const stage = (write: Write) => {
    const shelf = shelves.get(write.tool);
    if (!shelf) return;
    shelf.staged = write.resource;
    shelf.state = '';
    shelve(write.tool);
  };
  /** What the harness makes of a write: valid, it stays, the newest artifact of its context tool; reverted, the one
   * before it is back. */
  const settleWrite = (slug: string, kept: boolean) => {
    const shelf = shelves.get(slug);
    if (!shelf?.staged) return;
    if (kept) {
      for (const [other, its] of shelves) {
        if (its.state !== 'new') continue;
        its.state = '';
        shelve(other);
      }
      shelf.kept = shelf.staged;
      shelf.state = 'new';
    } else shelf.state = '';
    shelf.staged = undefined;
    shelve(slug);
  };

  let timers: number[] = [];
  let visible = false;
  // ?step=10 starts the replay at that move (from 0), to look at one moment.
  const asked = Number(new URLSearchParams(location.search).get('step'));
  let cursor = Number.isInteger(asked) && asked > 0 ? asked % replay.length : 0;
  const stop = () => { timers.forEach((timer) => window.clearTimeout(timer)); timers = []; };
  const later = (run: () => void, delay: number) => timers.push(window.setTimeout(run, delay));

  /** Something on its way: the capsule along the flow, forward or back, its route lit as it passes. */
  const send = (item: Flow | undefined, duration: number, back = false) => {
    if (!item || duration <= 0) return;
    const [first, last] = back ? [`${-item.length}px`, `${DASH}px`] : [`${DASH}px`, `${-item.length}px`];
    item.pulse.animate([
      { strokeDashoffset: first, opacity: 0, offset: 0 },
      { opacity: 1, offset: .1 },
      { opacity: 1, offset: .9 },
      { strokeDashoffset: last, opacity: 0, offset: 1 },
    ], { duration, easing: 'cubic-bezier(.45, 0, .55, 1)' });
    // Its route goes back to what it was: out, or lit while what it joins takes part.
    item.route.animate([{ opacity: .95, offset: .3 }, { opacity: .95, offset: .75 }], { duration: duration + 400, easing: 'ease-out' });
  };
  /** A node answers what reaches it. */
  const swell = (element: Element | undefined, to = 1.5) => element?.animate(
    [{ transform: 'scale(.8)' }, { transform: `scale(${to})`, offset: .5 }, { transform: 'scale(1)' }],
    { duration: 380, easing: 'ease-out' },
  );
  const comeTo = (index: number) => swell(kindOf(index) === 'you' ? youNode : nodes.get(`gate:${gateItems[index]?.dataset.gate}`));

  /** The way of the agent runtime from a node to the next one it comes to, along its line: on to the next node; back
   * to the hook before its next tool call; or, when the harness has no next step, straight on to where the agent
   * stops. None when its next tool call fires the same hook again. */
  const wayTo = (from: number | null, to: number) => (from === null || from === to ? undefined : to === from + 1 ? hops.get(from) : ways.get(`${from}>${to}`));

  /** All that a move leaves, at once. */
  const settle = (move: Beat) => {
    head = gateOf(move.gate);
    toolName = move.tool ?? '';
    if (move.write) stage(move.write);
    if (move.settles) settleWrite(move.settles.tool, move.settles.kept);
    if (move.back) {
      home = true;
      head = 0;
    }
  };

  /** A hook has fired: it reaches the adapter, which calls each of its commands in turn. The command lights, and what
   * it takes comes from the organization; then it shows its status. Then the answer of the adapter goes back down to
   * the hook. How long all that takes. */
  const reachHarness = (move: Beat, gate: number, tempo: Tempo) => {
    const wire = rise.get(gate);
    const up = tripOf(wire, tempo.rise);
    const list = move.calls ?? [];
    send(wire, up);
    later(() => {
      firing = gate;
      paint();
      swell(nodes.get('port'), 1.3);
    }, Math.max(0, up - 60));
    let t = up;
    let held = 0;
    if (!list.length) {
      // The hooks of a read: the adapter calls nothing.
      later(() => {
        idle = true;
        paint();
      }, t);
      t += tempo.idle;
    }
    list.forEach((item, order) => {
      const starts = t;
      const call = callTo.get(item.command);
      const reach = tripOf(call, tempo.call);
      later(() => send(call, reach), starts);
      later(() => {
        acting = item.command;
        answer = '';
        unsay(item.command);
        paint();
        swell(nodes.get(`command:${item.command}`), 1.6);
        // What it takes comes from the organization to the adapter, back along the line of each constituent.
        for (const name of takesOf(item.command)) {
          const wire = declared.get(name);
          send(wire, tripOf(wire, tempo.call), true);
        }
      }, starts + Math.max(0, reach - 60));
      const answersAt = starts + reach + tempo.works;
      later(() => {
        answer = item.status;
        if (item.refused) refused = true;
        say(item, tempo.told);
        // What the harness makes of the write it has just checked.
        if (move.settles && order === list.length - 1) {
          const { tool, kept } = move.settles;
          const shelf = shelves.get(tool);
          if (!kept && shelf?.staged) {
            shelf.state = 'reverted';
            shelve(tool);
            later(() => settleWrite(tool, false), REVERTS);
          } else settleWrite(tool, kept);
        }
        paint();
      }, answersAt);
      // A write reverted is seen leaving its context tool before the agent runtime moves on.
      if (move.settles && !move.settles.kept && order === list.length - 1) held = answersAt + REVERTS + 160;
      t = answersAt + (order < list.length - 1 ? tempo.between : 0);
    });
    let end = t + 80;
    if (tempo.back && wire) {
      const down = Math.round(up * .8);
      later(() => {
        wire.group.classList.toggle('is-no', refused);
        send(wire, down, true);
      }, end);
      end += down;
    }
    return Math.max(end, held);
  };

  /** Its tool runs: what it reads comes back from the context tool; what it writes goes out to it, and stays there as
   * staged until the harness has checked it. */
  const runTool = (move: Beat, tempo: Tempo) => {
    const slug = move.read ?? move.write?.tool;
    const wire = slug ? io.get(slug) : undefined;
    const travel = tripOf(wire, tempo.io);
    paint();
    if (!slug) return tempo.idle;
    if (move.read) {
      later(() => {
        touched = slug;
        reading = true;
        paint();
        send(wire, travel, true);
      }, 60);
    } else {
      later(() => send(wire, travel), 60);
      later(() => {
        touched = slug;
        if (move.write) stage(move.write);
        paint();
        swell(nodes.get(`tool:${slug}`));
      }, 60 + Math.max(0, travel - 140));
    }
    return 60 + travel + 220;
  };

  /** One move of the agent runtime, then the next; once the result is back with you it stays so a while, then all is
   * replayed. */
  const beat = () => {
    stop();
    if (!visible || still.matches || peek) return;
    const move = replay[cursor];
    const tempo = move.quick ? TEMPO.quick : TEMPO.full;
    const to = gateOf(move.gate);

    // What the last move lit goes out; a status still shown stays until its time is up.
    for (const item of rise.values()) item.group.classList.remove('is-no');
    for (const [slug, shelf] of shelves) if (shelf.state === 'reverted') settleWrite(slug, false);
    firing = null;
    acting = null;
    answer = '';
    refused = false;
    idle = false;
    touched = null;
    reading = false;

    // You ask: the agent runtime starts from you.
    let lead = 0;
    if (move.ask) {
      home = false;
      head = 0;
      toolName = '';
      comeTo(0);
      lead = tempo.asks;
    }
    paint();

    // The agent runtime comes to its node: that is what moves by itself.
    later(() => {
      const way = wayTo(head, to);
      const walk = way ? tripOf(way, tempo.walk) : tempo.stay;
      if (way) {
        head = null;
        send(way, walk);
        paint();
      }
      later(() => {
        head = to;
        toolName = move.tool ?? '';
        comeTo(to);
        paint();
        let end = move.gate === 'tool' ? runTool(move, tempo) : reachHarness(move, to, tempo);
        if (move.back) {
          // The agent has stopped: the result goes back to you.
          const round = ways.get(`${to}>0`);
          const trip = tripOf(round, tempo.walk);
          later(() => {
            head = null;
            firing = null;
            acting = null;
            paint();
            send(round, trip);
          }, end + 80);
          later(() => {
            home = true;
            head = 0;
            paint();
            comeTo(0);
          }, end + 80 + Math.max(0, trip - 40));
          end += 80 + trip;
        }
        cursor += 1;
        const total = end + tempo.rest;
        if (cursor < replay.length) later(beat, total);
        else later(() => { seek(0); beat(); }, total + HOLD);
      }, Math.max(0, walk - 40));
    }, lead);
  };

  /** The drawing as the moves before one leave it: the agent runtime at its node, every command under its name, what
   * each context tool shows. */
  const seek = (index: number) => {
    stop();
    hush();
    cursor = index;
    for (const [slug, kept] of stocked) {
      shelves.set(slug, { kept, state: '' });
      shelve(slug);
    }
    for (const item of rise.values()) item.group.classList.remove('is-no');
    head = null;
    home = false;
    toolName = '';
    for (const move of replay.slice(0, index)) settle(move);
    firing = null;
    acting = null;
    answer = '';
    refused = false;
    idle = false;
    touched = null;
    reading = false;
    paint();
  };
  /** The replay goes on from where it was: what the move it was in leaves is settled, the next one plays. */
  const resume = () => {
    seek(cursor >= replay.length ? 0 : cursor);
    beat();
  };
  /** At rest: the drawing alone, nothing lit, the agent runtime nowhere. */
  const rest = () => {
    seek(0);
    paint();
  };

  // Under the pointer: a command shows what it takes and the hooks that have the adapter call it; a hook, the commands
  // it has called and what they take; a constituent, the commands that take it; the tool and a context tool, their
  // line. The replay waits meanwhile.
  const none = (): Lit => ({ commands: new Set(), constituents: new Set(), gates: new Set(), called: new Set(), risen: new Set(), tools: new Set(), adapter: false });
  const shownFor = (item: HTMLElement): Lit | null => {
    const lit = none();
    if (item.dataset.command !== undefined) {
      const slug = slugOf(item);
      const callers = gateItems.map((_, index) => index).filter((index) => callsOf(index).includes(slug));
      lit.commands.add(slug);
      lit.called.add(slug);
      takesOf(slug).forEach((name) => lit.constituents.add(name));
      callers.forEach((index) => { lit.gates.add(index); lit.risen.add(index); });
      lit.adapter = callers.length > 0;
    } else if (item.dataset.constituent !== undefined) {
      const name = nameOf(item);
      lit.constituents.add(name);
      for (const [slug, takes] of taken) {
        if (!takes.includes(name)) continue;
        lit.commands.add(slug);
        lit.called.add(slug);
      }
    } else if (item.dataset.gate !== undefined) {
      const index = gateItems.indexOf(item);
      const kind = kindOf(index);
      if (kind === 'you') return null;
      lit.gates.add(index);
      if (kind === 'tool') tools.forEach((tool) => lit.tools.add(toolOf(tool)));
      else {
        lit.risen.add(index);
        lit.adapter = true;
        for (const slug of callsOf(index)) {
          lit.commands.add(slug);
          lit.called.add(slug);
          takesOf(slug).forEach((name) => lit.constituents.add(name));
        }
      }
    } else if (item.dataset.tool !== undefined) {
      lit.tools.add(toolOf(item));
      const index = gateOf('tool');
      if (index >= 0) lit.gates.add(index);
    } else if (item.dataset.hub !== undefined) {
      // The adapter: every hook that reaches it, every command it calls.
      lit.adapter = true;
      gateItems.forEach((_, index) => {
        if (kindOf(index) !== 'hook' || !callsOf(index).length) return;
        lit.gates.add(index);
        lit.risen.add(index);
      });
      for (const command of commandItems) {
        lit.commands.add(slugOf(command));
        lit.called.add(slugOf(command));
      }
    }
    return lit;
  };
  let hover = 0;
  let leave = 0;
  const start = () => {
    if (!visible || still.matches) return;
    resume();
  };
  const show = (item: HTMLElement) => {
    const lit = shownFor(item);
    if (!lit) return;
    stop();
    peek = lit;
    firing = null;
    acting = null;
    answer = '';
    refused = false;
    idle = false;
    touched = null;
    reading = false;
    paint();
  };
  for (const item of [...constituents, ...commandItems, ...gateItems, ...tools, hub]) {
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !hovers.matches) return;
      window.clearTimeout(hover);
      window.clearTimeout(leave);
      // From one item to the next, at once; on the way in, once the pointer rests.
      if (peek) show(item);
      else hover = window.setTimeout(() => show(item), 140);
    });
    item.addEventListener('pointerleave', () => {
      window.clearTimeout(hover);
      window.clearTimeout(leave);
      if (!peek) return;
      leave = window.setTimeout(() => {
        peek = null;
        if (visible && !still.matches) resume();
        else paint();
      }, 220);
    });
  }

  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  seek(cursor);
  draw();
  new ResizeObserver(redraw).observe(root);
  wide.addEventListener('change', redraw);
  document.fonts?.ready.then(redraw);
  document.fonts?.addEventListener?.('loadingdone', redraw);

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible && !still.matches) start();
    else stop();
  }, { threshold: .2 }).observe(root);
  still.addEventListener('change', () => (still.matches ? rest() : start()));
  if (still.matches) rest();
}

document.querySelectorAll<HTMLElement>('[data-solution-levels]').forEach(setUp);
