/**
 * /knowledge/relations.json — the resources each resource relates to, for the query of the Knowledge Catalog
 * (src/scripts/knowledge-catalog.ts): a link "Query them in the Knowledge Catalog", or the "view all" of a relation on a
 * card, opens the catalog narrowed to the resources related to one (`?source=`), as the catalog views did until
 * 29 November 2026 (Clément Cazaud: the views fold into the catalog). Read only when a query names a source.
 *
 * Each source has its label and the ids of the entries of the catalog it reaches (`<type>:<slug>`,
 * src/data/knowledge-catalog.ts), from the same relation contract as the cards (src/data/catalog.ts).
 */
import type { APIRoute } from 'astro';
import { catalogSnapshot } from '../../data/catalog.ts';
import { catalogTypes, knowledgeTypeOf } from '../../data/catalog-query.ts';

export const GET: APIRoute = () => {
  const sources = Object.fromEntries(Object.entries(catalogSnapshot.sources).map(([key, source]) => [key, {
    label: source.label,
    ids: catalogTypes.flatMap((type) => source.targets[type].map((slug) => `${knowledgeTypeOf[type]}:${slug}`)),
  }]));
  return new Response(JSON.stringify({ sources }), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
