/**
 * site.ts — facts the conversion pages share.
 *
 * Every value here is checkable in this repository or on the public GitHub
 * organization. Nothing in this module is a product claim.
 */

/** The address of Poesis the site gives, wherever a visitor writes to Poesis: the contact form, its structured data,
 * the legal notice and the privacy policy. contact@poesis.cloud since 5 December 2026, partner@poesis.cloud until then
 * (Clément Cazaud: "intègre ... les adresses email suivantes: support@poesis.cloud, contact@poesis.cloud. Intègre l'une
 * ou l'autre selon si c'est le plus approprié"): each place the site gave an address is one to write to Poesis, but the
 * forms of the offers of Poesis services (supportEmail, below). */
export const contactEmail = 'contact@poesis.cloud';

/** The address for the offers of Poesis services: the contact form of each offer's page, and of the page of the
 * transformation, which books the Discovery, prepares its email to it; no other place gives it (Clément Cazaud,
 * 5 December 2026: "Les pages offres de service: support."; the evening: "Les cinq offres"; the Support offer's page
 * alone for a few hours). On no page until then. */
export const supportEmail = 'support@poesis.cloud';

export const externalLinks = {
  github: 'https://github.com/poesis-cloud',
  linkedin: 'https://www.linkedin.com/company/poesis-cloud',
} as const;

/** The documentation, on this site under /docs/ since 29 November 2026 (it was docs.poesis.cloud): its home, and
 * whether a link leads into it. A link to it opens in the same tab and is measured as a visit to the documentation. */
export const docsHome = '/docs/';
export const isDocsHref = (href: string) => href.startsWith(docsHome);

/**
 * Where Poesis publishes besides this site (Clément Cazaud, 27 November 2026), shown in the header,
 * the footer and "Stay informed", beside the subscriptions. A channel shows once it has an address:
 * YouTube, for demos and tutorials, is to come; give it its address here and every place shows it.
 */
export interface Channel {
  key: 'linkedin' | 'github' | 'youtube';
  name: string;
  href: string;
  /** What one finds there, said where the channels are listed. */
  what: string;
}
export const allChannels: (Omit<Channel, 'href'> & { href?: string })[] = [
  { key: 'linkedin', name: 'LinkedIn', href: externalLinks.linkedin, what: 'News and publications from Poesis.' },
  { key: 'github', name: 'GitHub', href: externalLinks.github, what: 'The code of SAF, its releases and its discussions.' },
  { key: 'youtube', name: 'YouTube', href: undefined, what: 'Demos and tutorials.' },
];
export const channels: Channel[] = allChannels.filter((channel): channel is Channel => Boolean(channel.href));

/**
 * Where the contact form posts a request, set at build time.
 *
 *   PUBLIC_CONTACT_ENDPOINT    https URL of the receiving endpoint (contract: contact-endpoint/README.md)
 *   PUBLIC_CONTACT_PROCESSOR   name of the service operating that endpoint, printed in the privacy policy
 *
 * Neither is a secret: both end up in the page. With no endpoint the form says
 * that it prepares an email and never claims to have sent anything. A half
 * configuration fails the build, so the site cannot ship a form that posts
 * somewhere the privacy policy does not name.
 */
