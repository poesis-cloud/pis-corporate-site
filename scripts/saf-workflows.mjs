/**
 * saf-workflows.mjs — writes src/data/saf-workflows.ts from the workflows of SAF Agentic Organization, so that the use
 * case never shows a step, an expert, a condition or an instruction the organization does not have.
 *
 *   node scripts/saf-workflows.mjs [path to saf-agentic-organization]
 *
 * The organization is the sibling checkout by default. The table keeps the workflows it already has, those the use case
 * replays; each is read again from <organization>/workflows/<layer>/<slug>.workflow.conf.yaml. What every workflow of a
 * kind declares alike is asserted here, not written: the orchestrator's instructions, each step's instructions and
 * skills, the conditions of the challenges and of the revision. A workflow that departs from it stops the script, so
 * that the use case is changed with it.
 *
 * js-yaml comes with the site's dependencies (Astro's Markdown); the script runs by hand, never in the build.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const organization = resolve(process.argv[2] ?? join(site, '..', 'saf-agentic-organization'));
const target = join(site, 'src', 'data', 'saf-workflows.ts');
const commit = execFileSync('git', ['-C', organization, 'log', '-1', '--format=%h'], { encoding: 'utf8' }).trim();

const fail = (where, what) => { throw new Error(`${where}: ${what}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** The workflows of the table, in its order. */
const slugs = [...readFileSync(target, 'utf8').matchAll(/^ {2}'([a-z0-9-]+)': \{/gm)].map((match) => match[1]);
const files = new Map();
for (const layer of readdirSync(join(organization, 'workflows')).sort()) {
  for (const file of readdirSync(join(organization, 'workflows', layer)).sort()) {
    if (file.endsWith('.workflow.conf.yaml')) files.set(file.replace('.workflow.conf.yaml', ''), { layer, path: join(organization, 'workflows', layer, file) });
  }
}

const before = (step) => (step.conditions ?? []).filter((condition) => condition.kind === 'precondition');
const after = (step) => (step.conditions ?? []).filter((condition) => condition.kind === 'postcondition').map((condition) => condition.slug);
/** The instruction of a step besides the step contract and the workflow's brief, by the kind of the step. */
const instructionOf = { draft: 'draft-main', revise: 'revise-main', 'record-transition': 'record-transition', 'record-decision': 'record-gate-decision', record: 'record-event', 'update-kanban': 'update-kanban' };

const rows = slugs.map((slug) => {
  const source = files.get(slug) ?? fail(slug, 'no workflow file');
  const workflow = yaml.load(readFileSync(source.path, 'utf8'));
  const where = `${source.layer}/${slug}`;
  if (workflow.slug !== slug) fail(where, `slug ${workflow.slug}`);
  if (!same(workflow.instructions, ['workflow-selection-handling', 'step-resolution-handling', 'no-next-step-handling', 'reports-handling', `${workflow.orchestrator}-catalog`])) fail(where, `orchestrator instructions ${workflow.instructions}`);
  for (const step of workflow.steps) {
    const kind = step.slug.startsWith('challenge-') ? 'challenge' : step.slug;
    const own = kind === 'challenge' ? 'challenge-main' : instructionOf[kind] ?? fail(where, `step ${step.slug}`);
    if (!same(step.instructions, ['step-contract', own, `${slug}-brief`])) fail(`${where}/${step.slug}`, `instructions ${step.instructions}`);
    if (step.skills !== step.actor) fail(`${where}/${step.slug}`, `skills ${step.skills}`);
  }
  const [first, ...rest] = workflow.steps;
  const kind = { draft: 'loop', 'record-transition': 'transition', 'record-decision': 'gate', record: 'event' }[first.slug] ?? fail(where, `first step ${first.slug}`);
  const challenges = rest.filter((step) => step.slug.startsWith('challenge-'));
  const revise = rest.find((step) => step.slug === 'revise');
  const kanban = rest.find((step) => step.slug === 'update-kanban');
  if (rest.length !== challenges.length + (revise ? 1 : 0) + (kanban ? 1 : 0)) fail(where, `steps ${workflow.steps.map((step) => step.slug)}`);
  const authored = after(first).includes('owner-is-the-author');
  if (kind === 'loop') {
    if (!challenges.length || !revise || kanban) fail(where, 'a loop drafts, is challenged, then revised');
    for (const step of challenges) {
      if (step.slug !== `challenge-${step.actor}`) fail(`${where}/${step.slug}`, `actor ${step.actor}`);
      if (!same(before(step), [{ kind: 'precondition', slug: 'after-draft', step: 'draft' }])) fail(`${where}/${step.slug}`, 'preconditions');
      if (!same(after(step), ['packet-targets-the-drafted-artifact'])) fail(`${where}/${step.slug}`, `postconditions ${after(step)}`);
    }
    if (!same(before(revise), challenges.map((step) => ({ kind: 'precondition', slug: `after-${step.slug}`, step: step.slug })))) fail(`${where}/revise`, 'preconditions');
    if (!same(after(revise), ['revises-the-drafted-artifact', 'every-packet-is-answered', ...(authored ? ['owner-is-the-author'] : [])])) fail(`${where}/revise`, `postconditions ${after(revise)}`);
    if (revise.actor !== first.actor) fail(`${where}/revise`, 'the owner revises what it drafted');
  } else if (challenges.length || revise) fail(where, `a ${kind} has no challenge`);
  if (authored && after(first).at(-1) !== 'owner-is-the-author') fail(where, 'owner-is-the-author is the last postcondition of the first step');
  if (kanban) {
    if (kanban.actor !== workflow.orchestrator) fail(`${where}/update-kanban`, `actor ${kanban.actor}`);
    if (!same(before(kanban), [{ kind: 'precondition', slug: `after-${first.slug}`, step: first.slug }]) || after(kanban).length) fail(`${where}/update-kanban`, 'conditions');
    if (kanban.artifact !== 'kanban') fail(`${where}/update-kanban`, `artifact ${kanban.artifact}`);
  }
  if (before(first).some((condition) => condition.step)) fail(where, 'the first step follows no step');
  const row = {
    layer: source.layer,
    kind,
    orchestrator: workflow.orchestrator,
    owner: first.actor,
    artifact: first.artifact,
    experts: challenges.map((step) => step.actor),
    checks: after(first).filter((condition) => condition !== 'owner-is-the-author'),
    kanban: Boolean(kanban),
    starts: before(first).map((condition) => condition.slug),
    authored,
  };
  return `  '${slug}': { ${Object.entries(row).map(([key, value]) => `${key}: ${JSON.stringify(value).replace(/"/g, "'").replace(/','/g, "', '")}`).join(', ')} },`;
});

const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const head = readFileSync(target, 'utf8').split('export const safWorkflows')[0]
  .replace(/Generated on [^(]+ from saf-agentic-organization \(commit [0-9a-f]+\)/, `Generated on ${date} from saf-agentic-organization (commit ${commit})`);
writeFileSync(target, `${head}export const safWorkflows: Record<string, SafWorkflow> = {\n${rows.join('\n')}\n};\n`);
console.log(`${rows.length} workflows from saf-agentic-organization ${commit} → ${target}`);
