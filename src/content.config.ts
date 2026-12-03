import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { defaultAuthorId } from './data/authors';

const insights = defineCollection({
    type: 'content',
    schema: z.object({
        title: z.string(),
        category: z.enum(['Research']),
        /** Additive classification alongside category — e.g. 'Premise' for foundational pieces the rest of the corpus derives from. */
        tags: z.array(z.enum(['Premise'])).default([]),
        date: z.coerce.date(),
        summary: z.string(),
        author: z.string().default(defaultAuthorId),
    }),
});

/**
 * The documentation, under /docs/ (Clément Cazaud, 29 November 2026: the documentation site joins this one,
 * its pages kept as Markdown files anyone edits like a README). A folder's page is its README.md, which GitHub
 * also shows under the folder; the other pages are the folder's other .md files. The id is the page's path:
 * `saf/agentic-harness` for saf/agentic-harness/README.md, `saf/contributing` for saf/contributing.md, `index` for
 * the README.md at the root. See src/data/docs.ts for the menu built from them.
 */
const docs = defineCollection({
    loader: glob({
        base: './src/content/docs',
        pattern: '**/*.md',
        generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/(^|\/)README$/, '') || 'index',
    }),
    schema: z.object({
        /** The name of the page in the menu of the documentation. */
        title: z.string(),
        /** Its place among the pages of its folder: the lower first; pages without one come last, by name. */
        nav_order: z.number().optional(),
        /** Left out of the menu, reached from its parent page only. */
        nav_exclude: z.boolean().default(false),
        /** The section of the menu of its solution it is listed in, after the pages with none: "Products" for the
         * documentation of a product (Clément Cazaud, 29 November 2026). */
        nav_section: z.string().optional(),
    }),
});

export const collections = { insights, docs };
