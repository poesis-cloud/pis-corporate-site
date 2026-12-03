/**
 * solution-flow.ts — replays, on the home page's solution, one step of a session as the
 * harness's architecture has it (saf-agentic-harness/def/harness.sd.puml): the organization's
 * agents act in the agent runtime; the runtime's own harness fires a hook, lit on the host harness;
 * it reaches our harness as a command of its core.
 * A write is refused once, then let through: it lands in a context tool of the SAF Agentic Workspace,
 * on top of the artifacts of that tool (Clément Cazaud, 26 and 27 November 2026; since 30 November
 * 2026 the workspace is the context tools the agent runtime reads and writes into, each write checked
 * by the harness at the hook, no longer a Git repository). Reads go the other way, from a tool to the
 * agent runtime, free.
 *
 * At each command, the features it invokes are lit, on the organization and the harness.
 *
 * It plays only while the solution is in view, with no control (Clément Cazaud, 29 November 2026:
 * its pause button was taken off). With reduced motion nothing moves: the commands keep their
 * label, "harness commands", and the check.
 *
 * The flows are drawn as the hero draws its own (src/components/PeerMirror.astro; Clément Cazaud,
 * 30 November 2026: "make the flows more beautiful, like in the animation of the hero", then "not
 * dot links, but plain links, fatter when active"): curves computed from where the boxes are,
 * leaving and arriving straight, as its branches do; plain thin lines shading from the sky to the
 * teal; the hooks of the agent runtime reaching the plugin by one link, the name of their commands
 * beside its end; the agent runtime branching out to the tools
 * of the workspace, both ways; what passes, a capsule of light, while its route lights up, fatter.
 * The constituents of the organization, declared to the harness, are no flow: close dots, a tip at
 * the harness (Clément Cazaud, 30 November 2026). The prompts and tool calls of the organization's
 * agents were drawn as a link down to the agent runtime until the same day ("remove the link
 * prompts and tool calls"). Without scripts, the plain lines of the styles stand in for them.
 *
 * Since 2 December 2026 the agent runtime is a rail beside the plugin, at its right, on a wide screen
 * (Clément Cazaud: "beside SAF as plugin, at its level, vertical"): its hooks cross the gap to the
 * plugin at the height of the hook that fires, the command written down above the link, the verdict
 * under it; the rail reads and writes the tools of the workspace from one point, a fan to every
 * tool, an arrowhead at each end, their artifacts' I/O ("rather artifact I/O"); the declarations,
 * the commands and the I/O cross the drawing on one line. On a narrow screen it lies under
 * the plugin, across the window ("on mobile, horizontal under SAF as plugin"): the commands go up to
 * the plugin, their name beside the link, and one link goes down to the workspace. Everything finer
 * ("coarse; more refined, finer"): hairlines, small ports, an open tip, a thin capsule.
 */
type Verdict = 'no' | 'ok';

/**
 * The features each command invokes, on each side, by the names the cards show (Clément Cazaud,
 * 26 November 2026: light the features of each flow). Every command is journaled, so Logging is
 * lit at each one.
 */
const ORG = {
  agents: 'Agents', skills: 'Skills', workflows: 'Workflows', instructions: 'Instructions',
  artifacts: 'Artifact schemas & templates', acl: 'Access Control List (ACL)', layout: 'Workspace',
  models: 'Cognition',
};
const HARNESS = {
  resolution: 'Workflow & step resolution', injection: 'Skill & instruction injection', llm: 'LLM resolution',
  validation: 'Artifact validation', authorization: 'Agent write authorization', logging: 'Logging',
};

/**
 * One step of a session, by the hook that fires and the command of the harness it becomes. `read`: a tool the agent
 * runtime reads at that step, the work item before resolving its workflow and when its conditions are checked, the
 * reference framework before its instructions (reads are free, R15); `land`: the write let through lands in its tool.
 * The documents its conditions bore on until 3 December 2026 left with their tool.
 */
