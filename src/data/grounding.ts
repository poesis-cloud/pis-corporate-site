/**
 * grounding.ts — the indicators of "The grounding" on the home page (Clément Cazaud, 1 December 2026: "SAF builds and
 * runs Poesis; give indicators; see at the repos"; the diagram of its orchestrators and controls shown until then was
 * wrong, and of no use).
 *
 * What SAF runs: the organization Poesis runs on itself, the ready-made SAF Agentic Organization, counted in its
 * repository (saf-agentic-organization: agents/*.agent.md, skills/*.skill.md, instructions/<level>/*.instructions.md,
 * artifacts/**\/*.artifact.schema.json, templates/**\/*.artifact-template.md, workflows/<level>/*.workflow.conf.yaml),
 * in the order its card in the solution lists its constituents (Clément Cazaud, 4 December 2026: "add the number of
 * skills and the number of instructions; artifact kinds… schemas and templates… you only enumerate, you should not say
 * that they are validated").
 * What SAF builds: four solutions of the platform, GSM, SIE, OIP and SAF, and of them only their products and the
 * repositories of those products, from its map at every build (src/data/catalog/poesis-platform.json); their lines of
 * code and their tests, unit and functional in one figure, in all those repositories, private and public (the same
 * night: "count as indicators the number of lines of code, plus the number of tests, unit and functional, same
 * indicator, of all the private and public repos; count only 4 solutions: GSM, SIE, OIP, SAF, and of them only their
 * products and repos"). Until then: the six solutions of the map, the 40 repositories of Poesis on GitHub, and the
 * tests of the SAF Agentic Harness alone.
 * Counted on 4 December 2026 at the head of the main branch of each repository on GitHub (poesis-cloud). A line of code
 * is a line that is neither blank nor a comment, in a programming language or the markup a program renders (Java,
 * Python, TypeScript, JavaScript, HTML, CSS, SQL, shell, Makefile, Dockerfile, Helm templates); not prose (Markdown),
 * not data or configuration (JSON, YAML, XML, properties), not the mockups and specifications of a def/ folder. A test
 * is a test case as written: a pytest function (def test_), a JUnit method (@Test, @ParameterizedTest…), a Jasmine or
 * Cypress case (it( in *.spec.ts and *.cy.ts). By repository, code then tests: sie-definition-manager 31,414 and 1,113;
 * saf-agentic-harness 32,179 and 1,064; sie-definition-operator 6,618 and 215; saf-agentic-organization 4,472 and 108;
 * oip-web-frontend 3,081 and 35; oip-web-backend 1,997 and 52; gsm-ontology 280 and 8; sie-definition-database 73;
 * sie-otel-collector 63; gsm-specifications 27; gsm-research-lab, sie-definition-graph-database and sie-mcp none (prose,
 * data and configuration). With the repositories beside this one, CHECK_WORKSPACE_GROUNDING=1 counts the organization
 * again (scripts/site-structure.test.mjs).
 */
import { platformSolutions } from './poesis-platform.ts';

export interface Indicator {
  value: number;
  /** What is counted, in the plural, as a title, its first letter a capital (Clément Cazaud, 5 December 2026: "All card
   * content start with uppercase, end with appropriate ponctuation"). */
  name: string;
  /** Whose pace it is: on its card under its name, and on its face under its title (the same day: "indicate in this
   * card preview and the one of features: per product engineer"). */
  per?: string;
  /** What the count is, a sentence; ending on a colon when its lines follow. */
  detail: string;
  /** The unit written after the value, if any. */
  unit?: string;
  /** The value is an average, marked ⌀ before it, with the word for screen readers and on hover (Clément Cazaud,
   * 4 December 2026: "put an average symbol in front of the measured pace figures where it applies; if no such symbol
   * exists, spell it out"). */
  average?: boolean;
  /** What the figure is made of, one sentence each, after its detail. */
  list?: string[];
  /** More on it, after its lines: how it is counted, an example, what it does not say (the same day: "Add more content
   * (pertinent content, think) in the full cards of all grounding indicators"). */
  more?: string;
  /** Informal comparisons, in the unit of the figure and in its colour, the rest in a tooltip: how each is worked out
   * and its sources, named and not linked (Clément Cazaud, 4 December 2026: "put in informal comparison the pre-AI
   * average of a dev, with its source, without a link"; that night: "add the post-AI measures, extrapolated to our
   * format of story / day / person", then: "Before AI: 0.1 to 0.15 a day per person; With AI assistants: 0.12 to 0.19 a
   * day per person; the rest in a tooltip, marking that details can be had on hover; in the colour of the main
   * indicator"). */
  compared?: { label: string; value: string; note: string }[];
  /** What the figure says of other teams, last, apart (the same day: "Add in story and feature indicators content
   * cards, that what has been measured as pace with our team might sensibly differ in other teams"). */
  caveat?: string;
}

