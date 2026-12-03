/**
 * services.ts — the stages of an agentic transformation, the lifecycle at each scope, and what Poesis sells at each.
 *
 * Clément Cazaud, 2 December 2026: two levels of service offer, the support of the open source community and, beside it
 * or instead, a paid level, premium support or a Poesis service that would include it. Asked for a recommendation, he
 * had it transcribed into the site to judge it in use ("Fais déjà tel que tu recommandes, retranscris-le dans le site"):
 *
 *   - three offers, on the lifecycle of an organization the documentation describes (build, integrate, run): a Pilot to
 *     start, an Agentic transformation to build and integrate it, Premium support to run it, each paid, on terms agreed
 *     in writing;
 *   - premium support is one of the three, not the name of the whole: the transformation, the work Poesis does with a
 *     client, is a project, the support a subscription.
 *
 * The open source community is no level of these services (Clément Cazaud, later the same day: "the open source
 * community is detached from our service offers"): the site said for a few hours "two levels", With the community, free,
 * and With Poesis. It is said beside them, as what one has for free, and leads to the community section of the home page.
 *
 * Later the same day (Clément Cazaud): the service is named Agentic transformation, and the three offers are its three
 * phases; each has its request, carrying the path of the visitor (src/scripts/contact-form.ts), where only the pilot had
 * one. Poesis is not said to be "the team that makes SAF" (it would slight its open source contributors): Poesis created
 * SAF, and develops it in the open.
 *
 * Then, the same evening (Clément Cazaud: "present it as the transformation as such, agnostic of the service offer"):
 * two dimensions, named apart and said of anyone who leads a transformation, with the community or with Poesis:
 *   - the stages of a transformation, over time and scope: Design, before the pilot, as the path needs (mapping how the
 *     organization works, to formalize and encode it, above all on path C), Pilot, on one scope, then Scale, scope after
 *     scope, to other teams and organizations;
 *   - the phases of the lifecycle of its agentic organization, at each scope: Build, Integrate, Run, as the SAF
 *     documentation describes them.
 * At each stage, the way of the community, free (the documentation, the guides of the paths, the community), or the
 * offer of Poesis: Poesis Design, Poesis Pilot, Poesis Scaling, and Poesis Support while the organization runs. For a
 * few hours they were a pilot, a rollout and premium support, laid over four phases, Define, Build, Integrate, Run.
 *
 * Later that evening (Clément Cazaud): the documentation tells the transformation, whoever leads it, its stages, its
 * lifecycle and where each situation enters it (src/content/docs/saf/agentic-transformation/README.md, and since the night a page
 * for each stage: src/data/situations.ts); the site sells the offers of Poesis, a
 * page for the whole (/agentic-transformation/) and a page for each offer under it, built to convert, with no word of
 * community support.
 *
 * Clément Cazaud, 3 December 2026: the transformation has a fourth stage, the first, Discovery ("we miss a discovery
 * phase"): the needs, the context and the objectives, the scope, its value and its feasibility, and the success criteria
 * of the pilot belong to it, whoever leads it, as they belong to the Discovery of Poesis; the design maps the scope it
 * chose, and the pilot is judged against the criteria it wrote. In the documentation the four stages are the pages of
 * the page of the transformation (src/content/docs/saf/agentic-transformation/).
 *
 * The offers follow the business plan (poesis/strategy/business-plan/07-modele-economique.md: the Poesis Pilot and the
 * agentic transformation open the accounts; managed services, by subscription, prolong the recurring revenue). No price,
 * no duration and no result is stated: each is agreed in writing, engagement by engagement.
 */
/** The service Poesis sells, stage by stage, by its name (Clément Cazaud, 2 December 2026: "Agentic Transformation by
 * Poesis", the name of its page in the footer, in the trail and in its title; its offers named Design, Pilot, Scaling and
 * Support, the name of theirs, with no "Poesis" before them: the service carries it). */
export const serviceName = 'Agentic Transformation by Poesis';

/** The stages of a transformation, over time and scope, whoever leads it. */
export type StageKey = 'discovery' | 'design' | 'pilot' | 'scale';

export interface Stage {
  key: StageKey;
  name: string;
  /** When it comes, in a few words. */
  when: string;
  /** What it is, whoever leads it: the words of the documentation. */
  does: string;
  /** Its page in the SAF documentation, which leads to the next stage's. */
  docs: string;
}

