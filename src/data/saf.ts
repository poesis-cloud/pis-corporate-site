/**
 * saf.ts — what the conversion pages may say about SAF, and where each fact was read.
 *
 * Source of truth: the public repositories, their releases and the marketplace
 * manifest, read on `verifiedOn`. The Knowledge catalog keeps its own historical
 * version labels; this module does not reconcile them (see the claims matrix in
 * the README). Update the values and the date together, never one without the other.
 */

/** Date the repositories, releases and marketplace manifests below were last read. */
export const verifiedOn = '2026-12-04';

/** Public maturity label. The exact public version wording is a Poesis decision. */
export const maturityLabel = 'Alpha preview';

/**
 * Latest tagged pre-release of each product. The two repositories are released
 * separately and no longer carry the same version: never print one for both.
 */
export const preReleases = {
  harness: { version: '1.0.0-alpha.4', tag: 'v1.0.0-alpha.4', publishedOn: '2026-12-04' },
  organization: { version: '1.0.0-alpha.5', tag: 'v1.0.0-alpha.5', publishedOn: '2026-12-04' },
} as const;

/** The most recent of the two, for the places that date the state of the project. */
export const latestPreRelease = preReleases.organization;

const repo = (name: string) => `https://github.com/poesis-cloud/${name}`;

export interface SafProduct {
  key: 'harness' | 'organization';
  /** Marketing name. The organization's name avoids the SAFe trademark on purpose. */
  name: string;
  /** Exact technical name, kept visible for search, install and code access. */
  technicalName: string;
  plugin: string;
  audience: string;
  summary: string;
  provides: string[];
  repository: string;
  releases: string;
  contributing: string;
  issues: string;
  docs: string;
  /** The licence file of the repository. No licence name is printed until those files match their declared licence. */
  licenceFile: string;
}

export const harness: SafProduct = {
  key: 'harness',
  name: 'SAF Agentic Harness',
  technicalName: 'saf-agentic-harness',
  plugin: 'poesis-saf-agentic-harness',
  audience: 'Build agentic organizations',
  summary: 'The deterministic engine an agentic organization runs on. It knows no methodology: an organization declares its agents, workflows, instructions, skills, model profiles, access rules and artifact contracts, and the harness resolves and checks each step against them.',
  provides: [
    'Resolves the next eligible workflow step, its model profile, instructions and skills from configuration and recorded outcomes',
    'Checks agent write grants and validates written artifacts against declared schemas before they are committed',
    'Records harness invocations in per-session journals and commits validated writes to Git',
  ],
  repository: repo('saf-agentic-harness'),
  releases: `${repo('saf-agentic-harness')}/releases`,
  contributing: `${repo('saf-agentic-harness')}/blob/main/CONTRIBUTING.md`,
  issues: `${repo('saf-agentic-harness')}/issues`,
  docs: '/docs/saf/agentic-harness/',
  licenceFile: `${repo('saf-agentic-harness')}/blob/main/LICENSE`,
};

export const organization: SafProduct = {
  key: 'organization',
  name: 'SAF Agentic Organization',
  technicalName: 'saf-agentic-organization',
  plugin: 'poesis-saf-agentic-organization',
  audience: 'Run agentic organizations',
  summary: 'A first ready-made agentic organization for scaled agile delivery, run by the harness. You talk to an orchestrator; role agents draft, expert agents challenge each main artifact, and every workflow ends with your decision.',
  provides: [
    'Orchestrators for the portfolio, large solution, release train and team levels, each naming the next workflow',
    'Role agents that author, and a bench of expert agents that challenge what was written before it reaches you',
    'Skills, role instructions, artifact templates and schemas the harness checks',
  ],
  repository: repo('saf-agentic-organization'),
  releases: `${repo('saf-agentic-organization')}/releases`,
  contributing: `${repo('saf-agentic-organization')}/blob/main/CONTRIBUTING.md`,
  issues: `${repo('saf-agentic-organization')}/issues`,
  docs: '/docs/saf/safe-agentic-organization/',
  licenceFile: `${repo('saf-agentic-organization')}/blob/main/LICENSE`,
};

export const safProducts: SafProduct[] = [harness, organization];

/**
 * The roster and the workflow catalog of the organization, kept by its repository.
 * The pages link to it and print no count: the numbers changed between two pre-releases.
 */
export const organizationCatalog = `${repo('saf-agentic-organization')}/blob/main/docs/catalog.md`;

export const marketplace = {
  repository: repo('saf-marketplace'),
  /** Carries the alpha pre-releases. */
  preview: { id: 'poesis-saf-preview', source: 'poesis-cloud/saf-marketplace#preview' },
  /** Reserved for final releases; its manifest listed no plugin on `verifiedOn`. */
  stable: { id: 'poesis-saf', source: 'poesis-cloud/saf-marketplace' },
} as const;

