/**
 * site-navigation.ts — the conversion menu, the footer and the catalog views.
 *
 * The primary menu (Clément Cazaud, 29 November 2026): Knowledge, then Docs, the SAF documentation, then the
 * channels, the call to contribute and the main button, "Get started"; the parent "Agentic transformations" is
 * no longer in it, the paths and Poesis services being reached from "Get started" and the footer.
 *
 * Until then it held one parent, Agentic transformations (Clément Cazaud, 28 November 2026; it
 * was "Agentic organizations"), with the three paths in one list (the same day: a tree of two layers,
 * src/data/situations.ts; five paths for a few hours, until the adapt paths were dropped; named as their cards later the
 * same day, each said with what it starts from, never the situation it would fit), then Poesis
 * services, which take every path but A with you: the classes that
 * sorted the paths (yourself, with the community; by Poesis) made no sense and are gone, as is the Run
 * page, whose content moved to the SAF documentation; the case studies belong to Knowledge. Then the Knowledge
 * corpus, the channels, the call to contribute, then the main button, "Get started" (Clément Cazaud,
 * 28 November 2026: in place of "Start a pilot"). About and Contact are in the footer.
 * Everything that describes the wider Poesis stack is reached through Knowledge
 * (see knowledge.ts), never from the primary menu.
 */
import { safLinks } from './saf.ts';
import { defaultKnowledge, knowledgeSolutionHref, thesisPath } from './knowledge.ts';
import { knowledgeResources, knowledgeTypeLabels, knowledgeTypes } from './knowledge-catalog.ts';
import { insightsPath } from './insights.ts';
import { lifecyclePage, serviceOrder, services } from './services.ts';

export interface SiteNavigationItem {
  href: string;
  label: string;
  external?: boolean;
  /** In the primary menu: the pages under this one, in a panel that opens under the pointer or from its button; the
   * first, the page of the entry itself, leads them (Clément Cazaud, 3 December 2026: the pages of Services). */
  children?: SiteNavigationItem[];
  /** In the panel of the primary menu: one line under the link, that says what the page is. */
  description?: string;
  /** In the primary menu: drawn as a call to action, not as a plain link. */
  cta?: boolean;
  /** In the footer: reopens the choice of cookies rather than leading to a page. */
  cookieSettings?: boolean;
  /** In the footer: a page under the one above it, indented (the offers under the page of the transformation). */
  child?: boolean;
}

export interface FooterGroup {
  label: string;
  items: SiteNavigationItem[];
}


/** Agentic transformation (Clément Cazaud, 28 November 2026: either the visitor takes a path with the open source
 * community, or Poesis takes it with them): a page of its own, apart from the paths. On 2 December 2026 the page of
 * Poesis services, at /services/, for a day; since the evening, the transformation as such, agnostic of the service
 * offer, its stages, the lifecycle at each scope, and at each stage the way of the community or the offer of Poesis
 * (src/data/services.ts), back at /agentic-transformation/. */
export const servicePage = { href: '/agentic-transformation/', label: 'Agentic Transformation by Poesis' } as const;
/** Its name in the column Services of the footer, which says whose it is (Clément Cazaud, 3 December 2026). */
const serviceFooterLabel = 'Agentic Transformation';
/** The pages of the service: its overview, then its offers in the order of the transformation, each said in a line
 * (its promise, src/data/services.ts). In the panel of Services in the menu, and in the column Services of the footer,
 * the offers indented under the overview (Clément Cazaud, 3 December 2026: "rather than the menu under the trail,
 * integrate it into the menu item Services ... on hover, the links to the pages open"; a bar of the offers under the
 * trail of each page of the service for a day). */
export const serviceMenu: SiteNavigationItem[] = [
  { href: servicePage.href, label: servicePage.label, description: 'Poesis architects take your organization through its agentic transformation, stage by stage.' },
  ...serviceOrder.map((key) => ({ href: services[key].href, label: services[key].name, description: services[key].promise })),
];
export const siteNavigation: SiteNavigationItem[] = [
  // Services, first (Clément Cazaud, 2 December 2026): one link, to the page of the Agentic Transformation by Poesis, the
  // overview of its offers; each offer is a page under it. Since 3 December 2026 its pages open in a panel under it.
  { href: servicePage.href, label: 'Services', children: serviceMenu },
  // The documentation, on this site under /docs/ (Clément Cazaud, 29 November 2026): the item opens the SAF
  // documentation, the others being a choice away in its menu. Before Knowledge since the same day (it was after it).
  { href: safLinks.docs, label: 'Docs' },
  // Knowledge opens on the Knowledge of SAF, as Docs opens on its documentation (Clément Cazaud, 29 November 2026):
  // since the same day, the Knowledge Catalog narrowed to SAF.
  { href: knowledgeSolutionHref(defaultKnowledge), label: 'Knowledge' },
  // Insights, the articles, a section of their own, right after Knowledge (the same day).
  { href: '/insights/', label: 'Insights' },
  // Contributing leads to the open-source section of the home page, which holds the community
  // (Clément Cazaud, 27 November 2026: no page of its own); in the bar, just before the main button.
  { href: '/#open-source', label: 'Contribute', cta: true },
];