export const stages: Stage[] = [
  {
    key: 'discovery',
    name: 'Discovery',
    when: 'First, in every situation',
    does: 'Your needs, your context and your objectives; one scope, its value and its feasibility; the success criteria of its pilot, written before anything is built; then the stage your situation calls for, a design or a pilot.',
    docs: '/docs/saf/agentic-transformation/discovery/',
  },
  {
    key: 'design',
    name: 'Design',
    when: 'Before the pilot, as your situation needs',
    does: 'Map how the scope chosen at the discovery really works, and write it down as it is, imperfect or not: the definition its agentic organization is built from. Nothing is fixed first: what does not work shows in the runs, and the organization changes it from them. It is the largest work in situation C, light in situation B, and not needed in situation A.',
    docs: '/docs/saf/agentic-transformation/design/',
  },
  {
    key: 'pilot',
    name: 'Pilot',
    when: 'On one scope',
    does: 'One team, function or process through build, integrate and run; then the evidence is read against the success criteria of the discovery, and you decide: extend, adjust or stop.',
    docs: '/docs/saf/agentic-transformation/pilot/',
  },
  {
    key: 'scale',
    name: 'Scale',
    when: 'Scope after scope',
    does: 'Other teams, functions and organizations, each through build, integrate and run, each started on the evidence of the last; meanwhile your agentic organization develops itself from its runs.',
    docs: '/docs/saf/agentic-transformation/scale/',
  },
];

/** The phases of the lifecycle of an agentic organization, at each scope: the SAF documentation, the pages of its page
 * Agentic organization lifecycle since 3 December 2026 (Clément Cazaud: "create a parent page agentic organization
 * lifecycle"). */
export const lifecyclePage = { href: '/docs/saf/agentic-organization-lifecycle/', label: 'Agentic organization lifecycle' } as const;

export type PhaseKey = 'build' | 'integrate' | 'run';

export const phases: { key: PhaseKey; name: string; docs: string }[] = [
  { key: 'build', name: 'Build', docs: '/docs/saf/agentic-organization-lifecycle/build/' },
  { key: 'integrate', name: 'Integrate', docs: '/docs/saf/agentic-organization-lifecycle/integrate/' },
  { key: 'run', name: 'Run', docs: '/docs/saf/agentic-organization-lifecycle/run/' },
];

/** What Poesis sells: its discovery first, from the first call, then an offer for each stage, and support while the
 * organization runs. */
export type ServiceKey = 'discovery' | 'design' | 'pilot' | 'scale' | 'support';

export interface Service {
  key: ServiceKey;
  name: string;
  /** The stages it covers: its own for the discovery, the first stage. */
  covers: StageKey[];
  /** Its steps, where it says them in order: the discovery's; `brief`, in the few words of a card. */
  steps?: { name: string; body: string; brief: string }[];
  /** What may come before its steps, if the client wishes: the demo, before the discovery call. */
  option?: { name: string; body: string };
  /** What it is for, in a sentence. */
  promise: string;
  /** What the client has with it. */
  gives: string[];
  /** Its page, or its section of the page of the transformation. */
  href: string;
  /** How it is named inside a sentence. */
  inSentence: string;
  /** How the visitor names it at the start of their request, in the contact form. */
  inRequest: string;
  /** The request that enters it: the form at the end of its page. */
  action: { label: string; href: string };
}

/** The page of each offer, under the page of the agentic transformation (Clément Cazaud, 2 December 2026: a page for each,
 * to convert); its request is its form, which starts its message with the offer. Until the paths became situations (the
 * same night), the guide of a path carried its letter to the form (?path=A); the page of a stage is every situation's. */
const page = (slug: string) => `/agentic-transformation/${slug}/`;
const request = (slug: string) => `${page(slug)}#contact`;

