/**
 * docs.ts — the documentation under /docs/ (Clément Cazaud, 29 November 2026): its pages, its menu and the way
 * through it, built from the Markdown files of src/content/docs/ (see src/content.config.ts).
 *
 * The folders make the tree: the documentation of each solution is a folder at the root (saf/, oip/, …), each
 * product a folder inside it; a folder's page is its README.md. In a folder, the pages come in their `nav_order`
 * (then by name), as on docs.poesis.cloud. The Docs item of the menu opens the documentation of SAF.
 *
 * The menu of a solution is made of sections (Clément Cazaud, the same day: the documentation of its products in a
 * section of their own, "Products"): first the pages with no `nav_section`, then each section named by the
 * `nav_section` of its pages, in the order of its first page. The pages before and after a page follow the menu.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { platformSolutions } from './poesis-platform.ts';
import { clipText } from './format.ts';

export type DocsEntry = CollectionEntry<'docs'>;

export interface DocsPage {
  /** The id of the collection entry: `index`, `saf`, `saf/quickstart`. */
  id: string;
  /** The path under /docs/: '' for the home of the documentation, `saf`, `saf/quickstart`. */
  slug: string;
  href: string;
  /** The name of the page in the menu (its `title`). */
  title: string;
  order: number;
  /** Left out of the menu (`nav_exclude`). */
  hidden: boolean;
  /** The section of the menu of its solution it is listed in (`nav_section`); none for the first one. */
  section?: string;
  /** The page of a folder (its README.md). */
  isFolder: boolean;
  /** The file, from the root of the repository: what "Edit this page" opens. */
  source: string;
  entry: DocsEntry;
  parent?: DocsPage;
  children: DocsPage[];
}

export interface DocsSection {
  /** None for the first section, which has no heading. */
  name?: string;
  pages: DocsPage[];
}

/** The address of a page from its path under /docs/ (the same as scripts/docs-markdown.mjs gives its file). */
export const docsHref = (slug: string) => (slug ? `/docs/${slug}/` : '/docs/');
/** The documentation the Docs item of the menu opens (Clément Cazaud, 29 November 2026). */
export const defaultDocs = 'saf';
export const defaultDocsHref = docsHref(defaultDocs);
/** Where the files of the documentation are edited. */
export const docsRepository = 'https://github.com/poesis-cloud/pis-corporate-site';
/** A new issue on the repository of the site, naming the page it is about: for a reader who would rather say what is
 * wrong or missing than edit the file (Clément Cazaud, 2 December 2026: "also the option to just post an issue"). */
export const issueHref = (title: string, path: string) =>
  `${docsRepository}/issues/new?${new URLSearchParams({ title: `${title}: `, body: `Page: https://poesis.cloud${path}\n\nWhat is wrong or missing:\n` })}`;

const parentSlug = (slug: string) => slug.split('/').slice(0, -1).join('/');

/** "SAF" and "the Systemic Agentic Framework" for "SAF — the Systemic Agentic Framework". */
export function splitTitle(title: string): { code: string; name: string } {
  const [code, ...rest] = title.split(' — ');
  return { code, name: rest.join(' — ') };
}

/** The acronym of a solution, and its full name, said when the acronym is pointed at (Clément Cazaud, 29 November
 * 2026): the name the site gives the solution (src/data/poesis-platform.ts), else the one its documentation gives it. */
export function solutionName(solution: DocsPage): { code: string; name: string } {
  const known = platformSolutions.find((entry) => entry.slug === solution.slug);
  const { code, name } = splitTitle(solution.title);
  return { code: known?.name ?? code, name: known?.fullName ?? name.replace(/^the /, '') };
}

/** The name of a page in the menu of its folder: "Features" in the folder of the Agentic Harness, rather than
 * "Agentic Harness Features". The file keeps its title. */
export function menuLabel(page: DocsPage): string {
  const parent = page.parent;
  if (parent?.slug && page.title.startsWith(`${parent.title} `)) return page.title.slice(parent.title.length + 1).replace(/^\w/, (c) => c.toUpperCase());
  return page.title;
}

