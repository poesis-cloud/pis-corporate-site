/**
 * /llms.txt — the entities and canonical pages of the site, for language models.
 *
 * Generated at build time so that every SAF fact comes from src/data/saf.ts and
 * cannot drift from what the pages state. A convenience, not a ranking lever.
 */
import type { APIRoute } from 'astro';
import { aiAssistants, claudeCodeHost, copilotHost, harness, installOneLiner, latestPreRelease, organization, preReleases, safLinks, verifiedOn } from '../data/saf.ts';
import { publishedCaseStudies } from '../data/case-studies.ts';
import { serviceName, serviceOrder, services } from '../data/services.ts';

/** The offers at the stages of a transformation, after the Discovery, which comes before them (2 December 2026). */
const stageOffers = serviceOrder.filter((key) => key !== 'discovery');

const site = 'https://poesis.cloud';
// The case studies, while one is published; without one, the register explains how a pilot is documented and stays out of
// the index (src/pages/knowledge/case-studies/index.astro), so it is not listed here either.
const cases = publishedCaseStudies.length
  ? `\n## Case studies\n\n- [Case studies](${site}/knowledge/case-studies/): organizations that run on SAF, each with its evidence\n${publishedCaseStudies.map((study) => `- [${study.title}](${site}/knowledge/case-studies/${study.slug}/): ${study.summary}`).join('\n')}\n`
  : '';

