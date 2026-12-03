/**
 * knowledge.ts — where the Knowledge corpus lives and how it is reached.
 *
 * The corpus itself (research notes, catalog data, solution, product, use case
 * and comparison pages) is not edited by the conversion site. It keeps the URLs
 * it has always had; `/knowledge/` is the single public entry that indexes it.
 * This module only names routes: it holds no editorial content.
 */
import { safLinks } from './saf.ts';
import { docsHome, externalLinks } from './site.ts';
import { archivePath, insightPath, milestonesPath } from './addresses.ts';

/** The former homepage, preserved as the platform overview of the corpus. */
export const platformOverviewPath = '/knowledge/platform/';

/** The research argument and thesis formerly carried by the About page; an article of Insights since 29 November 2026. */
export const thesisPath = insightPath('thesis');

/** Whether a text names a solution: its acronym as a word (SAF, never SAFe) or its full name. A research note, a case
 * study or a comparison names the solutions it is listed under in the Knowledge Catalog. */
export const namesSolution = (solution: { name: string; fullName: string }, text: string) => new RegExp(`\\b${solution.name}\\b`).test(text) || text.includes(solution.fullName);
/** The research note Poesis relates to each solution, listed under it in the Knowledge Catalog whether it names it or
 * not. The page of each solution led to it from its hero until 29 November 2026, when the heroes of resources lost
 * their links. */
export const solutionPageInsights: Record<string, string[]> = {
  saf: ['agentic-safe'],
  sie: ['governed-context-versus-retrieval'],
  oip: ['digital-twin-of-an-organization'],
  gsm: ['the-governed-world-model'],
};

/** The solution the menu opens the Knowledge Catalog on, as Docs opens on its documentation (Clément Cazaud,
 * 29 November 2026). */
export const defaultKnowledge = 'saf';
export const knowledgeSolutionHref = (slug: string) => `/knowledge/?solution=${slug}`;

/** Route families that render inside the Knowledge envelope: every resource of Knowledge is under /knowledge/ since
 * 29 November 2026 (Clément Cazaud), the case studies among them (they belong to Knowledge, 28 November 2026);
 * Insights, the articles, are a section of their own (src/data/addresses.ts). */
export const knowledgePrefixes = ['/knowledge'] as const;

/**
 * Earlier commercial material kept for reference. These pages stay resolvable
 * and searchable, and say that they are not the current offer.
 */
export const archivePrefixes = ['/knowledge/archive'] as const;

/** A single page that lists archived offers, inside a family that is otherwise current. */
export const archivePaths = [] as const;

const within = (pathname: string, prefixes: readonly string[]) => {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return prefixes.some((prefix) => path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
};

export function knowledgeContext(pathname: string): { inKnowledge: boolean; archive: boolean; isHub: boolean } {
  const bare = pathname.replace(/\/$/, '');
  // The Knowledge Catalog: its query is its own search.
  const isHub = bare === '/knowledge';
  const archive = (archivePaths as readonly string[]).includes(bare) || within(pathname, archivePrefixes);
  return { inKnowledge: within(pathname, knowledgePrefixes), archive, isHub };
}

export interface ArchiveEntry {
  href: string;
  label: string;
  note: string;
}

/** Archived commercial pages, resources of the Knowledge Catalog under Archive. */
export const archiveEntries: ArchiveEntry[] = [
  {
    href: archivePath('llm-vendor-value-proposal'),
    label: 'LLM vendor partnership proposal',
    note: 'A value proposal addressed to language-model vendors.',
  },
];

/** The documentation, in Docs on this site, and the code, on GitHub. */
export const documentationLinks = [
  { href: docsHome, label: 'Poesis documentation', note: 'Product and specification documentation.' },
  { href: safLinks.docs, label: 'SAF documentation', note: 'The Systemic Agentic Framework: harness, organization, agentic transformation.' },
  { href: milestonesPath, label: 'Milestones and versions', note: 'Recorded and planned milestones per product.' },
  { href: externalLinks.github, label: 'Poesis on GitHub', note: 'Public repositories, issues and releases.' },
] as const;