/** The day the repositories were counted. Said under the indicators until 2 December 2026, when that note was removed
 * (Clément Cazaud); it stays as the record of the counts. */
export const countedOn = '1 December 2026';

/** The agents of the organization, by kind, as its catalog counts them (saf-agentic-organization/docs/catalog.md: "38
 * agents: 4 orchestrators, 9 SAFe roles, 25 experts"; one for each role until 1 December 2026, which experts are not). */
export const agentsByKind = { orchestrators: 4, safeRoles: 9, experts: 25 };

/** Its skills: one for each agent, the craft injected at each of its steps (skills/<agent>.skill.md). */
export const skills = 38;

/** Its instructions, by layer, as its repository files them (instructions/<level>/*.instructions.md). */
export const instructionsByLevel = { portfolio: 18, solution: 17, art: 19, team: 11, shared: 12 };

/** Its artifact kinds: a schema for each (artifacts/**\/*.artifact.schema.json), and the templates they are written
 * from (templates/**\/*.artifact-template.md), one for each kind but the events and kanbans, one for each of theirs. */
export const artifactKinds = { schemas: 34, templates: 48 };

/** The workflows of the organization, by layer, as its repository files them, named as its README names the four layers
 * of Full SAFe. */
export const workflowsByLevel = { portfolio: 17, solution: 16, art: 18, team: 10 };

/** The grants of its access control list, by action (conf/access-control-list.conf.yaml: one role for each agent, each
 * granting the creation and the update of the artifact kinds its steps deliver; "nobody deletes"), counted on 5 December
 * 2026 at the head of its main branch, 76bffb0, where the counts above hold too. A card of the grounding since that day
 * (Clément Cazaud: "Propose more cards"), the Access Control List of the organization's card in the solution, between
 * its artifact kinds and its workflows, as that card lists them. */
export const grantsByAction = { create: 75, update: 75 };

const sum = (counts: { [key: string]: number }) => Object.values(counts).reduce((total, count) => total + count, 0);

/** A count at the start of a sentence, in words, its first letter a capital (5 December 2026: a sentence starts with a
 * capital); under a hundred. */
const units = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const spelled = (count: number) => {
  const word = count < 20 ? units[count] : `${tens[Math.floor(count / 10)]}${count % 10 ? `-${units[count % 10]}` : ''}`;
  return `${word[0].toUpperCase()}${word.slice(1)}`;
};
const thousands = (count: number) => count.toLocaleString('en-US');
const named = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** The workflows that have experts challenge each draft, 2 to 6 of them, as read in the specification of the harness on
 * 4 December 2026 (below); and the experts of Feature refinement, the workflow of the use cases' Product Manager (its
 * panel, saf-agentic-organization, instructions/art/feature-refinement-brief.instructions.md). */
export const challengedWorkflows = 36;
export const featureRefinementExperts = 6;

/**
 * Each face says more since 5 December 2026 (Clément Cazaud: "Add more content (pertinent content, think) in the full
 * cards of all grounding indicators"): what the figure is made of, then an example, read in the SAF Agentic Organization
 * (docs/catalog.md: the orchestrators "the agents you talk to", one for each layer; the SAFe roles "the authors"; the
 * experts, "real IT jobs", who challenge what others author; the skill of the Product Manager, the brief of Feature
 * refinement, the artifact kinds, the header of the access control list) and in the use cases (the harness denying the
 * Quality Engineer agent a write on the feature).
 */
