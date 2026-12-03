/**
 * grounding.ts — the indicators of "The grounding" on the home page (Clément Cazaud, 1 December 2026: "SAF builds and
 * runs Poesis; give indicators; see at the repos"; the diagram of its orchestrators and controls shown until then was
 * wrong, and of no use).
 *
 * What SAF runs: the organization Poesis runs on itself, the ready-made SAF Agentic Organization, counted in its
 * repository (saf-agentic-organization: agents/*.agent.md, workflows/<level>/*.workflow.conf.yaml,
 * artifacts/**\/*.artifact.schema.json). What SAF builds: the solutions of the platform, from its map at every build
 * (src/data/catalog/poesis-platform.json); the repositories of Poesis on GitHub (poesis-cloud, not archived); the tests
 * of the SAF Agentic Harness (saf-agentic-harness/tests, its `def test_` functions). The counts in the repositories are
 * those of the day below; with the repositories beside this one, CHECK_WORKSPACE_GROUNDING=1 counts them again
 * (scripts/site-structure.test.mjs).
 */
import { platformSolutions } from './poesis-platform.ts';

export interface Indicator {
  value: number;
  /** What is counted, in the plural. */
  name: string;
  /** What the count covers, in a few words. */
  detail: string;
}

/** The day the repositories were counted. Said under the indicators until 2 December 2026, when that note was removed
 * (Clément Cazaud); it stays as the record of the counts. */
export const countedOn = '1 December 2026';

/** The agents of the organization, by kind, as its catalog counts them (saf-agentic-organization/docs/catalog.md: "38
 * agents: 4 orchestrators, 9 SAFe roles, 25 experts"; one for each role until 1 December 2026, which experts are not). */
export const agentsByKind = { orchestrators: 4, safeRoles: 9, experts: 25 };

/** The workflows of the organization, by layer, as its repository files them, named as its README names the four layers
 * of Full SAFe. */
export const workflowsByLevel = { portfolio: 17, solution: 16, art: 18, team: 10 };

const sum = (counts: { [key: string]: number }) => Object.values(counts).reduce((total, count) => total + count, 0);

export const runs: Indicator[] = [
  { value: sum(agentsByKind), name: 'agents', detail: `${agentsByKind.orchestrators} orchestrators, ${agentsByKind.safeRoles} SAFe roles and ${agentsByKind.experts} experts` },
  {
    value: sum(workflowsByLevel),
    name: 'workflows',
    detail: `${workflowsByLevel.portfolio} Portfolio, ${workflowsByLevel.solution} Large Solution, ${workflowsByLevel.art} Agile Release Train, ${workflowsByLevel.team} Team`,
  },
  { value: 34, name: 'artifact kinds', detail: 'each with its schema, validated at every write' },
];

const products = platformSolutions.flatMap((solution) => solution.products);

export const builds: Indicator[] = [
  { value: platformSolutions.length, name: 'software solutions', detail: `${products.length} products and ${products.flatMap((product) => product.features).length} features on the platform map` },
  { value: 40, name: 'repositories', detail: '21 of them open source' },
  { value: 944, name: 'tests', detail: 'on the SAF Agentic Harness alone' },
];
