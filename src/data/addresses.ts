/**
 * addresses.ts — where each page of Knowledge and Insights lives, and where each of their former addresses leads.
 *
 * Clément Cazaud, 29 November 2026: every resource of Knowledge is under /knowledge/, and the segments of its address
 * follow the hierarchy of the resources, as its trail does: the Knowledge Catalog, the type, the resource that holds
 * it, the resource. A solution holds its products (/knowledge/solutions/saf/agentic-harness); a product holds its
 * features and its roadmap, a solution its capabilities, the platform its affordances, each on the page of what holds
 * it. Insights, the articles, are a section of their own, /insights/, the thesis among them.
 *
 * The former addresses forward (src/components/Forward.astro): every link published before keeps leading where it did,
 * its query and its anchor kept; the documentation and the articles are rewritten to the current addresses when they
 * are built (scripts/docs-markdown.mjs, scripts/insight-figures.mjs), their files unchanged.
 */

export const knowledgeRoot = '/knowledge';
export const insightsRoot = '/insights';

/* Every address of a page ends with a slash, as its canonical address does (2 December 2026, the review of the site
   before it is published): a link without it costs a redirection to the visitor and to the search engines. */
export const solutionPath = (solution: string) => `${knowledgeRoot}/solutions/${solution}/`;
export const productPath = (solution: string, product: string) => `${solutionPath(solution)}${product}/`;
export const useCasePath = (useCase: string) => `${knowledgeRoot}/use-cases/${useCase}/`;
export const comparisonPath = (comparison: string) => `${knowledgeRoot}/comparisons/${comparison}/`;
export const caseStudiesPath = `${knowledgeRoot}/case-studies/`;
export const caseStudyPath = (study: string) => `${caseStudiesPath}${study}/`;
export const archivePath = (entry: string) => `${knowledgeRoot}/archive/${entry}/`;
/** Milestones & Versions, the register of what a version means and of the milestones of every product: a page of
 * Knowledge since 30 November 2026; it was a page of the documentation, /docs/milestones/. */
export const milestonesPath = `${knowledgeRoot}/milestones/`;
export const insightPath = (insight: string) => `${insightsRoot}/${insight}/`;

/** An address without its closing slash, to compare it with the address of a page. */
export const barePath = (path: string) => path.replace(/\/+$/, '') || '/';

/**
 * The segments under /knowledge/ that name a type of resource, and the type of the Knowledge Catalog each lists: the
 * address of a type resolves to the catalog narrowed to it.
 */
export const knowledgeTypeSegments: Record<string, string> = {
  solutions: 'solution',
  'use-cases': 'usage',
  actors: 'actor',
  pains: 'pain',
  values: 'value',
  comparisons: 'comparison',
  archive: 'archive',
};

/** A product that is no longer one, and the product its former address leads to (Clément Cazaud, 2 December 2026: SAF's
 * Agentic Workspace is no longer a product; the organization manager carries its set-up and its pipelines). */
export const retiredProducts: Record<string, string> = {
  'saf/agentic-workspace': 'saf/agentic-organization-manager',
};

/** The prefixes of the former addresses: they only forward, and are offered to no search engine. */
export const forwardedPrefixes = ['/solutions', '/usage', '/it/alternatives', '/partnerships', '/catalog', '/knowledge/thesis', '/insights/research', '/docs/milestones'] as const;

/**
 * The current address of a former one, its query and anchor apart; undefined when the address did not move. Pure
 * string work, so that the build scripts can use it.
 */
export function currentPath(path: string): string | undefined {
  const bare = path.replace(/\/+$/, '') || '/';
  let match: RegExpExecArray | null;
  if (bare === '/solutions') return `${knowledgeRoot}/?type=solution`;
  if ((match = /^\/solutions\/([a-z0-9-]+)\/products\/([a-z0-9-]+)$/.exec(bare))) {
    const [solution, product] = (retiredProducts[`${match[1]}/${match[2]}`] ?? `${match[1]}/${match[2]}`).split('/');
    return productPath(solution, product);
  }
  if ((match = /^\/solutions\/([a-z0-9-]+)$/.exec(bare))) return solutionPath(match[1]);
  if (bare === '/usage') return `${knowledgeRoot}/?type=usage`;
  if ((match = /^\/usage\/([a-z0-9-]+)$/.exec(bare))) return useCasePath(match[1]);
  if (bare === '/it/alternatives') return `${knowledgeRoot}/?type=comparison`;
  if ((match = /^\/it\/alternatives\/([a-z0-9-]+)$/.exec(bare))) return comparisonPath(match[1]);
  if ((match = /^\/partnerships\/([a-z0-9-]+)$/.exec(bare))) return archivePath(match[1]);
  if (bare === '/knowledge/thesis') return insightPath('thesis');
  if (bare === '/insights/research') return `${insightsRoot}/`;
  if (bare === '/docs/milestones') return milestonesPath;
  return undefined;
}

/**
 * A link written in a page of the documentation or of Insights, as the site links: to the current address of the page,
 * ending with its slash, as its canonical address does (2 December 2026); a file keeps its name (/insights/feed.xml).
 */
export function siteHref(href: string): string {
  const moved = currentHref(href);
  const match = /^(\/[^?#]*)([?#].*)?$/.exec(moved);
  if (!match || match[1].startsWith('//') || match[1].endsWith('/') || /\.[a-z0-9]+$/i.test(match[1])) return moved;
  return `${match[1]}/${match[2] ?? ''}`;
}

/** A link of a page written before the move, to its current address: query and anchor kept. */
export function currentHref(href: string): string {
  const match = /^([^?#]*)([?#].*)?$/.exec(href);
  if (!match || !match[1].startsWith('/')) return href;
  const path = currentPath(match[1]);
  if (!path) return href;
  const rest = match[2] ?? '';
  return path.includes('?') && rest.startsWith('?') ? `${path}&${rest.slice(1)}` : `${path}${rest}`;
}
