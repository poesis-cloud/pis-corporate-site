/**
 * The drawing of the solution on the home page (src/components/SolutionLevels.astro): what it shows. The constituents
 * of the SAF Agentic Organization as the home page lists them, its context tools, the process of the agent runtime, the
 * adapter, the commands of the harness and what binds them. Drawn on branch lab/solution-ux from 5 to 6 December 2026,
 * then put on the home page at Clément Cazaud's word (6 December 2026: « puis on intègre dans le site... »).
 */
import { platformSolutions, type DeliveryState, type Feature } from './poesis-platform.ts';

const saf = platformSolutions.find((solution) => solution.slug === 'saf')!;
const productOf = (slug: string) => saf.products.find((product) => product.slug === slug)!;

interface ShownFeature { name: string; blurb: string; state: DeliveryState }
const shownNames: { [slug: string]: string } = {
  artifacts: 'Artifact schemas',
  'skills-instructions-prompt-injection': 'Skill & instruction injection',
};
const shownBlurbs: { [slug: string]: string } = {
  agents: 'Declare the agents of the organization: orchestrators, which drive its workflows; SAFe roles, which own its artifacts; experts, which challenge them.',
  artifacts: 'Declare each artifact kind: its schema, against which every write is validated, and its template, from which a worker starts.',
};
const fromCatalog = (feature: Feature): ShownFeature => ({ name: shownNames[feature.slug] ?? feature.name, blurb: shownBlurbs[feature.slug] ?? feature.blurb, state: feature.delivery.state });
const added: { [product: string]: { after: string; features: ShownFeature[] }[] } = {
  'safe-agentic-organization': [{
    after: 'artifacts',
    features: [
      { name: 'Access Control List', blurb: 'Declare roles, each granting the creation, update or deletion of artifact kinds, and the agents that hold them; the harness checks these grants at every write.', state: 'delivered' },
      { name: 'Workspace', blurb: 'Declare the workspace: where every artifact kind lives, with its template and cardinality.', state: 'delivered' },
      { name: 'Cognition', blurb: 'Integrate the intelligence models your organization allows, each rated on the capabilities the harness defines, as Cognify sets them; the harness resolves one for each step.', state: 'planned' },
    ],
  }],
};
const shownOrder: { [product: string]: string[] } = {
  'safe-agentic-organization': ['Agents', 'Skills', 'Instructions', 'Artifact schemas', 'Access Control List', 'Workflows', 'Workspace', 'Cognition'],
};
const featuresOf = (slug: string) => {
  const features = productOf(slug).features.flatMap((feature) => [
    fromCatalog(feature),
    ...(added[slug] ?? []).filter((insert) => insert.after === feature.slug).flatMap((insert) => insert.features),
  ]);
  const order = shownOrder[slug];
  return order ? [...features].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)) : features;
};

export const organization = { icon: 'org-agents', product: 'SAF Agentic Organization', label: 'Constituents', features: featuresOf('safe-agentic-organization') } as const;
export const harness = { icon: 'shield-check', product: 'SAF Agentic Harness' } as const;
export const workspace = { icon: 'database', product: 'SAF Agentic Workspace', label: 'Your context tools' } as const;
/**
 * The AI assistant, as its window names it, the use cases' and the solution's (Clément Cazaud, 6 December 2026: "your AI
 * assistant with SAF plugged in", and « Met en gras Your AI Assistant que l'utilisateur comprenne dès le premier coup
 * d'oeil qu'est ce qu'il a à l'écran »): its name, bold, then SAF in it ("Your AI Assistant augmented by the Poesis SAF
 * plugin" until then); under the plugin, its agent runtime.
 */
export const assistant = { name: 'Your AI Assistant', plugged: 'with SAF plugged in', runtime: 'Agent Runtime' };

