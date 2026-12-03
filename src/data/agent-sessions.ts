/**
 * agent-sessions.ts — the sessions the use case replays: every human profile of SAF Agentic
 * Organization, each with its own workflows, connected by hand-offs from one person to another.
 * Played by AgentPrompt on the home page.
 *
 * Decided by Clément Cazaud, 26 November 2026: a scenario hands off to another person (the Product
 * Manager to the System Architect, the Product Owner to the developer); the scenarios are
 * connected; each human profile is the user of the agent that owns the main artifacts of their
 * trade; the visitor picks a domain, an organization and a profile, as in "Find your path", with no
 * example wording around it; every human profile of the organization is offered, and choosing one
 * plays their workflows, not only one.
 *
 * A human profile here is an owner: the role whose agent drafts a main artifact, or records the
 * person's decision on it (saf-agentic-organization docs/usage-model.md: "The owner is a SAFe
 * role"). The experts, who only challenge, are not profiles. The value-management-officer only
 * records events and decisions: it owns no main artifact, so it is no profile either.
 *
 * What a step is, who challenges, what is checked and where the decision is recorded come from the
 * workflows themselves (saf-workflows.ts, generated from the organization). Written here, as an
 * example: what the person asks, the slugs, what was drafted, the question at the gate and the
 * hand-offs. Each state recorded is a legal move of its artifact (its schema, read the same day).
 */
import { safWorkflows } from './saf-workflows.ts';

export type ProfileKey =
  | 'portfolio-manager' | 'epic-owner' | 'enterprise-architect'
  | 'solution-manager' | 'solution-architect' | 'solution-train-engineer' | 'procurement-manager'
  | 'product-manager' | 'system-architect' | 'release-train-engineer' | 'release-manager' | 'devops-engineer'
  | 'product-owner' | 'scrum-master' | 'developer';

export type LayerKey = 'portfolio' | 'solution' | 'art' | 'team';

/** The layers of the organization, in the order of the flow, each with its Kanban. */
export const layers: { key: LayerKey; name: string; kanban: string }[] = [
  { key: 'portfolio', name: 'Portfolio', kanban: 'Portfolio Kanban' },
  { key: 'solution', name: 'Large Solution', kanban: 'Solution Train Kanban' },
  { key: 'art', name: 'Agile Release Train', kanban: 'ART Kanban' },
  { key: 'team', name: 'Team', kanban: 'Team Kanban' },
];

/** A person of the organization, and the agent that owns the main artifacts of their trade. */
export interface Profile {
  key: ProfileKey;
  /** The person, as the visitor recognizes them. */
  name: string;
  /** The agent they work with: it drafts and revises what they own; they decide. */
  agent: string;
  /** What that agent owns. */
  owns: string;
  layer: LayerKey;
  /** Their domains, in organization-domains.ts: choosing one of them opens on the first profile that works in it. */
  domains: string[];
}

export const profiles: Profile[] = [
  { key: 'portfolio-manager', name: 'Portfolio Manager', agent: 'portfolio-manager', owns: 'the Strategic Themes, the Portfolio Vision and Roadmap, and the Lean Budgets', layer: 'portfolio', domains: ['portfolio'] },
  { key: 'epic-owner', name: 'Epic Owner', agent: 'epic-owner', owns: 'the Epics and their Lean Business Cases', layer: 'portfolio', domains: ['portfolio'] },
  { key: 'enterprise-architect', name: 'Enterprise Architect', agent: 'enterprise-architect', owns: 'the Architecture Vision and the enabler Epics', layer: 'portfolio', domains: ['architecture', 'portfolio'] },
  { key: 'solution-manager', name: 'Solution Manager', agent: 'solution-manager', owns: 'the Solution Vision and Roadmap, and the Capabilities', layer: 'solution', domains: ['large-solution'] },
  { key: 'solution-architect', name: 'Solution Architect', agent: 'solution-architect', owns: 'the Solution Intent and the enabler Capabilities', layer: 'solution', domains: ['architecture', 'large-solution'] },
  { key: 'solution-train-engineer', name: 'Solution Train Engineer', agent: 'solution-train-engineer', owns: 'the Solution Train canvas and its PI Objectives', layer: 'solution', domains: ['large-solution'] },
  { key: 'procurement-manager', name: 'Procurement Manager', agent: 'procurement-manager', owns: 'the supplier agreements', layer: 'solution', domains: ['large-solution'] },
  { key: 'product-manager', name: 'Product Manager', agent: 'product-manager', owns: 'the Product Vision and Roadmap, and the Features', layer: 'art', domains: ['product'] },
  { key: 'system-architect', name: 'System Architect', agent: 'system-architect', owns: 'the architecture decisions, the NFRs and the enabler Features', layer: 'art', domains: ['architecture'] },
  { key: 'release-train-engineer', name: 'Release Train Engineer', agent: 'release-train-engineer', owns: 'the ART canvas and the PI Objectives', layer: 'art', domains: ['product'] },
  { key: 'release-manager', name: 'Release Manager', agent: 'release-manager', owns: 'the releases', layer: 'art', domains: ['product'] },
  { key: 'devops-engineer', name: 'DevOps Engineer', agent: 'devops-engineer', owns: 'the map of the delivery pipeline', layer: 'art', domains: ['software'] },
  { key: 'product-owner', name: 'Product Owner', agent: 'product-owner', owns: 'the Stories', layer: 'team', domains: ['software'] },
  { key: 'scrum-master', name: 'Scrum Master', agent: 'scrum-master', owns: 'the team charter and the iteration plans', layer: 'team', domains: ['software'] },
  { key: 'developer', name: 'Developer', agent: 'software-engineer', owns: 'the code changes', layer: 'team', domains: ['software'] },
];