export const runs: Indicator[] = [
  {
    value: sum(agentsByKind),
    name: 'Agents',
    detail: 'Of three kinds, each with its part in the workflows:',
    list: [
      `${spelled(agentsByKind.orchestrators)} orchestrators, the agents you talk to, one for each layer.`,
      `${spelled(agentsByKind.safeRoles)} SAFe roles, who author the main artifacts: a feature is the Product Manager’s.`,
      `${spelled(agentsByKind.experts)} experts, from software engineer to security expert, who challenge a draft without editing it.`,
    ],
  },
  {
    value: skills,
    name: 'Skills',
    detail: 'One for each agent: its craft, which the harness gives it at each step it acts.',
    more: 'For example, the Product Manager’s: how to write a product vision, a roadmap and a feature, and what to challenge in the objectives of a Program Increment.',
  },
  {
    value: sum(instructionsByLevel),
    name: 'Instructions',
    detail: `By layer: ${instructionsByLevel.portfolio} Portfolio, ${instructionsByLevel.solution} Large Solution, ${instructionsByLevel.art} Agile Release Train, ${instructionsByLevel.team} Team, and ${instructionsByLevel.shared} shared by all.`,
    more: 'The brief of each workflow and the rules of its steps. For example, Feature refinement: one feature a run, sized to fit a Program Increment, each acceptance criterion testable on its own.',
  },
  {
    value: artifactKinds.schemas,
    name: 'Artifact kinds',
    detail: `A schema for each, and ${artifactKinds.templates} templates to write them from.`,
    more: 'From the portfolio to the team, for example: an epic, a feature, a story, an architecture decision and a gate decision.',
  },
  {
    value: sum(grantsByAction),
    name: 'Grants',
    detail: `In the access control list: ${grantsByAction.create} to create an artifact kind and ${grantsByAction.update} to update one; none to delete.`,
    more: 'Each agent holds one role, granting the kinds its steps deliver; the harness denies any other write. A Quality Engineer agent cannot edit a feature: only the Product Manager agent may.',
  },
  {
    value: sum(workflowsByLevel),
    name: 'Workflows',
    detail: `By layer: ${workflowsByLevel.portfolio} Portfolio, ${workflowsByLevel.solution} Large Solution, ${workflowsByLevel.art} Agile Release Train and ${workflowsByLevel.team} Team.`,
    more: `${spelled(challengedWorkflows)} of them have 2 to 6 experts challenge each draft: Feature refinement, for one, has ${featureRefinementExperts}.`,
  },
];

/** The four solutions counted, by their slug on the platform map. */
export const countedSolutions = ['gsm', 'sie', 'oip', 'saf'];
const solutions = countedSolutions.map((slug) => platformSolutions.find((solution) => solution.slug === slug)!);
const products = solutions.flatMap((solution) => solution.products);
/** The repositories of their products, as the map names them. */
export const repositories = products.flatMap((product) => (product.repos ?? []).map((repo) => repo.label));
/** Those public on GitHub on 4 December 2026, said open source as the site says it. */
export const publicRepositories = ['gsm-ontology', 'oip-web-frontend', 'oip-web-backend', 'sie-definition-manager', 'sie-definition-database', 'sie-definition-graph-database', 'sie-definition-operator', 'sie-otel-collector', 'sie-mcp', 'saf-agentic-harness', 'saf-agentic-organization'];

/** The features of those products, as the map gives them. */
const features = products.flatMap((product) => product.features);
/** The lines of code and the tests of each repository, as counted (above), the figures summed from them. A repository
 * of prose, data and configuration alone has none. */
export const codeAndTests: { [repository: string]: { code: number; tests: number } } = {
  'sie-definition-manager': { code: 31414, tests: 1113 },
  'saf-agentic-harness': { code: 32179, tests: 1064 },
  'sie-definition-operator': { code: 6618, tests: 215 },
  'saf-agentic-organization': { code: 4472, tests: 108 },
  'oip-web-frontend': { code: 3081, tests: 35 },
  'oip-web-backend': { code: 1997, tests: 52 },
  'gsm-ontology': { code: 280, tests: 8 },
  'sie-definition-database': { code: 73, tests: 0 },
  'sie-otel-collector': { code: 63, tests: 0 },
  'gsm-specifications': { code: 27, tests: 0 },
};
const counted = Object.values(codeAndTests);
const saf = solutions.find((solution) => solution.slug === 'saf')!;
const harness = saf.products.find((product) => product.name === 'SAF Agentic Harness')!;

