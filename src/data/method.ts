/**
 * method.ts — the method at each scope of an agentic transformation, a pilot or a scope of its scaling: the methodology
 * of SAF.
 *
 * Clément Cazaud, 2 December 2026: the method is the one SAF defines and specifies, which its product, the Agentic
 * Organization Manager, carries in three phases, build, integrate and run (the lifecycle of an agentic organization in
 * the SAF documentation, src/content/docs/saf/build, integrate and run), after a design the manager does not carry yet.
 * Four steps, then: Design, Build, Integrate, Run. Until that day they were Mirror, Generate, Plant and Evolve, the seed of
 * the business plan, mirrored from the organization, generated, planted, grown; the hero of the home page keeps that
 * image.
 *
 * The commands of the manager are described ahead of their release (the documentation says so on each page): each step
 * says what SAF does as its roadmap defines it, and what the alpha does today. The steps are indicative: scope, pace and
 * terms are agreed for each engagement, and nothing here is a duration, a price or a promised result. Each step says who
 * does the work: the design is done by people, with no tool, and must not sound automatic.
 *
 * The design takes the work as it is, imperfect or not, and fixes nothing first (Clément Cazaud, 1 December 2026: the
 * approach is agile; what does not work shows in the runs, and the organization changes it from them).
 */
export interface MethodStep {
  title: string;
  /** What carries it in SAF, said above it: the commands of the organization manager, or none yet. */
  phase: string;
  /** One sentence, for the short lists. */
  summary: string;
  /** What happens, in plain words. */
  what: string;
  /** Who does it. */
  who: string;
  /** What SAF contributes at this step, as its roadmap defines it and as the alpha does today, or that it contributes
   * nothing yet. */
  saf: string;
  /** What exists when the step ends. */
  result: string;
  /** What the client decides at its end: every step ends with a decision that is theirs. */
  decision: string;
}

export const methodSteps: MethodStep[] = [
  {
    title: 'Design',
    phase: 'No command yet: the work of people',
    summary: 'Map how one scope really works, and write it down as it is: the definition its agentic organization is built from.',
    what: 'We sit with the people who own the scope and map how the work actually gets done: roles, responsibilities, handoffs, documents and decisions, written down as they are, imperfect or not. Nothing is fixed first: what does not work shows in the runs, and the organization changes it from them. The scope is the one the proposal set, its success criteria too: the design names what stays with people, and writes the rest down.',
    who: 'Your people and Poesis architects, in conversation. This step is human work.',
    saf: 'Nothing yet. No tool reads your organization for you, and the organization manager does not carry this step.',
    result: 'The definition of the scope: its first workflow as it is done today, its roles, and what stays with people.',
    decision: 'Whether to go on to the pilot.',
  },
  {
    title: 'Build',
    phase: 'saf build: generate, validate, test, package, publish',
    summary: 'The agentic organization is generated from that definition, checked, tested, and packaged as one plugin.',
    what: 'A coding agent drafts the description of the organization from the written definition, its roles, its artifact kinds and its workflows, and every constituent is generated from it: agents, skills, instructions, artifact schemas and templates, workflows and access rights. It is then validated against the contracts of the harness, tested end to end on a scripted model, packaged as one plugin and published where your team gets it.',
    who: 'Poesis architects build it with you; you read it and correct it. It is plain files in your repositories, not a black box.',
    saf: 'The build commands of the organization manager, as the roadmap of SAF defines them. In the alpha, the harness already loads an organization and runs each workflow to its human gate.',
    result: 'Your agentic organization, as one plugin, its files versioned in your repositories.',
    decision: 'You read it, correct it and approve it.',
  },
  {
    title: 'Integrate',
    phase: 'saf integrate: contextualize, cognify, test',
    summary: 'The organization is fitted to your environment: your context tools and your intelligence models.',
    what: 'The context tools its workflows need are registered as its workspace: a folder of artifact files, a Git repository, your tracker or your code host. The intelligence models you use are rated on the capabilities the harness exposes, by your own judgment. Then the organization is tried with your tools and your models, before your team runs it.',
    who: 'Your IT and Poesis architects, once for the organization; the members of your team integrate nothing.',
    saf: 'The integrate commands of the organization manager, as the roadmap of SAF defines them. In the alpha, the workspace is the Git repository the organization sets up, in your AI assistant.',
    result: 'The organization, fitted to your tools and your models, ready for your team.',
    decision: 'When your team starts to run it.',
  },
  {
    title: 'Run',
    phase: 'saf run: observe, feedback',
    summary: 'Your team runs it on real work, and what its runs show goes back to its build.',
    what: 'People state their needs to an orchestrator; agents take the steps and write into your tools; the harness checks each write before it is made and records it; experts challenge; and each workflow ends with a person who accepts, raises concerns or rejects. The runs are observed and read against the success criteria of the proposal, including what did not work, and what they show goes back to the build: the organization develops itself, scope after scope.',
    who: 'Your team works with the agents and decides on their output. Poesis reads the evidence with you.',
    saf: 'The SAF Agentic Harness governs every step, in your AI assistant and on your repositories; observe and feedback are the run commands of the organization manager, as the roadmap of SAF defines them. In the alpha, a pilot runs with your people in the loop, never unattended.',
    result: 'Real outputs, the record of how they were produced, and a decision backed by evidence: if you go on, the next scope.',
    decision: 'Extend, adjust or stop.',
  },
];