/** The single highlighted action of the header. */
/**
 * The one commercial call of the site (Clément Cazaud, 27 November 2026): a first pilot, bounded,
 * its success criteria written first, decided on evidence; /pilot/ says what it involves and
 * carries the form. Every commercial action of the site reads the same. It becomes "Become a
 * founding partner" if that programme is launched (poesis/strategy/founding-partners.md).
 */
// At /agentic-transformation/pilot/ since 2 December 2026, a page for each offer under the page of the transformation;
// /pilot/ forwards there, its query and its anchor kept.
export const navigationCta: SiteNavigationItem = { href: '/agentic-transformation/pilot/', label: 'Start a pilot' };
/** The main button of the header (Clément Cazaud, 28 November 2026): "Get started", to the section of the home
 * page with the five paths, in place of "Start a pilot", which the paths and the pages still carry;
 * one label on every screen, its name what it shows. */
export const headerCta: SiteNavigationItem = { href: '/#get-started', label: 'Get started' };

/** The one name of the Build action, wherever a link leads to the Build page: the Build page of the SAF documentation,
 * which says what an organization is made of (path B's page did until the paths became situations, the night of
 * 2 December 2026). */
export const developerCta: SiteNavigationItem = { href: '/docs/saf/agentic-organization-lifecycle/build/', label: 'Build with SAF' };

/**
 * The sections of the home page, each by the name it shows over its title, its eyebrow, the hero included (Clément
 * Cazaud, 29 November 2026): the home page shows them, and the SAF column of the footer leads to each. Under "SAF", the
 * hero's is said without it (`footer`; the same day).
 */
export const homeSections: readonly { id: string; eyebrow: string }[] = [
  // The hero's names its maker since 1 December 2026 (Clément Cazaud: "SAF: the open source agentic framework by Poesis").
  // Out of the footer since 3 December 2026, where it was "The open source agentic framework": the top of the home page.
  { id: 'hero', eyebrow: 'SAF: the open source agentic framework by Poesis' },
  // The outcomes became "The concerns" on 1 December 2026, at the address #concerns (#outcomes still lands there). The
  // sections were named "Your ..." for a few hours that day, then "The ..." again (Clément Cazaud: "turn back your to
  // the; change the open source section eyebrow back as it was").
  { id: 'concerns', eyebrow: 'The concerns' },
  { id: 'use-case', eyebrow: 'The use cases' },
  { id: 'solution', eyebrow: 'The solution' },
  // Poesis runs on Poesis (Clément Cazaud, 1 December 2026): where the paths landed, under them, until 4 December 2026;
  // above them that day ("then place the grounding above the paths"); just below the solution since 5 December 2026
  // ("move the grounding just below the solution section").
  { id: 'grounding', eyebrow: 'The grounding' },
  { id: 'open-source', eyebrow: 'The open source DNA' },
  // "The paths" since 30 November 2026 (Clément Cazaud; it was "Get started"): named as the other sections are. "The
  // situations" for an hour the night of 2 December 2026, then "The paths" again (Clément Cazaud: "it stays your path:
  // the visitor selects their path from their starting point"; src/data/situations.ts). The button that leads to it
  // still says "Get started", and its address is unchanged.
  { id: 'get-started', eyebrow: 'The paths' },
  { id: 'questions', eyebrow: 'The FAQ' },
];
export type HomeSection = 'hero' | 'concerns' | 'use-case' | 'solution' | 'open-source' | 'get-started' | 'grounding' | 'questions';
export const eyebrowOf = (id: HomeSection) => homeSections.find((section) => section.id === id)!.eyebrow;

