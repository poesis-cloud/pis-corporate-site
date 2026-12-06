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
 * At the gate the visitor decides (Clément Cazaud, 4 December 2026: "make the gate really interactive"): they review
 * the main artifact, simplified ("real ones can be heavy"), accept it, or give feedback, never a bare reject ("you
 * can't just reject, you give feedback to the orchestrator"). Feedback runs the workflow again with it as its subject,
 * as SAF does (docs/saf/usage.md, "The user gate"): the owner's agent revises, the experts challenge again, and the
 * artifact comes back to the gate. Each session shows how the workflow is articulated: the owner's agent drafts, each
 * expert agent of the workflow challenges with its verdict, the owner's agent answers, the harness checks, the person
 * decides. From one workflow to the next, the visitor leads.
 *
 * A human profile here is an owner: the role whose agent drafts a main artifact, or records the
 * person's decision on it (saf-agentic-organization docs/usage-model.md: "The owner is a SAFe
 * role"). The experts, who only challenge, are not profiles. The value-management-officer only
 * records events and decisions: it owns no main artifact, so it is no profile either.
 *
 * What a step is, who challenges, what is checked and where the decision is recorded come from the
 * workflows themselves (saf-workflows.ts, generated from the organization). Written here, as an
 * example: what the person asks, the slugs, what was drafted, what the experts found and what became
 * of it, the artifact at the gate, the feedback offered, the question at the gate and the hand-offs.
 * Each state recorded is a legal move of its artifact (its schema, read the same day).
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

/** What an expert agent of the workflow found in the draft, and what the owner's agent did with it. */
export interface Finding {
  /** The expert, one of the workflow's. */
  by: string;
  /** What it found. */
  text: string;
  /** What the owner's agent did, after "Your agent": a verb in the past; for a finding deferred, why. */
  answer: string;
  /** Left to another workflow. */
  deferred?: boolean;
}

/** The main artifact at the gate, simplified for the visitor to review: real ones can be heavy (4 December 2026). */
export interface Artifact {
  /** What it is, as a sentence names it: "Feature", "architecture decision". */
  kind: string;
  /** What it holds at a glance, on its card at the gate. */
  facts: string[];
  /** Its fields once the findings are answered: a value, or a list. */
  fields: [string, string | string[]][];
}

/** The feedback the visitor gives at the gate, and what the workflow, run again with it as its subject, changes. */
export interface Feedback {
  /** What the visitor writes. */
  text: string;
  /** What the owner's agent did with it: a verb in the past. */
  revised: string;
  /** What it adds: to a list of the artifact, or as a field of its own. */
  adds: [string, string][];
  /** The facts on the card once revised, when they change. */
  facts?: string[];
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
  /** A loop: what the owner's agent did at the draft: a verb in the past. */
  drafted?: string;
  /** A loop: what the experts found. An expert with nothing to say has no finding. */
  findings?: Finding[];
  /** A loop: the main artifact at the gate. */
  artifact?: Artifact;
  /** A loop: the feedback the visitor may give at the gate. */
  feedback?: Feedback;
  /** A loop: the question at the person's gate. */
  gate?: string;
  /** The words of accepting and of giving feedback, when the trade has its own: approve, request changes. */
  choices?: [accept: string, feedback: string];
  /** The person's message when they accept. */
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
      findings: [
        { by: 'business-owner', text: 'No key result says whether customers are happier.', answer: 'added customer satisfaction as a key result' },
        { by: 'financial-controller', text: 'The cost savings have no baseline.', answer: 'set this year’s cost of billing as the baseline' },
      ],
      artifact: {
        kind: 'Strategic Themes',
        facts: ['3 themes', '5 key results'],
        fields: [
          ['Themes', ['Customers serve themselves online', 'Billing without manual work', 'One customer identity']],
          ['Key results', ['Half of invoice questions answered online', 'No invoice keyed by hand', 'One sign-in for all our products', 'Customer satisfaction with billing up', 'Billing costs down from this year’s']],
          ['Tied to', 'The enterprise strategy: grow without growing support'],
        ],
      },
      feedback: { text: 'Some customers still want paper: keep paper invoices on request as a constraint.', revised: 'added a constraint to the first theme: paper invoices stay available on request', adds: [['Constraints', 'Paper invoices stay available on request']] },
      gate: 'The Strategic Themes are at your gate, with each expert’s verdict. Do you accept them?',
      then: [{ workflow: 'portfolio-gate-decision' }],
      to: { profile: 'epic-owner', text: 'an Epic for the theme “customers serve themselves”, invoices first' },
    },
    {
      workflow: 'strategic-investment-planning', slug: 'budgets-2027',
      ask: 'Set the budgets of our value streams for next year, with their guardrails.',
      drafted: 'drafted the Lean Budgets of each value stream, and their guardrails',
      findings: [
        { by: 'finops-engineer', text: 'The cloud spend of the customer portal is in no budget.', answer: 'put the portal’s cloud spend in the budget of Billing and payments' },
        { by: 'enterprise-architect', text: 'The identity platform has no budget yet.', answer: 'funded it from the runway share' },
      ],
      artifact: {
        kind: 'Lean Budgets',
        facts: ['2 value streams', '3 guardrails'],
        fields: [
          ['Value streams', ['Billing and payments', 'Customer accounts']],
          ['Guardrails', ['15% of capacity for the architectural runway', 'Epics above the threshold go to Portfolio Leadership', 'Budgets reviewed every PI']],
          ['Status', 'A working document: committing a budget stays with those who hold that authority'],
        ],
      },
      feedback: { text: 'Keep a reserve for e-invoicing: it becomes mandatory.', revised: 'set aside a reserve for mandatory e-invoicing', adds: [['Guardrails', 'A reserve for mandatory e-invoicing']], facts: ['2 value streams', '4 guardrails'] },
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
      findings: [
        { by: 'enterprise-architect', text: 'The Epic needs a customer sign-in that does not exist yet.', answer: 'recorded its dependency on the identity platform' },
        { by: 'data-analyst', text: 'Days to payment are not measured today.', answer: 'added measuring them from the first release' },
      ],
      artifact: {
        kind: 'Epic',
        facts: ['3 leading indicators', 'MVP defined'],
        fields: [
          ['Hypothesis', 'If customers find, download and pay their invoices online, billing calls fall and invoices are paid sooner.'],
          ['For', 'Every customer who receives invoices'],
          ['Leading indicators', ['Share of invoices downloaded online', 'Billing calls per week', 'Days from invoice to payment']],
          ['MVP', 'View and download invoices; paying online comes next'],
          ['Depends on', 'The customer identity platform'],
        ],
      },
      feedback: { text: 'Business customers pay by bank transfer: plan for it.', revised: 'added payment by bank transfer for business customers, after the MVP', adds: [['After the MVP', 'Payment by bank transfer, for business customers']] },
      gate: 'The Epic is at your gate, with each expert’s verdict. Is it ready for Portfolio Leadership to review?',
      then: [{ workflow: 'epic-transition', to: 'reviewing' }],
    },
    {
      workflow: 'lean-business-case', slug: 'invoice-self-service-case',
      ask: 'Portfolio Leadership moved invoice-self-service to analyzing. Write its Lean Business Case.',
      drafted: 'drafted the Lean Business Case: the MVP, its cost, the value expected, and a go recommendation',
      findings: [
        { by: 'data-protection-officer', text: 'How long invoices stay online is not said.', answer: 'kept them as long as accounting law requires, no longer' },
        { by: 'security-expert', text: 'Invoices online need protection against scraping.', answer: 'added sign-in, rate limits and a penetration test to the cost' },
      ],
      artifact: {
        kind: 'Lean Business Case',
        facts: ['MVP costed', 'Recommends go'],
        fields: [
          ['MVP', 'View and download invoices online, for every customer'],
          ['Cost', 'Two teams for two PIs, sign-in, rate limits and a penetration test included'],
          ['Value expected', 'Fewer billing calls, invoices paid sooner'],
          ['Retention', 'As long as accounting law requires, no longer'],
          ['Recommendation', 'Go'],
        ],
      },
      feedback: { text: 'Compare with buying the portal of our billing vendor.', revised: 'compared building with buying: building costs less over three years, and keeps the customer data with us', adds: [['Alternative weighed', 'The billing vendor’s portal: dearer over three years, and the customer data leaves us']] },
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
      findings: [
        { by: 'security-expert', text: 'Secrets are still kept in configuration files.', answer: 'added a secrets vault to the runway' },
        { by: 'finops-engineer', text: 'Managed services have no cost guardrail.', answer: 'added a monthly cost guardrail for each service' },
      ],
      artifact: {
        kind: 'Architecture Vision',
        facts: ['3 principles', 'Roadmap over 3 PIs'],
        fields: [
          ['Principles', ['APIs first', 'One place for customer data', 'Managed services before our own']],
          ['Roadmap', ['PI 12: customer sign-in and a secrets vault', 'PI 13: the invoice archive API', 'PI 14: the payment service']],
          ['Runway', 'The identity platform and the archive API, before the Epics that need them'],
          ['Cost guardrail', 'A monthly budget for each managed service'],
        ],
      },
      feedback: { text: 'The mainframe stays five more years: say how we live with it.', revised: 'added how the mainframe and the new services coexist: through APIs only', adds: [['Coexistence', 'The mainframe stays, reached through APIs only']] },
      gate: 'The Architecture Vision is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'portfolio-gate-decision' }],
    },
    {
      workflow: 'epic-enabler-hypothesis', slug: 'customer-identity-platform',
      ask: 'Every self-service product will need customers to sign in: one identity platform for all of them.',
      intro: 'That is an enabler Epic.',
      drafted: 'drafted the enabler Epic hypothesis: the runway it builds, the Epics it enables, its leading indicators',
      findings: [
        { by: 'platform-engineer', text: 'Building our own identity service would take a year.', answer: 'proposed a managed identity service instead' },
        { by: 'data-analyst', text: 'Sign-in failures are not split by product.', answer: 'measured them for each product' },
      ],
      artifact: {
        kind: 'enabler Epic',
        facts: ['Enables 3 Epics', '2 leading indicators'],
        fields: [
          ['Hypothesis', 'One sign-in for every self-service product lets each ship without building its own.'],
          ['Runway it builds', 'A shared customer identity platform, on a managed service'],
          ['Epics it enables', ['Invoice self service', 'Online contracts', 'Customer support portal']],
          ['Leading indicators', ['Products using the shared sign-in', 'Sign-in failures per thousand, for each product']],
        ],
      },
      feedback: { text: 'Business customers have several users on one account.', revised: 'added several users per business account, each with their own sign-in', adds: [['Business accounts', 'Several users on one account, each with their own sign-in']] },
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
      findings: [
        { by: 'compliance-officer', text: 'E-invoicing law requires a structured format.', answer: 'added the e-invoicing format to the criteria' },
        { by: 'systems-engineer', text: 'No train owns the archive interface.', answer: 'gave it to the Platform ART' },
      ],
      artifact: {
        kind: 'Capability',
        facts: ['4 acceptance criteria', 'WSJF 18', '2 ARTs'],
        fields: [
          ['Benefit hypothesis', 'Customers reach every invoice online, from any of our products.'],
          ['Acceptance criteria', ['A customer sees all their invoices in one place', 'Each invoice downloads as PDF', 'Only its customer sees an invoice', 'Invoices follow the e-invoicing format']],
          ['Features by ART', ['Billing ART: the invoice list and the PDF export', 'Platform ART: the archive interface']],
          ['WSJF', '18'],
        ],
      },
      feedback: { text: 'Some customers are blind: invoices must read with a screen reader.', revised: 'added a criterion: invoices read with a screen reader', adds: [['Acceptance criteria', 'Invoices read with a screen reader']], facts: ['5 acceptance criteria', 'WSJF 18', '2 ARTs'] },
      gate: 'The Capability is at your gate, with each expert’s verdict. Is it ready for Pre-Plan?',
      then: [{ workflow: 'capability-transition', to: 'ready' }],
      to: { profile: 'solution-train-engineer', text: 'online-invoice-access is ready: plan it across the trains' },
    },
    {
      workflow: 'solution-vision', slug: 'billing-solution-vision',
      ask: 'Describe where our billing solution is going, across the trains and suppliers that build it.',
      drafted: 'drafted the Solution Vision: the needs of customers and stakeholders, and the solution proposed',
      findings: [
        { by: 'ux-designer', text: 'Most customers will come from a phone.', answer: 'made the phone the first screen designed' },
        { by: 'product-marketing-manager', text: 'The promise to customers is not stated.', answer: 'stated it: your invoices, whenever you need them' },
      ],
      artifact: {
        kind: 'Solution Vision',
        facts: ['3 customer needs', '2 trains and a supplier'],
        fields: [
          ['Promise', 'Your invoices, whenever you need them'],
          ['Customer needs', ['Find any invoice in seconds, from a phone first', 'Pay online, the way they choose', 'Paper only when they ask']],
          ['Solution proposed', 'One billing portal, built by two trains and a print-and-mail supplier'],
          ['Stakeholders', ['Customers', 'Accountants', 'The call centre', 'Finance']],
        ],
      },
      feedback: { text: 'Say what the print-and-mail supplier is responsible for.', revised: 'added what the print-and-mail supplier is responsible for', adds: [['Supplier', 'Prints and mails paper invoices on request, within two working days']] },
      gate: 'The Solution Vision is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
  ],
  'solution-architect': [
    {
      workflow: 'solution-intent', slug: 'billing-solution-intent',
      ask: 'Record what our billing solution must do and how it is designed, its interfaces and standards included.',
      drafted: 'drafted the Solution Intent: fixed and variable intent, interfaces, NFRs, standards, verification and traceability',
      findings: [
        { by: 'site-reliability-engineer', text: 'The portal has no availability target.', answer: 'set one, and how it is measured' },
        { by: 'data-protection-officer', text: 'Card data must never reach the archive.', answer: 'archived the payment reference only' },
      ],
      artifact: {
        kind: 'Solution Intent',
        facts: ['Fixed and variable intent', '4 interfaces'],
        fields: [
          ['Fixed intent', ['The e-invoicing format', 'Invoices kept as accounting law requires', 'The portal available 99.9% of the month']],
          ['Variable intent', ['How payment is offered', 'Which archive service']],
          ['Interfaces', ['Billing to archive', 'Archive to portal, payment reference only', 'Portal to payment', 'Billing to print and mail']],
          ['Verification', 'Each interface tested by its contract'],
        ],
      },
      feedback: { text: 'Keep the payment interface open to a second provider.', revised: 'made the payment interface independent of the provider', adds: [['Variable intent', 'The payment provider: a second one can be added']] },
      gate: 'The Solution Intent is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
    {
      workflow: 'capability-enabler-refinement', slug: 'shared-sign-in',
      ask: 'customer-identity-platform is ready. Write the enabler our trains need from it: one sign-in, shared.',
      intro: 'That is an enabler Capability.',
      drafted: 'drafted the enabler Capability: the runway it extends, its acceptance criteria, its WSJF',
      findings: [
        { by: 'security-expert', text: 'Paying needs a second factor.', answer: 'required a second factor for payments' },
        { by: 'platform-engineer', text: 'Each train would wire sign-in its own way.', answer: 'provided one client library for all' },
      ],
      artifact: {
        kind: 'enabler Capability',
        facts: ['3 acceptance criteria', 'WSJF 20'],
        fields: [
          ['Runway it extends', 'The customer identity platform, for every train'],
          ['Acceptance criteria', ['One sign-in works in every product', 'A second factor for payments', 'Every train signs in through the same client library']],
          ['WSJF', '20'],
        ],
      },
      feedback: { text: 'Call-centre agents must see what the customer sees.', revised: 'let call-centre agents see a customer’s account with their consent, every access logged', adds: [['Acceptance criteria', 'A call-centre agent sees a customer’s account with their consent, every access logged']], facts: ['4 acceptance criteria', 'WSJF 20'] },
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
      findings: [
        { by: 'business-owner', text: 'The objectives have no business value assigned.', answer: 'assigned each a value, with the Business Owners' },
        { by: 'systems-engineer', text: 'Two trains plan a change to the archive.', answer: 'gave the change to one train; the other depends on it' },
      ],
      artifact: {
        kind: 'Solution Train PI Objectives',
        facts: ['4 objectives', '2 risks'],
        fields: [
          ['Objectives', ['Invoices online, for every customer', 'PDF export', 'Shared sign-in in every product', 'Paper invoices on request']],
          ['Risks', ['The archive interface is late: owned by the Platform ART', 'The supplier’s cadence: synchronized at each PI']],
          ['Planning board', 'The Features of two ARTs and the supplier, with their dependencies'],
        ],
      },
      feedback: { text: 'Payment by card must be committed in PI 12.', revised: 'committed payment by card in PI 12, and moved invoice search to PI 13', adds: [['Objectives', 'Payment by card'], ['Moved to PI 13', 'Invoice search']], facts: ['5 objectives', '2 risks'] },
      gate: 'The PI Objectives are at your gate, with each expert’s verdict. Do you accept them?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
    {
      workflow: 'solution-train-launch', slug: 'billing-solution-train',
      ask: 'Define our Solution Train: its mission, its trains and suppliers, its roles and its cadence.',
      drafted: 'drafted the Solution Train canvas: mission, ARTs and suppliers, roles, cadence',
      findings: [
        { by: 'agile-coach', text: 'The supplier is at neither the Pre-Plan nor the Solution Demo.', answer: 'invited the supplier to both' },
        { by: 'business-analyst', text: 'Nothing measures the flow across the trains.', answer: 'added flow metrics, reviewed each PI' },
      ],
      artifact: {
        kind: 'Solution Train canvas',
        facts: ['3 ARTs and a supplier', '10-week PIs'],
        fields: [
          ['Mission', 'Customers handle their invoices themselves, online or on paper'],
          ['Trains and suppliers', ['Billing ART', 'Platform ART', 'Customer ART', 'The print-and-mail supplier, at Pre-Plan and Solution Demo']],
          ['Roles', ['Solution Train Engineer', 'Solution Manager', 'Solution Architect']],
          ['Cadence', 'PIs of 10 weeks, planned together; flow metrics reviewed each PI'],
        ],
      },
      feedback: { text: 'Compliance must take part, every PI.', revised: 'added the compliance team as a stakeholder of every PI', adds: [['Stakeholders', 'The compliance team, at every PI']] },
      gate: 'The canvas is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'solution-gate-decision' }],
    },
  ],
  'procurement-manager': [
    {
      workflow: 'supplier-engagement', slug: 'print-and-mail-supplier',
      ask: 'Bring our print-and-mail supplier into the train’s cadence, for the customers who still want paper invoices.',
      drafted: 'drafted the supplier agreement: scope, cadence, quality expected and compliance obligations',
      findings: [
        { by: 'legal-counsel', text: 'Nothing says how the agreement ends.', answer: 'added an exit clause, with the return of the data' },
        { by: 'security-expert', text: 'Invoices would travel to the supplier unencrypted.', answer: 'required encrypted transfer' },
      ],
      artifact: {
        kind: 'supplier agreement',
        facts: ['Scope and cadence', '3 obligations', 'Draft'],
        fields: [
          ['Scope', 'Print and mail the invoices of the customers who ask for paper'],
          ['Cadence', 'Joins the train’s PI Planning and System Demo'],
          ['Quality expected', 'Mailed within two working days'],
          ['Obligations', ['Customer data protected, and transferred encrypted', 'Invoices kept as accounting law requires', 'Audit on request']],
          ['Exit', 'On notice, with the return of the data'],
        ],
      },
      feedback: { text: 'Ask for their carbon reporting, every year.', revised: 'added yearly carbon reporting to the obligations', adds: [['Obligations', 'Carbon reporting, every year']], facts: ['Scope and cadence', '4 obligations', 'Draft'] },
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
      findings: [
        { by: 'system-architect', text: 'How PDFs are rendered is not decided.', answer: 'how PDFs are rendered needs an architecture decision', deferred: true },
        { by: 'quality-engineer', text: 'No case for an invoice with no lines.', answer: 'added the case of an invoice with no lines' },
        { by: 'security-expert', text: 'Anyone with the link could download an invoice.', answer: 'let only the invoice’s own customer download it' },
      ],
      artifact: {
        kind: 'Feature',
        facts: ['4 acceptance criteria', 'WSJF 21', '1 finding deferred'],
        fields: [
          ['Benefit hypothesis', 'Customers who download their invoices themselves stop calling billing for copies.'],
          ['Acceptance criteria', ['A customer downloads any of their invoices as PDF', 'The PDF shows what the invoice shows, nothing more', 'Only the invoice’s own customer can download it', 'An invoice with no lines still exports']],
          ['WSJF', '21'],
          ['Parent', 'The Epic “Invoice self service”'],
        ],
      },
      feedback: { text: 'Accountants download a whole year at once: add a yearly export.', revised: 'added a yearly export: all the invoices of a year in one archive', adds: [['Acceptance criteria', 'A customer downloads all the invoices of a year in one archive']], facts: ['5 acceptance criteria', 'WSJF 21', '1 finding deferred'] },
      gate: 'The Feature is at your gate, with each expert’s verdict and the finding deferred. Is it ready for PI Planning?',
      then: [{ workflow: 'feature-transition', to: 'ready' }],
      to: { profile: 'system-architect', text: 'invoice-pdf-export is ready, and needs a decision on PDF rendering' },
    },
    {
      workflow: 'product-roadmap', slug: 'billing-roadmap',
      ask: 'Forecast what our train delivers over the next three PIs.',
      drafted: 'drafted the Product Roadmap: the committed PI, and the next two as a forecast',
      findings: [
        { by: 'release-manager', text: 'Two releases fall on the same weekend in PI 12.', answer: 'spread them a week apart' },
        { by: 'business-owner', text: 'E-invoicing becomes mandatory before PI 14.', answer: 'moved e-invoicing up to PI 13' },
      ],
      artifact: {
        kind: 'Product Roadmap',
        facts: ['PI 12 committed', 'PI 13 and 14 forecast'],
        fields: [
          ['PI 12, committed', ['Invoice PDF export', 'Invoice list and search, a week later']],
          ['PI 13, forecast', ['Payment by card', 'E-invoicing']],
          ['PI 14, forecast', ['Payment by bank transfer', 'Paper invoices on request']],
        ],
      },
      feedback: { text: 'Show the runway each PI needs, not only Features.', revised: 'added the runway each PI needs: the shared sign-in in PI 12', adds: [['PI 12, committed', 'Shared sign-in, the runway']] },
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
      findings: [
        { by: 'security-expert', text: 'Stored PDFs hold personal data.', answer: 'encrypted them at rest' },
        { by: 'data-engineer', text: 'Old invoices would fill the archive’s fast storage.', answer: 'moved invoices older than a year to cheaper storage' },
      ],
      artifact: {
        kind: 'architecture decision',
        facts: ['3 options weighed', 'Decision proposed'],
        fields: [
          ['Context', 'Invoices are exported as PDF; the archive keeps data, not files.'],
          ['Options', ['Render on each download', 'Render once, and keep the PDF', 'A rendering service from a vendor']],
          ['Decision', 'Render once when the invoice is issued, and keep the PDF in the archive, encrypted'],
          ['Consequences', ['Downloads are fast', 'A corrected invoice is a new PDF', 'PDFs older than a year move to cheaper storage']],
        ],
      },
      feedback: { text: 'And the invoices issued before this decision?', revised: 'added a one-time job that renders the invoices issued before', adds: [['Consequences', 'A one-time job renders the invoices issued before']] },
      gate: 'The decision is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'adr-transition', to: 'accepted' }],
      to: { profile: 'release-train-engineer', text: 'invoice-pdf-export can be planned: its rendering is decided' },
    },
    {
      workflow: 'nfr-refinement', slug: 'billing-nfrs',
      ask: 'Bound how fast an invoice renders, and how often rendering may fail.',
      drafted: 'drafted the register of nonfunctional requirements, each one bounded, measurable and verifiable',
      findings: [
        { by: 'observability-engineer', text: 'Nothing would tell us when rendering slows down.', answer: 'added a metric and an alert on rendering time' },
        { by: 'accessibility-specialist', text: 'Tagged PDFs are not checked.', answer: 'added an automated check of every template' },
      ],
      artifact: {
        kind: 'register of NFRs',
        facts: ['4 NFRs', 'Each measured'],
        fields: [
          ['Performance', 'An invoice renders in under 2 seconds, 95 times in 100; an alert past that'],
          ['Reliability', 'Fewer than 1 rendering in 1,000 fails'],
          ['Security', 'Every download authorized and logged'],
          ['Accessibility', 'Every PDF tagged for screen readers, every template checked'],
        ],
      },
      feedback: { text: 'Month end is our peak: bound it too.', revised: 'added a bound for the month-end peak', adds: [['Month-end peak', 'Under 4 seconds, 95 times in 100']], facts: ['5 NFRs', 'Each measured'] },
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
      findings: [
        { by: 'business-owner', text: 'The stretch objective has no business value.', answer: 'assigned it a value, with the Business Owners' },
        { by: 'software-engineer', text: 'A team is loaded over 80% in the last iteration.', answer: 'moved one Story to PI 13' },
      ],
      artifact: {
        kind: 'PI Objectives',
        facts: ['3 committed', '1 stretch', '2 risks'],
        fields: [
          ['Committed', ['Invoice PDF export', 'Invoice list and search', 'Shared sign-in']],
          ['Stretch', ['Payment by card']],
          ['Risks', ['Archive storage late: owned', 'Rendering under load: mitigated']],
        ],
      },
      feedback: { text: 'Keep the last iteration free of Features.', revised: 'kept the last iteration for innovation and planning, free of Features', adds: [['Last iteration', 'Innovation and planning, free of Features']] },
      gate: 'The PI Objectives are at your gate, with each expert’s verdict. Do you accept them?',
      then: [{ workflow: 'art-gate-decision' }],
      to: { profile: 'product-owner', text: 'invoice-pdf-export is planned in PI 12: split it into Stories' },
    },
    {
      workflow: 'inspect-and-adapt', slug: 'pi-12-inspect-and-adapt',
      ask: 'PI 12 is over. Run our Inspect and Adapt.',
      drafted: 'drafted the record of the PI: its result against the objectives, the problems found, the improvement items',
      findings: [
        { by: 'data-analyst', text: 'One PI says little: show the trend.', answer: 'added the trend of the last three PIs' },
        { by: 'agile-coach', text: 'The improvement items have no owners.', answer: 'gave each item an owner' },
      ],
      artifact: {
        kind: 'Inspect and Adapt record',
        facts: ['4 of 5 objectives met', '3 improvement items'],
        fields: [
          ['Result', '4 of 5 PI Objectives met, up from 3 two PIs ago'],
          ['Problems', ['The archive interface came late', 'Rendering slowed at month end']],
          ['Improvement items', ['Plan interfaces one PI ahead', 'Load-test before month end', 'One owner for each dependency']],
        ],
      },
      feedback: { text: 'Put the improvement items into PI 13.', revised: 'put the three improvement items into the backlog of PI 13', adds: [['Next', 'The three items, in the backlog of PI 13']] },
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
      findings: [
        { by: 'site-reliability-engineer', text: 'There is no way back.', answer: 'made the toggle the rollback: off in one step' },
        { by: 'technical-writer', text: 'Customers have no help page.', answer: 'added a help page to the release' },
      ],
      artifact: {
        kind: 'release',
        facts: ['10% first, then all', 'Behind a toggle'],
        fields: [
          ['What', 'Invoice PDF export, with its help page'],
          ['To whom', ['10% of customers first', 'Then every customer']],
          ['How', 'Behind a toggle, switched on in steps; off in one step to roll back'],
          ['Outcome measured', 'Billing calls asking for copies'],
          ['Readiness evidence', ['Tests passed', 'Load test at month-end volume', 'Security review']],
        ],
      },
      feedback: { text: 'Brief the call centre a week before.', revised: 'added a briefing of the call centre a week before', adds: [['Before the release', 'The call centre briefed a week ahead']] },
      gate: 'The release is at your gate, with each expert’s verdict. Is it ready?',
      then: [{ workflow: 'release-transition', to: 'ready' }],
    },
  ],
  'devops-engineer': [
    {
      workflow: 'delivery-pipeline', slug: 'billing-delivery-pipeline',
      ask: 'Map our delivery pipeline from idea to release, and find where work waits.',
      drafted: 'drafted the map of the Continuous Delivery Pipeline, its bottlenecks, and the enablers that remove them',
      findings: [
        { by: 'security-expert', text: 'No stage scans the dependencies.', answer: 'added a dependency scan' },
        { by: 'compliance-officer', text: 'Approvals must stay on record.', answer: 'recorded every approval in the pipeline' },
      ],
      artifact: {
        kind: 'map of the delivery pipeline',
        facts: ['8 stages', '2 bottlenecks', '2 enablers'],
        fields: [
          ['Stages', 'From idea to release, in 8 stages, a dependency scan among them'],
          ['Where work waits', ['Manual testing: 5 days', 'Approval by email: 3 days']],
          ['Enablers', ['Automate the regression tests', 'Approvals in the pipeline, on record']],
        ],
      },
      feedback: { text: 'Show how long work waits at every stage.', revised: 'added the waiting time of every stage', adds: [['Waiting time', 'Measured at each of the 8 stages']] },
      gate: 'The map is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'art-gate-decision' }],
      to: { profile: 'system-architect', text: 'an enabler Feature, to remove the slowest bottleneck' },
    },
  ],
  'product-owner': [
    {
      workflow: 'story-refinement', slug: 'export-one-invoice',
      from: { profile: 'release-train-engineer', text: 'invoice-pdf-export is planned in PI 12: split it into Stories' },
      ask: 'Write the first story of invoice-pdf-export: export one invoice.',
      drafted: 'drafted the Story: user voice, acceptance criteria, an estimate',
      findings: [
        { by: 'ux-designer', text: 'On a phone, the PDF should open in the browser.', answer: 'opened it in the browser on phones' },
        { by: 'security-expert', text: 'The log must not hold the invoice itself.', answer: 'logged who, which invoice and when, nothing more' },
      ],
      artifact: {
        kind: 'Story',
        facts: ['4 acceptance criteria', '3 points'],
        fields: [
          ['User voice', 'As a customer, I want to download an invoice as PDF, so that I keep it without calling billing.'],
          ['Acceptance criteria', ['A download button on each invoice', 'The PDF opens in any reader, in the browser on phones', 'Never another customer’s invoice', 'Each download logged: who, which invoice, when']],
          ['Estimate', '3 points'],
        ],
      },
      feedback: { text: 'Name the file after the invoice number and date.', revised: 'named the file after the invoice number and date', adds: [['Acceptance criteria', 'The file is named after the invoice number and date']], facts: ['5 acceptance criteria', '3 points'] },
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
      findings: [
        { by: 'software-engineer', text: 'Search needs the archive interface, not ready yet.', answer: 'moved search to the next iteration' },
        { by: 'quality-engineer', text: 'No time is planned to test on phones.', answer: 'planned it in the Stories’ estimates' },
      ],
      artifact: {
        kind: 'iteration plan',
        facts: ['2 goals', '3 Stories', '34 points'],
        fields: [
          ['Goals', ['A customer downloads an invoice as PDF', 'The invoice list loads in under a second']],
          ['Stories', ['Export one invoice', 'List invoices', 'Log every download']],
          ['Capacity', '34 points, one person away'],
          ['Next iteration', 'Search invoices by number, once the archive interface is ready'],
        ],
      },
      feedback: { text: 'Keep time for the bugs found last iteration.', revised: 'kept 4 points for the bugs of the last iteration', adds: [['Kept aside', '4 points for the bugs of the last iteration']] },
      gate: 'The iteration plan is at your gate, with each expert’s verdict. Do you accept it?',
      then: [{ workflow: 'team-gate-decision' }],
    },
    {
      workflow: 'team-formation', slug: 'billing-team',
      ask: 'Write our team charter: mission, members, working agreements and Definition of Done.',
      drafted: 'drafted the team charter: mission, members, working agreements, Definition of Done and Kanban',
      findings: [
        { by: 'quality-engineer', text: 'The Definition of Done says nothing of accessibility.', answer: 'added an accessibility check' },
        { by: 'agile-coach', text: 'Nothing says how the team decides.', answer: 'added how the team decides: by consent' },
      ],
      artifact: {
        kind: 'team charter',
        facts: ['6 members', 'Definition of Done'],
        fields: [
          ['Mission', 'Customers handle their invoices online, without calling us'],
          ['Members', ['A Product Owner', 'A Scrum Master', 'Four developers']],
          ['Working agreements', ['Core hours from 10 to 4', 'Every change reviewed by a teammate', 'Decisions by consent']],
          ['Definition of Done', ['Tested, automatically', 'Reviewed', 'Accessible', 'Documented for support']],
        ],
      },
      feedback: { text: 'Add our Kanban policies.', revised: 'added the policies of the team’s Kanban', adds: [['Kanban', 'At most two Stories in progress for each developer']] },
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
      findings: [
        { by: 'database-administrator', text: 'The invoice query reads the whole table.', answer: 'added an index on the customer' },
        { by: 'accessibility-specialist', text: 'The download button has no accessible name.', answer: 'named it after its invoice' },
      ],
      artifact: {
        kind: 'code change',
        facts: ['Tests pass', 'Pull request open'],
        fields: [
          ['Change', 'A download endpoint, and its button on each invoice, named after it'],
          ['Written', 'Test-first, on a branch'],
          ['Evidence', ['Unit and integration tests pass', 'The security scan is clean', 'The invoice query uses an index']],
          ['Pull request', 'Open, waiting for your review and merge'],
        ],
      },
      feedback: { text: 'Stream the PDF instead of loading it whole: invoices can be long.', revised: 'streamed the PDF, and added a test on a long invoice', adds: [['Evidence', 'A test on an invoice of 2,000 lines']] },
      gate: 'The code change is at your gate, with each expert’s review. The organization never merges code: you review and merge the pull request.',
      choices: ['Approve and merge', 'Request changes'],
      decision: 'Approved, and merged.',
      then: [{ workflow: 'code-change-transition', to: 'merged' }],
      to: { profile: 'product-owner', text: 'the change of export-one-invoice is merged: accept the Story' },
    },
  ],
};

/**
 * The steps of a workflow, as the window tracks them (Clément Cazaud, 4 December 2026: "show how the workflows are
 * articulated, with the agents' reviews"): who acts at each, a person or agents. The harness is no step: it acts around
 * each one, and the chat shows it in notifications, never as a speaker (Clément Cazaud, 6 December 2026: "Il ne parle
 * pas. Présente ses retours comme des notifications bien mises en avant dans le chat"), each command it ran with its
 * status (a step "Check" until the evening of 4 December 2026; one line per step earlier on 6 December).
 */
export type Actor = 'person' | 'agent';
export const loopSteps: { name: string; actor: Actor }[] = [
  { name: 'Ask', actor: 'person' },
  { name: 'Draft', actor: 'agent' },
  { name: 'Challenge', actor: 'agent' },
  { name: 'Revise', actor: 'agent' },
  { name: 'Decide', actor: 'person' },
  { name: 'Record', actor: 'agent' },
];
export const transitionSteps: { name: string; actor: Actor }[] = [
  { name: 'Ask', actor: 'person' },
  { name: 'Record', actor: 'agent' },
];

/** A line of the session, at its step; `part` sets apart what follows the gate: feedback, or the decision. */
interface Placed { step: number; part?: 'feedback' | 'decision' }
/** One expert of the workflow at the review: its finding, if any. */
export interface ReviewRow { expert: string; finding?: string; deferred?: boolean }

/**
 * The twelve commands of the harness, numbered and ordered as its specification does (saf-agentic-harness,
 * def/core/spec.md, "The harness functions"): every harness command is an entry point into one of these functions,
 * and every one it completes appends one entry to the log of the session it ran in.
 */
export const harnessCommands = [
  'start-session', 'resolve-workflow-instructions', 'resolve-workflow-skills', 'resolve-step', 'resolve-step-model',
  'check-step-preconditions', 'resolve-step-instructions', 'resolve-step-skills', 'check-step-authorization',
  'check-step-artifact', 'check-step-postconditions', 'end-session',
] as const;
export type HarnessCommand = (typeof harnessCommands)[number];
/**
 * What each command answers when all is well, in the harness's own word (def/core/spec.md, "The status rule": "The only
 * status is the function's outcome"), as the drawing of the solution shows it (src/data/solution.ts). Besides, in the
 * use case: a write refused, `denied` (8), and `no-next-step` (3).
 */
export const harnessStatus: { [command in HarnessCommand]: string } = {
  'start-session': 'started', 'resolve-workflow-instructions': 'resolved', 'resolve-workflow-skills': 'resolved',
  'resolve-step': 'step-resolution', 'resolve-step-model': 'resolved', 'check-step-preconditions': 'pass',
  'resolve-step-instructions': 'resolved', 'resolve-step-skills': 'resolved', 'check-step-authorization': 'allowed',
  'check-step-artifact': 'valid', 'check-step-postconditions': 'pass', 'end-session': 'ended',
};
/**
 * An entry of the harness's log, as a notification relays it (Clément Cazaud, the evening of 6 December 2026: "Elles
 * ne parlent pas directement à l'utilisateur pour se vendre ! Elles disent ce qu'est en train de faire le harness,
 * comme dans une telle réelle application"): the command, by the name of its function, and its status, both as the log
 * holds them ("1 invocation = 1 entry", its `function` and its `outcome.status`); then what its report carries that
 * tells it apart, named as the chat names things, never in a sentence. `fact`, one thing: the step resolved, the agent
 * of the session, the skill, the privilege, the promotion, or, for a refusal, the harness's own message ("missing
 * privilege: update epic"); `names`, several: the instructions resolved, the conditions checked; `by`, the agent
 * refused; `times`, the same command once for each of several steps. A sentence on what each command answered, until
 * then.
 */
export interface HarnessCall { command: HarnessCommand; status: string; fact?: string; names?: string[]; by?: string; times?: number }
/**
 * What the harness does around a step, as a notification: `session`, the orchestrator's session opening (functions 0 to
 * 2); `opens`, before the step's agent writes a word (3 to 7); `closes`, once it has written (8, 9, 11, then 10); `denied`,
 * a write it refuses (8); `returns`, no next step (3). `brief`, for a step the visitor has already seen the harness open
 * and close: the replay shows it at once, without running its commands one after the other.
 */
export type HarnessAct = 'session' | 'opens' | 'closes' | 'denied' | 'returns';
/**
 * The entry a notification shows while it is folded, in one line: its last check, which concludes it (may the step
 * start, did it deliver, may this write run), or, with no check, its first command (a session started, a step resolved).
 */
export const shownOf = (calls: HarnessCall[]) => [...calls].reverse().find((call) => call.command.startsWith('check-')) ?? calls[0];

export type SessionLine = Placed & (
  | { kind: 'you'; text: string }
  /**
   * An agent speaks: the orchestrator the person talks to, or the owner's agent, "your agent"; `nested`, the owner's
   * agent as a subagent of the orchestrator, where the orchestrator is not the owner itself (Clément Cazaud, 6 December
   * 2026: "All agents should be indented under the orchestrator, not just reviewers").
   */
  | { kind: 'agent'; name: string; role: 'orchestrator' | 'owner'; text: string; nested?: boolean }
  /** The orchestrator reports the experts of the workflow challenging the draft, each with its verdict. */
  | { kind: 'review'; name: string; text: string; rows: ReviewRow[] }
  /** The harness, in a notification: what it ran around a step, command by command (see `HarnessAct`). */
  | { kind: 'harness'; act: HarnessAct; calls: HarnessCall[]; brief?: boolean }
  /** The person's gate: the main artifact, and their choices, accepting first; a second run offers no feedback again. */
  | { kind: 'gate'; name: string; text: string; round: 1 | 2; artifact: { kind: string; name: string; facts: string[] }; choices: string[] }
  /** The work comes from, or goes to, another person of the organization. */
  | { kind: 'from'; profile: ProfileKey; text: string }
  | { kind: 'to'; profile: ProfileKey; text: string }
);

const counts = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

/**
 * The words a prospect reads (Clément Cazaud, 26 November 2026: the chat was far too complex for
 * a prospect). An agent is named by its role, "Release Train Engineer agent", never by its slug;
 * a workflow by a phrase, "Feature refinement"; an item by its name, “Invoice pdf export”. The
 * harness shows each command it ran by its name and its status, as its specification names both,
 * and what the command bore on by the same names as the chat.
 */
const acronyms: { [word: string]: string } = { pdf: 'PDF', api: 'API', ui: 'UI', sso: 'SSO', art: 'ART', pi: 'PI', mvp: 'MVP', nfr: 'NFR', adr: 'ADR', okr: 'OKR', wsjf: 'WSJF', ux: 'UX', ai: 'AI', devops: 'DevOps', finops: 'FinOps' };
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

/** The answers of the owner's agent to the findings, once the experts have challenged. */
function answers(findings: Finding[]) {
  const answered = findings.filter((finding) => !finding.deferred).map((finding) => finding.answer);
  const deferred = findings.filter((finding) => finding.deferred).map((finding) => finding.answer);
  const out = answered.length ? [`${capital(answered.join('; '))}.`] : [];
  if (deferred.length) out.push(`${deferred.length === 1 ? 'One finding is' : `${capital(counts[deferred.length])} findings are`} deferred: ${deferred.join('; ')}.`);
  return out.join(' ') || 'No finding to answer.';
}

/** Words for the harness: a slug in words, "writing-quality" → "writing quality". */
const words = (slug: string) => slug.split('-').map(word).join(' ');
const many = (count: number, noun: string) => `${counts[count]} ${noun}${count === 1 ? '' : 's'}`;
/**
 * A condition, by the slug the harness logs it under (its audit handle), in words, the artifact named by its kind and
 * an agent by its role: "packet-targets-the-drafted-artifact" → "packet targets the drafted Feature";
 * "after-challenge-system-architect" → "after challenge System Architect".
 */
const conditionWords = (slug: string, kind: string) => {
  const challenge = /^after-challenge-(.+)$/.exec(slug);
  return challenge ? `after challenge ${roleName(challenge[1])}` : words(slug).replace(/\bartifact\b/, kind);
};
/**
 * The instruction of a step besides the step contract and its workflow's brief, by the kind of the step, as every
 * workflow of the organization declares it (scripts/saf-workflows.mjs asserts it).
 */
const instructionOf = { draft: 'draft', challenge: 'challenge', revise: 'revise', loop: 'draft', transition: 'record transition', gate: 'record gate decision', event: 'record event', kanban: 'update kanban' };
/** The instructions of an orchestrator besides its catalog, the same in every workflow of the organization (asserted there too). */
const handling = ['workflow-selection-handling', 'step-resolution-handling', 'no-next-step-handling', 'reports-handling'].map(words);
/** An entry of the log for a command that answers as it does when all is well. */
const ran = (command: HarnessCommand, more: Omit<HarnessCall, 'command' | 'status'> = {}): HarnessCall => ({ command, status: harnessStatus[command], ...more });

/**
 * What the harness does around a step (saf-agentic-harness, def/core/spec.md; the boundaries as the adapter of the
 * harness binds them, def/adapter/github-copilot/spec.md): before the agent writes a word, it resolves the step (3), its
 * model (4), checks its preconditions as the step is dispatched (5), then opens the agent's session (0) with the step's
 * instructions (6) and skills (7); once the agent has written, it has checked each write before it ran (8) and after
 * (9), closed the session (11), checked the postconditions and promoted the step into the workspace (10). Each entry
 * with what its report carries: the step, the conditions checked, the agent, the instructions, the skill; the
 * privilege, the promotion. `times`: the same around each of several steps, the challenges of the experts.
 */
function opening(at: { step: string; before: string[]; instruction: string; workflow: string; agent?: string; skill?: string; times?: number }): HarnessCall[] {
  const times = at.times ? { times: at.times } : {};
  return [
    ran('resolve-step', { fact: at.step, ...times }),
    ran('resolve-step-model', times),
    ran('check-step-preconditions', { ...(at.before.length ? { names: at.before } : {}), ...times }),
    ran('start-session', { ...(at.agent ? { fact: at.agent } : {}), ...times }),
    ran('resolve-step-instructions', { names: ['step contract', at.instruction, `${workflowName(at.workflow)} brief`], ...times }),
    ran('resolve-step-skills', { ...(at.skill ? { fact: at.skill } : {}), ...times }),
  ];
}
function closing(at: { privilege: string; after: string[]; times?: number }): HarnessCall[] {
  const times = at.times ? { times: at.times } : {};
  return [
    ran('check-step-authorization', { fact: at.privilege, ...times }),
    ran('check-step-artifact', times),
    ran('end-session', times),
    ran('check-step-postconditions', { fact: 'promoted', ...(at.after.length ? { names: at.after } : {}), ...times }),
  ];
}

/**
 * The lines of a scene, in the order of the page: what the person says, and the workflow, in plain words. A loop
 * stops at the gate. The person's feedback comes next, as the part "feedback": the workflow runs again, with it as its
 * subject, up to a second gate; then their decision, as the part "decision". Without the script, the page reads them
 * all, one after the other: feedback at the first gate, acceptance at the second.
 *
 * The harness at work (Clément Cazaud, 4 December 2026: "drop this kind of info bubble: the scenario must demonstrate
 * these features concretely"): in every loop, an expert agent tries to edit the artifact itself, and the harness denies
 * the write, since no role of an expert grants it (the organization's access control list); the expert's finding goes
 * to the owner's agent, which answers it. And, since 6 December 2026, what the harness does around every step, in
 * notifications ("Source toi bien des specs pour précisément faire remonter ce qu'il fait à chaque commande, à chaque
 * étape du workflow!"): the orchestrator's session opening at the person's first words; then, for each step, before
 * the agent writes and once it has written; the denied write; and no next step, at the person's decision. Each relays
 * the entries of the harness's log, a command and its status, and no sentence to the visitor (the same evening:
 * "Elles ne parlent pas directement à l'utilisateur pour se vendre ! Elles disent ce qu'est en train de faire le
 * harness, comme dans une telle réelle application"; what each command answered, in a sentence, until then). The run
 * again on the feedback shows the same, at once: the visitor has seen them run. Every step of the run again is there,
 * the revision included, as the harness resolves them all again. What is recorded, the owner's agent records, as the
 * workflow that records it declares: an orchestrator writes nothing outside a step (function 8).
 */
export function linesOf(scene: Scene): SessionLine[] {
  const workflow = safWorkflows[scene.workflow];
  const orchestrator = agentName(workflow.orchestrator);
  const owner = agentName(workflow.owner);
  const item = itemName(scene.slug);
  const lines: SessionLine[] = [];
  type Part = Placed['part'];
  const track = workflow.kind === 'loop' ? loopSteps : transitionSteps;
  const place = (name: string, part?: Part) => ({ step: track.findIndex((entry) => entry.name === name) + 1, ...(part ? { part } : {}) });
  /** A notification of the harness, at a step of the window (see `HarnessAct`). */
  const notify = (act: HarnessAct, name: string, calls: HarnessCall[], part?: Part, brief = false) => {
    lines.push({ kind: 'harness', act, calls, ...(brief ? { brief } : {}), ...place(name, part) });
  };
  /** An artifact by its kind, as the scene names its own: "Feature". */
  const kindOf = (slug: string) => (slug === workflow.artifact && scene.artifact ? scene.artifact.kind : workflowName(slug));
  const kind = kindOf(workflow.artifact);
  /**
   * An agent at a step, by its role: where it is the orchestrator's subagent, the orchestrator hands it the step first,
   * in one line, as it hands the experts the review, so that it sits under the orchestrator, not under the harness. It
   * is "your agent" where it is the person's own, the owner of the scene's workflow.
   */
  const acts = (name: string, slug: string, hands: string, text: string, part?: Part) => {
    const nested = slug !== workflow.orchestrator;
    if (nested) lines.push({ kind: 'agent', name: orchestrator, role: 'orchestrator', text: hands, ...place(name, part) });
    lines.push({ kind: 'agent', name: agentName(slug), role: slug === workflow.owner ? 'owner' : 'orchestrator', nested, text, ...place(name, part) });
  };
  /** The orchestrator's session, at the person's first words (functions 0 to 2): its agent, its instructions. */
  const opensSession = () => notify('session', 'Ask', [
    ran('start-session', { fact: orchestrator }),
    ran('resolve-workflow-instructions', { names: [...handling, `${roleName(workflow.orchestrator)} catalog`] }),
    ran('resolve-workflow-skills'),
  ]);
  /** What records the person's decision: a workflow of its own, its first step acted by its owner, then its Kanban. */
  const records = (record: Recorded, part?: Part, brief = false) => {
    const by = safWorkflows[record.workflow];
    const actor = agentName(by.owner);
    const its = kindOf(by.artifact);
    const what = itemName(record.slug ?? scene.slug);
    const first = { transition: 'Record transition', gate: 'Record decision', event: 'Record', loop: 'Draft' }[by.kind];
    notify('opens', 'Record', opening({ step: `${workflowName(record.workflow)}: ${first}`, before: by.starts.map((slug) => conditionWords(slug, its)), instruction: instructionOf[by.kind], workflow: record.workflow, agent: actor, skill: roleName(by.owner) }), part, brief);
    const done = by.kind === 'transition' ? `Recorded: ${what} is now ${record.to ?? scene.state}.` : `Recorded your decision on ${what}.`;
    acts('Record', by.owner, `Your ${actor} records your decision.`, done, part);
    notify('closes', 'Record', closing({ privilege: `${by.kind === 'gate' ? 'create' : 'update'} ${words(by.artifact)}`, after: [...by.checks, ...(by.authored ? ['owner-is-the-author'] : [])].map((slug) => conditionWords(slug, its)) }), part, brief);
    if (by.kanban) {
      const board = layers.find((layer) => layer.key === by.layer)!.kanban;
      notify('opens', 'Record', opening({ step: 'Update kanban', before: [conditionWords(`after-${first.toLowerCase().replace(/ /g, '-')}`, 'Kanban')], instruction: instructionOf.kanban, workflow: record.workflow, agent: orchestrator, skill: roleName(by.orchestrator) }), part, true);
      lines.push({ kind: 'agent', name: orchestrator, role: 'orchestrator', text: `Re-rendered the ${board}: ${what} is in ${record.to ?? scene.state}.`, ...place('Record', part) });
      notify('closes', 'Record', closing({ privilege: 'update kanban', after: [] }), part, true);
    }
  };
  if (scene.from) lines.push({ kind: 'from', profile: scene.from.profile, text: plain(scene.from.text), step: 1 });
  lines.push({ kind: 'you', text: plain(scene.ask), step: 1 });
  opensSession();
  if (workflow.kind === 'loop') {
    const experts = workflow.experts;
    const nested = workflow.owner !== workflow.orchestrator;
    const team = many(experts.length, 'expert agent');
    const drafter = nested ? `your ${owner} drafts it` : 'I draft it';
    const proposal = `Shall I run ${workflowName(scene.workflow)} on ${item}? ${capital(drafter)}, ${team} challenge it, then it comes back to you.`;
    lines.push({ kind: 'agent', name: orchestrator, role: 'orchestrator', text: scene.intro ? `${plain(scene.intro)} ${proposal}` : proposal, step: 1 });
    lines.push({ kind: 'you', text: 'Yes.', step: 1 });
    const artifact = scene.artifact!;
    const findings = scene.findings ?? [];
    const authored = workflow.authored ? ['owner-is-the-author'] : [];
    const named = (slugs: string[]) => slugs.map((slug) => conditionWords(slug, kind));
    const step = (name: 'Draft' | 'Revise', resolved: string, before: string[]) => ({ step: resolved, before: named(before), instruction: instructionOf[name === 'Draft' ? 'draft' : 'revise'], workflow: scene.workflow, agent: owner, skill: roleName(workflow.owner) });
    /** A run of the loop: the first, or the run again on the person's feedback, whose notifications come at once. */
    const run = (part: Part, drafted: { hands: string; text: string }, review: ReviewRow[], answered: string, what: 'draft' | 'revision') => {
      const brief = part === 'feedback';
      const times = experts.length;
      notify('opens', 'Draft', opening(step('Draft', `${workflowName(scene.workflow)}: Draft`, workflow.starts)), part, brief);
      acts('Draft', workflow.owner, drafted.hands, drafted.text, part);
      notify('closes', 'Draft', closing({ privilege: `${brief ? 'update' : 'create'} ${words(workflow.artifact)}`, after: named([...workflow.checks, ...authored]) }), part, brief);
      // The challenges, a step for each expert, one after the other: the same commands around each, in one notification.
      notify('opens', 'Challenge', opening({ step: 'Challenge', before: named(['after-draft']), instruction: instructionOf.challenge, workflow: scene.workflow, times }), part, brief);
      lines.push({ kind: 'review', name: orchestrator, text: `${capital(team)} challenge the ${what}.`, rows: review, ...place('Challenge', part) });
      const overstep = brief ? undefined : findings.find((entry) => !entry.deferred) ?? findings[0];
      if (overstep) notify('denied', 'Challenge', [{ command: 'check-step-authorization', status: 'denied', by: agentName(overstep.by), fact: `missing privilege: update ${words(workflow.artifact)}` }], part);
      notify('closes', 'Challenge', closing({ privilege: 'create challenge', after: named(['packet-targets-the-drafted-artifact']), times }), part, brief);
      notify('opens', 'Revise', opening(step('Revise', 'Revise', experts.map((expert) => `after-challenge-${expert}`))), part, brief);
      acts('Revise', workflow.owner, `Your ${owner} revises the ${what === 'draft' ? 'draft' : kind}.`, answered, part);
      notify('closes', 'Revise', closing({ privilege: `update ${words(workflow.artifact)}`, after: named(['revises-the-drafted-artifact', 'every-packet-is-answered', ...authored]) }), part, brief);
      // Every step of the run has delivered: the harness observes that there is no next step, and declares nothing done.
      notify('returns', 'Decide', [{ command: 'resolve-step', status: 'no-next-step' }], part);
    };
    const [accept, feedback] = scene.choices ?? ['Accept', 'Feedback'];
    const card = (facts: string[]) => ({ kind: artifact.kind, name: workflowName(scene.slug), facts });
    run(undefined, { hands: `Your ${owner} drafts the ${kind}.`, text: `${capital(plain(scene.drafted ?? 'drafted it'))}.` }, experts.map((expert) => {
      const finding = findings.find((entry) => entry.by === expert);
      return finding ? { expert, finding: finding.text, deferred: finding.deferred } : { expert };
    }), answers(findings), 'draft');
    lines.push({ kind: 'gate', name: orchestrator, text: plain(scene.gate ?? ''), round: 1, artifact: card(artifact.facts), choices: [accept, feedback], ...place('Decide') });
    // The visitor's feedback: the same workflow runs again, with it as its subject (docs/saf/usage.md, "The user gate").
    const given = scene.feedback!;
    lines.push({ kind: 'you', text: given.text, step: 1, part: 'feedback' });
    lines.push({ kind: 'agent', name: orchestrator, role: 'orchestrator', text: `${workflowName(scene.workflow)} runs again, with your feedback as its subject.`, step: 1, part: 'feedback' });
    run('feedback', { hands: `Your ${owner} revises the ${kind} with your feedback.`, text: `${capital(given.revised)}.` }, experts.map((expert) => ({ expert })), answers([]), 'revision');
    lines.push({ kind: 'gate', name: orchestrator, text: `Revised with your feedback, and challenged again. ${plain(scene.gate ?? '')}`, round: 2, artifact: card(given.facts ?? artifact.facts), choices: [accept], ...place('Decide', 'feedback') });
    // The decision, and what records it.
    lines.push({ kind: 'you', text: plain(scene.decision ?? `${accept}.`), ...place('Decide', 'decision') });
    (scene.then ?? []).forEach((record, index) => records(record, 'decision', index > 0));
    if (scene.to) lines.push({ kind: 'to', profile: scene.to.profile, text: plain(scene.to.text), ...place('Record', 'decision') });
  } else if (workflow.kind === 'transition') {
    lines.push({ kind: 'agent', name: orchestrator, role: 'orchestrator', text: `Shall I record that ${item} is ${scene.state}?`, step: 1 });
    lines.push({ kind: 'you', text: 'Yes.', step: 1 });
    records({ workflow: scene.workflow, to: scene.state });
    if (scene.to) lines.push({ kind: 'to', profile: scene.to.profile, text: plain(scene.to.text), ...place('Record') });
  }
  return lines;
}

/** Where a hand-off leads: the scene of the other person that opens with it. */
export function followOf(profile: ProfileKey, scene: Scene): { profile: ProfileKey; scene: number } | null {
  const to = scene.to;
  if (!to) return null;
  const index = scenes[to.profile].findIndex((entry) => entry.from?.profile === profile && entry.from.text === to.text);
  return index < 0 ? null : { profile: to.profile, scene: index };
}

/** The profiles in the order of the sidebar: by layer, in the order of the flow. */
export const profileOrder = layers.flatMap((layer) => profiles.filter((profile) => profile.layer === layer.key)).map((profile) => profile.key);

/**
 * Where the visitor goes on from a session, when they choose to (Clément Cazaud, 4 December 2026: "going from one
 * workflow to the next must be the user's command"): the session a hand-off leads to, or the first one of the person
 * handed to; else the profile's next workflow; else the next profile in the sidebar.
 */
export function nextOf(profile: ProfileKey, index: number): { profile: ProfileKey; scene: number; why: 'hand-off' | 'next-workflow' | 'next-profile' } {
  const scene = scenes[profile][index];
  const follow = followOf(profile, scene);
  if (follow) return { ...follow, why: 'hand-off' };
  if (scene.to) return { profile: scene.to.profile, scene: 0, why: 'hand-off' };
  if (index + 1 < scenes[profile].length) return { profile, scene: index + 1, why: 'next-workflow' };
  return { profile: profileOrder[(profileOrder.indexOf(profile) + 1) % profileOrder.length], scene: 0, why: 'next-profile' };
}

/** An entry of a field of the artifact; `added`, what the visitor's feedback added. */
export interface Entry { text: string; added: boolean }

/** The main artifact of a loop as the visitor reviews it: after a second run, with what their feedback added, marked. */
export function artifactOf(scene: Scene, round: 1 | 2) {
  const artifact = scene.artifact!;
  const fields = artifact.fields.map(([label, value]) => ({ label, list: Array.isArray(value), entries: (Array.isArray(value) ? value : [value]).map((text): Entry => ({ text, added: false })) }));
  if (round === 2) {
    for (const [label, text] of scene.feedback!.adds) {
      const field = fields.find((entry) => entry.label === label);
      if (field) { field.entries.push({ text, added: true }); field.list = true; } else fields.push({ label, list: false, entries: [{ text, added: true }] });
    }
  }
  return { kind: artifact.kind, name: workflowName(scene.slug), facts: round === 2 ? scene.feedback!.facts ?? artifact.facts : artifact.facts, fields };
}
