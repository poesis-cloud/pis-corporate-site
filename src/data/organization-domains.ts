/**
 * organization-domains.ts — the domains where ready-made agentic organizations are positioned,
 * for "Find your path" (Clément Cazaud, 26 November 2026): a visitor chooses a domain and sees the
 * organizations that already cover it. Not to be confused with domains.ts, the Poesis domains of
 * the Knowledge catalog. A domain can hold several organizations, and an organization several
 * domains.
 *
 * Today one organization is published, SAF Agentic Organization. Its domains come from its four
 * layers, their workflows and the roles that author in them (saf-agentic-organization: README,
 * docs/catalog.md, workflows/, read on 26 November 2026). It runs the IT and digital delivery of an
 * organization in any industry, so its domains are areas of that work.
 * Industries were tried as a second setting and left out the same day (Clément Cazaud): the domain
 * alone places a visitor.
 * SAF Request Handling Agentic Organization is private and internal to Poesis: it is not listed.
 * A domain with no ready-made organization says so, and points to the paths that build one.
 *
 * A group of domains can be chosen too, and the finder opens on the only group there is today
 * (Clément Cazaud, 26 November 2026).
 */
import { organizations, type OrganizationEntry } from './organizations.ts';
import { orchestrators } from './saf.ts';

export interface DomainOrganization {
  /** Key of the organization in organizations.ts. */
  organization: OrganizationEntry['key'];
  /** The part of the organization that covers the domain. */
  part: string;
  /** Who a person talks to for this domain. */
  orchestrators: string[];
}

export interface OrganizationDomain {
  key: string;
  name: string;
  /** The key of the group it belongs to; none for a domain that stands alone. */
  group?: string;
  /** What the domain produces, in a few words. */
  covers: string;
  organizations: DomainOrganization[];
}

export interface OrganizationDomainGroup {
  key: string;
  name: string;
  /** What the group produces, in a few words. */
  covers: string;
  /** The organizations that cover the group as a whole. */
  organizations: DomainOrganization[];
}

export const organizationDomainGroups: OrganizationDomainGroup[] = [
  {
    key: 'it-digital',
    name: 'IT and digital delivery',
    covers: 'Strategy and portfolio, product management, architecture, software delivery, and large systems with their suppliers.',
    organizations: [{ organization: 'scaled-agile', part: 'Portfolio, Large Solution, Agile Release Train and Team layers', orchestrators: [...orchestrators] }],
  },
];

/** The choice the finder opens on: the only group there is today. */
export const defaultDomain = organizationDomainGroups[0].key;

const delivery = 'it-digital';

export const organizationDomains: OrganizationDomain[] = [
  {
    key: 'portfolio',
    name: 'Strategy and portfolio management',
    group: delivery,
    covers: 'Strategic themes, Epics, Lean Business Cases, budgets and the portfolio roadmap.',
    organizations: [{ organization: 'scaled-agile', part: 'Portfolio layer', orchestrators: ['value-management-officer'] }],
  },
  {
    key: 'product',
    name: 'Product management',
    group: delivery,
    covers: 'Product vision, roadmap, Features, PI planning and releases.',
    organizations: [{ organization: 'scaled-agile', part: 'Agile Release Train layer', orchestrators: ['release-train-engineer'] }],
  },
  {
    key: 'architecture',
    name: 'Enterprise and solution architecture',
    group: delivery,
    covers: 'Architecture vision, solution intent, architecture decisions and non-functional requirements.',
    organizations: [{ organization: 'scaled-agile', part: 'Portfolio, Large Solution and Agile Release Train layers', orchestrators: ['value-management-officer', 'solution-train-engineer', 'release-train-engineer'] }],
  },
  {
    key: 'software',
    name: 'Software delivery',
    group: delivery,
    covers: 'Stories, iteration plans, code changes and the delivery pipeline.',
    organizations: [{ organization: 'scaled-agile', part: 'Team and Agile Release Train layers', orchestrators: ['scrum-master', 'release-train-engineer'] }],
  },
  {
    key: 'large-solution',
    name: 'Large systems and suppliers',
    group: delivery,
    covers: 'Solution vision and intent, Capabilities and supplier agreements across several trains.',
    organizations: [{ organization: 'scaled-agile', part: 'Large Solution layer', orchestrators: ['solution-train-engineer'] }],
  },
  {
    key: 'other',
    name: 'Another domain',
    covers: '',
    organizations: [],
  },
];

/** The organizations of a domain or of a group, with what the site says of each. */
export const organizationsOf = (domain: { organizations: DomainOrganization[] }) =>
  domain.organizations.map((entry) => ({ ...entry, organization: organizations.find((item) => item.key === entry.organization)! }));