const session: { hook: string; command: string; verdict?: Verdict; land?: boolean; read?: string; features: string[] }[] = [
  { hook: 'userPromptSubmitted', command: 'start-session', features: [ORG.agents, HARNESS.logging] },
  { hook: 'userPromptSubmitted', command: 'resolve-workflow-instructions', read: 'backlog', features: [ORG.workflows, ORG.instructions, HARNESS.injection, HARNESS.logging] },
  { hook: 'preToolUse', command: 'resolve-step', features: [ORG.workflows, ORG.agents, HARNESS.resolution, HARNESS.logging] },
  { hook: 'preToolUse', command: 'resolve-step-model', features: [ORG.agents, ORG.models, HARNESS.llm, HARNESS.logging] },
  { hook: 'preToolUse', command: 'check-step-preconditions', read: 'backlog', features: [ORG.workflows, HARNESS.resolution, HARNESS.logging] },
  { hook: 'subagentStart', command: 'start-session', features: [ORG.agents, HARNESS.logging] },
  { hook: 'subagentStart', command: 'resolve-step-instructions', read: 'reference-framework', features: [ORG.instructions, ORG.skills, HARNESS.injection, HARNESS.logging] },
  { hook: 'preToolUse', command: 'check-step-authorization', features: [ORG.acl, ORG.layout, HARNESS.authorization, HARNESS.logging] },
  { hook: 'postToolUse', command: 'check-step-artifact', verdict: 'no', features: [ORG.artifacts, HARNESS.validation, HARNESS.logging] },
  { hook: 'preToolUse', command: 'check-step-authorization', features: [ORG.acl, ORG.layout, HARNESS.authorization, HARNESS.logging] },
  { hook: 'postToolUse', command: 'check-step-artifact', verdict: 'ok', land: true, features: [ORG.artifacts, HARNESS.validation, HARNESS.logging] },
  { hook: 'subagentStop', command: 'end-session', features: [HARNESS.logging] },
  { hook: 'postToolUse', command: 'check-step-postconditions', verdict: 'ok', features: [ORG.workflows, HARNESS.resolution, HARNESS.logging] },
  { hook: 'agentStop', command: 'end-session', features: [HARNESS.logging] },
];

/** The writes the replay lets through, one per accepted write, each into a tool of the workspace, named by its URI
 * (src/pages/index.astro, contextTools): the feature and its challenge as work items of the backlog, the code and its
 * test; in documents of Microsoft 365 from 2 to 3 December 2026, when that tool left the drawing. The reference framework
 * is only read here: its rules are changed by workflows of their own. */
const writes = [
  { tool: 'backlog', resource: 'https://acme.atlassian.net/PAY-151' },
  { tool: 'code', resource: 'file:///src/pay/guest-pay.ts' },
  { tool: 'backlog', resource: 'https://acme.atlassian.net/PAY-152' },
  { tool: 'code', resource: 'file:///src/pay/guest-pay.test.ts' },
];
/** Each tool shows its last artifacts only, as many as the page lists at first: two, so that the workspace is as tall
 * as the plugin beside it (2 December 2026; three until then). */
const kept = 2;

/** How long one command stays on its way, and when its answer comes back. */
const perCommand = 1500;
const answer = 750;

const SVG = 'http://www.w3.org/2000/svg';
/** The capsule of light. */
const DASH = 10;
/** The tip of the declarations, at the harness: open, as fine as the line. */
const TIP = 5;

type Point = { x: number; y: number };
type Box = { l: number; t: number; r: number; b: number; w: number; h: number; cx: number; cy: number };
/** One end of a flow: its port, a dot, and, where something arrives there, the arrowhead that shows while it travels. */
type Stop = { port: SVGElement; head?: SVGElement };
/** A flow: its group, the route lit while something passes, the capsule, its length; its end, and, on a flow both ways,
 * its start, where something comes back. */
type Flow = { group: SVGGElement; route: SVGPathElement; pulse: SVGPathElement; length: number; end: Stop; start?: Stop };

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

/** A curve that leaves and arrives along one axis, as the branches of the hero: up or down, or across. */
const vertical = (a: Point, b: Point) => {
  const k = (b.y - a.y) * .55;
  return `M${a.x} ${a.y}C${a.x} ${a.y + k} ${b.x} ${b.y - k} ${b.x} ${b.y}`;
};
const across = (a: Point, b: Point) => {
  const k = (b.x - a.x) * .55;
  return `M${a.x} ${a.y}C${a.x + k} ${a.y} ${b.x - k} ${b.y} ${b.x} ${b.y}`;
};