/** Markdown as plain text: images out, links as their text, no emphasis. */
const plainText = (markdown: string) => markdown
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/[*_`]+/g, '')
  .replace(/\s+/g, ' ')
  .trim();

/**
 * The first paragraph of a page that says something, as plain text: its description for search engines and link
 * previews, as long as a search result shows (src/data/format.ts). Not a link back ("← Usage Scenarios") nor a few
 * words; a paragraph that announces a list says it with its items (2 December 2026, the review before publication: the
 * descriptions of some pages were "← Usage Scenarios" or "In the meantime:").
 */
export function leadOf(body: string, max = 160): string | undefined {
  const blocks = body.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const isList = (block: string) => /^([-*+] |\d+\. )/.test(block);
  for (const [index, block] of blocks.entries()) {
    if (/^(#|<|\||-{3,}|[-*+] |\d+\. |>|!\[)/.test(block)) continue;
    const text = plainText(block);
    if (text.length < 40 || /^[←→]/.test(text)) continue;
    if (!text.endsWith(':')) return clipText(text, max);
    const list = blocks[index + 1];
    if (!list || !isList(list)) continue;
    const items = list.split('\n').filter((line) => isList(line.trim())).map((line) => plainText(line.trim().replace(/^([-*+] |\d+\. )/, '')).split(/:\s|\s[—–]\s/)[0].replace(/[.;,]$/, ''));
    return clipText(`${text} ${items.join(', ')}.`, max);
  }
  return undefined;
}

interface DocsSite {
  pages: DocsPage[];
  bySlug: Map<string, DocsPage>;
  home: DocsPage;
  /** The documentation of each solution, the default one first. */
  solutions: DocsPage[];
  /** The pages of the root that are not a solution's: the home. */
  general: DocsPage[];
}

let site: Promise<DocsSite> | undefined;

/** The documentation, built once per build. */
export function docsSite(): Promise<DocsSite> {
  site ??= build();
  return site;
}

const byOrder = (left: DocsPage, right: DocsPage) => left.order - right.order || left.title.localeCompare(right.title, 'en', { sensitivity: 'base' });

async function build(): Promise<DocsSite> {
  const entries = await getCollection('docs');
  const pages: DocsPage[] = entries.map((entry) => {
    const slug = entry.id === 'index' ? '' : entry.id;
    const source = entry.filePath ?? '';
    return {
      id: entry.id,
      slug,
      href: docsHref(slug),
      title: entry.data.title,
      order: entry.data.nav_order ?? Number.POSITIVE_INFINITY,
      hidden: entry.data.nav_exclude,
      section: entry.data.nav_section,
      isFolder: /(^|\/)README\.md$/.test(source),
      source,
      entry,
      children: [],
    };
  });
  const bySlug = new Map(pages.map((page) => [page.slug, page]));
  const home = bySlug.get('');
  if (!home) throw new Error('src/content/docs/README.md is missing: the documentation has no home page');
  for (const page of pages) {
    if (!page.slug) continue;
    let parent = parentSlug(page.slug);
    while (!bySlug.has(parent)) parent = parentSlug(parent);
    page.parent = bySlug.get(parent);
    page.parent?.children.push(page);
  }
  for (const page of pages) page.children.sort(byOrder);
  const solutions = home.children
    .filter((page) => page.isFolder)
    .sort((left, right) => Number(right.slug === defaultDocs) - Number(left.slug === defaultDocs) || byOrder(left, right));
  const general = [home, ...home.children.filter((page) => !page.isFolder)];
  return { pages, bySlug, home, solutions, general };
}

/** The sections of the menu of a solution: its pages with no `nav_section` first, then each named section, in the
 * order of its first page. Pages left out of the menu are not listed. */
export function sectionsOf(solution: DocsPage): DocsSection[] {
  const sections: DocsSection[] = [{ pages: [] }];
  for (const page of solution.children.filter((child) => !child.hidden)) {
    const section = page.section ? sections.find((entry) => entry.name === page.section) : sections[0];
    if (section) section.pages.push(page);
    else sections.push({ name: page.section, pages: [page] });
  }
  return sections.filter((section) => section.pages.length || !section.name);
}

/** The solution a page belongs to; none for the pages of the root. */
export function solutionOf(page: DocsPage): DocsPage | undefined {
  let current: DocsPage | undefined = page;
  while (current?.parent && current.parent.slug) current = current.parent;
  return current?.slug && current.isFolder ? current : undefined;
}

/** The pages from the home of the documentation to this one, this one last. */
export function trailOf(page: DocsPage): DocsPage[] {
  const trail: DocsPage[] = [];
  for (let current: DocsPage | undefined = page; current; current = current.parent) trail.unshift(current);
  return trail;
}

/** A page, then the pages of its folder, in reading order. Hidden pages are left out. */
function withChildren(page: DocsPage): DocsPage[] {
  if (page.hidden) return [];
  return [page, ...page.children.flatMap(withChildren)];
}

/** The pages of the documentation of a solution in the order of its menu: its overview, then section by section. */
export function readingOrder(solution: DocsPage): DocsPage[] {
  return [solution, ...sectionsOf(solution).flatMap((section) => section.pages.flatMap(withChildren))];
}

/** The pages before and after this one, in the reading order of its solution (or of the root pages). */
export async function neighboursOf(page: DocsPage): Promise<{ previous?: DocsPage; next?: DocsPage }> {
  const { general } = await docsSite();
  const solution = solutionOf(page);
  const order = solution ? readingOrder(solution) : general;
  const index = order.indexOf(page);
  if (index < 0) return {};
  return { previous: order[index - 1], next: order[index + 1] };
}

/** The title of the browser tab: the page, then what it is part of — "Features · Agentic Harness · SAF docs". */
export function documentTitle(page: DocsPage): string {
  const trail = trailOf(page).slice(1, -1).map((part) => splitTitle(part.title).code);
  if (!page.slug) return 'Documentation';
  const solution = solutionOf(page);
  if (!solution) return `${page.title} · Docs`;
  if (page === solution) return `${splitTitle(page.title).code} documentation`;
  // The page, the product it documents, the documentation it is in: the folders between them are left out, the title
  // being cut in search results past about 60 characters (2 December 2026, the review before publication).
  return [menuLabel(page), ...trail.slice(1, 2), `${splitTitle(solution.title).code} docs`].filter((part, index, parts) => parts.indexOf(part) === index).join(' · ');
}
