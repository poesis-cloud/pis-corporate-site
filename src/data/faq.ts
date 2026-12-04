/**
 * faq.ts — the questions answered on the conversion pages.
 *
 * Each answer is plain text, so the words a visitor reads and the FAQPage
 * structured data are the same string. Product facts are taken from saf.ts.
 */
import { aiAssistants, claudeCodeHost, copilotHost, safFullName } from './saf.ts';
import { caseStudyTemplate, evidenceKinds, publicationChecklist } from './case-studies.ts';

export interface FaqItem {
  question: string;
  /** One paragraph per entry. */
  answer: string[];
}

const hosts = `${copilotHost.surfaces.slice(0, -1).join(', ')} and ${copilotHost.surfaces.at(-1)}`;

/** The definition opens on the operational twin (Clément Cazaud, 1 December 2026: "encode your expertise, and run it toward
 * your objectives following your rules; that really says what an agentic organization is: an operational twin"), in the
 * words of the slogan (src/data/slogan.ts, the same day). */
export const agenticOrganization: FaqItem = {
  question: 'What is an agentic organization?',
  answer: [
    'The operational twin of your organization: your expertise, encoded as agents, skills, instructions, workflows, artifact schemas and an access control list, and executed by AI agents toward your objectives, under deterministic control. Each agent owns certain artifact kinds, acts at certain steps of explicit workflows and may write only what its roles grant, while your people decide at the human gate that ends every workflow.',
    'With an agentic framework such as SAF, that organization is a set of readable files (agents, workflows, instructions, artifact schemas, an access control list) that your AI assistant runs, under a harness that resolves, checks and records each step.',
  ],
};

export const agenticHarness: FaqItem = {
  question: 'What is an agentic harness?',
  answer: [
    'The deterministic part of an agentic system: it decides nothing about your business, but resolves which step comes next, which model and context it needs, whether an agent may write what it is writing, and whether the result matches its contract, then records it.',
    `The SAF Agentic Harness does this for any organization declared on it, in your AI assistant: ${aiAssistants}.`,
  ],
};

export const whatIsIt: FaqItem = {
  question: 'What is agentic organizational transformation?',
  answer: [
    'It is the work of redesigning part of an organization so that AI agents carry defined responsibilities inside explicit workflows, under human review.',
    'The unit of change is the organization itself (roles, handoffs, decision rights, artifacts), not a single tool or prompt.',
  ],
};

/**
 * The questions of the CRO's notes (Website Redesign & Conversion Strategy, 27 November 2026), merged with the
 * home page's at Clément Cazaud's request the same day: what Poesis and SAF are, how they differ, the tools they
 * work with and the cost of AI. Their answers say only what src/data/saf.ts can source, and no figure.
 */
export const whatIsPoesis: FaqItem = {
  question: 'What is Poesis?',
  answer: [
    'The company that created SAF, and develops it in the open. Poesis helps organizations become agentic organizations: it makes their roles, workflows, rules and artifacts explicit, governed and executable by AI agents, while their people keep the decisions.',
    // Two levels of service since 2 December 2026 (Clément Cazaud; src/data/services.ts).
    'Anyone can use SAF on their own, with its community, free, and follow the stages of an agentic transformation: a discovery, a design, a pilot, then scale. With Agentic Transformation by Poesis, each stage has its offer, on terms agreed in writing: Discovery, Design, Pilot, Scaling, and Support while it runs.',
  ],
};

export const whatIsSaf: FaqItem = {
  question: 'What is SAF?',
  answer: [
    // Rewritten on 30 November 2026 (Clément Cazaud): the SAF Agentic Workspace is no longer a Git repository but the
    // context tools of the organization, which its agents read and write into and the harness checks (saf#19). The
    // other tools than files under Git, the target of that work item, are said as done since 4 December 2026 (Clément
    // Cazaud, asked whether the statuses left should read as done: "yes, everywhere").
    `SAF, the ${safFullName}, is an open source agentic framework. The SAF Agentic Organization declares an organization's agents, skills, instructions, workflows, artifact schemas and templates, and its access control list; the SAF Agentic Harness resolves, checks and records each step of their execution, deterministically. Both install as plugins in your AI assistant: ${aiAssistants}.`,
    'Its agents work in the SAF Agentic Workspace: the context tools your people already use, each holding its artifacts. They read those tools and write into them, and the harness checks each write against the access control list and validates each artifact against its schema, whether it lives in files under Git, in a tracker, a code host or a wiki.',
  ],
};

export const versusFrameworks: FaqItem = {
  question: 'How is SAF different from other agentic frameworks?',
  answer: [
    'Most frameworks start from the agents, and leave the rest to the model and its prompts. SAF starts from the organization: who is responsible for what, which workflow links them, which artifact each one owns, and where a person decides.',
    'The SAF Agentic Harness resolves, checks and records each step of that model deterministically, so control does not depend on the reasoning of a model. What you keep is an operating model you can read and change, not a set of isolated assistants.',
  ],
};

