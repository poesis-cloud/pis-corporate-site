/**
 * insight-figures.mjs — the figures a research note draws from the site's data, where its Markdown says
 * `<!-- figure: name -->` (applies to src/content/insights/ only; GitHub shows nothing there).
 *
 * The THINK/BUILD/RUN diagrams of the platform overview moved into a research note of their own, "The THINK
 * bottleneck", with the words around them (Clément Cazaud, 29 November 2026): the platform overview keeps its
 * resources, the pain points and the affordances. Each figure is one phase of the story: the THINK, BUILD and RUN
 * capacities as they are in that phase, then what the catalog records of it, each entry leading to its record.
 */
import { siteHref } from '../src/data/addresses.ts';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { homepagePainGroups } from '../src/data/pains.ts';
import { catalogHref } from '../src/data/catalog-query.ts';
import { affordanceHref, usageAffordances } from '../src/data/usage.ts';

const insightsRoot = fileURLToPath(new URL('../src/content/insights/', import.meta.url));
const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The icons of src/components/Icon.astro the diagrams use. */
const icons = {
  compass: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'm16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z'],
  layers: ['m12 2 10 6.5-10 6.5L2 8.5 12 2z', 'm2 15.5 10 6.5 10-6.5', 'm2 12 10 6.5L22 12'],
  play: ['m8 5 12 7-12 7V5z'],
};
const icon = (name) => `<svg class="btn-icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${icons[name].map((d) => `<path d="${d}"/>`).join('')}</svg>`;

const capacity = ({ name, iconName, definition, state, tone, modifiers = '' }) =>
  `<div class="think-capacity${modifiers}"><span class="think-capacity__head">${icon(iconName)}<strong>${name}</strong></span><span class="think-capacity__definition">${definition}</span><span class="think-capacity__state think-capacity__state--${tone}">${state}</span></div>`;

/** THINK beside BUILD and RUN, each with what it does and how it is done in that phase. */
function flow({ think, build, run, tone, expanded, governed }) {
  return [
    '<div class="think-phase__flow">',
    capacity({ name: 'THINK', iconName: 'compass', definition: 'Define, govern Definitions', state: think, tone, modifiers: ` think-capacity--narrow${governed ? ' think-capacity--governed' : ''}` }),
    '<span class="think-phase__arrow" aria-hidden="true">↔</span>',
    `<div class="think-capacity-group${expanded ? ' think-capacity-group--expanded' : ''}">`,
    capacity({ name: 'BUILD', iconName: 'layers', definition: 'Generate from Definitions', state: build, tone }),
    capacity({ name: 'RUN', iconName: 'play', definition: 'Maintain from Definitions', state: run, tone }),
    '</div></div>',
  ].join('');
}

const details = (label, entries) =>
  `<div class="think-phase__foot"><span class="think-phase__details-label">${label}</span><ul class="think-phase__details">${entries.map((entry) => `<li><a href="${entry.href}">${escape(entry.label)}</a></li>`).join('')}</ul></div>`;

const phase = (modifier, label, body) =>
  `<div class="think-story think-story--note" role="figure" aria-label="${escape(label)}"><div class="think-story__phases"><div class="think-phase${modifier}">${body}</div></div></div>`;

const painGroups = (groups) => groups.map((group) => ({ label: group.lead, href: catalogHref('pains', `homepage:${group.slug}`) }));

export const figures = {
  /** 01 · Historically: THINK in people's heads, BUILD and RUN mostly manual, and the pain points of that time. */
  'think-pathology': () => phase('', 'Historically: the THINK pathology', flow({ think: 'implicitly, manually, in people’s heads', build: 'mostly manual', run: 'mostly manual', tone: 'bad' }) + details('Pain points', painGroups(homepagePainGroups.slice(0, 3)))),
  /** 02 · Today: THINK still in people's heads, BUILD and RUN assisted by AI, and the pain points GenAI adds. */
  'think-genai': () => phase(' think-phase--warning', 'Today: the THINK pathology and GenAI', flow({ think: 'implicitly, manually, in people’s heads', build: 'AI-assisted', run: 'AI-assisted', tone: 'bad', expanded: true }) + details('Pain points', painGroups(homepagePainGroups.slice(3)))),
  /** 03 · Decided now: THINK explicit and shared, BUILD and RUN automatic, and the affordances that make it so. */
  'think-affordances': () => phase(' think-phase--poesis', 'Decided now: the affordances of THINK', flow({ think: 'explicitly, AI-accelerated, shared', build: 'automatic', run: 'automatic', tone: 'good', expanded: true, governed: true }) + details('Affordances', usageAffordances.map((entry) => ({ label: entry.affordance.name, href: affordanceHref(entry) })))),
};

const FIGURE = /^<!--\s*figure:\s*([a-z-]+)\s*-->$/;

/** Every link of a note to a page of the site leads to its current address (src/data/addresses.ts): the notes are kept
 * as written, their links are not (Knowledge under /knowledge/ since 29 November 2026). */
function relink(node) {
  if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
    node.url = /^https:\/\/poesis\.cloud(?=[/?#]|$)/.test(node.url) ? siteHref(node.url.slice('https://poesis.cloud'.length) || '/') : siteHref(node.url);
  }
  for (const child of node.children ?? []) relink(child);
}

/** The remark plugin. */
export function remarkInsightFigures() {
  return (tree, file) => {
    const filePath = file.path ? path.resolve(file.path) : '';
    if (!filePath.startsWith(insightsRoot)) return;
    relink(tree);
    for (const node of tree.children ?? []) {
      const match = node.type === 'html' ? FIGURE.exec(node.value.trim()) : null;
      if (!match) continue;
      if (!figures[match[1]]) throw new Error(`${path.basename(filePath)}: no figure named "${match[1]}"`);
      node.value = figures[match[1]]();
    }
  };
}