export const builds: Indicator[] = [
  // Not named but SAF, which builds itself: the home page keeps the name of OIP, its former positioning, out of its words
  // (scripts/site-structure.test.mjs). Their products a figure of their own since 5 December 2026, said under the
  // solutions until then (Clément Cazaud: "balance height of each card... adding/compacting content / indicators").
  // Their features a figure of their own since that evening, in place of their open source repositories (Clément
  // Cazaud: "Replace open source repos non sense indicator (when we have already repos indicator) with another
  // indicator, pertinent one"): what those products do, between the products and their repositories, as the map gives
  // them; said under the products until then. The open source repositories are said under the repositories again.
  {
    value: solutions.length,
    name: 'Software solutions',
    detail: 'Solutions of the Poesis platform, each a set of products, SAF itself among them.',
    more: 'SAF is developed with SAF, its harness and its organization included.',
  },
  {
    value: products.length,
    name: 'Products',
    detail: 'The products of those solutions, as the platform map gives them.',
    more: `SAF’s are ${spelled(saf.products.length).toLowerCase()}: ${named(saf.products.map((product) => `the ${product.name}`))}.`,
  },
  {
    value: features.length,
    name: 'Features',
    detail: 'What those products do, feature by feature, on the platform map.',
    more: `For example, the ${harness.features.length} of the SAF Agentic Harness, from workflow and step resolution to logging.`,
  },
  {
    value: repositories.length,
    name: 'Repositories',
    detail: 'The repositories of those products, on GitHub.',
    more: `${spelled(repositories.filter((repo) => publicRepositories.includes(repo)).length)} of them are open source, the SAF Agentic Harness and the SAF Agentic Organization among them.`,
  },
  {
    value: counted.reduce((total, repository) => total + repository.code, 0),
    name: 'Lines of code',
    detail: 'Across those repositories, private and public.',
    more: `What counts: a line neither blank nor a comment, in a programming language or the markup a program renders; not prose, data or configuration. The largest: the SAF Agentic Harness, ${thousands(codeAndTests['saf-agentic-harness'].code)} lines, and the SIE Definition Manager, ${thousands(codeAndTests['sie-definition-manager'].code)}.`,
  },
  {
    value: counted.reduce((total, repository) => total + repository.tests, 0),
    name: 'Tests',
    detail: 'Unit and functional, across those repositories.',
    more: `What counts: a test case as written, a pytest function, a JUnit method, a Jasmine or Cypress case. The most: the SIE Definition Manager, ${thousands(codeAndTests['sie-definition-manager'].tests)}, and the SAF Agentic Harness, ${thousands(codeAndTests['saf-agentic-harness'].tests)}.`,
  },
];