/** The profile the use case opens on. */
export const openingProfile: ProfileKey = 'product-manager';

/** The profile a domain opens on, when the one shown does not work in it: where its work starts. */
export const domainOpening: { [domain: string]: ProfileKey } = {
  portfolio: 'portfolio-manager',
  'large-solution': 'solution-manager',
  product: 'product-manager',
  architecture: 'system-architect',
  software: 'product-owner',
};

/** What records the person's decision after the gate, in a new session: a move of state, or the decision itself. */
export interface Recorded {
  workflow: string;
  /** The item moved, when it is not the one the scene worked on. */
  slug?: string;
  /** The state a transition records. */
  to?: string;
}

/** One session of a profile: one workflow, as the person lives it. */
export interface Scene {
  workflow: string;
  /** The item the workflow works on. */
  slug: string;
  /** What the person asks. */
  ask: string;
  /** What the orchestrator says before it proposes the workflow. */
  intro?: string;
  /** A loop: what the owner's agent did at the draft, after its name. */
  drafted?: string;
  /** A loop: what the owner's agent did at the revision, after its name. */
  revised?: string;
  /** A loop: the question at the person's gate. */
  gate?: string;
  choices?: string[];
  /** The person's decision at the gate. */
  decision?: string;
  /** A loop: what records the decision. */
  then?: Recorded[];
  /** A transition on its own: the state recorded. */
  state?: string;
  /** The work arrives from another person, or goes to one. */
  from?: { profile: ProfileKey; text: string };
  to?: { profile: ProfileKey; text: string };
}