export const services: Record<ServiceKey, Service> = {
  /** The first offer, before any engagement (Clément Cazaud, 2 December 2026, at the request of the CRO: "book a demo,
   * call, qualify the opportunity, then a proposal"; the same night: "it must be a service of Poesis, with its page under
   * the agentic transformation"). The pre-sale of Poesis, offered as a service and named for what it gives the visitor:
   * Poesis takes the prospect by the hand from the start, so that nothing has to be read first.
   *
   * Its steps as Brahim Ben Helal, the CRO, qualified them (relayed by Clément Cazaud, the night of 2 December 2026): the
   * discovery call gathers the needs, the context and the objectives of the prospect; the qualified opportunity agrees
   * on the scope, the value and the feasibility; the tailored proposal is a design or a pilot, the first stage of the
   * transformation, in the perspective of the stages that follow. The demo is an option, before the call. Needs,
   * context, objectives, scope, value and feasibility are the discovery's, and no other offer's: the design and the
   * pilot start from the proposal accepted, the scope and the success criteria it sets. */
  discovery: {
    key: 'discovery',
    name: 'Discovery',
    covers: ['discovery'],
    promise: 'From a discovery call to a tailored proposal, guided by Poesis.',
    gives: ['Your needs, your context and your objectives, gathered in a discovery call', 'Your opportunity qualified with you: its scope, its value and its feasibility', 'A tailored proposal: a design or a pilot, with its success criteria, timing and terms', 'If you wish, a demo of SAF first, on a workflow like yours'],
    steps: [
      { name: 'Discovery call', body: 'We gather your needs, your context and your objectives.', brief: 'Your needs, your context and your objectives.' },
      { name: 'Qualified opportunity', body: 'Together, we agree on the scope, the value and the feasibility.', brief: 'Scope, value and feasibility, agreed together.' },
      { name: 'Tailored proposal', body: 'A design or a pilot, the first stage your situation calls for, in the perspective of the stages that follow.', brief: 'A design or a pilot, the first stage.' },
    ],
    option: { name: 'Demo', body: 'If you wish, before the call: SAF at work on a workflow like yours.' },
    href: page('discovery'),
    inSentence: 'its discovery',
    inRequest: 'a discovery call',
    action: { label: 'Book a discovery call', href: request('discovery') },
  },
  design: {
    key: 'design',
    name: 'Design',
    covers: ['design'],
    promise: 'Your organization mapped and written down by Poesis architects, with your people.',
    gives: ['How the scope of your proposal really works, mapped with your people', 'Its definition, written down as it is: roles, workflows, rules and documents', 'Nothing to fix first: what does not work shows in the runs', 'The definition your pilot is built from'],
    href: page('design'),
    inSentence: 'its design',
    inRequest: 'the design of our organization',
    action: { label: 'Plan your design', href: request('design') },
  },
  pilot: {
    key: 'pilot',
    name: 'Pilot',
    covers: ['pilot'],
    promise: 'Prove it on one scope before you commit: a pilot by Poesis.',
    gives: ['An agentic organization at work on the scope of your proposal', 'A run on real work, your people deciding at every gate', 'An evidence review against the criteria of the proposal, including what did not work', 'A decision: extend, adjust or stop'],
    href: page('pilot'),
    inSentence: 'a pilot',
    inRequest: 'a pilot',
    action: { label: 'Start a pilot', href: request('pilot') },
  },
  scale: {
    key: 'scale',
    name: 'Scaling',
    covers: ['scale'],
    promise: 'Your agentic organization, scope after scope, by Poesis architects.',
    gives: ['Each next scope, designed, built and integrated with you', 'Your agentic organization, as files in your repositories', 'Integrated with your context tools and your models', 'Each scope decided on the evidence of the last'],
    href: page('scaling'),
    inSentence: 'its scaling',
    inRequest: 'the scaling of our agentic organization',
    action: { label: 'Plan your scaling', href: request('scaling') },
  },
  support: {
    key: 'support',
    name: 'Support',
    covers: ['pilot', 'scale'],
    promise: 'Premium support, while your agentic organization runs.',
    gives: ['Answers within an agreed response time', 'Each new version of SAF and of your organization, taken in with you', 'Its evolution from its runs, with you', 'Terms agreed in writing'],
    href: page('support'),
    inSentence: 'support',
    inRequest: 'premium support',
    action: { label: 'Ask for Support', href: request('support') },
  },
};

/** What follows a request for a discovery call: the date proposed, the call, then the proposal (the night of 2 December
 * 2026); on the page of the Discovery and on the page of the service, whose contact books it too (3 December 2026). */
export const discoveryNextSteps = [
  'You propose a date for the call, and say whether you would like a demo first.',
  'We reply to set the call, or say that Poesis is not the right fit.',
  'After the call, we agree on the scope, the value and the feasibility, then a tailored proposal in writing: nothing starts before you accept it.',
];

/** The offers, the discovery first, then in the order of the stages, support last. */
export const serviceOrder: ServiceKey[] = ['discovery', 'design', 'pilot', 'scale', 'support'];