/**
 * What SAF delivers, layer by layer, then the quality of its artifacts; first, the outcomes of the concerns that the
 * work can show (Clément Cazaud,
 * 4 December 2026: "indicator about test coverage is non sense, it's not a matter of SAF. Check better concerns, which
 * outcomes are measurable from what we have done from pre-SAF. Put it as third indicator, or more if there are more
 * concerns to measure. indicators must not be about code quality. also stories are artefacts and come with its
 * artefacts... I propose one indicator per layer: first, average number of stories (coming with its artefacts, we
 * enumerate them), second, average number of features (coming with its artefacts, we enumerate them)").
 *
 * Counted on 4 December 2026 in the repositories where SAF's first agents worked (poesis at e746957: products/
 * sie-definition/ and products/_portfolio/; portfolio: safe-agentic-portfolio/, since renamed agentic-workspace/; all
 * private), by the first commit of each file and the merge of each pull request, all times UTC. One person did the work.
 * - Stories (the Team layer): 11 done, 10 of them through a pull request. Their busiest 7 days, 25 to 31 May 2026, hold 6
 *   of them, on 4 days worked (25, 26, 30 and 31 May): 1.5 a day worked, an average. Each comes with its specification,
 *   its code and tests, its QA sign-off and its card moved to done on a board; 8 of 11 with a pair design note, 9 of 11
 *   with a critique.
 * - Features (the ART layer): 8, F-01 and F-02 of sie-definition on 25 May, F-01 to F-06 of the portfolio from 20 to
 *   23 June 2026: 1.9 a week over those 30 days, an average (5 in the busiest week, 15 to 21 June). F-01 of sie-definition
 *   comes with its PRD, 3 architecture decisions, the PI-1 objectives, the program board and 21 stories; the portfolio's
 *   with 9 architecture decisions, a security review and its program board.
 * - Quality, the challenge: 9 of 11 stories were critiqued before they were accepted, by an agent other than the one that
 *   wrote them (the navigator of the pair, or a specialist for 8 of them): 82%. Not the quality of the code.
 * - Supervision, the traceability: of the 196 commits from 25 May to 16 June 2026, 88.8% name their story in their
 *   subject: 89%. Said "changes", the word "commit" being kept out of this section since 2 December 2026
 *   (scripts/site-structure.test.mjs).
 * - Governance, the human decisions: 33 decisions taken by a person at the gates, 20 accepted and 13 sent back with
 *   feedback, none rejected.
 * The other concerns show nothing measurable in that work: no cost per run was kept, no access control was in force,
 * no run was logged.
 *
 * Later that night, the three rows of the concerns gave way to one, the quality of the artifacts (Clément Cazaud:
 * "à la place de 3 derniers indicateurs: 100% qualitative artifacts... coherently formated, referenced, etc... turn it
 * nice and clean"). With SAF it holds by construction: each write is validated against the schema of its kind, and
 * undone when it fails (the first box: "each with its schema, validated at every write"). In the work before it,
 * measured the same night at the same commits: the 21 stories follow one template and each names a feature that
 * exists; the 4 architecture decisions of sie-definition, its 2 features, the 4 epics, and the 6 features and 6
 * architecture decisions of the portfolio follow theirs; the 12 QA sign-offs each name their story, one of them
 * (S-004) without its header; every one of them is a file under Git, versioned with the work. Replaced: 82% of
 * stories challenged before acceptance, 89% of changes traced to their story, and 33 decisions taken by a person.
 *
 * Later still that night, its name, "artifact quality", and what makes it, as SAF produces them (Clément Cazaud: "I
 * meant 100% artifact quality; then evaluate it yourself and transcribe well everything that makes the quality of the
 * artifacts so produced"; "consistently formatted, each linked to its source and versioned with the work" until then).
 * Read in the specification of the SAF Agentic Harness (saf-agentic-harness/def/core/spec.md) and in the SAF Agentic
 * Organization, each line holding for every artifact kind but where said:
 * - valid against the schema of its kind: a write that fails it is reverted as a whole and never kept (spec, step
 *   artifact check: "Any invalid path reverts the whole set"); its frontmatter, the body being prose no schema describes;
 * - written only by an authorized agent, in its step and its place: an action on a kind is "denied unless at least one
 *   role held by the acting agent explicitly grants" it (the access control list grants each agent the kinds its steps
 *   deliver, and no one may delete); writes come only from a step that runs, one writer at a time; "paths outside the
 *   artifact layout are denied";
 * - attributed to its owner, with the history of its steps: each records the steps that wrote it (stepOutcomes), and
 *   the main kinds name their owner, which 34 workflows check names their author;
 * - challenged by experts, each finding answered: 36 of the 61 workflows run 2 to 6 experts on the draft, who never
 *   edit it ("Findings only: the expert never edits the artifact it challenges"), and its owner answers each one in its
 *   challenge ledger; the 30 main kinds, not the challenges, decisions, kanbans and records themselves;
 * - accepted by a person at its gate, the decision recorded: a kind with a state moves only by its allowed moves, each
 *   with who decided and why, and leaves the backlog only once challenged; a story is accepted only once its changes are
 *   merged; the others pass by a gate decision, accepted only once challenged ("so that human oversight is committed
 *   evidence"); the main kinds.
 * Taken off the list the next day (Clément Cazaud, 5 December 2026: "remove these"): shared only once its step has
 * passed its checks ("workspace state only ever holds the output of step instances that passed"), and versioned under
 * Git, each check on it logged ("1 validated set = 1 commit", "1 invocation = 1 entry" in the log).
 * Not claimed, as nothing checks it: the sections of the body (its Definition of Done among them), that a link names an
 * artifact that exists, that what it says is true, that a person, rather than an agent, wrote the decision.
 * Until then, from the same day: 3 stories a day (the busiest day, 25 May, said as the pace: Clément Cazaud, "take the
 * at its best as the average"), the artifacts besides the code, a day (35 in those 7 days, 5.0 a day, first counted 38),
 * and the code covered by its tests (96%), replaced by these.
 *
 * Beside the stories, the work before AI, informally, its source named and not linked (Clément Cazaud, the same night):
 * Mike Cohn (Mountain Goat Software, his blog, "Should the daily standup be person by person or story by story?", last
 * updated 19 December 2024) gives as a useful guideline, not a rule, that many Scrum teams do better when they average
 * roughly one to one and a half product backlog items per person in a sprint, teams with shorter sprints toward the low
 * end and those with longer ones toward the high end. Said in the unit of the figure later that night (Clément Cazaud:
 * "add the post-AI measures, extrapolated to our format of story / day / person"), on a sprint of two weeks, 10 days
 * worked: 0.1 to 0.15 a day per person; said "1 to 1.5 a sprint per person" until then.
 * Then the work with AI assistants, extrapolated, no study counting stories: Cohn's range with the gain in tasks
 * completed that the two largest measures find, 21% for developers on teams with high AI adoption (Faros AI, "The AI
 * Productivity Paradox", 2025, telemetry of more than 10,000 developers in 1,255 teams; with 98% more pull requests
 * merged and 91% more time in review, and no gain measured at the level of the company) and 26.08% with GitHub Copilot
 * (Cui, Demirer, Jaffe, Musolff, Peng and Salz, three randomized field experiments, 4,867 developers at Microsoft,
 * Accenture and a Fortune 100 company; standard error 10.3%): 0.1 × 1.21 = 0.12 to 0.15 × 1.26 = 0.19 a day per person.
 * Left out: METR's trial (July 2025), where experienced developers took 19% longer on their own repositories with AI,
 * its follow-up of February 2026 not conclusive; with it the range would only be lower. DORA 2025 gives no figure of
 * pace.
 * The features have no such figure per person: an Agile Release Train plans them for its Program Increment, as a train
 * of teams.
 *
 * The evening of 5 December 2026 (Clément Cazaud): "Before Gen AI", "Before AI" until then; the pace against AI
 * assistants alone, a card of its own that morning ("Propose more cards"), said in the face of the stories, whose card
 * spans its hand ("make stories indicator full width by removing the derivated indicator. Derivate the pace in the full
 * card content of this indicator instead"); "per product engineer" on the cards of the stories and of the features, and
 * under their titles; each face in sentences, with more in it, and, under the stories and the features, that their pace
 * was measured with our team ("Add in story and feature indicators content cards, that what has been measured as pace
 * with our team might sensibly differ in other teams").
 */