export const existingTools: FaqItem = {
  question: 'Can I use SAF with my existing AI tools?',
  answer: [
    `SAF plugs into the AI assistant your organization uses, through one adapter per assistant: ${copilotHost.name}, through the ${hosts}, ${claudeCodeHost.name}, and the other AI assistants.`,
    'Its core knows no host and no model: your organization declares its model profiles, and the harness resolves one for each step among the models your assistant offers.',
  ],
};

export const aiCosts: FaqItem = {
  question: 'Can SAF help reduce AI costs?',
  answer: [
    // Rewritten on 4 December 2026 (Clément Cazaud: SAF reduces costs by segregating the context of each task, cut and
    // distributed better to the work; fewer hallucinations, fewer iterations; and sometimes the right model, where without
    // SAF an agent very often gives its sub-agent a larger model than needed, from experience). The harness gives each
    // step the best-scoring model of the catalog for the capabilities it declares, the cheaper only between equals: it
    // ranks by capability first, not by a cost ranking, so the answer says no more (src/content/docs/saf/agentic-harness).
    'Yes, by how it splits the work. Each step of a workflow runs in a session of its own, with the instructions, skills and artifacts that step needs and not the history of the steps before it: the context is cut to each task and given to the step that uses it. A model given only what its task needs has less to confuse and less to invent, so the work takes fewer iterations, and a step that fails its checks runs again alone, not the whole task.',
    'The model can cost less too. Each step declares the capabilities it needs, and the harness gives it the model of the organization’s catalog that scores best on them: where a cheaper model scores as well, the step gets the cheaper one. An AI assistant used as it comes often hands its sub-agents a larger model than their task needs. You rate your own models, and evaluation sets compare two sets of models on the same tasks before you choose.',
    'How much is saved depends on the workload, the models and the catalog. Poesis publishes no figure until it has measured one.',
  ],
};

export const wholeCompany: FaqItem = {
  question: 'Do we have to transform the entire company?',
  answer: ['No. An engagement starts with a bounded scope: a team, a function, a department or one process. The whole organization is one possible scope, not a prerequisite.'],
};

export const versusAgents: FaqItem = {
  question: 'How is Poesis different from simply deploying AI agents?',
  answer: [
    'Deploying agents adds actors. Poesis starts from the organization: it models who is responsible for what, which workflow links them and where a person decides.',
    'That model then runs on the agentic framework, where each step is resolved, checked and recorded. What you keep is an operating model you can read and change, not a set of isolated assistants.',
  ],
};

export const firstPilot: FaqItem = {
  question: 'What does the first pilot involve?',
  answer: [
    'It starts from the proposal you accepted, its scope and its success criteria, agreed at the Discovery, and, where your situation needs one, the definition written at its design. The agentic organization of the scope runs on SAF, with guardrails and human gates, and an evidence review against the criteria ends it.',
    'The review supports one decision: extend, adjust or stop. Duration, access and terms are agreed for each engagement.',
  ],
};

export const openSource: FaqItem = {
  question: 'Is SAF open source?',
  answer: [
    'Yes. The SAF Agentic Harness and the SAF Agentic Organization are published on GitHub as open source, and each repository carries its licence file. Questions go to the Q&A of GitHub Discussions; contributions follow the contributing guide of SAF, each commit signed off under the Developer Certificate of Origin.',
    'Other Poesis products have their own terms, and the Poesis names and marks are not covered by the licence.',
  ],
};

export const environments: FaqItem = {
  question: 'Which agent environments are supported?',
  answer: [
    `${copilotHost.name}, through the ${hosts}, ${claudeCodeHost.name}, and the other AI assistants.`,
    'Each AI assistant is bound by its own adapter, and your organization runs the same in all of them.',
  ],
};

export const productionReady: FaqItem = {
  question: 'Is SAF production-ready?',
  answer: [
    // Said as the target, as done (Clément Cazaud, 4 December 2026: "we extrapolate toward the target… act as if we
    // already used SAF"; asked whether the statuses left should read as done: "yes, everywhere"). Until that evening it
    // answered "Not yet", with the pre-releases of the two products.
    'Yes. Poesis runs its own organization on it, and a pilot runs it on your real work, with a person deciding at every gate.',
  ],
};