export const contextTools = [
  { slug: 'backlog', name: 'Backlog', kind: 'MCP server', artifacts: ['https://acme.atlassian.net/PAY-142', 'https://acme.atlassian.net/PAY-97'] },
  { slug: 'reference-framework', name: 'Ref framework', kind: 'Files', artifacts: ['file:///reference/api-rules.md', 'file:///reference/secure-coding.md'] },
  { slug: 'code', name: 'Code', kind: 'Files', artifacts: ['file:///src/cart/save-cart.ts', 'file:///src/cart/cart.test.ts'] },
];

/**
 * The process of the agent runtime and the adapter, on the plugin's side, between it and the harness (Clément Cazaud,
 * 5 December 2026: "for each box, each process, with adapter hooking to agent runtime on plugin side, and calling
 * harness. The runtime process motorize the plugin process."). What binds one to the other is the adapter's table
 * (saf-agentic-harness, def/adapter/github-copilot/spec.md, "Hook → boundary binding"): each hook of the agent runtime,
 * and for a tool call the tool, to the commands of the harness.
 */

/**
 * The process of the agent runtime: what it does with a request, none in particular. Its nodes are its hooks, in the
 * order they fire, as the adapter's specification observes them (def/adapter/github-copilot/spec.md), and the tool a
 * call runs. Drawn on one line, without its loops (Clément Cazaud, 6 December 2026: « enleve les boucle du process agent
 * runtime »).
 */
export interface RuntimeNode {
  slug: string;
  kind: 'you' | 'hook' | 'tool';
  /** A hook, as the agent runtime names it, in the parts its name may break at. */
  name: string[];
  hint: string;
}
export const runtime = {
  you: ['you ask', 'you decide'],
  nodes: [
    { slug: 'you', kind: 'you', name: ['You'], hint: 'Your request starts a turn of the agent runtime. When its agent stops, the result comes back to you: any judgment on it is yours.' },
    { slug: 'prompt-submitted', kind: 'hook', name: ['userPrompt', 'Submitted'], hint: 'Fires as you submit your request. The adapter opens the session of the orchestrator in the harness (start-session).' },
    { slug: 'prompt-transformed', kind: 'hook', name: ['userPrompt', 'Transformed'], hint: 'Fires as the agent runtime prepares your request. The adapter asks the harness for what the workflow declares for its orchestrator, and adds it to the prompt (resolve-workflow-instructions, resolve-workflow-skills).' },
    { slug: 'pre-call', kind: 'hook', name: ['preTool', 'Use'], hint: 'Fires before each tool call of the agent. A request to the harness, the hook runs itself, and answers with its result (resolve-step, resolve-step-model). Before the tool that starts a subagent: may the step start? (check-step-preconditions).' },
    { slug: 'subagent-start', kind: 'hook', name: ['subagent', 'Start'], hint: 'Fires as a subagent starts. The adapter opens the session of the step\'s agent, and adds what the step declares for it (start-session, resolve-step-instructions, resolve-step-skills).' },
    { slug: 'pre-subcall', kind: 'hook', name: ['preTool', 'Use'], hint: 'Fires before each tool call of the subagent. Before a write: is it a privilege of the acting agent? (check-step-authorization). A read asks nothing.' },
    { slug: 'tool', kind: 'tool', name: ['tool'], hint: 'The tool runs: it reads one of your context tools, or writes into it.' },
    { slug: 'post-subcall', kind: 'hook', name: ['postTool', 'Use'], hint: 'Fires after each tool call of the subagent. After a write: is what was written valid? (check-step-artifact). A write that fails is reverted.' },
    { slug: 'subagent-stop', kind: 'hook', name: ['subagent', 'Stop'], hint: 'Fires as the subagent returns. The adapter closes the session of the step\'s agent (end-session).' },
    { slug: 'post-call', kind: 'hook', name: ['postTool', 'Use'], hint: 'Fires after each tool call of the agent. After the tool that ran the subagent: did the step deliver? (check-step-postconditions).' },
    { slug: 'agent-stop', kind: 'hook', name: ['agent', 'Stop'], hint: 'Fires as the agent stops. The adapter closes the session of the orchestrator (end-session).' },
  ] satisfies RuntimeNode[],
};

