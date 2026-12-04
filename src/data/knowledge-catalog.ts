/**
 * knowledge-catalog.ts — the resources of the Knowledge Catalog, and the trail of every Knowledge page.
 *
 * Clément Cazaud, 29 November 2026: the Knowledge page becomes the catalog of every resource, the platform included;
 * what it shows is the result of the reader's query, rendered in one section per type of resource; Knowledge holds
 * that page and the page of each resource, under /knowledge/ (src/data/addresses.ts), and each of them says where it
 * is (a breadcrumb). The articles, at first resources of the catalog, are Insights, a section of their own, since the
 * same day.
 *
 * Nothing is written here. Each resource is projected from the data its own page renders (the card model of
 * src/data/catalog-card.ts, the case studies, the comparisons), with the address of that page,
 * and the solutions it belongs to or names, so that a query can narrow to one of them.
 */
import {
  actorCard, affordanceCard, capabilityCard, featureCard, painCard, productCard, qualityCard, roadmapCard, solutionCard, useCaseCard, valueCard,
  cardTypeIcons, type CatalogCard,
} from './catalog-card.ts';
import { platformSolutions, showsTargetAsDone, solutionHref, type DeliveryState } from './poesis-platform.ts';
import { poesisUsage, usageAffordances, usageCapabilities, usageFeatures, usageValues, useCases, useCasesForSolution, valuePageSlug } from './usage.ts';
import { qualities, qualitySubject } from './qualities.ts';
import { alternatives } from './alternatives.ts';
import { publishedCaseStudies } from './case-studies.ts';
import { archiveEntries, namesSolution, platformOverviewPath } from './knowledge.ts';
import { barePath, caseStudiesPath, caseStudyPath, comparisonPath, milestonesPath } from './addresses.ts';

export const knowledgeCatalogPath = '/knowledge/';
export const knowledgeCatalogTitle = 'Knowledge Catalog';

export type KnowledgeType =
  | 'platform' | 'solution' | 'product' | 'roadmap' | 'affordance' | 'capability' | 'feature' | 'quality'
  | 'usage' | 'actor' | 'pain' | 'value'
  | 'case-study' | 'comparison' | 'archive';

/** The families of types, in the order of the page: what Poesis is, what it is used for, what it has published. */
export const knowledgeFamilies: { label: string; types: KnowledgeType[] }[] = [
  // No roadmap while the site shows the target as done (src/data/poesis-platform.ts).
  { label: 'Platform', types: ['platform', 'solution', 'product', ...(showsTargetAsDone ? [] : ['roadmap' as const]), 'affordance', 'capability', 'feature', 'quality'] },
  { label: 'Usage', types: ['usage', 'actor', 'pain', 'value'] },
  { label: 'Publications', types: ['case-study', 'comparison', 'archive'] },
];
export const knowledgeTypes: KnowledgeType[] = knowledgeFamilies.flatMap((family) => family.types);

export const knowledgeTypeLabels: Record<KnowledgeType, { one: string; many: string }> = {
  platform: { one: 'Platform', many: 'Platform' },
  solution: { one: 'Solution', many: 'Solutions' },
  product: { one: 'Product', many: 'Products' },
  roadmap: { one: 'Roadmap', many: 'Roadmaps' },
  affordance: { one: 'Affordance', many: 'Affordances' },
  capability: { one: 'Capability', many: 'Capabilities' },
  feature: { one: 'Feature', many: 'Features' },
  quality: { one: 'Quality', many: 'Qualities' },
  usage: { one: 'Use case', many: 'Use cases' },
  actor: { one: 'Actor type', many: 'Actors' },
  pain: { one: 'Pain point', many: 'Pain points' },
  value: { one: 'Value', many: 'Values' },
  'case-study': { one: 'Case study', many: 'Case studies' },
  comparison: { one: 'Comparison', many: 'Comparisons' },
  archive: { one: 'Archive', many: 'Archive' },
};

export const knowledgeTypeIcons: Record<KnowledgeType, string> = {
  ...cardTypeIcons,
  'case-study': 'briefcase', comparison: 'scale', archive: 'clock',
};

/** The Knowledge Catalog narrowed to one type of resource: where the type in a trail leads. */
export const knowledgeTypeHref = (type: KnowledgeType) => `${knowledgeCatalogPath}?type=${type}`;

export interface KnowledgeResource {
  /** `<type>:<slug>`, unique in the catalog; the anchor of its entry. */
  id: string;
  type: KnowledgeType;
  /** The page of the resource, or its place on the page that renders it. */
  href: string;
  name: string;
  hook?: string;
  /** Plain text. */
  summary: string;
  status?: DeliveryState;
  /** The solutions it belongs to, or that it names, by slug. */
  solutions: string[];
  tags: string[];
}

