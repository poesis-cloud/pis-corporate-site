export const catalogTypes = ['actors', 'pains', 'usage', 'values', 'features', 'capabilities', 'affordances', 'qualities', 'solutions', 'products'] as const;
export type CatalogType = typeof catalogTypes[number];
export interface CatalogRecord { slug: string; actors: string[]; pains: string[] }
export interface CatalogSource { label: string; targets: Record<CatalogType, string[]> }
export interface CatalogSnapshot { sources: Record<string, CatalogSource>; records: Record<CatalogType, CatalogRecord[]>; actors: string[]; pains: string[] }

/**
 * The type of the Knowledge Catalog each catalog type is (src/data/knowledge-catalog.ts). Since 29 November 2026 the
 * views of each type are folded into the Knowledge Catalog (Clément Cazaud): the list of a type is the catalog narrowed
 * to it, and the resources a resource relates to are the catalog narrowed to them (`source`).
 */
export const knowledgeTypeOf: Record<CatalogType, string> = {
  actors: 'actor', pains: 'pain', usage: 'usage', values: 'value', features: 'feature', capabilities: 'capability', affordances: 'affordance', qualities: 'quality', solutions: 'solution', products: 'product',
};

export function catalogPath(type: CatalogType): string {
  return `/knowledge/?${new URLSearchParams({ type: knowledgeTypeOf[type] })}`;
}

export function catalogHref(type: CatalogType, source: string): string {
  return `/knowledge/?${new URLSearchParams({ type: knowledgeTypeOf[type], source })}`;
}

export function filterCatalog(snapshot: CatalogSnapshot, type: CatalogType, query: URLSearchParams) {
  const source = query.get('source');
  const actor = query.get('actor');
  const pain = query.get('pain');
  const resolved = source && Object.hasOwn(snapshot.sources, source) ? snapshot.sources[source] : undefined;
  const invalid = (source !== null && !resolved) || (actor !== null && !snapshot.actors.includes(actor)) || (pain !== null && !snapshot.pains.includes(pain)) || ['source', 'actor', 'pain'].some((key) => query.getAll(key).length > 1);
  const matches = invalid ? [] : snapshot.records[type].filter((record) =>
    (!resolved || resolved.targets[type].includes(record.slug)) &&
    (!actor || record.actors.includes(actor)) && (!pain || record.pains.includes(pain)));
  return { slugs: matches.map((record) => record.slug), invalid, sourceLabel: resolved?.label ?? source, active: source !== null || actor !== null || pain !== null };
}