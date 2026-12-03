/**
 * case-studies.ts — the evidence register behind /case-studies/.
 *
 * A case appears on the site only when it is `published`, and it may be
 * published only when every item of `publicationChecklist` holds. Nothing here
 * is illustrative: an empty list is the honest state until Poesis supplies a
 * case that is traceable and cleared for publication.
 *
 * To publish a case: add a record below with `status: 'published'`. The detail
 * page at /case-studies/<slug>/ and its card are generated from it.
 */

/** What the work was. A demonstration is never presented as a client pilot. */
export type EvidenceKind = 'demonstration' | 'pilot' | 'operational-deployment';

export const evidenceKinds: Record<EvidenceKind, { label: string; meaning: string }> = {
  demonstration: {
    label: 'Demonstration',
    meaning: 'Run by Poesis on its own material or on sample data. It shows how the method works, not what a client obtained.',
  },
  pilot: {
    label: 'Pilot',
    meaning: 'Run with an organization on a real, bounded scope, with agreed success criteria and a human review of the evidence.',
  },
  'operational-deployment': {
    label: 'Operational deployment',
    meaning: 'In regular use beyond the pilot scope, with named owners and an operating model.',
  },
};

export interface MeasuredResult {
  /** What was measured, in plain words. */
  indicator: string;
  /** The value as measured, with its unit. Never an estimate or a projection. */
  value: string;
  /** How and over which period it was measured. */
  method: string;
}

export interface EvidenceLink {
  label: string;
  href: string;
}

export interface CaseStudy {
  slug: string;
  status: 'draft' | 'published';
  kind: EvidenceKind;
  title: string;
  summary: string;
  /** Sector, and the client name only with written permission. */
  context: string;
  problem: string;
  scope: string;
  method: string;
  agentsAndWorkflows: string;
  humanControls: string;
  period: string;
  evidence: EvidenceLink[];
  measuredResults: MeasuredResult[];
  limits: string;
  learnings: string;
  nextStep: string;
  /** Who cleared publication, and when (ISO date). Required to publish. */
  publicationClearance: { clearedBy: string; clearedOn: string };
}

/** The editorial template of a case, in reading order. */
export const caseStudyTemplate: { field: string; expects: string }[] = [
  { field: 'Context', expects: 'Sector and size of the organization. The client is named only with written permission.' },
  { field: 'Problem', expects: 'The situation before the work, in the words of the people who owned it.' },
  { field: 'Scope', expects: 'The team, function or process covered, and what was left out.' },
  { field: 'Method', expects: 'How the agentic seed was modelled and which SAF products and versions were used.' },
  { field: 'Agents and workflows', expects: 'The roles, workflows and artifact contracts that were applied.' },
  { field: 'Human controls', expects: 'Where people reviewed, decided or stopped the work.' },
  { field: 'Period', expects: 'Start and end dates of the observed work.' },
  { field: 'Evidence', expects: 'Links to the artifacts, journals or reports a reader can inspect.' },
  { field: 'Measured results', expects: 'Only indicators that were measured, with their method. No projections.' },
  { field: 'Limits', expects: 'What the work does not show, and what went wrong.' },
  { field: 'Learnings and next step', expects: 'What changed in the method, and what the organization decided next.' },
];

/** Conditions a case must meet before its status may become `published`. */
export const publicationChecklist: string[] = [
  'The work took place, and its artifacts or journals can be shown',
  'Every figure was measured, and its method is stated',
  'The organization agreed in writing to what is published, including its name if it appears',
  'The case states whether it is a demonstration, a pilot or an operational deployment',
  'Limits and unresolved points are written down',
];

const repository = (name: string) => `https://github.com/poesis-cloud/${name}`;

