/**
 * organizations.ts — the agentic organizations a person can run on SAF.
 *
 * Decided by Clément Cazaud, 26 November 2026: there will be many organizations; the one for
 * scaled agile delivery is only the first. Running is the same for all of them, because the
 * harness that runs them knows no methodology: an orchestrator takes a need, agents in declared
 * roles take the steps, deliverables are checked against their contracts, people decide at the
 * gates, and everything is recorded in the shared agentic workspace.
 *
 * An organization is a plugin, installed next to the harness from the SAF marketplace, or built
 * on the harness by a team (see its design, /docs/saf/agentic-transformation/design/, and its build, /docs/saf/agentic-organization-lifecycle/build/), or built with Poesis (see
 * /agentic-transformation/).
 * Statuses say what exists today; nothing here announces a named organization that is not
 * published.
 */
import { maturityLabel, organization, organizationCatalog, orchestrators, safLinks } from './saf.ts';

export type OrganizationStatus = 'available' | 'yours' | 'planned';

export interface OrganizationEntry {
  key: string;
  name: string;
  /** The work it runs, in the words of the people who do it. */
  for: string;
  summary: string;
  status: OrganizationStatus;
  /** What the status means, in a few words. */
  statusLabel: string;
  /** Who people talk to, when the organization is published. */
  orchestrators?: readonly string[];
  /**
   * The organization model it runs, as people name it, where it runs one: what the use case shows under "Your
   * organization model" (Clément Cazaud, 6 December 2026: "your organization model in use case: SAFe (with copyright if
   * needed)").
   */
  model?: string;
  /** The notice of the trademark of its model, as the insight on SAFe gives it, on the page that names the model. */
  trademarkNote?: string;
  links: { label: string; href: string; external?: boolean }[];
}

export const organizations: OrganizationEntry[] = [
  {
    key: 'scaled-agile',
    name: organization.name,
    for: 'Scaled agile delivery: portfolio, large solution, release train and team',
    summary: 'The first ready-made organization. One orchestrator per layer; product, architecture and delivery roles that author; a bench of experts with real IT jobs that challenges each main deliverable before a person decides.',
    status: 'available',
    statusLabel: maturityLabel,
    orchestrators,
    model: 'SAFe®',
    trademarkNote: 'SAFe® and Scaled Agile Framework® are registered trademarks of Scaled Agile, Inc. Poesis applies the framework and is not affiliated with or endorsed by Scaled Agile, Inc.',
    links: [
      { label: 'Roster and workflows', href: organizationCatalog, external: true },
      { label: 'Source code', href: organization.repository, external: true },
    ],
  },
  {
    key: 'yours',
    name: 'Your own organization',
    for: 'Any trade whose roles, workflows and deliverables you can describe',
    summary: 'Declared on the harness from your documentation, or from how your people really work, then installed as a plugin like any other. It runs exactly the same way.',
    status: 'yours',
    statusLabel: 'Build it',
    links: [
      { label: 'Build agentic organizations', href: '/docs/saf/agentic-transformation/design/' },
      { label: 'The Build guide', href: safLinks.createOrganization },
    ],
  },
  {
    key: 'with-poesis',
    name: 'Built by Poesis',
    for: 'Organizations whose way of working is specific, or not written down',
    summary: 'Poesis maps how one scope really works, generates the seed of its agentic organization and runs a first workflow with your people.',
    status: 'yours',
    statusLabel: 'Service',
    links: [{ label: 'Agentic Transformation by Poesis', href: '/agentic-transformation/' }],
  },
  {
    key: 'next',
    name: 'More ready-made organizations',
    for: 'Other trades and other sizes of organization',
    summary: 'New organizations join the SAF marketplace as plugins, next to the first one. They run the same way.',
    status: 'planned',
    statusLabel: 'Planned',
    links: [{ label: 'The SAF marketplace', href: 'https://github.com/poesis-cloud/saf-marketplace', external: true }],
  },
];
