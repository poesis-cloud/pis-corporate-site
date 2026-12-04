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
  /** What is counted, in the plural. */
  name: string;
  /** What the count covers, in a few words. */
  detail: string;
  /** The unit written after the value, if any. */
  unit?: string;
  /** The value is an average, marked ⌀ before it, with the word for screen readers and on hover (Clément Cazaud,
   * 4 December 2026: "put an average symbol in front of the measured pace figures where it applies; if no such symbol
   * exists, spell it out"). */
  average?: boolean;
  /** Informal comparisons, in the unit of the figure and in its colour, the rest in a tooltip: how each is worked out
   * and its sources, named and not linked (Clément Cazaud, 4 December 2026: "put in informal comparison the pre-AI
   * average of a dev, with its source, without a link"; that night: "add the post-AI measures, extrapolated to our
   * format of story / day / person", then: "Before AI: 0.1 to 0.15 a day per person; With AI assistants: 0.12 to 0.19 a
   * day per person; the rest in a tooltip, marking that details can be had on hover; in the colour of the main
   * indicator"). */
  compared?: { label: string; value: string; note: string }[];
  /** What the figure is made of, one line each, after its detail. */
  list?: string[];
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

const sum = (counts: { [key: string]: number }) => Object.values(counts).reduce((total, count) => total + count, 0);

export const runs: Indicator[] = [
  { value: sum(agentsByKind), name: 'agents', detail: `${agentsByKind.orchestrators} orchestrators, ${agentsByKind.safeRoles} SAFe roles and ${agentsByKind.experts} experts` },
  { value: skills, name: 'skills', detail: 'the craft of each agent' },
  {
    value: sum(instructionsByLevel),
    name: 'instructions',
    detail: `${instructionsByLevel.portfolio} Portfolio, ${instructionsByLevel.solution} Large Solution, ${instructionsByLevel.art} Agile Release Train, ${instructionsByLevel.team} Team, ${instructionsByLevel.shared} shared`,
  },
  { value: artifactKinds.schemas, name: 'artifact kinds', detail: `${artifactKinds.schemas} schemas and ${artifactKinds.templates} templates` },
  {
    value: sum(workflowsByLevel),
    name: 'workflows',
    detail: `${workflowsByLevel.portfolio} Portfolio, ${workflowsByLevel.solution} Large Solution, ${workflowsByLevel.art} Agile Release Train, ${workflowsByLevel.team} Team`,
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

export const builds: Indicator[] = [
  // Not named but SAF, which builds itself: the home page keeps the name of OIP, its former positioning, out of its words
  // (scripts/site-structure.test.mjs). Their products a figure of their own since 5 December 2026, with the features the
  // map gives them, so that the box has the five rows of the organization beside it (Clément Cazaud: "balance height of
  // each card... adding/compacting content / indicators"); said under the solutions until then.
  { value: solutions.length, name: 'software solutions', detail: 'SAF itself among them' },
  { value: products.length, name: 'products', detail: `${products.flatMap((product) => product.features).length} features on the platform map` },
  { value: repositories.length, name: 'repositories', detail: `${repositories.filter((repo) => publicRepositories.includes(repo)).length} of them open source` },
  { value: 80204, name: 'lines of code', detail: 'across all of them, private and public' },
  { value: 2595, name: 'tests', detail: 'unit and functional, across all of them' },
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
 */
export const delivery: Indicator[] = [
  {
    value: 1.5,
    average: true,
    name: 'stories a day',
    detail: 'per product engineer, with their design notes, expert challenges, code and tests, and QA sign-offs',
    compared: [
      {
        label: 'Before AI',
        value: '0.1 to 0.15 a day per person',
        note: "Mike Cohn's guideline (Mountain Goat Software): 1 to 1.5 product backlog items per person in a sprint; here a two-week sprint, 10 days worked.",
      },
      {
        label: 'With AI assistants',
        value: '0.12 to 0.19 a day per person',
        note: 'Extrapolated: the range before AI with 21% to 26% more tasks completed, as measured by Faros AI (2025, over 10,000 developers) and by Cui, Demirer et al. (randomized trials, 4,867 developers).',
      },
    ],
  },
  { value: 1.9, average: true, name: 'features a week', detail: 'per product engineer, with their architecture decisions, PI objectives, boards and stories' },
  {
    value: 100,
    unit: '%',
    name: 'artifact quality',
    detail: 'each artifact is:',
    list: [
      'valid against the schema of its kind',
      'written only by an authorized agent, in its step and its place',
      'attributed to its owner, with the history of its steps',
      'challenged by experts, each finding answered',
      'accepted by a person at its gate, the decision recorded',
    ],
  },
];