const unique = (values: string[]) => [...new Set(values)];
const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
const solutionSlugs = platformSolutions.map((solution) => solution.slug);
/** The solution a reference of the catalog starts with (`saf/plugin/...`), if it starts with one. */
const solutionOfRef = (reference: string) => { const head = reference.replace(/^[a-z]+:/, '').split('/')[0]; return solutionSlugs.includes(head) ? [head] : []; };

/** The solutions of each use case: those whose features, capabilities or affordances serve it. */
const useCaseSolutions = new Map<string, string[]>();
for (const solution of platformSolutions) for (const useCase of useCasesForSolution(solution.slug)) useCaseSolutions.set(useCase.slug, [...(useCaseSolutions.get(useCase.slug) ?? []), solution.slug]);
const solutionsOfUseCases = (slugs: string[]) => unique(slugs.flatMap((slug) => useCaseSolutions.get(slug) ?? []));

function fromCard(card: CatalogCard, solutions: string[]): KnowledgeResource {
  const type = card.type as KnowledgeType;
  if (!card.href) throw new Error(`A resource of the catalog without a page: ${type} ${card.anchor}`);
  return {
    id: `${type}:${card.slug ?? card.anchor}`,
    type,
    href: card.href,
    name: card.heading,
    hook: card.hook,
    summary: card.bodyHtml ? plain(card.body) : card.body,
    status: card.status,
    solutions: unique(solutions),
    tags: card.tags,
  };
}

/** Every resource of the catalog, in the order of the page. */
export function knowledgeResources(): KnowledgeResource[] {
  const platform: KnowledgeResource = {
    id: 'platform:poesis',
    type: 'platform',
    href: platformOverviewPath,
    name: 'The Organizational Intelligence Platform',
    hook: 'The foundation of the autonomous enterprise',
    summary: 'The platform as Poesis defines it: the pain points it addresses, its affordances, its usage and its qualities.',
    solutions: [],
    tags: [],
  };
  const solutions = platformSolutions.map((solution) => fromCard(solutionCard(solution), [solution.slug]));
  const products = platformSolutions.flatMap((solution) => solution.products.map((product) => fromCard(productCard({ solution, product }), [solution.slug])));
  const roadmaps = showsTargetAsDone ? [] : platformSolutions.flatMap((solution) => solution.products.map((product) => fromCard(roadmapCard(solution, product), [solution.slug])));
  const affordances = usageAffordances.map((entry) => fromCard(affordanceCard(entry), entry.affordance.relations.capabilities.flatMap(solutionOfRef)));
  const capabilities = usageCapabilities.map((entry) => fromCard(capabilityCard(entry), [entry.solution.slug]));
  const features = usageFeatures.map((entry) => fromCard(featureCard(entry), [entry.solution.slug]));
  const qualityResources = qualities.map((quality) => {
    const owner = qualitySubject(quality);
    return fromCard(qualityCard(quality), owner.scope === 'platform' ? [] : solutionOfRef(owner.ref));
  });
  const usage = useCases.map((useCase) => fromCard(useCaseCard(useCase), solutionsOfUseCases([useCase.slug])));
  const actors = poesisUsage.actorTypes.map((actor) => fromCard(actorCard(actor), solutionsOfUseCases(useCases.filter((useCase) => useCase.actorTypes.includes(actor.slug)).map((useCase) => useCase.slug))));
  const pains = poesisUsage.pains.map((pain) => fromCard(painCard(pain), solutionsOfUseCases(useCases.filter((useCase) => useCase.addressedPains.includes(pain.slug)).map((useCase) => useCase.slug))));
  const values = usageValues.map((value) => fromCard(valueCard(value), [...solutionOfRef(value.slug), ...solutionsOfUseCases(useCases.filter((useCase) => useCase.values.includes(value.slug)).map((useCase) => useCase.slug))]));

  const studies: KnowledgeResource[] = publishedCaseStudies.map((study) => ({
    id: `case-study:${study.slug}`,
    type: 'case-study',
    href: caseStudyPath(study.slug),
    name: study.title,
    summary: study.summary,
    solutions: platformSolutions.filter((solution) => namesSolution(solution, [study.title, study.summary, study.context, study.scope, study.method].join(' '))).map((solution) => solution.slug),
    tags: [],
  }));
  const comparisons: KnowledgeResource[] = alternatives.map((alternative) => ({
    id: `comparison:${alternative.slug}`,
    type: 'comparison',
    href: comparisonPath(alternative.slug),
    name: `Compared to ${alternative.name}`,
    summary: alternative.description,
    solutions: platformSolutions.filter((solution) => namesSolution(solution, [alternative.title, alternative.description, alternative.lead, alternative.differenceIntro, alternative.whenPoesis].join(' '))).map((solution) => solution.slug),
    tags: [],
  }));
  const archive: KnowledgeResource[] = archiveEntries.map((entry) => ({
    id: `archive:${entry.href.split('/').at(-1)}`,
    type: 'archive',
    href: entry.href,
    name: entry.label,
    summary: `${entry.note} Kept as published, for reference: it is not the current offer.`,
    solutions: [],
    tags: [],
  }));
  return [platform, ...solutions, ...products, ...roadmaps, ...affordances, ...capabilities, ...features, ...qualityResources, ...usage, ...actors, ...pains, ...values, ...studies, ...comparisons, ...archive];
}