/** The adapter: on the plugin's side, between the two processes (saf-agentic-harness, def/adapter). */
export const adapter = {
  name: 'Adapter',
  hint: 'The adapter, in the plugin: one for each AI assistant, over a shared base. It hooks into the events of the agent runtime, and calls the harness: one command for each of its functions.',
};

/**
 * The fourth drawing: three levels, as the hero draws its organizations. Clément Cazaud, 5 December 2026, of the two
 * processes: "that starts to get awesome.... but much more room for improvement. Simplification, yet we keep it
 * precise, rationalization, style and layout consistency... plugin process become the process of harness command
 * sequence based on runtime's hooks. We link to each commands what constituents they take from the organization. We
 * show under each the log of each command with status. The graph layout must be like the organization in hero first
 * section of the main page, with an additional level (3 levels). Through the adapter joins all flows between runtime
 * process and harness process. On top of the harness process, the organization constituents flowing to its commands.
 * There must also be a junction point of flows between the harness process and the org. Drop the harness features. Do
 * the same flowing design between the runtime and the workspace as between the runtime and the harness process".
 *
 * So the process of the harness is its commands, in the order of its specification (saf-agentic-harness,
 * def/core/spec.md, "The harness functions": twelve functions, numbered 0 to 11, "for a given step, its function
 * invocations MUST appear in that legal order"). For each: the constituents of the organization it takes; and the
 * status it writes in the log when all is well ("Every completed function invocation appends exactly one entry to the
 * log of the session it ran in"; "The only status is the function's outcome": 0 `started`; 1, 2, 4, 6 and 7
 * `resolved`; 3 `step-resolution` or `no-next-step`; 5 and 10 `pass` or `fail`; 8 `allowed` or `denied`; 9 `valid` or
 * `reverted`; 11 `ended`).
 *
 * The fifth drawing, 6 December 2026, of those three levels: « trop large, volumineux essaye plutot de mettre l'org en
 * horizontal avec le process harness, plus comme sur l'autre illustration dans cette page en capture, avec au milieu
 * l'adaptateur. Une illustration plus fine, élégante. Ne fait qu'apparaitre temporairement les nouveaux statuts de
 * fonctions. », then « enleve l'idée des logs » and « quand la commande est appellé, elle laisse place à ce qu'elle
 * fait puis enfin son statut, avent de se ré-afficher.... qq chose de plus compacte ». So a command has one place, and
 * no log is kept. What a command does was shown there before its status, until he said, the same day, of the drawing
 * that followed: « les commandes du harness sont auto descriptives, pas besoin de les alterner à l'interaction avec une
 * description! seulement leur statut. » So: its name; once it has answered, its status; then its name again.
 */
