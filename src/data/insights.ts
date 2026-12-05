/**
 * insights.ts — Insights, the articles of Poesis, a section of their own (Clément Cazaud, 29 November 2026: out of the
 * Knowledge Catalog, an item of the menu after Knowledge, laid out as a site of articles, coherent with the rest).
 *
 * The articles are the research notes of src/content/insights/, kept as written (a test proves it by hash), and the
 * thesis, the argument they make together (/insights/thesis). This module says how they read as a whole: where an
 * article is (its trail), how long it takes to read, which premise it applies or which articles apply it.
 */
import { barePath, insightPath, insightsRoot } from './addresses.ts';

export const insightsPath = `${insightsRoot}/`;
export const insightsTitle = 'Insights';
export const insightsLead = 'Research notes from Poesis, which created SAF: a small set of premises, and what follows from them.';
export const thesisTitle = 'The thesis and its argument';

/** An article, as the pages read it from the insights collection. */
export interface Article {
  slug: string;
  title: string;
  summary: string;
  date: Date;
  premise: boolean;
  author: string;
  minutes: number;
}

/** Minutes of reading, at 220 words a minute, rounded up: never less than one. */
export const minutesToRead = (body: string) => Math.max(1, Math.ceil(body.replace(/<[^>]+>|[#*_`>|-]/g, ' ').split(/\s+/).filter(Boolean).length / 220));

export const articleHref = (slug: string) => insightPath(slug);
export const datedLong = (date: Date) => date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const datedShort = (date: Date) => date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

/**
 * What each premise implies, downstream: curated, since a citation graph cannot be inferred (it was the map of the
 * former page of the research notes, /insights/research, which forwards to /insights/).
 */
export const appliedIn: Record<string, string[]> = {
  'as-probabilistic-as-human-intelligence': ['what-is-an-agentic-harness', 'agentic-safe', 'v2r-vision-relations-regulation'],
  'governance-owns-the-concerns': ['agentic-ai-governance-that-executes', 'v2r-vision-relations-regulation'],
  'definition-versus-description': ['the-governed-world-model', 'the-autonomous-enterprise', 'digital-twin-of-an-organization', 'v2r-vision-relations-regulation'],
  'the-generative-inversion': ['spec-driven-development-without-spec-drift', 'digital-twin-of-an-organization'],
  'governed-context-versus-retrieval': ['agentic-ai-governance-that-executes'],
  'governed-synthetic-autopoiesis': ['the-autonomous-enterprise', 'what-is-an-agentic-harness', 'v2r-vision-relations-regulation'],
};

/** The premises an article applies: the inverse of `appliedIn`. */
export const buildsOn = (slug: string) => Object.entries(appliedIn).filter(([, applied]) => applied.includes(slug)).map(([premise]) => premise);

export interface Crumb {
  label: string;
  href?: string;
}

/** Where a page of Insights is: Insights, then the article. */
export function insightsTrail(pathname: string, title: string): Crumb[] {
  const bare = pathname.replace(/\/+$/, '') || '/';
  if (bare === insightsRoot) return [{ label: insightsTitle }];
  if (bare === barePath(insightPath('thesis'))) return [{ label: insightsTitle, href: insightsPath }, { label: 'The thesis' }];
  return [{ label: insightsTitle, href: insightsPath }, { label: title }];
}

/** Whether a route is a page of Insights. */
export const inInsights = (pathname: string) => pathname === insightsRoot || pathname.startsWith(`${insightsRoot}/`);