/** What a query reads of a resource: its words, its type and the names of its solutions. */
export function resourceText(resource: KnowledgeResource): string {
  const names = resource.solutions.flatMap((slug) => { const solution = platformSolutions.find((candidate) => candidate.slug === slug); return solution ? [solution.name, solution.fullName] : []; });
  return [resource.name, resource.hook, resource.summary, ...resource.tags, knowledgeTypeLabels[resource.type].one, ...names].filter(Boolean).join(' ');
}

/* ---- the trail of every Knowledge page ------------------------------------------------------------------------ */

export interface Crumb {
  label: string;
  /** Omitted on the page the reader is on. */
  href?: string;
}

/**
 * Where a Knowledge page is: the Knowledge Catalog, then the type of its resource (the catalog narrowed to it), then
 * the resource that holds it if any (a product is in its solution), then the page itself. `title` names the page
 * when nothing shorter does.
 */
export function knowledgeTrail(pathname: string, title: string): Crumb[] {
  const bare = pathname.replace(/\/+$/, '') || '/';
  const root: Crumb = { label: knowledgeCatalogTitle, href: knowledgeCatalogPath };
  const type = (key: KnowledgeType): Crumb => ({ label: knowledgeTypeLabels[key].many, href: knowledgeTypeHref(key) });
  let match: RegExpExecArray | null;
  if (bare === '/knowledge') return [{ label: knowledgeCatalogTitle }];
  if (bare === barePath(platformOverviewPath)) return [root, { label: knowledgeTypeLabels.platform.one }];
  // The register of the milestones of every product, under the roadmaps it sums up.
  if (bare === barePath(milestonesPath)) return [root, type('roadmap'), { label: title }];
  // A solution, and a product under the solution that holds it.
  if ((match = /^\/knowledge\/solutions\/([^/]+)(?:\/([^/]+))?$/.exec(bare))) {
    const solution = platformSolutions.find((candidate) => candidate.slug === match![1]);
    const product = match[2] ? solution?.products.find((candidate) => candidate.slug === match![2]) : undefined;
    if (solution && product) return [root, type('solution'), { label: solution.name, href: solutionHref(solution) }, { label: product.name }];
    if (solution && !match[2]) return [root, type('solution'), { label: solution.name }];
  }
  if ((match = /^\/knowledge\/use-cases\/([^/]+)$/.exec(bare))) return [root, type('usage'), { label: useCases.find((candidate) => candidate.slug === match![1])?.name ?? title }];
  // The resources no page of the platform holds: an actor type, a pain point, a value.
  if ((match = /^\/knowledge\/(actors|pains|values)\/([^/]+)$/.exec(bare))) {
    const [, kind, slug] = match;
    const name = kind === 'actors' ? poesisUsage.actorTypes.find((actor) => actor.slug === slug)?.name
      : kind === 'pains' ? poesisUsage.pains.find((pain) => pain.slug === slug)?.pain
      : usageValues.find((value) => valuePageSlug(value) === slug)?.title;
    return [root, type(kind === 'actors' ? 'actor' : kind === 'pains' ? 'pain' : 'value'), { label: name ?? title }];
  }
  if ((match = /^\/knowledge\/comparisons\/([^/]+)$/.exec(bare))) {
    const alternative = alternatives.find((candidate) => candidate.slug === match![1]);
    return [root, type('comparison'), { label: alternative ? `Compared to ${alternative.name}` : title }];
  }
  // The case studies have a register of their own, where their type leads.
  if (bare === '/knowledge/case-studies') return [root, { label: knowledgeTypeLabels['case-study'].many }];
  if (bare.startsWith('/knowledge/case-studies/')) return [root, { label: knowledgeTypeLabels['case-study'].many, href: caseStudiesPath }, { label: title }];
  if (bare.startsWith('/knowledge/archive/')) {
    const entry = archiveEntries.find((candidate) => barePath(candidate.href) === bare);
    return [root, type('archive'), { label: entry?.label ?? title }];
  }
  return [root, { label: title }];
}
