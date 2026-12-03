/**
 * docs-markdown.mjs — what the Markdown of the documentation (src/content/docs/) needs to read the same on GitHub
 * and on this site (Clément Cazaud, 29 November 2026: the documentation stays editable as README files).
 *
 * The pages link to each other by their files, as on GitHub: `[Quickstart](quickstart.md)`,
 * `[Agentic Harness](agentic-harness/README.md#functions)`. On the site, each such link leads to the page made from
 * that file (`/docs/saf/quickstart/`, `/docs/saf/agentic-harness/#functions`); a link to poesis.cloud stays on the
 * site it is read on. One comment stands for what the site draws from its own data:
 * `<!-- include: product-timelines -->`, the version timeline of every product, from src/data/poesis-platform.ts,
 * as the Milestones & Versions page has always shown it (a page of Knowledge since 30 November 2026,
 * src/content/knowledge/milestones.md, which this plugin serves as well). GitHub shows nothing there. Each table is framed, to
 * scroll on its own on a narrow screen.
 *
 * Other Markdown on the site (the insights) is left as it is.
 */
import { siteHref } from '../src/data/addresses.ts';
import { statusIconHref } from '../src/data/status-icons.ts';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  commitmentStatus,
  deliveryLabels,
  milestoneStatus,
  platformSolutions,
  productStatus,
  productTimeline,
} from '../src/data/poesis-platform.ts';

const docsRoot = fileURLToPath(new URL('../src/content/docs/', import.meta.url));
/** The Markdown of a page of Knowledge written as the documentation is: Milestones & Versions, which was a page of the
 * documentation until 30 November 2026 and keeps its timelines and its framed tables. */
const knowledgeRoot = fileURLToPath(new URL('../src/content/knowledge/', import.meta.url));

/** The address of the page made from a file of the documentation, from its path in src/content/docs/. */
export function docsHrefOf(file) {
  const slug = file.replace(/\.md$/, '').replace(/(^|\/)README$/, '');
  return slug ? `/docs/${slug}/` : '/docs/';
}

/** A link of the page at `from` (a path in src/content/docs/), as the site serves it: a page of the site at its
 * current address (src/data/addresses.ts; Knowledge under /knowledge/ since 29 November 2026). */
export function siteLink(url, from) {
  if (/^https:\/\/poesis\.cloud(?=[/?#]|$)/.test(url)) return siteHref(url.slice('https://poesis.cloud'.length) || '/');
  if (url.startsWith('/') && !url.startsWith('//')) return siteHref(url);
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('#') || url.startsWith('//')) return url;
  const [file, hash] = url.split('#');
  if (!file.endsWith('.md')) return url;
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(from), decodeURI(file)));
  if (target.startsWith('../')) return url;
  return `${docsHrefOf(target)}${hash ? `#${hash}` : ''}`;
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const statusClass = { planned: 'is-planned', partial: 'is-progress', delivered: 'is-implemented' };
function status(state) {
  const settled = commitmentStatus([state]);
  const label = deliveryLabels[settled];
  // The marks of src/components/DeliveryStatus.astro: symbols of /icons.svg (src/data/status-icons.ts).
  return `<span class="docs-status ${statusClass[settled]}" title="${label}"><svg class="btn-icon" width="14" height="14" aria-hidden="true"><use href="${statusIconHref(settled)}"/></svg>${label}</span>`;
}

function productTimelineHtml(solution, product) {
  const steps = productTimeline(product).map((milestone) => {
    const classes = ['docs-timeline__step', milestone.shipped && 'is-shipped', milestone.ga && 'is-ga'].filter(Boolean).join(' ');
    return `<li class="${classes}"><span class="docs-timeline__dot" aria-hidden="true"></span><span class="docs-timeline__version">v${escape(milestone.version)}</span>${status(milestoneStatus(product, milestone))}<span class="docs-timeline__label">${milestone.shipped ? 'Recorded release' : 'Planned milestone'}: ${escape(milestone.label)}</span></li>`;
  });
  const rows = product.features.map((feature) => {
    const id = `feature-${solution.slug}-${product.slug}-${feature.slug}`;
    return `<tr id="${id}"><td>${escape(feature.name)}</td><td>${status(feature.delivery.state)} (${escape(feature.delivery.kind)})<br>${escape(feature.delivery.scope)}</td><td>v${escape(feature.milestone.version)}</td></tr>`;
  });
  return [
    '<div class="docs-timeline">',
    `<p class="docs-timeline__head"><strong>${escape(product.name)}</strong>${status(productStatus(product))}<span class="docs-timeline__current">recorded v${escape(product.currentVersion)}</span></p>`,
    `<ol class="docs-timeline__track">${steps.join('')}</ol>`,
    `<p>${escape(product.description)}</p>`,
    `<div class="docs-table"><table><thead><tr><th>Feature</th><th>Claim scope</th><th>Milestone</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`,
    '</div>',
  ].join('');
}

/** The nodes that stand for `<!-- include: product-timelines -->`: a heading per solution, a timeline per product. */
function productTimelines() {
  return platformSolutions.flatMap((solution) => [
    { type: 'heading', depth: 3, children: [{ type: 'text', value: solution.name }] },
    ...solution.products.map((product) => ({ type: 'html', value: productTimelineHtml(solution, product) })),
  ]);
}

const includes = { 'product-timelines': productTimelines };
const INCLUDE = /^<!--\s*include:\s*([a-z-]+)\s*-->$/;

/** The remark plugin: applies to the files of src/content/docs/ and of src/content/knowledge/ only. */
export function remarkDocs() {
  return (tree, file) => {
    const filePath = file.path ? path.resolve(file.path) : '';
    const root = [docsRoot, knowledgeRoot].find((candidate) => filePath.startsWith(candidate));
    if (!root) return;
    // A link between files is a link of the documentation: a file of Knowledge has none, its links are addresses.
    const from = root === docsRoot ? path.relative(docsRoot, filePath).split(path.sep).join('/') : '../knowledge.md';
    const walk = (node) => {
      if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') node.url = siteLink(node.url, from);
      if (!node.children) return;
      node.children = node.children.flatMap((child) => {
        const include = child.type === 'html' ? INCLUDE.exec(child.value.trim()) : null;
        if (include) {
          if (!includes[include[1]]) throw new Error(`${from}: no include named "${include[1]}"`);
          return includes[include[1]]();
        }
        walk(child);
        // A table scrolls inside its own frame on a narrow screen (src/styles/docs.css).
        if (child.type === 'table') return [{ type: 'html', value: '<div class="docs-table">' }, child, { type: 'html', value: '</div>' }];
        return [child];
      });
    };
    walk(tree);
  };
}