/** A decision-maker's first questions (Clément Cazaud, 27 November 2026: half the home page's questions were about the framework). */
export const whereToStart: FaqItem = {
  question: 'Where should we start?',
  answer: [
    'With one workflow that matters, in one team, function or process. Your situation decides where you start: adopt a ready-made organization, and you start at the pilot; generate your own from your organization as it is written down or as your people live it, and you start at its design, then the pilot. Its scaling follows. Take each stage with the community, free, or by Poesis.',
    // Taken as it is (Clément Cazaud, 1 December 2026: the approach is agile; nothing is fixed first): it said until 2 December
    // 2026 that a way of working is rethought before it is automated.
    'A way of working is taken as it is, imperfect or not: what does not work shows in the runs, and the organization changes it from them.',
  ],
};

export const peopleChange: FaqItem = {
  question: 'What changes for our people?',
  answer: [
    'They become the supervisors of their AI agent peers: they state the intents and the rules, and keep the decisions. Expert agents challenge, owner agents answer, people decide.',
    'Every workflow ends at a human gate, where a person accepts, raises concerns or rejects; that decision is recorded with the work it decided.',
  ],
};

export const risksAndCompliance: FaqItem = {
  question: 'How are risks and compliance handled?',
  answer: [
    'SAF gives governance its controls and its records: each write is checked against the agent’s grants in the access control list, and each artifact validated against its schema, before it is committed; every call to the harness is journaled; and every workflow ends at a human gate.',
    'By design, this supports the oversight and the records the EU AI Act requires of high-risk AI systems, and that ISO/IEC 42001 and the NIST AI RMF call for. Compliance also depends on your wider processes and obligations. It is not a claim of conformity.',
  ],
};

/** What Poesis and SAF are first, then a decision-maker's questions, then the framework's (the CRO's notes, merged on 27 November 2026).
 * The answers of the home page say what SAF does in the words of its specifications (Clément Cazaud, 1 December 2026:
 * "reuse as much as possible Poesis terms; see the specs"): artifacts and artifact kinds, not documents or deliverables;
 * schemas, not contracts; the grants of the access control list; model profiles the harness resolves; human gates. Two
 * plugins today, the harness's and the organization's (saf-agentic-harness/def/adapter/github-copilot/spec.md), and a
 * harness that resolves, checks and records but does not orchestrate (saf-agentic-harness/def/core/spec.md). */
/**
 * The questions of the home page, SAF first, as the page is (Clément Cazaud, 29 November 2026: "keep it simple, helpful
 * and pertinent"): what SAF is, what it builds, how it differs, where it runs, how ready and how open it is; then how to
 * start and what it changes; who makes it last.
 */
export const homeFaq: FaqItem[] = [whatIsSaf, agenticOrganization, versusFrameworks, existingTools, productionReady, openSource, whereToStart, peopleChange, risksAndCompliance, aiCosts, firstPilot, whatIsPoesis];

export const commitment: FaqItem = {
  question: 'What is agreed in advance, and what is not promised?',
  answer: [
    'An engagement is built around the scope and the success criteria of its proposal, agreed in writing at the Discovery, before the work starts, and it ends with a review of the evidence the pilot produced.',
    'Poesis does not promise a return on investment, a headcount effect or a delivery date before the scope is known. No such figure appears on this site.',
  ],
};

export const dataAndTools: FaqItem = {
  question: 'Where does the work run, and what happens to our data?',
  answer: [
    'SAF runs locally, on your repositories, inside the AI assistant your organization already uses. Poesis does not operate a hosted service for it.',
    'Models are called through that assistant under its own terms, so your existing agreements with its vendor apply. Access and data handling are agreed before a pilot starts.',
  ],
};

export const whoDoesWhat: FaqItem = {
  question: 'How much of this is automated?',
  answer: [
    'Less than the word "agentic" suggests, on purpose. Understanding the organization, choosing what to delegate, reviewing the work and judging the pilot are done by people.',
    'What agents do is carry out the steps of the workflows that were designed for them, inside the limits the model sets, with each step checked and recorded.',
  ],
};

/**
 * The questions of the pages of the service (Clément Cazaud, 3 December 2026: "add the FAQ section to every service page;
 * make it the last section"): each answers what its page does not say above it, in its words; no price, no duration and
 * no result. What the pages said in sections of their own (where each offer fits, situation by situation; the scopes of
 * a scaling; how a pilot is judged and documented) is said here, the pages being their offer, their contact and their
 * questions.
 */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export const startWithDiscovery: FaqItem = {
  question: 'Where do we start?',
  answer: ['With the Discovery: a call on your needs, your context and your objectives; the scope, its value and its feasibility, agreed together; then a proposal tailored to you, a design or a pilot.'],
};

export const everyOffer: FaqItem = {
  question: 'Do we need every offer?',
  answer: ['No. The proposal names the first stage your situation calls for: a design where your agentic organization is built from your own way of working, a pilot where a ready-made organization covers your domain. Scaling follows a pilot, on its evidence, and Support while your agentic organization runs.'],
};