/**
 * Preview-channel install, as documented on path A, the quickstart of SAF, and in the
 * organization README, and as printed by `install.sh --preview --dry-run`.
 */
export const installCommands: string[] = [
  `copilot plugin marketplace add ${marketplace.preview.source}`,
  `copilot plugin install ${harness.plugin}@${marketplace.preview.id}`,
  `copilot plugin install ${organization.plugin}@${marketplace.preview.id}`,
];

/**
 * The installer of the organization repository, run from its raw URL. `--preview` selects the
 * pre-release channel (install.sh, read on 2026-11-25); `sh -s --` passes the flag to the script.
 */
export const installOneLiner = 'curl -fsSL https://raw.githubusercontent.com/poesis-cloud/saf-agentic-organization/main/install.sh | sh -s -- --preview';

export const firstRunCommand = `copilot --agent ${organization.plugin}:value-management-officer`;

/**
 * The preview channel in Claude Code, as the README of the marketplace gives it (read on 2026-12-04): declared in the
 * `.claude/settings.json` of the repository, then both plugins installed from it; the first run, as the organization's
 * README gives it (`claude --agent <plugin>:<orchestrator>`).
 */
export const claudeCodePreviewSettings = {
  extraKnownMarketplaces: { [marketplace.preview.id]: { source: { source: 'github', repo: 'poesis-cloud/saf-marketplace', ref: 'preview' } } },
};
export const claudeCodeInstallCommands: string[] = [
  `claude plugin install ${harness.plugin}@${marketplace.preview.id}`,
  `claude plugin install ${organization.plugin}@${marketplace.preview.id}`,
];
export const claudeCodeFirstRunCommand = `claude --agent ${organization.plugin}:value-management-officer`;

export const orchestrators = ['value-management-officer', 'solution-train-engineer', 'release-train-engineer', 'scrum-master'] as const;

export const prerequisites: string[] = [
  'GitHub Copilot CLI (the GitHub Copilot app and VS Code install from the same marketplace)',
  'Git 2.38 or later, with a Git identity configured',
  'Python 3.10 or later',
];

/** The host adapters that exist today, with the surfaces each covers: GitHub Copilot's, then Claude Code's since
 * 4 December 2026 (saf-agentic-harness 1.0.0-alpha.4, saf-agentic-organization 1.0.0-alpha.5, and the Claude Code
 * catalogue of the marketplace's preview channel). The one-line installer and the first-run command above serve
 * GitHub Copilot. */
export const copilotHost = {
  name: 'GitHub Copilot',
  surfaces: ['Copilot CLI', 'GitHub Copilot app', 'VS Code with the Copilot session target'],
  notSupported: 'VS Code Local sessions are not supported: the plugin hooks do not run there.',
} as const;

export const claudeCodeHost = {
  name: 'Claude Code',
  surfaces: ['Claude Code, in an interactive session'],
  notSupported: 'A non-interactive run (claude -p) is not supported: it cannot hold a human gate.',
} as const;

export const supportedHosts = [copilotHost, claudeCodeHost] as const;

/**
 * The AI assistants SAF plugs into, as the conversion pages say it: the one supported today, and
 * the next ones (decision of Clément Cazaud, 26 November 2026: a Claude plugin is coming soon,
 * others after it; the pages target no single one). "AI assistant" is the plain name for what the
 * SAF documentation calls an agent host: software such as GitHub Copilot or Claude that runs AI
 * agents and accepts plugins (Clément Cazaud, 26 November 2026: "agent host" speaks to no one).
 * Install instructions keep each host's own (`copilotHost`, `claudeCodeHost`). Claude Code joined GitHub Copilot on
 * 4 December 2026, with saf-agentic-harness 1.0.0-alpha.4 and saf-agentic-organization 1.0.0-alpha.5 (Clément Cazaud,
 * the same day: say it as done). That evening the others are said as done too, as the roadmap targets them (saf#8: one
 * capability for every AI assistant; Clément Cazaud, asked whether the statuses left should read as done: "yes,
 * everywhere").
 */
export const aiAssistants = 'GitHub Copilot, Claude Code and other AI assistants';

/** What SAF stands for. Acronym searches are contested (SAF is also the Singapore Armed Forces;
 * poesis/strategy/seo.md): every page says the full name at its first mention, and "agentic
 * framework" is a keyword of its own (Clément Cazaud, 26 November 2026). */
export const safFullName = 'Systemic Agentic Framework';