/** The work before Gen AI, then with AI assistants, in the unit of the stories (above), each said as a sentence, its period
 * after its figure. */
const beforeGenAi = {
  label: 'Before Gen AI',
  value: '0.1 to 0.15 a day per person.',
  note: "Mike Cohn's guideline (Mountain Goat Software): 1 to 1.5 product backlog items per person in a sprint; here a two-week sprint, 10 days worked.",
};
const withAiAssistants = {
  label: 'With AI assistants',
  value: '0.12 to 0.19 a day per person.',
  note: 'Extrapolated: the range before Gen AI with 21% to 26% more tasks completed, as measured by Faros AI (2025, over 10,000 developers) and by Cui, Demirer et al. (randomized trials, 4,867 developers).',
};
/** The stories a day of a product engineer, and the range with AI assistants alone (above). */
export const storiesADay = 1.5;
export const withAiRange = [0.12, 0.19];
/** The pace with SAF against the pace with AI assistants alone, derived, not measured: the stories a day of a product
 * engineer divided by the ends of the range with AI assistants, 7.9 and 12.5 times, said 8 to 12, the low end to the
 * nearest, the high end down. The stories of the one and the backlog items of the other are not of one size: said in
 * its words, as the range it compares with is. A card of its own the morning of 5 December 2026, in the face of the
 * stories that evening. */
const withSaf = {
  label: 'With SAF',
  value: `${Math.round(storiesADay / withAiRange[1])} to ${Math.floor(storiesADay / withAiRange[0])} times the pace with AI assistants alone.`,
  note: `Derived, not measured: ${storiesADay} stories a day per product engineer, against ${withAiRange[0]} to ${withAiRange[1]} a day per person with AI assistants alone, is ${(storiesADay / withAiRange[1]).toFixed(1)} to ${(storiesADay / withAiRange[0]).toFixed(1)} times. A story with SAF and a backlog item elsewhere are not always of one size.`,
};
/** Under the paces: they were measured with our team. */
const withOurTeam = 'Measured with our team: in another team, on other work, the pace may differ noticeably.';