export interface HarnessCommand {
  slug: string;
  /** Its name, in the parts it breaks at. */
  name: string[];
  /** The constituents of the organization it takes, as the drawing names them. None for `end-session`. */
  takes: string[];
  /** Its status when all is well: the outcome of the function, shown in the place of its name once it has answered. */
  status: string;
  hint: string;
}
export const commands: HarnessCommand[] = [
  { slug: 'start-session', name: ['start-', 'session'], takes: ['Agents'], status: 'started', hint: 'Opens the session of an agent of the organization, the orchestrator\'s as you ask, then the agent\'s of each step as its subagent starts, and creates its log: this entry is its first line.' },
  { slug: 'resolve-workflow-instructions', name: ['resolve-', 'workflow-', 'instructions'], takes: ['Workflows', 'Instructions'], status: 'resolved', hint: 'Resolves the instructions the workflow declares for its orchestrator (its keys orchestrator and instructions). They are injected into the orchestrator\'s session as it opens.' },
  { slug: 'resolve-workflow-skills', name: ['resolve-', 'workflow-', 'skills'], takes: ['Workflows', 'Skills'], status: 'resolved', hint: 'Resolves the skills the workflow declares for its orchestrator (its key skills). They are loaded into the orchestrator\'s session as it opens.' },
  { slug: 'resolve-step', name: ['resolve-', 'step'], takes: ['Workflows', 'Agents'], status: 'step-resolution', hint: 'Resolves the next step: the first one the workflow declares (its keys steps and stepCondition) that the log does not have as executed and whose step conditions hold, with its agent. Or answers that there is no next step. The harness alone governs the sequence.' },
  { slug: 'resolve-step-model', name: ['resolve-', 'step-', 'model'], takes: ['Workflows', 'Cognition'], status: 'resolved', hint: 'Resolves the model that serves the step: the capabilities the step declares (its key capabilities), weighed against those of each model your organization allows.' },
  { slug: 'check-step-preconditions', name: ['check-', 'step-', 'preconditions'], takes: ['Workflows'], status: 'pass', hint: 'May this step start? One check for each precondition the step declares (its key conditions). Its subagent starts only if every one passes.' },
  { slug: 'resolve-step-instructions', name: ['resolve-', 'step-', 'instructions'], takes: ['Workflows', 'Instructions'], status: 'resolved', hint: 'Resolves the instructions the step declares for its agent (its key instructions). They are injected into that agent\'s session as it starts.' },
  { slug: 'resolve-step-skills', name: ['resolve-', 'step-', 'skills'], takes: ['Workflows', 'Skills'], status: 'resolved', hint: 'Resolves the skills the step declares for its agent (its key skills). They are loaded into that agent\'s session as it starts.' },
  { slug: 'check-step-authorization', name: ['check-', 'step-', 'authorization'], takes: ['Access Control List', 'Workspace'], status: 'allowed', hint: 'Before each write: is it a privilege the access control list grants the acting agent, on that kind of artifact, where the workspace declares it lives? The workflow declares nothing here. A read asks nothing.' },
  { slug: 'check-step-artifact', name: ['check-', 'step-', 'artifact'], takes: ['Artifact schemas'], status: 'valid', hint: 'After each write: what was written is validated against the schema of its kind. A write that fails is reverted, and its agent writes again.' },
  { slug: 'check-step-postconditions', name: ['check-', 'step-', 'postconditions'], takes: ['Workflows'], status: 'pass', hint: 'Did this step deliver? It must have changed exactly one artifact of the kind it declares (its key artifact), and every postcondition it declares must hold (its key conditions). The next resolution reads this entry of the log, and nothing else.' },
  { slug: 'end-session', name: ['end-', 'session'], takes: [], status: 'ended', hint: 'Closes the session of an agent: the last entry of its log. It takes nothing from the organization.' },
];

/**
 * What binds the two processes: the commands the adapter calls as each hook of the agent runtime fires, in their order
 * (saf-agentic-harness, def/adapter/github-copilot/spec.md, "Hook → boundary binding", and def/harness.sd.puml). By the
 * node of the agent runtime's process (`runtime`, above); `preToolUse` and `postToolUse` stand there twice, around a
 * tool call of the agent and around one of its subagent.
 */
export const binding: { [node: string]: string[] } = {
  'prompt-submitted': ['start-session'],
  'prompt-transformed': ['resolve-workflow-instructions', 'resolve-workflow-skills'],
  'pre-call': ['resolve-step', 'resolve-step-model', 'check-step-preconditions'],
  'subagent-start': ['start-session', 'resolve-step-instructions', 'resolve-step-skills'],
  'pre-subcall': ['check-step-authorization'],
  'post-subcall': ['check-step-artifact'],
  'subagent-stop': ['end-session'],
  'post-call': ['check-step-postconditions'],
  'agent-stop': ['end-session'],
};
/** The hooks that have the adapter call a command, as the agent runtime names them. */
export const callersOf = (command: string) => [...new Set(runtime.nodes.filter((node) => binding[node.slug]?.includes(command)).map((node) => node.name.join('')))];