function setUp(root: HTMLElement) {
  const svg = root.querySelector<SVGSVGElement>('[data-flows]');
  const layer = root.querySelector<HTMLElement>('[data-flow-labels]');
  const declaredLabel = root.querySelector<HTMLElement>('.runtime__config-label');
  const label = root.querySelector<HTMLElement>('[data-command]');
  const verdict = root.querySelector<HTMLElement>('.components__verdict');
  const writesLabel = root.querySelector<HTMLElement>('.components__artifact');
  const hookName = root.querySelector<HTMLElement>('[data-hook-name]');
  const hookLabel = root.querySelector<HTMLElement>('[data-hook-label]');
  const features = [...root.querySelectorAll<HTMLElement>('[data-feature]')];
  const tools = [...root.querySelectorAll<HTMLElement>('[data-tool]')];
  if (!svg || !layer || !declaredLabel || !label || !verdict || !writesLabel || !hookName || !hookLabel) return;

  // The names of the flows leave their places in the plain drawing for the layer over the curves.
  layer.append(declaredLabel, label, verdict, writesLabel);
  root.classList.add('has-flows');

  const wide = matchMedia('(min-width: 900px)');
  const flows: { commands: Map<string, Flow>; tools: Map<string, Flow> } = { commands: new Map(), tools: new Map() };

  /** Places a name: at a point, by its left edge, its centre or its right edge; by its top, its middle or its bottom. */
  const place = (element: HTMLElement, x: number, y: number, align: 'left' | 'center' | 'right' = 'left', at: 'top' | 'middle' | 'bottom' = 'top') => {
    element.hidden = false;
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    element.style.left = `${Math.round(align === 'center' ? x - width / 2 : align === 'right' ? x - width : x)}px`;
    element.style.top = `${Math.round(at === 'middle' ? y - height / 2 : at === 'bottom' ? y - height : y)}px`;
  };
  /** The name of a link comes after it, as one reads (Clément Cazaud, 2 December 2026: "the labels of the links under
   * them, in other words on their right as one reads from left to right"): on a wide screen the name of the commands is
   * written down from the link, under it, in the gap between the plugin and the agent runtime, and the verdict stands on
   * the other side, above it; on a narrow one the name is at the right of the link that goes up to the plugin, the verdict
   * at its left. (Just below the plugin, beside the join of the links, from 30 November; above the link, for a day.) */
  let commandsAt: Point = { x: 0, y: 0 };
  let sideways = true;
  /** One line of a name, to set its first line on its link: its start stays where it is whatever its length (Clément
   * Cazaud, 2 December 2026: "let their start stick at a fixed position, beside the link"). */
  const lineOf = (element: HTMLElement) => parseFloat(getComputedStyle(element).lineHeight) || element.offsetHeight;
  /** A name after its link: written down from a point under a link across, its first column on the point; written across
   * from a point beside a link that goes up or down, its first line on the point. */
  const after = (element: HTMLElement, point: Point, down: boolean) => (down
    ? place(element, point.x + lineOf(element) / 2, point.y + 8, 'right', 'top')
    : place(element, point.x + 12, point.y - lineOf(element) / 2, 'left', 'top'));
  const placeVerdict = () => (sideways
    ? place(verdict, commandsAt.x, commandsAt.y - 8, 'center', 'bottom')
    : place(verdict, commandsAt.x - 12, commandsAt.y, 'right', 'middle'));
  const placeCommand = () => {
    after(label, commandsAt, sideways);
    placeVerdict();
  };
  // The name ends at the link whatever its length: placed again when it changes size, a command of another length, or
  // the face of the page arriving after the drawing.
  new ResizeObserver(placeCommand).observe(label);

  // The names of the links are written, always (Clément Cazaud, 3 December 2026: "show again the labels of each link");
  // tooltips under the pointer from 2 to 3 December 2026.

  function draw() {
    const origin = root.getBoundingClientRect();
    const get = (selector: string) => root.querySelector(selector);
    const pluginElement = get('.plugin');
    const orgElement = get('.runtime__org .component');
    const harnessElement = get('.runtime__harness .component');
    const railElement = get('.runtime__host');
    const hookElement = get('[data-hook-label]');
    const assistantElement = get('.runtime');
    const toolsElement = get('.tools .component');
    if (!pluginElement || !orgElement || !harnessElement || !railElement || !hookElement || !assistantElement || !toolsElement || origin.width === 0) return;
    const plugin = boxOf(pluginElement, origin);
    const org = boxOf(orgElement, origin);
    const harness = boxOf(harnessElement, origin);
    const rail = boxOf(railElement, origin);
    const hook = boxOf(hookElement, origin);
    const assistant = boxOf(assistantElement, origin);
    const workspace = boxOf(toolsElement, origin);

    svg.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
    svg.replaceChildren();
    const defs = make('defs', {}, svg);
    const lines = make('g', {}, svg);
    const ports = make('g', { class: 'flow__ports' }, svg);
    let gradients = 0;
    const port = (point: Point) => make('circle', { class: 'flow__port', cx: point.x, cy: point.y, r: 2.4 }, ports);
    /** An arrowhead where a flow arrives, open and as fine as its line, pointing the way it goes there (Clément Cazaud,
     * 2 December 2026: "an arrow towards the harness, its head swelling a little as the flow passes"); a flow both ways has
     * one at each end. It shows only while something travels, then turns back into the dot of its end (the same day:
     * "the arrow only when the flow starts; at its destination the head turns into a dot, like the one on the other
     * side"). */
    const head = (point: Point, toward: 'left' | 'right' | 'up' | 'down') => {
      const { x, y } = point;
      const w = TIP * .8;
      const d = toward === 'left' ? `M${x + TIP} ${y - w}L${x + .5} ${y}L${x + TIP} ${y + w}`
        : toward === 'right' ? `M${x - TIP} ${y - w}L${x - .5} ${y}L${x - TIP} ${y + w}`
          : toward === 'up' ? `M${x - w} ${y + TIP}L${x} ${y + .5}L${x + w} ${y + TIP}`
            : `M${x - w} ${y - TIP}L${x} ${y - .5}L${x + w} ${y - TIP}`;
      return make('path', { class: 'flow__tip flow__head', d }, ports);
    };
    /** An end where something arrives: a dot at rest, with its arrowhead hidden on it. */
    const terminal = (point: Point, toward: 'left' | 'right' | 'up' | 'down'): Stop => ({ port: port(point), head: head(point, toward) });
    /** A shade from the sky to the teal along a line, from its start to its end. */
    const shade = (from: Point, to: Point) => {
      const id = `flow-shade-${++gradients}`;
      const gradient = make('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: from.x, y1: from.y, x2: to.x, y2: to.y }, defs);
      make('stop', { offset: 0, class: 'flow__stop flow__stop--from' }, gradient);
      make('stop', { offset: 1, class: 'flow__stop flow__stop--to' }, gradient);
      return `url(#${id})`;
    };
    /** One flow: its track, the route lit while something passes, the capsule; its ends, a port at its end unless given. */
    const flow = (d: string, kind: 'link' | 'branch', from: Point, to: Point, name: string, end?: Stop, start?: Stop): Flow => {
      const group = make('g', { class: `flow flow--${kind}`, 'data-flow': name }, lines);
      const track = make('path', { class: 'flow__track', d }, group);
      if (kind === 'link') track.setAttribute('stroke', shade(from, to));
      const route = make('path', { class: 'flow__route', d }, group);
      const pulse = make('path', { class: 'flow__pulse', d }, group);
      const length = track.getTotalLength();
      pulse.style.strokeDasharray = `${DASH} ${length + DASH}`;
      pulse.style.strokeDashoffset = `${DASH}`;
      return { group, route, pulse, length, end: end ?? { port: port(to) }, start };
    };

    flows.commands.clear();
    flows.tools.clear();

    // The rows of the tools of the workspace. On a wide screen one line crosses the drawing at the middle of their rows,
    // so that the fan of the I/O is even: the declarations between the organization and the harness, the commands
    // between the agent runtime and the plugin, and the I/O leaving the agent runtime (Clément Cazaud, 2 December 2026:
    // "logically, the link between the agent runtime and SAF as plugin on the same horizontal as the one between the
    // organization and the harness").
    const rows = tools.map((tool) => boxOf(tool.querySelector('.tools__row') ?? tool, origin));
    const axis = rows.length ? (rows[0].cy + rows[rows.length - 1].cy) / 2 : hook.cy;
    const line = Math.round(Math.min(Math.max(axis, Math.max(org.t, harness.t) + 18), Math.min(org.b, harness.b) - 18));

    // The constituents of the organization, declared to the harness: a line of fine dots from a port on the organization,
    // shading from the sky to the teal, an open tip at the harness; its name written down beside it, as the commands'.
    // Across, between the two cards, on that line, on a wide screen; down, between the organization and the harness one
    // under the other, on the axis the commands go up on, on a narrow one (the same day: "on mobile too").
    const declare = (from: Point, to: Point, toward: 'right' | 'down') => {
      port(from);
      const declared = make('g', { class: 'flow flow--declared', 'data-flow': 'declared' }, lines);
      const d = toward === 'right' ? `M${from.x + 5} ${from.y}H${to.x - 3}` : `M${from.x} ${from.y + 5}V${to.y - 3}`;
      const tip = toward === 'right'
        ? `M${to.x - TIP} ${to.y - TIP * .8}L${to.x - 1} ${to.y}L${to.x - TIP} ${to.y + TIP * .8}`
        : `M${to.x - TIP * .8} ${to.y - TIP}L${to.x} ${to.y - 1}L${to.x + TIP * .8} ${to.y - TIP}`;
      make('path', { class: 'flow__track', d, stroke: shade(from, to) }, declared);
      make('path', { class: 'flow__tip', d: tip }, declared);
    };
    if (wide.matches) {
      const from = { x: org.r, y: line };
      const to = { x: harness.l, y: line };
      declare(from, to, 'right');
      declaredLabel.style.maxWidth = '';
      declaredLabel.style.maxHeight = `${Math.round(plugin.b - line - 8)}px`;
      after(declaredLabel, { x: (from.x + to.x) / 2, y: line }, true);
    } else {
      const from = { x: org.cx, y: org.b };
      const to = { x: org.cx, y: harness.t };
      declare(from, to, 'down');
      declaredLabel.style.maxHeight = '';
      declaredLabel.style.maxWidth = `${Math.round(plugin.r - org.cx - 16)}px`;
      after(declaredLabel, { x: org.cx, y: (org.b + harness.t) / 2 }, false);
    }

    // The hooks of the agent runtime reach the plugin, where the SAF harness takes them as commands: one link (Clément
    // Cazaud, 1 December 2026: "only one flow from agent runtime to the plugin"). On a wide screen across the gap from the
    // rail to the plugin (2 December 2026), on the line above; on a narrow one up from the agent runtime, under the
    // plugin, to the middle of the plugin's foot (the same day: "on mobile, horizontal under it").
    let link: Flow;
    if (wide.matches) {
      const y = line;
      const start = { x: rail.l, y };
      const target = { x: plugin.r, y };
      port(start);
      link = flow(across(start, target), 'link', start, target, 'command', terminal(target, 'left'));
      commandsAt = { x: (plugin.r + rail.l) / 2, y };
      sideways = true;
      label.style.maxWidth = '';
      label.style.maxHeight = `${Math.round(plugin.b - y - 12)}px`;
    } else {
      const start = { x: plugin.cx, y: rail.t };
      const target = { x: plugin.cx, y: plugin.b };
      port(start);
      link = flow(vertical(start, target), 'link', start, target, 'command', terminal(target, 'up'));
      commandsAt = { x: plugin.cx, y: (plugin.b + rail.t) / 2 };
      sideways = false;
      label.style.maxHeight = '';
      label.style.maxWidth = `${Math.round(plugin.r - plugin.cx - 16)}px`;
    }
    for (const step of session) flows.commands.set(step.hook, link);
    // The verdict turns with the name it follows: written down, on a wide screen (2 December 2026: "the checks and
    // crosses vertical too when the label is").
    verdict.classList.toggle('is-turned', sideways);
    placeCommand();

    // The agent runtime and the tools of the workspace, both ways, their artifacts' I/O, an arrowhead at each end: on a
    // wide screen from one point of the rail, at the height of the hook, to each tool, one to many (Clément Cazaud,
    // 2 December 2026: "from one point of the agent runtime to several points of the workspace, prettier"; a straight
    // line to each tool for a few hours), the workspace beside the window (site.css); their name written down the gap,
    // under the fan. Stacked, one link down from the agent runtime to the workspace, its name beside it.
    if (wide.matches) {
      const from = { x: rail.r, y: commandsAt.y };
      const back = terminal(from, 'left');
      let lowest = from.y;
      tools.forEach((tool, index) => {
        const to = { x: workspace.l, y: rows[index].cy };
        lowest = Math.max(lowest, to.y);
        flows.tools.set(tool.dataset.tool ?? '', flow(across(from, to), 'link', from, to, 'tool', terminal(to, 'right'), back));
      });
      writesLabel.style.maxWidth = '';
      writesLabel.style.maxHeight = '';
      after(writesLabel, { x: (assistant.r + workspace.l) / 2, y: lowest + 8 }, true);
    } else {
      const from = { x: rail.cx, y: rail.b };
      const to = { x: rail.cx, y: workspace.t };
      const single = flow(vertical(from, to), 'link', from, to, 'tool', terminal(to, 'down'), terminal(from, 'up'));
      for (const tool of tools) flows.tools.set(tool.dataset.tool ?? '', single);
      writesLabel.style.maxWidth = '';
      writesLabel.style.maxHeight = '';
      after(writesLabel, { x: from.x, y: (assistant.b + workspace.t) / 2 }, false);
    }
  }

  let frame = 0;
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  new ResizeObserver(redraw).observe(root);
  wide.addEventListener('change', redraw);
  // The faces of the page load as their text is first laid out, some after the first drawing: drawn again then.
  document.fonts?.ready.then(redraw);
  document.fonts?.addEventListener?.('loadingdone', redraw);
  draw();

  /** Something on its way: the capsule along the flow, forward or back, the route lit as it passes, fatter. At the end it
   * heads for, the arrowhead shows while it travels and turns back into the dot as it arrives, which swells. */
  const send = (item: Flow | undefined, duration: number, back = false) => {
    if (!item) return;
    const [start, end] = back ? [`${-item.length}px`, `${DASH}px`] : [`${DASH}px`, `${-item.length}px`];
    item.pulse.animate([
      { strokeDashoffset: start, opacity: 0, offset: 0 },
      { opacity: 1, offset: .1 },
      { opacity: 1, offset: .9 },
      { strokeDashoffset: end, opacity: 0, offset: 1 },
    ], { duration, easing: 'cubic-bezier(.45, 0, .55, 1)' });
    item.route.animate([{ opacity: 0 }, { opacity: .95, offset: .3 }, { opacity: .95, offset: .75 }, { opacity: 0 }], { duration: duration + 400, easing: 'ease-out' });
    const reached = back ? item.start : item.end;
    if (!reached) return;
    if (reached.head) {
      reached.head.animate([
        { opacity: 0, transform: 'scale(.5)' },
        { opacity: 1, transform: 'scale(1)', offset: .12 },
        { opacity: 1, transform: 'scale(1)', offset: .78 },
        { opacity: 0, transform: 'scale(.3)', offset: .9 },
        { opacity: 0, transform: 'scale(.3)' },
      ], { duration, easing: 'ease-out' });
      reached.port.animate([{ opacity: 0 }, { opacity: 0, offset: .82 }, { opacity: 1, offset: .92 }, { opacity: 1 }], { duration });
    }
    reached.port.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)', offset: .5 }, { transform: 'scale(1)' }], { duration: 520, delay: duration * .85, easing: 'ease-out' });
  };
  /** A read: from the tool back to the agent runtime, in the sky, the tool lit while it is read. */
  const read = (slug: string) => {
    const item = flows.tools.get(slug);
    const tool = tools.find((element) => element.dataset.tool === slug);
    if (!item || !tool) return;
    item.group.classList.add('is-read');
    tool.classList.add('is-read');
    send(item, 900, true);
    window.setTimeout(() => { item.group.classList.remove('is-read'); tool.classList.remove('is-read'); }, 1300);
  };
  /** The answer of the harness: the route of the command lit again, red or green. */
  const judge = (item: Flow | undefined, value?: Verdict) => {
    verdict.dataset.verdict = value ?? '';
    if (!item || !value) return;
    item.group.classList.add(`is-${value}`);
    item.route.animate([{ opacity: 0 }, { opacity: .95, offset: .25 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
  };

  let landed = 0;
  /** A write let through: its tool lit, the artifact on top of the artifacts of the tool. */
  const commit = (index: number) => {
    const { tool, resource } = writes[index % writes.length];
    const target = tools.find((element) => element.dataset.tool === tool);
    const list = target?.querySelector<HTMLElement>('[data-artifacts]');
    tools.forEach((item) => item.classList.toggle('is-written', item === target));
    if (!list) return;
    root.querySelectorAll('.tools__artifact.is-new').forEach((item) => item.classList.remove('is-new'));
    const line = document.createElement('li');
    line.className = 'tools__artifact is-new';
    // Its URI in its parts, as the page lists them (src/pages/index.astro, uriParts): it wraps after a slash only.
    const [, scheme = '', path = resource] = /^([a-z][a-z0-9+.-]*:\/*)(.*)$/.exec(resource) ?? [];
    for (const part of [scheme, ...path.split(/(?<=\/)/)].filter(Boolean)) {
      const piece = document.createElement('span');
      piece.textContent = part;
      line.append(piece);
    }
    list.prepend(line);
    while (list.children.length > kept) list.lastElementChild?.remove();
  };

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0;
  let timers: number[] = [];
  let visible = false;

  const stop = () => { timers.forEach((timer) => window.clearTimeout(timer)); timers = []; };
  /** The hook that fires, named in the agent runtime at the source of the link, by its name alone (Clément Cazaud,
   * 2 December 2026: "no need to add in grey 'before a tool call'; the hook's name describes itself; it adds noise"):
   * nothing at rest, where the title of the agent runtime names its hooks. */
  const fire = (hook?: string) => {
    hookName.textContent = hook ?? '';
    hookLabel.classList.toggle('is-firing', Boolean(hook));
  };
  const invoke = (names: string[] = []) => features.forEach((item) => item.classList.toggle('is-invoked', names.includes(item.dataset.feature ?? '')));

  function play() {
    stop();
    if (!visible || still.matches) return;
    const step = session[at];
    const command = flows.commands.get(step.hook);
    flows.commands.forEach((item) => item.group.classList.remove('is-no', 'is-ok'));
    label.textContent = step.command;
    placeCommand();
    judge(undefined);
    timers.push(window.setTimeout(() => { fire(step.hook); invoke(step.features); send(command, 650); }, 300));
    if (step.read) {
      const slug = step.read;
      timers.push(window.setTimeout(() => read(slug), 150));
    }
    if (step.verdict) timers.push(window.setTimeout(() => judge(command, step.verdict), answer + 150));
    if (step.land) {
      const index = landed;
      landed += 1;
      const tool = writes[index % writes.length].tool;
      timers.push(window.setTimeout(() => send(flows.tools.get(tool), 1000), answer + 350));
      // The write lands once it has arrived, after the next command has started: its timer is its own.
      window.setTimeout(() => commit(index), answer + 1350);
    }
    at = (at + 1) % session.length;
    timers.push(window.setTimeout(play, perCommand));
  }

  function rest() {
    stop();
    fire();
    invoke();
    label.textContent = 'harness commands';
    placeCommand();
    verdict.dataset.verdict = 'ok';
  }

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible && !still.matches) play();
    else stop();
  }, { threshold: .25 }).observe(root);

  still.addEventListener('change', () => (still.matches ? rest() : play()));
  if (still.matches) rest();
}

document.querySelectorAll<HTMLElement>('[data-solution-flow]').forEach(setUp);
