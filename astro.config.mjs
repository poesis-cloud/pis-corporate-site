// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import lightTheme from './scripts/light-theme.mjs';
import { knowledgeContext } from './src/data/knowledge.ts';
import { publishedCaseStudies } from './src/data/case-studies.ts';
import { forwardedPrefixes, knowledgeTypeSegments, milestonesPath } from './src/data/addresses.ts';
import { showsTargetAsDone } from './src/data/target.ts';
import { docsRedirects } from './src/data/docs-redirects.ts';
import { remarkDocs } from './scripts/docs-markdown.mjs';
import { remarkInsightFigures } from './scripts/insight-figures.mjs';

/**
 * The sitemap lists what search engines are invited to index, and nothing else:
 * archived offers and, while it has no case to show, the case-study register
 * carry a `noindex` directive (see BaseLayout) and are left out here. A test
 * checks that the two lists agree.
 */
const inSitemap = (page) => {
  const { pathname } = new URL(page);
  if (knowledgeContext(pathname).archive) return false;
  // The former views of the catalog forward to the Knowledge Catalog (src/pages/catalog/[view].astro).
  if (pathname.startsWith('/catalog/')) return false;
  if (pathname.startsWith('/knowledge/case-studies/') && publishedCaseStudies.length === 0) return false;
  // The former page of the pilot forwards to its page under the agentic transformation (2 December 2026).
  if (pathname === '/pilot/') return false;
  // The register of the milestones forwards to the Knowledge Catalog while the site says the target of the roadmaps as
  // done (src/data/target.ts).
  if (showsTargetAsDone && pathname === milestonesPath) return false;
  // The former addresses, and the address of each type of resource, forward (src/data/addresses.ts).
  if (forwardedPrefixes.some((prefix) => pathname === `${prefix}/` || pathname.startsWith(`${prefix}/`))) return false;
  if (Object.keys(knowledgeTypeSegments).some((segment) => pathname === `/knowledge/${segment}/`)) return false;
  return true;
};

// https://astro.build/config
export default defineConfig({
  site: 'https://poesis.cloud',
  integrations: [sitemap({ filter: inSitemap })],
  // The light theme is derived from the dark one at build time (scripts/light-theme.mjs).
  vite: { css: { postcss: { plugins: [lightTheme()] } } },
  markdown: {
    // The documentation (src/content/docs/) links its pages by their files, as on GitHub (scripts/docs-markdown.mjs);
    // a research note draws its figures from the site's data (scripts/insight-figures.mjs).
    remarkPlugins: [remarkDocs, remarkInsightFigures],
    // Diagrams written in Mermaid are drawn in the page (src/scripts/docs.ts), not highlighted as code.
    syntaxHighlight: { type: 'shiki', excludeLangs: ['math', 'mermaid'] },
    // Code keeps the colours it had (github-dark); the light theme reads github-light (src/styles/docs.css).
    shikiConfig: { themes: { dark: 'github-dark', light: 'github-light' }, defaultColor: 'dark' },
  },
  redirects: {
    // Only the addresses that were published, on poesis.cloud or on docs.poesis.cloud, forward. Those born in this redesign
    // and never published left on 3 December 2026 (Clément Cazaud: "yes, delete them"): /developers, /run, /how-it-works,
    // /services/pilot, /case-studies and the pages of the paths, /path-a-install-ready-made and the like.
    '/insights/itip-compliance-proof': '/insights/continuous-regulatory-compliance/',
    '/solutions/itip': '/knowledge/solutions/oip/',
    '/solutions/itip/products/web-application': '/knowledge/solutions/oip/web-application/',
    '/solutions/itip/products/definition-blackboard-code-sourcer': '/knowledge/solutions/sis/code-sourcer/',
    '/solutions/sie/products/definition-blackboard-manager': '/knowledge/solutions/sis/blackboard-manager/',
    // The lists of each type, the views of the catalog until 29 November 2026, are the Knowledge Catalog narrowed to it.
    '/actors': '/knowledge/?type=actor',
    '/affordances': '/knowledge/?type=affordance',
    '/capabilities': '/knowledge/?type=capability',
    '/features': '/knowledge/?type=feature',
    '/pains': '/knowledge/?type=pain',
    '/products': '/knowledge/?type=product',
    '/qualities': '/knowledge/?type=quality',
    '/values': '/knowledge/?type=value',
    // A SAF product dropped by Poesis (Clément Cazaud, 27 November 2026), and the use cases only it carried.
    '/solutions/saf/products/saf-sie-bridge': '/knowledge/solutions/saf/',
    '/usage/reuse-delivery-evidence': '/knowledge/solutions/saf/',
    '/usage/extract-delivery-history-candidates': '/knowledge/solutions/saf/',
    '/usage/turn-delivery-history-into-candidates': '/knowledge/solutions/saf/',
    // The services are deleted, their records and their pages (Clément Cazaud, 29 November 2026): each former address
    // leads to what Poesis offers today, the agentic transformation (src/data/services.ts).
    ...Object.fromEntries([
      '/services', '/catalog/services', '/services/consulting', '/services/saas', '/services/on-prem-integration-administration',
      '/services/certification', '/services/itip-saas', '/services/agentic-transformation', '/services/autonomous-enterprise-transformation',
      '/services/organizational-context-engineering', '/services/oip-saas', '/services/sie-saas', '/services/gsm-certification',
    ].map((path) => [path, '/agentic-transformation/'])),
    // The Knowledge page is the catalog index, the Knowledge Catalog (Clément Cazaud, 29 November 2026); the Knowledge
    // of each solution is that catalog narrowed to the solution.
    '/catalog': '/knowledge/',
    ...Object.fromEntries(['saf', 'oip', 'sie', 'sis', 'gsm', 'sim'].map((slug) => [`/knowledge/${slug}`, `/knowledge/?solution=${slug}`])),
    // The former addresses of documentation pages, as they were on docs.poesis.cloud, under /docs/.
    ...docsRedirects,
  },
});
