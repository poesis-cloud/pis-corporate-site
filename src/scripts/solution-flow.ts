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
 * leaving and arriving straight, as its branches do; plain thin lines shading from a faint teal to the
 * teal; the hooks of the agent runtime reaching the harness by one link, the name of their commands
 * beside it; the tools of the agent runtime reaching the workspace by another, both ways; what passes,
 * a capsule of light, while its route lights up, fatter.
 * The constituents of the organization, declared to the harness, are no flow: close dots, a tip at
 * the harness (Clément Cazaud, 30 November 2026). The prompts and tool calls of the organization's
 * agents were drawn as a link down to the agent runtime until the same day ("remove the link
 * prompts and tool calls"). Without scripts, the plain lines of the styles stand in for them.
 *
 * Since 4 December 2026 the workspace is in the plugin, beside the harness, and the agent runtime is
 * one row under the plugin, as wide as it (Clément Cazaud: "move saf agentic workspace in saf plugin;
 * move agent runtime horizontally below saf plugin; keep it single row; to fill its width, add next to
 * hooks: tools, interacting with the workspace part; hooks interact with the harness"): the commands
 * go up from its hooks to the foot of the harness, their name at the right of the link, the verdict
 * at its left; the I/O goes up and down between its tools and the foot of the workspace, an arrowhead
 * at each end ("rather artifact I/O"), the tool called named beside the hook that fires. On a narrow
 * screen the boxes of the plugin stand one under the other, the workspace last: the commands pass
 * behind it. From 2 to 4 December 2026 the agent runtime was a rail beside the plugin, its I/O a fan
 * to the tools of the workspace, beside the window. Everything finer ("coarse; more refined,
 * finer"): hairlines, small ports, an open tip, a thin capsule.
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
 * One step of a session, by the hook that fires and the command of the harness it becomes, as the GitHub Copilot adapter
 * of the harness maps them (saf-agentic-harness, adapters/github-copilot/github_copilot_adapter/core.py, its boundary
 * map; tools.yaml): a prompt and the start of a subagent open a session; the orchestrator asks for its step through its
 * shell tool (bash), whose call the hook answers; the dispatch of the subagent (`task`) is checked against the
 * step's preconditions before, its postconditions after; a write is authorized before, its artifact checked after;
 * every stop ends a session. `read`: the subagent reads a context tool through its own tool, its work item in the
 * backlog, then the rule of the reference framework it applies: no command, the harness lets reads through (R15).
 * `write`: the hook fires before or after the tool call that writes; `land`: the write let through lands in its context
 * tool. Until 4 December 2026 the reads hung on the commands of the harness, at the prompt, at the preconditions and at
 * the start of the subagent, the tools of the agent runtime named there although none was called (Clément Cazaud: "do
 * you find this rendering normal?", getJiraIssue circled beside userPromptSubmitted). The documents its conditions bore
 * on until 3 December 2026 left with their tool.
 */
const session: { hook: string; command?: string; tool?: string; verdict?: Verdict; read?: string; write?: boolean; land?: boolean; features: string[] }[] = [
  { hook: 'userPromptSubmitted', command: 'start-session', features: [ORG.agents, HARNESS.logging] },
  { hook: 'userPromptSubmitted', command: 'resolve-workflow-instructions', features: [ORG.workflows, ORG.instructions, HARNESS.injection, HARNESS.logging] },
  { hook: 'preToolUse', command: 'resolve-step', tool: 'bash', features: [ORG.workflows, ORG.agents, HARNESS.resolution, HARNESS.logging] },
  { hook: 'preToolUse', command: 'resolve-step-model', tool: 'bash', features: [ORG.agents, ORG.models, HARNESS.llm, HARNESS.logging] },
  { hook: 'preToolUse', command: 'check-step-preconditions', tool: 'task', features: [ORG.workflows, HARNESS.resolution, HARNESS.logging] },
  { hook: 'subagentStart', command: 'start-session', features: [ORG.agents, HARNESS.logging] },
  { hook: 'subagentStart', command: 'resolve-step-instructions', features: [ORG.instructions, ORG.skills, HARNESS.injection, HARNESS.logging] },
  { hook: 'preToolUse', read: 'backlog', features: [] },
  { hook: 'preToolUse', read: 'reference-framework', features: [] },
  { hook: 'preToolUse', command: 'check-step-authorization', write: true, features: [ORG.acl, ORG.layout, HARNESS.authorization, HARNESS.logging] },
  { hook: 'postToolUse', command: 'check-step-artifact', verdict: 'no', write: true, features: [ORG.artifacts, HARNESS.validation, HARNESS.logging] },
  { hook: 'preToolUse', command: 'check-step-authorization', write: true, features: [ORG.acl, ORG.layout, HARNESS.authorization, HARNESS.logging] },
  { hook: 'postToolUse', command: 'check-step-artifact', verdict: 'ok', write: true, land: true, features: [ORG.artifacts, HARNESS.validation, HARNESS.logging] },
  { hook: 'subagentStop', command: 'end-session', features: [HARNESS.logging] },
  { hook: 'postToolUse', command: 'check-step-postconditions', tool: 'task', verdict: 'ok', features: [ORG.workflows, HARNESS.resolution, HARNESS.logging] },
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
/** The tools of the agent runtime that read and write each context tool, by the names it calls them (Clément Cazaud,
 * 4 December 2026: "add next to hooks: tools, interacting with the workspace part"): the files under Git through its own
 * tools, those of GitHub Copilot, whose hooks the replay fires (saf-agentic-harness, adapters/github-copilot/tools.yaml:
 * view reads a file, create writes a new one); the backlog in Jira through the tools of Atlassian's MCP server, which
 * read a work item and create one. The reference framework is only read. Its other tools, the shell and the dispatch of
 * a subagent, are named by the steps that call them (session). */
const calls: Record<string, { read: string; write?: string }> = {
  backlog: { read: 'getJiraIssue', write: 'createJiraIssue' },
  'reference-framework': { read: 'view' },
  code: { read: 'view', write: 'create' },
};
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

/** A curve that leaves and arrives along one axis, as the branches of the hero: up or down; straight when its ends stand
 * one above the other. */
const vertical = (a: Point, b: Point) => {
  const k = (b.y - a.y) * .55;
  return `M${a.x} ${a.y}C${a.x} ${a.y + k} ${b.x} ${b.y - k} ${b.x} ${b.y}`;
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
  const toolName = root.querySelector<HTMLElement>('[data-tool-name]');
  const toolLabel = root.querySelector<HTMLElement>('[data-tool-label]');
  const features = [...root.querySelectorAll<HTMLElement>('[data-feature]')];
  const tools = [...root.querySelectorAll<HTMLElement>('[data-tool]')];
  if (!svg || !layer || !declaredLabel || !label || !verdict || !writesLabel || !hookName || !hookLabel || !toolName || !toolLabel) return;

  // The names of the flows leave their places in the plain drawing for the layer over the curves.
  layer.append(declaredLabel, label, verdict, writesLabel);
  root.classList.add('has-flows');

  const wide = matchMedia('(min-width: 1152px)');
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
   * them, in other words on their right as one reads from left to right"): the name of the commands at the right of the
   * link that goes up from the agent runtime to the harness, in the gap between the plugin and the runtime, the verdict
   * at its left. (Just below the plugin, beside the join of the links, from 30 November; above the link, for a day;
   * written down from the link that crossed to the plugin from the rail, from 2 to 4 December 2026.) */
  let commandsAt: Point = { x: 0, y: 0 };
  /** One line of a name, to set its first line on its link: its start stays where it is whatever its length (Clément
   * Cazaud, 2 December 2026: "let their start stick at a fixed position, beside the link"). */
  const lineOf = (element: HTMLElement) => parseFloat(getComputedStyle(element).lineHeight) || element.offsetHeight;
  /** A name after its link: written down from a point under a link across, its first column on the point; written across
   * from a point beside a link that goes up or down, its first line on the point. */
  const after = (element: HTMLElement, point: Point, down: boolean) => (down
    ? place(element, point.x + lineOf(element) / 2, point.y + 8, 'right', 'top')
    : place(element, point.x + 12, point.y - lineOf(element) / 2, 'left', 'top'));
  const placeCommand = () => {
    after(label, commandsAt, false);
    place(verdict, commandsAt.x - 12, commandsAt.y, 'right', 'middle');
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
    const toolsElement = get('.tools .component');
    const hostElement = get('.runtime__host');
    const commandsElement = get('.runtime__link--commands');
    const ioElement = get('.components__flow--land');
    if (!pluginElement || !orgElement || !harnessElement || !toolsElement || !hostElement || !commandsElement || !ioElement || origin.width === 0) return;
    const plugin = boxOf(pluginElement, origin);
    const org = boxOf(orgElement, origin);
    const harness = boxOf(harnessElement, origin);
    const workspace = boxOf(toolsElement, origin);
    const host = boxOf(hostElement, origin);
    // Where each link goes up, from the gap the styles keep for it between the plugin and the agent runtime: on a wide
    // screen under the harness and under the workspace, on a narrow one in the left and the right half of the window.
    const commandsX = Math.round(boxOf(commandsElement, origin).cx);
    const ioX = Math.round(boxOf(ioElement, origin).cx);
    const middle = Math.round((plugin.b + host.t) / 2);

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
    /** A shade from a faint teal to the teal along a line, from its start to its end (from the sky until 5 December 2026). */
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
    /** A flow passing behind a box that stands between its ends: hidden over the box, its capsule too. */
    const behind = (item: Flow, box: Box) => {
      const id = `flow-behind-${++gradients}`;
      const mask = make('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: origin.width, height: origin.height }, defs);
      make('rect', { x: 0, y: 0, width: origin.width, height: origin.height, fill: 'white' }, mask);
      make('rect', { x: box.l, y: box.t, width: box.w, height: box.h, fill: 'black' }, mask);
      item.group.setAttribute('mask', `url(#${id})`);
    };

    flows.commands.clear();
    flows.tools.clear();

    // The constituents of the organization, declared to the harness: a line of fine dots from a port on the organization,
    // shading from a faint teal to the teal, an open tip at the harness; its name written down beside it, as the commands' was.
    // Across, between the two cards, at their middle, on a wide screen; down, between the organization and the harness
    // one under the other, on a narrow one (the same day: "on mobile too").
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
      const line = Math.round((Math.max(org.t, harness.t) + Math.min(org.b, harness.b)) / 2);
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

    // The hooks of the agent runtime reach the SAF harness, which takes them as commands: one link (Clément Cazaud,
    // 1 December 2026: "only one flow from agent runtime to the plugin"), up from the runtime to the foot of the harness
    // (4 December 2026: "hooks interact with the harness"). Where the workspace stands between them, on a narrow screen,
    // the link passes behind it. The name of the command at its right, as far as the link of the I/O.
    const start = { x: commandsX, y: host.t };
    const target = { x: commandsX, y: harness.b };
    port(start);
    const link = flow(vertical(start, target), 'link', start, target, 'command', terminal(target, 'up'));
    if (workspace.t > harness.b && workspace.l < commandsX && commandsX < workspace.r) behind(link, workspace);
    for (const step of session) flows.commands.set(step.hook, link);
    commandsAt = { x: commandsX, y: middle };
    label.style.maxHeight = '';
    label.style.maxWidth = `${Math.round(ioX - commandsX - 24)}px`;
    placeCommand();

    // The tools of the agent runtime and the context tools of the workspace, both ways, their artifacts' I/O: one link up
    // from the runtime to the foot of the workspace, an arrowhead at each end (Clément Cazaud, 2 December 2026: "an
    // arrowhead on both sides, since the flow is bidirectional"); a fan from the rail to every tool from 2 to 4 December
    // 2026. Its name at its right.
    const from = { x: ioX, y: host.t };
    const to = { x: ioX, y: workspace.b };
    const single = flow(vertical(from, to), 'link', from, to, 'tool', terminal(to, 'up'), terminal(from, 'down'));
    for (const tool of tools) flows.tools.set(tool.dataset.tool ?? '', single);
    writesLabel.style.maxHeight = '';
    writesLabel.style.maxWidth = `${Math.round(plugin.r - ioX - 16)}px`;
    after(writesLabel, { x: ioX, y: middle }, false);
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
  /** A read: from the tool back to the agent runtime, in the teal (in the sky until 5 December 2026), the tool lit while it is read. */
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
   * 2 December 2026: "no need to add in grey 'before a tool call'; the hook's name describes itself; it adds noise"). At
   * rest the last one stays, unlit; the page names the first one at first (src/pages/index.astro). */
  const fire = (hook?: string) => {
    if (hook) hookName.textContent = hook;
    hookLabel.classList.toggle('is-firing', Boolean(hook));
  };
  /** The tool the agent runtime calls, named beside the hook, where the link to the workspace leaves (Clément Cazaud,
   * 4 December 2026: "add next to hooks: tools, interacting with the workspace part"): lit in the teal while it reads or
   * writes, as the context tool it reads or writes (in the sky while it read until 5 December 2026: "there are still some
   * blue items in agent runtime tools!"), and in the teal of the hook when it is called for
   * something else, the shell or the dispatch of a subagent. When the hook is not about a tool call, the last one called
   * stays, unlit (the same day: "the tool item is sometimes completely absent"; nothing was named then); the page names
   * the first one that reads the workspace at first. */
  const call = (name?: string, mode: 'read' | 'write' | 'call' = 'call') => {
    if (name) toolName.textContent = name;
    toolLabel.classList.toggle('is-read', Boolean(name) && mode === 'read');
    toolLabel.classList.toggle('is-written', Boolean(name) && mode === 'write');
    toolLabel.classList.toggle('is-called', Boolean(name) && mode === 'call');
  };
  const invoke = (names: string[] = []) => features.forEach((item) => item.classList.toggle('is-invoked', names.includes(item.dataset.feature ?? '')));

  function play() {
    stop();
    if (!visible || still.matches) return;
    const step = session[at];
    // A read goes up to no command: the link of the commands stays still, unnamed.
    const command = step.command ? flows.commands.get(step.hook) : undefined;
    // The write of the round, the next to land: its tool named from the check of its authorization to its landing.
    const writing = step.write ? calls[writes[landed % writes.length].tool].write : undefined;
    flows.commands.forEach((item) => item.group.classList.remove('is-no', 'is-ok'));
    label.textContent = step.command ?? '';
    placeCommand();
    judge(undefined);
    timers.push(window.setTimeout(() => {
      fire(step.hook);
      invoke(step.features);
      send(command, 650);
      if (step.read) call(calls[step.read].read, 'read');
      else if (writing) call(writing, 'write');
      else call(step.tool);
    }, 300));
    // What the tool reads comes back from its context tool once it is called.
    if (step.read) {
      const slug = step.read;
      timers.push(window.setTimeout(() => read(slug), 450));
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
    call();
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