export const scenes: { [key in ProfileKey]: Scene[] } = {
  'portfolio-manager': [
    {
      workflow: 'strategic-themes', slug: 'themes-2027',
      ask: 'Set our Strategic Themes for next year. Customers should serve themselves online.',
      drafted: 'drafted the Strategic Themes as Objectives and Key Results, tied to the enterprise strategy',
      gate: 'The Strategic Themes are at your gate, with each expert’s verdict. Do you accept them?',
      then: [{ workflow: 'portfolio-gate-decision' }],
      to: { profile: 'epic-owner', text: 'an Epic for the theme “customers serve themselves”, invoices first' },
    },
    {
      workflow: 'strategic-investment-planning', slug: 'budgets-2027',
      ask: 'Set the budgets of our value streams for next year, with their guardrails.',
      drafted: 'drafted the Lean Budgets of each value stream, and their guardrails',
      gate: 'The Lean Budgets are at your gate, with each expert’s verdict. They are a working document: committing a budget stays with those who hold that authority. Do you accept them?',
      then: [{ workflow: 'portfolio-gate-decision' }],
    },
  ],
  'epic-owner': [
    {
      workflow: 'epic-hypothesis', slug: 'invoice-self-service',
      from: { profile: 'portfolio-manager', text: 'an Epic for the theme “customers serve themselves”, invoices first' },
      ask: 'Customers should find, download and pay their invoices online, without calling us.',
      intro: 'That is an Epic.',
      drafted: 'drafted the Epic hypothesis: who benefits, the outcome expected, its leading indicators',
      gate: 'The Epic is at your gate, with each expert’s verdict. Is it ready for Portfolio Leadership to review?',
      then: [{ workflow: 'epic-transition', to: 'reviewing' }],
    },
    {
      workflow: 'lean-business-case', slug: 'invoice-self-service-case',
      ask: 'Portfolio Leadership moved invoice-self-service to analyzing. Write its Lean Business Case.',
      drafted: 'drafted the Lean Business Case: the MVP, its cost, the value expected, and a go recommendation',
      gate: 'The Lean Business Case is at your gate, with each expert’s verdict. It recommends go. Do you accept it?',
      then: [{ workflow: 'portfolio-gate-decision' }, { workflow: 'epic-transition', slug: 'invoice-self-service', to: 'ready' }],
      to: { profile: 'product-manager', text: 'invoice-self-service is ready: split it into Features' },
    },
  ],
  'enterprise-architect': [
    {
      workflow: 'architecture-vision', slug: 'architecture-vision-2027',
      ask: 'Renew our Architecture Vision, so that the runway can carry customer self-service.',
      drafted: 'drafted the Architecture Vision: the technology strategy, its roadmap and the runway it needs',
      gate: 'The Architecture Vision is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'portfolio-gate-decision' }],
    },
    {
      workflow: 'epic-enabler-hypothesis', slug: 'customer-identity-platform',
      ask: 'Every self-service product will need customers to sign in: one identity platform for all of them.',
      intro: 'That is an enabler Epic.',
      drafted: 'drafted the enabler Epic hypothesis: the runway it builds, the Epics it enables, its leading indicators',
      gate: 'The enabler Epic is at your gate, with each expert’s verdict. Is it ready for Portfolio Leadership to review?',
      then: [{ workflow: 'epic-enabler-transition', to: 'reviewing' }],
    },
  ],
  'solution-manager': [
    {
      workflow: 'capability-refinement', slug: 'online-invoice-access',
      ask: 'invoice-self-service is ready. Write the Capability our trains share: customers reach their invoices online.',
      intro: 'That is a Capability, across your trains.',
      drafted: 'drafted the Capability: benefit hypothesis, acceptance criteria, WSJF, and the Features each ART would take',
      gate: 'The Capability is at your gate, with each expert’s verdict. Is it ready for Pre-Plan?',
      then: [{ workflow: 'capability-transition', to: 'ready' }],
      to: { profile: 'solution-train-engineer', text: 'online-invoice-access is ready: plan it across the trains' },
    },
    {
      workflow: 'solution-vision', slug: 'billing-solution-vision',
      ask: 'Describe where our billing solution is going, across the trains and suppliers that build it.',
      drafted: 'drafted the Solution Vision: the needs of customers and stakeholders, and the solution proposed',
      gate: 'The Solution Vision is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
  ],
  'solution-architect': [
    {
      workflow: 'solution-intent', slug: 'billing-solution-intent',
      ask: 'Record what our billing solution must do and how it is designed, its interfaces and standards included.',
      drafted: 'drafted the Solution Intent: fixed and variable intent, interfaces, NFRs, standards, verification and traceability',
      gate: 'The Solution Intent is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
    {
      workflow: 'capability-enabler-refinement', slug: 'shared-sign-in',
      ask: 'customer-identity-platform is ready. Write the enabler our trains need from it: one sign-in, shared.',
      intro: 'That is an enabler Capability.',
      drafted: 'drafted the enabler Capability: the runway it extends, its acceptance criteria, its WSJF',
      gate: 'The enabler Capability is at your gate, with each expert’s verdict. Is it ready for Pre-Plan?',
      then: [{ workflow: 'capability-enabler-transition', to: 'ready' }],
    },
  ],
  'solution-train-engineer': [
    {
      workflow: 'solution-train-pi-planning', slug: 'billing-pi-12',
      from: { profile: 'solution-manager', text: 'online-invoice-access is ready: plan it across the trains' },
      ask: 'Bring together the PI plans of our trains for PI 12.',
      drafted: 'drafted the Solution Train PI Objectives, the planning board and the risks',
      gate: 'The PI Objectives are at your gate, with each expert’s verdict. Do you accept them?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
    {
      workflow: 'solution-train-launch', slug: 'billing-solution-train',
      ask: 'Define our Solution Train: its mission, its trains and suppliers, its roles and its cadence.',
      drafted: 'drafted the Solution Train canvas: mission, ARTs and suppliers, roles, cadence',
      gate: 'The canvas is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
  ],
  'procurement-manager': [
    {
      workflow: 'supplier-engagement', slug: 'print-and-mail-supplier',
      ask: 'Bring our print-and-mail supplier into the train’s cadence, for the customers who still want paper invoices.',
      drafted: 'drafted the supplier agreement: scope, cadence, quality expected and compliance obligations',
      gate: 'The agreement is at your gate, with each expert’s verdict. The organization signs nothing: the agreement goes to those who sign. Can it leave draft, for negotiation?',
      then: [{ workflow: 'supplier-agreement-transition', to: 'negotiating' }],
    },
  ],
  'product-manager': [
    {
      workflow: 'feature-refinement', slug: 'invoice-pdf-export',
      from: { profile: 'epic-owner', text: 'invoice-self-service is ready: split it into Features' },
      ask: 'Customers need to export their invoices as PDF.',
      intro: 'That is a Feature of invoice-self-service, for your release train.',
      drafted: 'drafted the Feature: benefit hypothesis, acceptance criteria, WSJF',
      revised: 'answered every finding; one is deferred: how PDFs are rendered needs an architecture decision',
      gate: 'The Feature is at your gate, with each expert’s verdict and the finding deferred. Is it ready for PI Planning?',
      then: [{ workflow: 'feature-transition', to: 'ready' }],
      to: { profile: 'system-architect', text: 'invoice-pdf-export is ready, and needs a decision on PDF rendering' },
    },
    {
      workflow: 'product-roadmap', slug: 'billing-roadmap',
      ask: 'Forecast what our train delivers over the next three PIs.',
      drafted: 'drafted the Product Roadmap: the committed PI, and the next two as a forecast',
      gate: 'The roadmap is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'art-gate-decision' }],
    },
  ],
  'system-architect': [
    {
      workflow: 'architecture-decision', slug: 'invoice-pdf-rendering',
      from: { profile: 'product-manager', text: 'invoice-pdf-export is ready, and needs a decision on PDF rendering' },
      ask: 'Decide how invoices are rendered as PDF, for invoice-pdf-export.',
      drafted: 'drafted the decision: context, options kept open, the decision proposed, its consequences',
      gate: 'The decision is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'adr-transition', to: 'accepted' }],
      to: { profile: 'release-train-engineer', text: 'invoice-pdf-export can be planned: its rendering is decided' },
    },
    {
      workflow: 'nfr-refinement', slug: 'billing-nfrs',
      ask: 'Bound how fast an invoice renders, and how often rendering may fail.',
      drafted: 'drafted the register of nonfunctional requirements, each one bounded, measurable and verifiable',
      gate: 'The NFRs are at your gate, with each expert’s verdict. Do you accept them?',
      then: [{ workflow: 'art-gate-decision' }],
    },
  ],
  'release-train-engineer': [
    {
      workflow: 'pi-planning', slug: 'pi-12',
      from: { profile: 'system-architect', text: 'invoice-pdf-export can be planned: its rendering is decided' },
      ask: 'Plan PI 12 for our train.',
      drafted: 'drafted the team and ART PI Objectives, the planning board and the PI risks',
      gate: 'The PI Objectives are at your gate, with each expert’s verdict. Do you accept them?',
      then: [{ workflow: 'art-gate-decision' }],
      to: { profile: 'product-owner', text: 'invoice-pdf-export is planned in PI 12: split it into Stories' },
    },
    {
      workflow: 'inspect-and-adapt', slug: 'pi-12-inspect-and-adapt',
      ask: 'PI 12 is over. Run our Inspect and Adapt.',
      drafted: 'drafted the record of the PI: its result against the objectives, the problems found, the improvement items',
      gate: 'The record is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'art-gate-decision' }],
    },
  ],
  'release-manager': [
    {
      workflow: 'release-on-demand', slug: 'invoice-pdf-export-release',
      from: { profile: 'product-owner', text: 'the Stories of invoice-pdf-export are accepted: the Feature is built' },
      ask: 'Plan the release of invoice-pdf-export.',
      drafted: 'drafted the release: what goes to which customers, how, how its outcome is measured, with its readiness evidence',
      gate: 'The release is at your gate, with each expert’s verdict. Is it ready?',
      then: [{ workflow: 'release-transition', to: 'ready' }],
    },
  ],
  'devops-engineer': [
    {
      workflow: 'delivery-pipeline', slug: 'billing-delivery-pipeline',
      ask: 'Map our delivery pipeline from idea to release, and find where work waits.',
      drafted: 'drafted the map of the Continuous Delivery Pipeline, its bottlenecks, and the enablers that remove them',
      gate: 'The map is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'art-gate-decision' }],
      to: { profile: 'system-architect', text: 'feature-enabler-refinement: remove the slowest bottleneck' },
    },
  ],
  'product-owner': [
    {
      workflow: 'story-refinement', slug: 'export-one-invoice',
      from: { profile: 'release-train-engineer', text: 'invoice-pdf-export is planned in PI 12: split it into Stories' },
      ask: 'Write the first story of invoice-pdf-export: export one invoice.',
      drafted: 'drafted the Story: user voice, acceptance criteria, an estimate',
      gate: 'The Story is at your gate, with each expert’s verdict. Is it ready for Iteration Planning?',
      then: [{ workflow: 'story-transition', to: 'ready' }],
      to: { profile: 'developer', text: 'export-one-invoice is ready: implement it' },
    },
    {
      workflow: 'story-transition', slug: 'export-one-invoice',
      from: { profile: 'developer', text: 'the change of export-one-invoice is merged: accept the Story' },
      ask: 'Accept export-one-invoice.',
      state: 'accepted',
      to: { profile: 'release-manager', text: 'the Stories of invoice-pdf-export are accepted: the Feature is built' },
    },
  ],
  'scrum-master': [
    {
      workflow: 'iteration-planning', slug: 'iteration-12-1',
      ask: 'Plan our first iteration of PI 12.',
      drafted: 'drafted the iteration plan: the goals, the Stories selected, the capacity behind them',
      gate: 'The iteration plan is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'team-gate-decision' }],
    },
    {
      workflow: 'team-formation', slug: 'billing-team',
      ask: 'Write our team charter: mission, members, working agreements and Definition of Done.',
      drafted: 'drafted the team charter: mission, members, working agreements, Definition of Done and Kanban',
      gate: 'The charter is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'team-gate-decision' }],
    },
  ],
  developer: [
    {
      workflow: 'story-implementation', slug: 'export-one-invoice',
      from: { profile: 'product-owner', text: 'export-one-invoice is ready: implement it' },
      ask: 'Implement export-one-invoice.',
      drafted: 'implemented the Story test-first on a branch, and recorded the change with its evidence',
      gate: 'The code change is at your gate, with each expert’s review. The organization never merges code: you review and merge the pull request.',
      choices: ['Approve', 'Request changes'],
      decision: 'Approved, and merged.',
      then: [{ workflow: 'code-change-transition', to: 'merged' }],
      to: { profile: 'product-owner', text: 'the change of export-one-invoice is merged: accept the Story' },
    },
  ],
};

export type SessionLine =
  | { kind: 'you'; text: string }
  | { kind: 'agent'; name: string; text: string }
  | { kind: 'harness'; text: string }
  | { kind: 'ok'; text: string }
  | { kind: 'no'; text: string }
  | { kind: 'gate'; name: string; text: string; choices: string[] }
  /** The work comes from, or goes to, another person of the organization. */
  | { kind: 'from'; profile: ProfileKey; text: string }
  | { kind: 'to'; profile: ProfileKey; text: string };

const counts = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];

/**
 * The words a prospect reads (Clément Cazaud, 26 November 2026: the chat was far too complex for
 * a prospect). An agent is named by its role, "Release Train Engineer agent", never by its slug;
 * a workflow by a phrase, "Feature refinement"; an item by its name, “Invoice pdf export”. The
 * harness says what it checked in one plain line, without its calls.
 */
const acronyms: { [word: string]: string } = { pdf: 'PDF', api: 'API', ui: 'UI', sso: 'SSO', art: 'ART', pi: 'PI', mvp: 'MVP', nfr: 'NFR', adr: 'ADR', okr: 'OKR', wsjf: 'WSJF', ux: 'UX' };
const word = (part: string) => acronyms[part] ?? part;
/** "release-train-engineer" → "Release Train Engineer". */
export const roleName = (slug: string) => slug.split('-').map((part) => acronyms[part] ?? part[0].toUpperCase() + part.slice(1)).join(' ');
/** The agent a person talks to, by its role. */
export const agentName = (slug: string) => `${roleName(slug)} agent`;
/** "feature-refinement" → "Feature refinement". */
export const workflowName = (slug: string) => { const words = slug.split('-').map(word).join(' '); return words[0].toUpperCase() + words.slice(1); };
/** "invoice-pdf-export" → "“Invoice PDF export”". */
const itemName = (slug: string) => `“${workflowName(slug)}”`;

/** The items of every scene, so that their slugs read as names wherever a text cites them. */
const itemSlugs = [...new Set(Object.values(scenes).flat().flatMap((scene) => [scene.slug, ...(scene.then ?? []).map((record) => record.slug ?? '')]).filter(Boolean))]
  .sort((a, b) => b.length - a.length);
const plain = (text: string) => itemSlugs.reduce((out, slug) => out.replace(new RegExp(`(?<![\\w-])${slug}(?![\\w-])`, 'g'), itemName(slug)), text);

export const profileOf = (key: ProfileKey) => profiles.find((profile) => profile.key === key)!;
/** The orchestrator a profile talks to: the one of its workflows. */
export const orchestratorOf = (key: ProfileKey) => safWorkflows[scenes[key][0].workflow].orchestrator;

/** The lines of a scene: what the person says, and the workflow, in plain words. */
export function linesOf(scene: Scene): SessionLine[] {
  const workflow = safWorkflows[scene.workflow];
  const agent = agentName(workflow.orchestrator);
  const item = itemName(scene.slug);
  const lines: SessionLine[] = [];
  if (scene.from) lines.push({ kind: 'from', profile: scene.from.profile, text: plain(scene.from.text) });
  lines.push({ kind: 'you', text: plain(scene.ask) });
  if (workflow.kind === 'loop') {
    const proposal = `Shall I start on ${item}?`;
    lines.push({ kind: 'agent', name: agent, text: scene.intro ? `${plain(scene.intro)} ${proposal}` : proposal });
    lines.push({ kind: 'you', text: 'Yes.' });
    const experts = `${counts[workflow.experts.length]} expert agent${workflow.experts.length === 1 ? '' : 's'} challenged it`;
    lines.push({ kind: 'agent', name: agent, text: `Your agent ${plain(scene.drafted ?? 'drafted it')}. ${experts}, and your agent ${plain(scene.revised ?? 'answered every finding')}.` });
    lines.push({ kind: 'harness', text: 'Checked by the harness: the right agent, the right schema, every expert heard.' });
    lines.push({ kind: 'gate', name: agent, text: plain(scene.gate ?? ''), choices: scene.choices ?? ['Accept', 'Concerns', 'Reject'] });
    lines.push({ kind: 'you', text: plain(scene.decision ?? 'Accept.') });
    const recorded = (scene.then ?? []).map((record) => (safWorkflows[record.workflow].kind === 'transition' ? `${itemName(record.slug ?? scene.slug)} is now ${record.to}.` : 'your decision is recorded.'));
    if (recorded.length) lines.push({ kind: 'ok', text: `Recorded: ${recorded.join(' ')}` });
  } else if (workflow.kind === 'transition') {
    lines.push({ kind: 'agent', name: agent, text: `Shall I record that ${item} is ${scene.state}?` });
    lines.push({ kind: 'you', text: 'Yes.' });
    lines.push({ kind: 'harness', text: 'Checked by the harness: a legal move, by the right agent.' });
    lines.push({ kind: 'ok', text: `Recorded: ${item} is now ${scene.state}.` });
  }
  if (scene.to) lines.push({ kind: 'to', profile: scene.to.profile, text: plain(scene.to.text) });
  return lines;
}

/** Where a hand-off leads: the scene of the other person that opens with it. */
export function followOf(profile: ProfileKey, scene: Scene): { profile: ProfileKey; scene: number } | null {
  const to = scene.to;
  if (!to) return null;
  const index = scenes[to.profile].findIndex((entry) => entry.from?.profile === profile && entry.from.text === to.text);
  return index < 0 ? null : { profile: to.profile, scene: index };
}
