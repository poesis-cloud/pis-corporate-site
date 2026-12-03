/**
 * site.ts — facts the conversion pages share.
 *
 * Every value here is checkable in this repository or on the public GitHub
 * organization. Nothing in this module is a product claim.
 */

/** The only contact address published by Poesis (see the legal pages). */
export const contactEmail = 'partner@poesis.cloud';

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
 * Consent-gated measurement plan. The names are queued in `dataLayer` and leave
 * the browser only after the visitor accepts analytics. No event carries what a
 * visitor typed: only the name of the placement and the path of the page.
 *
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

// What Poesis sells is in src/data/services.ts since 2 December 2026: three offers, a pilot, an agentic transformation
// and premium support, where there was one, Agentic Transformation (`offerName`, with its qualifier).