/**
 * Two cases, decided by Clément Cazaud on 23 November 2026: Poesis itself, and a large French
 * company. The second one stays a draft until the company has agreed in writing to what is
 * published.
 *
 * The first was withdrawn on 2 December 2026 (Clément Cazaud: "remove this case study for now;
 * delete the page completely"): a draft again, it has no page, no card and no link, and the site
 * is in its state without a published case. Its text stays here, to be published again.
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: 'poesis-runs-poesis-on-saf',
    status: 'draft',
    kind: 'operational-deployment',
    title: 'Poesis runs Poesis on SAF',
    summary: 'A young software company runs its own portfolio, products and delivery with the ready-made SAF organization, and builds SAF itself that way.',
    context: 'Poesis, a young French software company. A small team builds six software solutions at once. Its way of working is close to scaled agile delivery, and little of it was written down at the start.',
    problem: 'Many products, few people, and a lot of work done with AI agents. Without a frame, each agent session produced its own format, decisions lived in chats, and the same frictions came back.',
    scope: 'The whole company: portfolio, products and delivery. Customer work is not in this case.',
    method: 'The ready-made path: the SAF Agentic Organization, installed as-is on a shared workspace, then improved from the frictions it recorded. The harness and the organization are developed with it.',
    agentsAndWorkflows: 'The portfolio orchestrator for strategic themes, Epics and their Lean Business Cases; the release-train orchestrator for Features, architecture decisions and releases; the team orchestrator for Stories. Expert agents challenge each main artifact before it reaches a person.',
    humanControls: 'Every workflow ends at a human gate where a founder accepts, raises concerns or rejects. Gate decisions are committed to the workspace. Code is merged by people.',
    period: 'Since January 2026, ongoing.',
    evidence: [
      { label: 'SAF Agentic Organization: the organization Poesis runs, and its history', href: repository('saf-agentic-organization') },
      { label: 'SAF Agentic Harness: the engine, built with it, and its releases', href: `${repository('saf-agentic-harness')}/releases` },
    ],
    measuredResults: [],
    limits: 'One organization, the publisher’s own: its people know SAF better than any client will. The portfolio workspace is private; Poesis shows it on request. Its first months predate the 1.0 alpha of the harness. Nothing here is a measured gain yet.',
    learnings: 'A ready-made organization brings the processes a young company has not written down yet. Frictions recorded at each step became changes to the organization, reviewed like code.',
    nextStep: 'Measure lead time and first-pass acceptance per workflow from the harness journals, and publish them here.',
    publicationClearance: { clearedBy: 'Clément Cazaud', clearedOn: '2026-11-23' },
  },
  {
    slug: 'architecture-practice-mirrored',
    status: 'draft',
    kind: 'pilot',
    title: 'An architecture practice, mirrored as an agentic organization',
    summary: 'The architecture directorate of a large French company runs its study dossiers through an organization of agents built from its own templates and rules.',
    context: 'The architecture directorate of a large French company. Sector and name only with the written agreement of the company.',
    problem: 'Study dossiers are written constituent by constituent, reviewed late by experts, then by an Architecture Committee. Quality and format vary from one project to the next.',
    scope: 'Study dossiers, their expert reviews and the preparation of the Architecture Committee.',
    method: 'Generated from the directorate’s documentation: its templates, its architecture principles and its committee rules became the seed, on the SAF Agentic Harness, in GitHub Copilot.',
    agentsAndWorkflows: 'Two orchestrators, solution-architect and committee-architect. Author agents draft one dossier per constituent, following the house templates to the letter. Expert agents for security, data protection, operations, network, accessibility, eco-design and lifecycle challenge each constituent as it is written. A decision grid says whether a topic goes to the Committee; architecture decision records are linked to the dossiers they settle.',
    humanControls: 'Human experts and the Architecture Committee receive complete dossiers that have already been reviewed. They decide; the Committee decision is itself recorded as a decision record.',
    period: 'Autumn 2026.',
    evidence: [],
    measuredResults: [],
    limits: 'Operational dashboards and the central collection of the harness journals remain to be built.',
    learnings: 'What an agent cannot source becomes an open point instead of an invented value.',
    nextStep: 'Measure lead time per dossier and first-pass acceptance from the journals.',
    publicationClearance: { clearedBy: '', clearedOn: '' },
  },
];

export const publishedCaseStudies = caseStudies.filter((study) => study.status === 'published');

/** The fields of a case that an invented example can honestly fill: no result, no clearance, no kind of evidence. */
export type IllustrativeExample = Omit<CaseStudy, 'status' | 'kind' | 'measuredResults' | 'publicationClearance'>;

/** Printed wherever the example appears. It is the first thing a reader must know about it. */
export const fictionalNotice = 'Fictional example. This organization does not exist and is not a client of Poesis. No engagement took place and nothing was measured. The page shows how a real case is documented.';

/**
 * An invented example, to show and test the format of a case while no real one
 * is published. It is fiction and is handled as fiction everywhere:
 *   - it is not in `caseStudies`, so it never counts as a published case: the menu,
 *     the home page and the Transformation page ignore it;
 *   - its card and its page carry `fictionalNotice`, and it reports no result;
 *   - it is kept out of the sitemap and of search engines, and disappears from the
 *     site as soon as a real case is published.
 * What it names in SAF (agents, workflows) exists in the public repository.
 *
 * Retired on 22 November 2026 by decision of the team: the site shows no fictional
 * client, even labelled as fiction. The slot stays `null` until that decision changes.
 */
export const illustrativeExample: IllustrativeExample | null = null;

/** The example is shown only while it cannot be mistaken for, or sit beside, a real case. */
export const shownExample: IllustrativeExample | null = publishedCaseStudies.length === 0 ? illustrativeExample : null;

export function validateCaseStudies(entries: CaseStudy[] = caseStudies): void {
  const slugs = entries.map((study) => study.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error('Duplicate case study slug');
  for (const study of entries) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(study.slug)) throw new Error(`Invalid case study slug: ${study.slug}`);
    if (study.status !== 'published') continue;
    if (!study.publicationClearance.clearedBy.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(study.publicationClearance.clearedOn)) throw new Error(`Case study published without clearance: ${study.slug}`);
    if (!study.evidence.length) throw new Error(`Case study published without inspectable evidence: ${study.slug}`);
    if (!study.limits.trim()) throw new Error(`Case study published without stated limits: ${study.slug}`);
    for (const result of study.measuredResults) if (!result.method.trim()) throw new Error(`Unsourced result in case study: ${study.slug}`);
  }
}
validateCaseStudies();