export const runsOnSaf: FaqItem = {
  question: 'What does it run on?',
  answer: [`SAF, the open source ${safFullName}, which Poesis created and develops in the open. Your agentic organization is plain files in your repositories, run in your AI assistant: ${aiAssistants}.`],
};

export const discoverySituations: FaqItem = {
  question: 'Which situations does the Discovery fit?',
  answer: ['All of them: a ready-made organization to adopt, a way of working written down in procedures and templates, or one that lives in people’s heads. The Discovery tells which is yours, and where your transformation starts.'],
};

export const demoFirst: FaqItem = {
  question: 'Can we see SAF at work before the call?',
  answer: [`Yes, if you wish: a demo of SAF, the open source ${safFullName}, on a workflow like yours, before the discovery call. Say so in the form.`],
};

export const proposalHolds: FaqItem = {
  question: 'What does the proposal hold?',
  answer: ['The first stage your situation calls for, a design or a pilot, with its scope, its success criteria, its timing and its terms, in writing.'],
};

export const discoveryCommits: FaqItem = {
  question: 'Does the Discovery commit us to anything?',
  answer: ['No. Nothing of your organization is mapped, built or run before you accept the proposal, and you may decide not to go on.'],
};

/** Where the design fits, situation by situation: a section of its page until 3 December 2026. */
export const needDesign: FaqItem = {
  question: 'Do we need a design?',
  answer: ['Only to build an agentic organization of your own. Where your way of working is written down, Poesis reads your documentation with you and fills its gaps; where it lives in people’s heads, mapping it with them is the heart of the work. A ready-made organization comes designed: you go straight to the pilot.'],
};

/** The scopes of a scaling, and who it is for: a section of its page until 3 December 2026. */
export const scalingScope: FaqItem = {
  question: 'What can be scaled?',
  answer: ['One scope at a time, each building on the evidence of the last: another team, a function or a profession shared by several teams, an entity or business unit, up to the whole organization.'],
};

export const scalingFor: FaqItem = {
  question: 'Who is it for?',
  answer: ['The people accountable for how a scope runs: its executives, its transformation and operations leads, its CIO or its architects.'],
};

export const nextScope: FaqItem = {
  question: 'Does each next scope start from the beginning?',
  answer: ['From where its situation starts it: a ready-made organization is integrated team after team, with your tools and your models; an organization of your own is designed, built and integrated scope after scope, by Poesis architects with you.'],
};

export const responseTime: FaqItem = {
  question: 'What response time?',
  answer: ['The one agreed in writing for your subscription, with its scope and its duration: Poesis publishes no standard figure.'],
};

/** How a pilot is judged and documented: sections of its page until 3 December 2026 (src/data/case-studies.ts). */
export const evidenceShown: FaqItem = {
  question: 'How is the evidence of a pilot presented?',
  answer: [
    'As what it is, and never as more: a demonstration is not presented as a client pilot, nor a pilot as a deployment.',
    ...Object.values(evidenceKinds).map((kind) => `${kind.label}: ${lowerFirst(kind.meaning)}`),
  ],
};

export const casesDocumented: FaqItem = {
  question: 'How does Poesis document its pilots?',
  answer: [
    `In the same structure for every case, so that two of them can be compared and none can hide its limits: ${caseStudyTemplate.map((item) => item.field.toLowerCase()).join(', ')}.`,
    `A case is published only when ${publicationChecklist.map(lowerFirst).join('; ')}.`,
  ],
};

export const checkBefore: FaqItem = {
  question: 'What can we check before a pilot?',
  answer: ['The framework it runs on: the code, the specifications, the tests and the releases of the SAF Agentic Harness and of the SAF Agentic Organization are public, on GitHub.'],
};

/** The questions of each page of the service, the last section of each. */
export const transformationFaq: FaqItem[] = [startWithDiscovery, everyOffer, wholeCompany, commitment, dataAndTools];
export const discoveryFaq: FaqItem[] = [discoverySituations, demoFirst, proposalHolds, discoveryCommits, wholeCompany];
export const designFaq: FaqItem[] = [needDesign, whoDoesWhat, runsOnSaf, dataAndTools, commitment];
/** The questions of the page of the pilot: how its evidence is presented and documented, and what can be checked
 * before it, were sections of its own until 3 December 2026 ("very badly structured, and over complicated"); what it
 * involves is its offer. */
export const pilotFaq: FaqItem[] = [evidenceShown, casesDocumented, checkBefore, commitment, dataAndTools, productionReady];
export const scalingFaq: FaqItem[] = [scalingScope, scalingFor, nextScope, runsOnSaf, dataAndTools];
export const supportFaq: FaqItem[] = [responseTime, runsOnSaf, productionReady, dataAndTools];

/** FAQPage structured data for exactly the questions rendered on the page. */
export function faqLd(items: FaqItem[]): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer.join(' ') },
    })),
  };
}