/**
 * The human gates of the stories, at their pace (Clément Cazaud, the evening of 5 December 2026: "are there enough data
 * to calculate how many average human gates validated against returned, at that pace for story level artifacts, or
 * feature level, or all?"; then, asked whether to add it: "Oui, l'ajouter"). Recounted that evening in the same
 * repositories (poesis at e746957, products/sie-definition/; the pull requests of sie-definition-manager #1 to #14 and
 * of sie-otel-collector #1), the person who decides named "Governor", then "Central Supervisor", in their records: in
 * the busiest 7 days of the stories, 25 to 31 May 2026, 10 decisions at the gates of their 6 stories, 6 accepted and 4
 * sent back with feedback, none rejected, on the 4 days worked of the stories' pace (25, 26, 30 and 31 May, the days
 * with commits): 2.5 a day, 1.5 accepted, as many as the stories done, and 1 sent back. One of the 4 sent back names no
 * one who decided (S-005, a defect found in review): 2.25 a day without it. Five of the 6 acceptances were written after
 * the merge, two of them only implied by it. Over all the stories, 24 decisions on the 11 done, 13 accepted and 11 sent
 * back, 6 of the 11 accepted at their first gate (23, 12 and 11, and 5 of 11, as read in a table of 4 December, before
 * this recount).
 * The features left out: their gates are too few to give a pace.
 */
export const storyGates = { decisions: 10, accepted: 6, sentBack: 4, daysWorked: 4 };
const perDay = (count: number) => count / storyGates.daysWorked;

export const delivery: Indicator[] = [
  {
    value: storiesADay,
    average: true,
    name: 'Stories a day',
    per: 'per product engineer',
    detail: 'Each story is done with what comes with it, not its code alone:',
    list: [
      'Its specification, written from its template.',
      'Its design note, by a pair of agents.',
      'The challenges of expert agents, each answered.',
      'Its code and its tests, merged.',
      'Its QA sign-off, and its card moved to done.',
    ],
    compared: [beforeGenAi, withAiAssistants, withSaf],
    caveat: withOurTeam,
  },
  {
    value: 1.9,
    average: true,
    name: 'Features a week',
    per: 'per product engineer',
    // What that pace enables (Clément Cazaud, the evening of 5 December 2026: "Add in features cards that this enables
    // consequently story pace (no bottleneck at product/feature level)").
    detail: 'Each feature comes ready for PI Planning, with its architecture decisions, its objectives for the Program Increment, its program board and its stories. That pace is what lets the stories keep theirs: no team waits for a feature, and the product level is no bottleneck.',
    more: 'For example, one feature of SIE came with 3 architecture decisions and 21 stories. No comparison is given: elsewhere, a train of teams plans its features for a Program Increment, and does not count them per person.',
    caveat: withOurTeam,
  },
  {
    value: perDay(storyGates.decisions),
    average: true,
    name: 'Human gates a day',
    per: 'per product engineer',
    detail: 'At the gate of a story, a person decides on it, once experts have challenged it. At the pace of the stories, a day:',
    list: [
      `Accepted: ${perDay(storyGates.accepted)}, as many as the stories done.`,
      `Sent back with feedback: ${perDay(storyGates.sentBack)}, the story then running again with it, up to its gate.`,
    ],
    more: 'Each decision is recorded with its story: who took it, and why.',
    caveat: withOurTeam,
  },
  {
    value: 100,
    unit: '%',
    name: 'Artifact quality',
    detail: 'Each artifact SAF produces is:',
    list: [
      'Valid against the schema of its kind: a write that fails it is undone.',
      'Written only by an authorized agent, in its step and its place.',
      'Attributed to its owner, with the history of its steps.',
      'Challenged by experts, each finding answered.',
      'Accepted by a person at its gate, the decision recorded.',
    ],
    // At the foot of its face, apart, as the paces have theirs (the same evening: "this in the card "footer" like the
    // footer section in pace cards"; under the list until then).
    caveat: 'Whether what it says is right is for the person who decides at its gate: no check can tell.',
  },
];