export function contactTransport(env: Record<string, string | undefined>): { endpoint: string; processor: string } | null {
  const endpoint = (env.PUBLIC_CONTACT_ENDPOINT ?? '').trim();
  const processor = (env.PUBLIC_CONTACT_PROCESSOR ?? '').trim();
  if (!endpoint && !processor) return null;
  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(endpoint);
  if (!/^https:\/\/[^\s"'<>]+$/.test(endpoint) && !local) throw new Error('PUBLIC_CONTACT_ENDPOINT must be an https URL');
  if (!processor) throw new Error('PUBLIC_CONTACT_PROCESSOR must name the service that receives the contact form');
  return { endpoint, processor };
}
/** The transport of this build. `import.meta.env` exists in a build; under plain Node (the tests) there is none. */
export const contact = contactTransport((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {});

/** Spread on a link that leaves the site: it opens in a new tab without giving that tab access to this page. */
export const externalLinkAttributes = { target: '_blank', rel: 'noopener noreferrer' } as const;

/**
 * Consent-gated measurement plan (src/scripts/analytics.ts). The events leave the browser only after the visitor
 * accepts analytics. No event carries what a visitor typed: only where it happened (the page, its content group, its
 * type and area, and the place on it, `location`), what was clicked (its id, its text, its kind, where it leads) and
 * what was chosen among listed options (a topic, a domain, a demo first).
 *
 * Calls to action, named by `data-track`:
 *   business_transformation_click   a link to the Transformation page
 *   business_contact_intent         a call to action leading to the contact form
 *   business_contact_form_start     first interaction with the form
 *   business_contact_sent           the receiving endpoint confirmed the request,
 *                                   never emitted for an email draft
 *   developer_docs_click            a link to the documentation
 *   developer_repo_click            a link to a repository
 *   developer_install_click         the install commands were copied or opened
 *   audience_subscribe_click        the email asking for SAF news was prepared in the mail app
 *   audience_follow_click           a link to a channel of Poesis: LinkedIn, GitHub, YouTube
 * Every other step of a visit (Clément Cazaud, 3 December 2026: "which CTA they take, which path; we want to analyse
 * everything"):
 *   cta_click            any other button that leads somewhere
 *   navigation_click     any other link: menus, Services panel, trail, docs menu and pager, footer, links in the text
 *   demo_cta_click       a call to the demo in Knowledge
 *   section_view         a section of a page seen for the first time, with its order
 *   scroll_depth         25, 50, 75 and 100 % of a page
 *   menu_open            the Services panel, or the folded menu, opened
 *   faq_open             a question of an FAQ opened
 *   deck_select          a card picked in a deck (a concern, a way of the community)
 *   use_case_select      a profile or a workflow picked in the demo of the use cases
 *   use_case_review      the artifact at a gate of the demo, reviewed
 *   use_case_decision    the decision at a gate of the demo (cta_id: accept, feedback)
 *   use_case_step        a step of the workflow of the demo, played again from its start (cta_id: its name, such as
 *                        challenge)
 *   use_case_continue    the way on at the end of a session of the demo (cta_id: hand-off, next-workflow,
 *                        next-profile)
 *   domain_select        a domain chosen
 *   theme_change         the theme switched
 *   form_submit          a form sent, by its endpoint or as an email draft
 *   form_error           a form not sent: a field to correct, refused, throttled or failed
 * The funnel these events measure, and its weekly review: poesis/strategy/site-funnel-and-audience.md.
 */
export type TrackEvent =
  | 'business_transformation_click'
  | 'business_contact_intent'
  | 'business_contact_form_start'
  | 'business_contact_sent'
  | 'developer_docs_click'
  | 'developer_repo_click'
  | 'developer_install_click'
  | 'audience_subscribe_click'
  | 'audience_follow_click';

/** The steps of a visit measured beside the calls to action (src/scripts/analytics.ts). */
export type VisitEvent =
  | 'cta_click'
  | 'navigation_click'
  | 'demo_cta_click'
  | 'section_view'
  | 'scroll_depth'
  | 'menu_open'
  | 'faq_open'
  | 'deck_select'
  | 'use_case_select'
  | 'use_case_review'
  | 'use_case_decision'
  | 'use_case_step'
  | 'use_case_continue'
  | 'domain_select'
  | 'theme_change'
  | 'form_submit'
  | 'form_error';

// What Poesis sells is in src/data/services.ts since 2 December 2026: three offers, a pilot, an agentic transformation
// and premium support, where there was one, Agentic Transformation (`offerName`, with its qualifier).