/**
 * The footer (Clément Cazaud, 29 November 2026): four columns, from left to right, SAF, Legal, Privacy and Company.
 * SAF leads to each section of the home page, by its eyebrow; Legal to the legal notice and its intellectual property,
 * where the notice of the trademarks is; Privacy to the policies and the choice of cookies; Company to About and
 * Contact. The paths and Knowledge are no longer in it, nor the address of Poesis as a link.
 *
 * Services, right after SAF (Clément Cazaud, 2 December 2026: "add all these pages outside the docs in a section of the
 * footer named Services, right after SAF"): the page of the agentic transformation, then the offers of Poesis, each at
 * its page or its section (src/data/services.ts).
 *
 * Then Docs, Knowledge and Insights, the three other items of the menu (Clément Cazaud, 2 December 2026, late): Docs and
 * Knowledge list their main pages for SAF ("they must be those of SAF"), Insights its own, which bear on the whole stack.
 */
/** The main pages of the documentation of SAF, as its menu orders them: its overview, the agentic transformation, the
 * lifecycle of an agentic organization, running its workflows, its products, and how to contribute. Since 3 December
 * 2026 the lifecycle is one page, Build, Integrate and Run its pages, and Running workflows is back at the root. */
const docsPages: SiteNavigationItem[] = [
  { href: safLinks.docs, label: 'Overview' },
  { href: '/docs/saf/agentic-transformation/', label: 'Agentic transformation' },
  { href: lifecyclePage.href, label: lifecyclePage.label },
  { href: safLinks.usage, label: 'Running workflows' },
  { href: '/docs/saf/safe-agentic-organization/', label: 'Agentic Organization' },
  { href: '/docs/saf/agentic-harness/', label: 'Agentic Harness' },
  { href: '/docs/saf/agentic-organization-manager/', label: 'Agentic Organization Manager' },
  { href: '/docs/saf/contributing/', label: 'Contributing' },
];
/** Knowledge for SAF: its catalog, then a link for each type of its menu but Solutions, the catalog narrowed to it, in
 * the order and under the name of the menu; a type that holds nothing of SAF, as the menu greys it out, has none
 * (Clément Cazaud, 3 December 2026: "as many links as there are items in the menu bar of SAF knowledge, except
 * solutions"; the same day, without the affordances either; until then the page of the solution and of each product, then its use cases and its roadmaps). */
const knowledgeOfSaf = knowledgeSolutionHref(defaultKnowledge);
const knowledgeResourcesOfSaf = knowledgeResources().filter((resource) => resource.solutions.includes(defaultKnowledge));
const knowledgePages: SiteNavigationItem[] = [
  { href: knowledgeOfSaf, label: 'Catalog' },
  ...knowledgeTypes
    .filter((type) => !['solution', 'affordance'].includes(type) && knowledgeResourcesOfSaf.some((resource) => resource.type === type))
    .map((type) => ({ href: `${knowledgeOfSaf}&type=${type}`, label: knowledgeTypeLabels[type].many })),
];
/** Insights, the whole stack: every note, the thesis they make together, and the feed. */
const insightsPages: SiteNavigationItem[] = [
  { href: insightsPath, label: 'All insights' },
  { href: thesisPath, label: 'The thesis' },
  // Its premises, the articles of Insights narrowed to them (Clément Cazaud, 3 December 2026: "insights, add the premises").
  { href: `${insightsPath}?kind=premises`, label: 'The premises' },
  { href: `${insightsPath}feed.xml`, label: 'Feed' },
];

/* Since 3 December 2026 (Clément Cazaud): SAF without its first link, the top of the home page; the offers indented under
   the page of the transformation, their parent; the premises in Insights; the legal notice in Company, the column Legal
   gone with its link to the intellectual property. */
export const footerNavigation: FooterGroup[] = [
  { label: 'SAF', items: homeSections.filter((section) => section.id !== 'hero').map((section) => ({ href: `/#${section.id}`, label: section.eyebrow })) },
  {
    label: 'Services',
    // The page of the service by its name, without "by Poesis", which the column says (Clément Cazaud, 3 December 2026).
    items: serviceMenu.map((item, index) => ({ href: item.href, label: index ? item.label : serviceFooterLabel, child: index > 0 })),
  },
  { label: 'Docs', items: docsPages },
  { label: 'Knowledge', items: knowledgePages },
  { label: 'Insights', items: insightsPages },
  {
    label: 'Privacy',
    items: [
      { href: '/legal/privacy/', label: 'Privacy policy' },
      { href: '/legal/cookies/', label: 'Cookie policy' },
      { href: '/legal/cookies/', label: 'Cookie settings', cookieSettings: true },
    ],
  },
  {
    label: 'Company',
    items: [
      { href: '/about/', label: 'About' },
      { href: '/contact/', label: 'Contact' },
      { href: '/legal/mentions-legales/', label: 'Legal notice' },
    ],
  },
];