export const safLinks = {
  /** The SAF documentation, on this site (Clément Cazaud, 29 November 2026); the Docs item of the menu opens it. */
  docs: '/docs/saf/',
  /** How a run executes: the use of an agentic organization, at the root of its documentation, where it was until
   * 2 December 2026 (Clément Cazaud, 3 December 2026: "take out running a workflow from run; it is usage, not
   * organization management; back where it was"); under Run, as /docs/saf/run/workflows/, for a day. */
  usage: '/docs/saf/usage/',
  /** How the harness authorizes and validates what agents write. */
  writeGovernance: '/docs/saf/agentic-harness/write-governance/',
  /** How a person works with the ready-made organization: workflows, challenges, gates. */
  usageModel: `${repo('saf-agentic-organization')}/blob/main/docs/usage-model.md`,
  limitations: '/docs/saf/agentic-harness/limitations/',
  /** The SAF repositories of the organization, listed together so a visitor can star them. */
  repositories: 'https://github.com/orgs/poesis-cloud/repositories?q=saf',
  developerCertificate: 'https://developercertificate.org/',
  /** How to build an organization of your own: the Build phase of its lifecycle (its former page, "Create your own
   * organization", folded into paths B and C on 2 December 2026). */
  createOrganization: '/docs/saf/agentic-organization-lifecycle/build/',
  /** Poesis on GitHub, where every SAF repository is, to star (Clément Cazaud, 26 November 2026). */
  github: 'https://github.com/poesis-cloud',
  /** The discussions of the organization, where the community shares its experience of SAF (Clément Cazaud,
   * 26 November 2026). */
  discussions: 'https://github.com/orgs/poesis-cloud/discussions',
  /** The organization repository, to star or fork. */
  organizationRepository: 'https://github.com/poesis-cloud/saf-agentic-organization',
  /** How to contribute to SAF, every product and repository of it (Clément Cazaud, 29 November 2026: not the guide of
   * one product). */
  contributing: '/docs/saf/contributing/',
} as const;

/**
 * The categories of the discussions, GitHub's own (Clément Cazaud, 29 November 2026: each link of the community leads
 * to its precise category): Q&A to ask and find answers, Announcements for the dates of the community call, Ideas to
 * propose an improvement, Show and tell to share what you built.
 */
export const discussionCategories = { questions: 'q-a', announcements: 'announcements', ideas: 'ideas', showAndTell: 'show-and-tell' } as const;
export type DiscussionCategory = (typeof discussionCategories)[keyof typeof discussionCategories];
/** The discussions of one category. */
export const discussionsIn = (category: DiscussionCategory) => `${safLinks.discussions}/categories/${category}`;
/** The form to open a discussion in one category. */
export const newDiscussionIn = (category: DiscussionCategory) => `${safLinks.discussions}/new?category=${category}`;

/**
 * What exists today and what does not, kept apart on purpose.
 * Sources: the releases and READMEs of the two repositories, the marketplace
 * manifests, and the delivery states recorded in the site's own catalog.
 */
export const maturity: { published: string[]; implemented: string[]; partial: string[]; planned: string[] } = {
  published: [
    `Both plugins as pre-releases, on the preview channel of the marketplace: harness ${preReleases.harness.version}, organization ${preReleases.organization.version}`,
    'The source code, specifications and tests of both, in public repositories',
  ],
  implemented: [
    'Resolution of the next workflow step from configuration and recorded outcomes',
    'Selection of each step’s model profile: the best score of the catalog on the capabilities the step needs, the cheaper between equals',
    'Delivery of each role’s instructions and skills when its session opens',
    'Authorization of agent writes against declared grants',
    'Validation of written artifacts against their schemas (structured data and Markdown metadata)',
    'A journal of harness calls for each session, and validated writes committed to Git',
  ],
  partial: [
    'The ready-made organization: it was rebuilt for its latest pre-release, and its documentation is still being aligned with it',
  ],
  planned: [
    'Authenticated human approval: today every workflow ends at a human gate, where a person accepts, raises concerns or rejects, and that decision is recorded as a committed artifact; who decided is not yet authenticated',
    'A final release on the stable channel: none has been published',
    'AI assistants other than GitHub Copilot and Claude Code: none is supported',
  ],
};

/** Limitations the project itself publishes for the alpha (see `safLinks.limitations`). */
export const knownLimits: string[] = [
  'If a harness hook times out or cannot start, the AI assistant lets the call through: that control fails open.',
  'One workflow instance per orchestrator session, and no concurrent workflow instances.',
  'Journals are local to a machine: a workflow instance cannot be continued on another one.',
  'Deleting or moving a governed artifact is not supported.',
  'In the Copilot app and CLI, shell commands are guarded by their text only.',
  'In Claude Code, the harness denies a step dispatched in the background, and a non-interactive run (claude -p) cannot hold a human gate.',
  'The project has not yet verified marketplace installs on the Copilot CLI live, nor the CLI on macOS and Windows with real models.',
];

/**
 * Observed on 2026-11-21 and not replayed since, not taken from the documentation: Copilot CLI 0.0.423
 * (March 2026) rejects the `#preview` marketplace reference. The SAF sources
 * state no minimum version, so the page asks for a current one.
 */
export const cliVersionNote = 'Use a current version of the Copilot CLI. An early one (0.0.423) does not understand the #preview reference of the first command; the project records its own tests against runtime 1.0.105.';