const body = `# Poesis

> Become an agentic organization with SAF, the open source agentic framework of Poesis: expertise, encoded and executed by AI, under your deterministic control. Poesis created SAF, the Systemic Agentic Framework, and publishes it as open source; it also offers to take each stage of an agentic transformation with its clients. In SAF, AI agents hold defined roles inside explicit workflows; inside a workflow, a harness checks each artifact edit against the agent's role and the artifact's schema, outside the model, and every workflow that drafts work ends with a person's decision.

Names that are easy to confuse:

- **Poesis** is the company. It created SAF and develops it in the open; beside its free community, it offers its ${services.discovery.name}, from a first call to a proposal, then sells an offer for each stage of an agentic transformation, on terms agreed in writing: ${stageOffers.map((key) => services[key].name).join(', ')}.
- **SAF (Systemic Agentic Framework)** is the open source framework Poesis created and develops in the open. It is not SAFe, the Scaled Agile Framework, which is a trademark of Scaled Agile, Inc.
- **${harness.name}** (\`${harness.technicalName}\`) is the deterministic engine: it resolves each workflow step, checks agent write grants and artifact schemas, and records what happened. It knows no methodology and no AI assistant (what the SAF documentation calls an agent host).
- **${organization.name}** (\`${organization.technicalName}\`) is a first ready-made agentic organization for scaled agile delivery, run by the harness.

Two activities, each for many profiles, done in one of two ways: with the community of SAF, the open source agentic framework (public issue trackers, documentation, contributions, no response-time commitment), or by Poesis, from a first call, its ${services.discovery.name}, then offers that take each stage of the transformation with the client: ${stageOffers.map((key) => services[key].name).join(', ')}.

- **Build agentic organizations**: declare the roles, workflows, rules and document contracts of an organization; the harness runs agents inside them.
- **Run agentic organizations**: every organization on SAF runs the same way: you state a need to an orchestrator, agents in declared roles take the steps, deliverables are checked, a person decides, and the shared agentic workspace remembers. Organizations are plugins; ready-made ones run SAFe, AI-Native SAFe and BMAD.

Read from the public repositories on ${verifiedOn}: both products are open source (latest releases: harness ${preReleases.harness.version}, organization ${preReleases.organization.version}, the most recent published ${latestPreRelease.publishedOn}) and run in ${aiAssistants}. They are plugins for an AI assistant, not a hosted service. Install in ${copilotHost.name}: \`${installOneLiner}\`; in ${claudeCodeHost.name}, from the same marketplace: ${site}/docs/saf/agentic-transformation/pilot/#install-it.

## Service

- [Agentic Transformation by Poesis](${site}/agentic-transformation/): what Poesis offers: its [${services.discovery.name}](${site}${services.discovery.href}), from a first call to a proposal, then an offer for each stage of an agentic transformation, on terms agreed in writing: ${stageOffers.map((key) => `[${services[key].name}](${site}${services[key].href})`).join(', ')}; the method of SAF at each scope, design, then build, integrate and run, and who does what
- [The agentic transformation, in the documentation](${site}/docs/saf/agentic-transformation/): how an organization becomes agentic with SAF, whoever leads it: four stages over time, a discovery, a design, as the situation needs, a pilot on one scope, then scale, a page each; after the discovery, the design or the pilot, depending on its situation; at each scope the lifecycle of its agentic organization, build, integrate, run; each stage with the community, free, or by Poesis
- [A first pilot](${site}/agentic-transformation/pilot/): the Pilot of Agentic Transformation by Poesis, the stage that proves a transformation on one scope, and the form to start one; how a pilot is judged, and how Poesis documents its pilots
- [Contact](${site}/contact/): how to reach Poesis

## SAF

- [The grounding](${site}/#grounding): SAF builds and runs Poesis: Poesis teams run its portfolio, products and delivery on SAF, and develop SAF itself that way; the organization it runs, the platform it builds and what it delivers, in figures
- [The paths](${site}/#get-started): the path of a visitor, chosen from where their organization starts, in three situations, each entering the path of its transformation at a stage: adopt a ready-made agentic organization as it is, at the pilot, or generate a new one, at its design, from its explicit definition (written down) or its implicit definition (how people really work). Each can be taken with the free and open source Poesis agentic framework and community, or by Poesis, whose offers take each stage of its transformation: design (recommended in C, not needed in A), a pilot, scaling, support
- [Discovery](${site}/docs/saf/agentic-transformation/discovery/): the first stage of the path, the same in every situation: needs, context and objectives; one scope, its value and its feasibility; the success criteria of its pilot; then a design or a pilot
- [Design](${site}/docs/saf/agentic-transformation/design/): the second stage, where situations C and B go after the discovery: map how the scope really works, and write it down as it is, imperfect or not
- [Pilot](${site}/docs/saf/agentic-transformation/pilot/): the third stage, where situation A goes after the discovery: one scope through build, integrate and run, judged against the criteria of the discovery; the quickstart: install a ready-made agentic organization, initialise its workspace, run a first workflow
- [Scale](${site}/docs/saf/agentic-transformation/scale/): the fourth stage: scope after scope, each from where its situation enters the path, while the organization develops itself from its runs; support while it runs
- [The lifecycle of an agentic organization](${site}/docs/saf/agentic-organization-lifecycle/): build, integrate and run, at each scope, with the organization manager, a page each
- [Build an agentic organization](${site}/docs/saf/agentic-organization-lifecycle/build/): generate, validate, test, package and publish an organization with the organization manager
- [Integrate an agentic organization](${site}/docs/saf/agentic-organization-lifecycle/integrate/): register the context tools of its workspace, rate its intelligence models, test
- [Run an agentic organization](${site}/docs/saf/agentic-organization-lifecycle/run/): run its workflows, observe them, and feed what the runs show back into its build
- [Running workflows](${site}${safLinks.usage}): run the workflows of an organization, whatever situation it started from: a need, the steps, the checks, the decision, the memory; getting help
- [SAF documentation](${site}${safLinks.docs}): the agentic transformation, the lifecycle of an organization (build, integrate, run) and the products
- [${harness.technicalName}](${harness.repository}): source code and specification of the harness
- [${organization.technicalName}](${organization.repository}): source code of the organization
${cases}
## Knowledge

- [Knowledge Catalog](${site}/knowledge/): every resource (platform, solutions, products, roadmaps, use cases, capabilities, features, qualities, ${publishedCaseStudies.length ? 'case studies, ' : ''}comparisons), to search and narrow by type, solution and status
- [Platform overview](${site}/knowledge/platform/): the Organizational Intelligence Platform and the delivery status of its parts

## Insights

- [Insights](${site}/insights/): the articles of Poesis, research notes on the premises behind SAF and what follows from them, the latest first ([feed](${site}/insights/feed.xml))
- [The thesis](${site}/insights/thesis/): the argument behind the company, each research note with what it establishes

## Company

- [About Poesis](${site}/about/): vision, origin of the method, team
`;

export const GET: APIRoute = () => new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
