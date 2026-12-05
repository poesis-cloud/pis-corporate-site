/**
 * Site-structure tests for the SAF-centred conversion site.
 *
 * They hold three lines that the redesign must not cross:
 *   1. the Knowledge corpus is byte-identical to what `main` published, or to its recorded revision;
 *   2. every address `main` served still resolves;
 *   3. the conversion pages say only what src/data/saf.ts can source.
 *
 * Checks of the built output run with CHECK_BUILT_SITE=1 after `npm run build`.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { parse, parseFragment } from 'parse5';
import { developerCta, headerCta, siteNavigation, navigationCta, footerNavigation, homeSections } from '../src/data/site-navigation.ts';
import { defaultDomain, organizationDomainGroups, organizationDomains } from '../src/data/organization-domains.ts';
import { organizations as runnableOrganizations } from '../src/data/organizations.ts';
import { archivePaths, archivePrefixes, defaultKnowledge, knowledgeContext, knowledgePrefixes, namesSolution, platformOverviewPath, solutionPageInsights, thesisPath } from '../src/data/knowledge.ts';
import { knowledgeTrail, knowledgeTypeLabels, knowledgeTypes } from '../src/data/knowledge-catalog.ts';
import { agents as mirrorAgents, appear as mirrorAppear, columns as mirrorColumns, people as mirrorPeople } from '../src/data/peer-mirror.ts';
import { artifactKinds, builds as groundingBuilds, challengedWorkflows, codeAndTests, countedSolutions, delivery as groundingDelivery, featureRefinementExperts, grantsByAction, instructionsByLevel, publicRepositories, repositories as groundingRepositories, runs as groundingRuns, skills as groundingSkills, spelled, storiesADay, storyGates, withAiRange, workflowsByLevel } from '../src/data/grounding.ts';
import { insightsTrail } from '../src/data/insights.ts';
import { currentPath, forwardedPrefixes, milestonesPath } from '../src/data/addresses.ts';
import { showsTargetAsDone } from '../src/data/target.ts';
import { actorHref, painHref, poesisUsage, useCases, useCasesForSolution, usageValues, valueHasPage, valueHref } from '../src/data/usage.ts';
import { safFullName, aiAssistants, prerequisites, cliVersionNote, claudeCodeFirstRunCommand, claudeCodeInstallCommands, claudeCodePreviewSettings, firstRunCommand, harness, installCommands, installOneLiner, knownLimits, latestPreRelease, marketplace, maturity, maturityLabel, orchestrators, organization, organizationCatalog, preReleases, safLinks, safProducts, claudeCodeHost, copilotHost, supportedHosts, verifiedOn } from '../src/data/saf.ts';
import { agentName, artifactOf, domainOpening, followOf, layers, linesOf, loopSteps, nextOf, openingProfile, orchestratorOf, profiles, scenes, transitionSteps, workflowName } from '../src/data/agent-sessions.ts';
import { feedbackHtml, panelHtml, sidebarHtml, stepsHtml } from '../src/scripts/agent-transcript.ts';
import { safWorkflows } from '../src/data/saf-workflows.ts';
import { homeFaq, pilotFaq, faqLd } from '../src/data/faq.ts';
import { caseStudies, fictionalNotice, illustrativeExample, publicationChecklist, publishedCaseStudies, shownExample, validateCaseStudies } from '../src/data/case-studies.ts';
import { briefMailto, buildPayload, composeBrief, contactFields, describeSlot, interestOptions, interpretResponse, MAILTO_LIMIT, slotLines, slotTimes } from '../src/scripts/contact-brief.ts';
import { INTERESTS, LIMITS } from '../contact-endpoint/handler.mjs';
import { methodSteps } from '../src/data/method.ts';
import { definitions, entryOf, moves, situations, situationAt, poesisOn, whoCanTake } from '../src/data/situations.ts';
import { phases as lifecyclePhases, serviceName, serviceOrder, services, stages } from '../src/data/services.ts';
import { organizations } from '../src/data/organizations.ts';
import { allChannels, channels, contact, contactEmail, contactTransport, supportEmail } from '../src/data/site.ts';
import { slogan } from '../src/data/slogan.ts';
import { outcomeSuits } from '../src/data/outcomes.ts';
import { brandIcons } from '../src/data/brand-icons.ts';
import { CLAUSE_URL, platformSolutions, solutionHref } from '../src/data/poesis-platform.ts';
import { docsRedirects } from '../src/data/docs-redirects.ts';
import { alternatives } from '../src/data/alternatives.ts';

/**
 * Decisions of Clément Cazaud, 22–25 November 2026, which take over those of the team of
 * 22 November. SAF has two sides, named as activities and never as audiences: Build agentic organizations, Run
 * agentic organizations. The hero states the offer with the category a buyer searches for, then the Poesis agentic
 * framework that enables and powers it (26 November); Clément Cazaud's sentence about the seed is a
 * quotation under the picture, with no weight as a heading. Changing these words is a decision
 * for Poesis, not for a refactor. The offer kept one name, Agentic Transformation, until 2 December 2026: three offers
 * since, a pilot, an agentic transformation and premium support (src/data/services.ts), the open source community being
 * no offer of Poesis.
 */
/** The page of the agentic transformation (2 December 2026): it was /services/ for a day. */
const SERVICES_PAGE = '/agentic-transformation/';
/**
 * The hero (Clément Cazaud, 28 November 2026, reviewing the merge with the CRO's notes of the day before): "Become",
 * not "Build", since Poesis builds it with its clients; no second line; the CRO's eyebrow over it; his three sentences.
 * The outcome says what your operations become, in the words of the title of The concerns, and its eight qualities are
 * the eight classes of the concerns, in their order (Clément Cazaud, 2 December 2026: "your operations become AI
 * industrial grade… be rigorous on the coherence between the hero and The concerns").
 */
const HERO_EYEBROW = 'SAF: the open source agentic framework by Poesis';
const HERO_TITLE = 'Become an agentic organization.';
const HERO_ACCENT = 'agentic organization';
/** A sentence of the hero without the label that opens it (Build, Run, Outcome). */
const withoutPhase = (said) => said.replace(/(^| )(Build|Run|Outcome) (?=[A-Z])/g, '$1');
const HERO_LEAD = 'SAF encodes your expertise into agentic organizations, built on proven methods and fitted to your organization, its context and capabilities. It then runs your agentic organizations within your rules toward your objectives, through the popular AI assistants your teams already use. As a result, your operations become industrial-grade AI operations: more productive, cost-efficient and of higher quality, yet secure, supervised, regulated, governed and sovereign.';
/** The description of the seed, without a signature, on the Build page next to the organization's mirror. */
const HERO_QUOTE = 'Easily and rapidly generate a seed of an agentic organization that mirrors yours. Plant it, and watch it produce and evolve.';
/**
 * One commercial call on every page (Clément Cazaud, 27 November 2026): "Start a pilot", which leads to the page of
 * the first pilot and its form. It may become "Become a founding partner" once that programme is decided
 * (poesis/strategy/founding-partners.md); until then, nothing on the site announces it.
 */
const CONTACT_ACTION = 'Start a pilot';
/** The page of the pilot, under the agentic transformation since 2 December 2026 (/pilot/ forwards there). */
const CONTACT_PAGE = '/agentic-transformation/pilot/';
/** The page of the Discovery, the first offer, from a first call to a proposal (the same night: the pre-sale of Poesis,
 * offered as a service, with its page under the agentic transformation). */
const DISCOVERY_PAGE = '/agentic-transformation/discovery/';
/** The pages of the other offers of Poesis, beside it (the same day: a page for each offer). */
const OFFER_PAGES = [DISCOVERY_PAGE, '/agentic-transformation/design/', '/agentic-transformation/scaling/', '/agentic-transformation/support/'];
const DEVELOPER_ACTION = 'Build with SAF';

const here = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(here(path), 'utf8');
const builtTest = (name, run) => test(name, { skip: process.env.CHECK_BUILT_SITE !== '1' }, run);

const attr = (node, name) => node?.attrs?.find((attribute) => attribute.name === name)?.value;
const hasAttr = (node, name) => attr(node, name) !== undefined;
const elements = (node, predicate) => [...(predicate(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => elements(child, predicate))];
const text = (node) => (node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join(''));
const clean = (value) => value.replace(/\s+/g, ' ').trim();
/** The element right after this one, among its parent's elements. */
const after = (node) => { const siblings = node.parentNode.childNodes.filter((child) => child.tagName); return siblings[siblings.indexOf(node) + 1]; };
const hasClass = (node, name) => attr(node, 'class')?.split(/\s+/).includes(name) ?? false;
const first = (node, tag) => elements(node, (candidate) => candidate.tagName === tag)[0];
/** The group of the menu of the documentation led by a page: its link, then the links of its pages. */
const docsGroup = (main, href) => elements(main, (node) => node.tagName === 'li' && hasClass(node, 'docs-nav__group') && attr(first(node, 'a'), 'href') === href)[0];

const documents = new Map();
/** The built file of an address: a page, or a file named with its extension, such as the feed of Insights. */
const distFile = (pathname) => (/\.[a-z0-9]+$/i.test(pathname) ? `../dist${pathname}` : `../dist${pathname.replace(/\/$/, '')}/index.html`);
const built = (pathname) => {
  if (!documents.has(pathname)) documents.set(pathname, parse(read(distFile(pathname))));
  return documents.get(pathname);
};
const mainOf = (document) => first(document, 'main');

/** The pages that sell or explain the offer, all indexable. */
const conversionPages = ['/', SERVICES_PAGE, CONTACT_PAGE, ...OFFER_PAGES, '/about/', '/contact/'];
/** The pages of the stages of the path, in the SAF documentation, one leading to the next (Clément Cazaud, the night of
 * 2 December 2026: the paths became situations, each entering the one path at one of its stages). Since 3 December
 * 2026 a Discovery first, and the four stages the pages of the page of the transformation (Clément Cazaud: "the 3 phases
 * should be children of agentic transformation page. And we miss a discovery phase"). */
const stageRoutes = ['/docs/saf/agentic-transformation/discovery/', '/docs/saf/agentic-transformation/design/', '/docs/saf/agentic-transformation/pilot/', '/docs/saf/agentic-transformation/scale/'];
/** The former pages of the paths, in the SAF documentation from 29 November to 2 December 2026 (they were
 * /path-a-install-ready-made/ and the like). */
const formerPathRoutes = ['/docs/saf/path-a-adopt-ready-made/', '/docs/saf/path-b-generate-from-explicit-definition/', '/docs/saf/path-c-generate-from-implicit-definition/'];
/** The pages that end with the contact form, or are it. The home and services pages send to the page of the pilot instead. */
const formPages = [CONTACT_PAGE, ...OFFER_PAGES, '/contact/'];
const noteFiles = () => readdirSync(here('../src/content/insights/')).filter((file) => file.endsWith('.md'));

// ---- 1. the Knowledge corpus is untouched -------------------------------------------------

test('Knowledge content and catalog data are byte-identical to the published baseline, or to its recorded revision', () => {
  const manifest = JSON.parse(read('./fixtures/knowledge-manifest.json'));
  const entries = Object.entries(manifest.files);
  assert.equal(entries.length, 34);
  assert.equal(entries.filter(([path]) => path.startsWith('src/content/insights/')).length, 18);
  // A file revised or added by Poesis after the baseline is recorded with its revision, never silently: on 27 November
  // 2026, a SAF product dropped; on 29 November, the roadmaps as a resource of the catalog and "The THINK bottleneck",
  // a note made of the words and the diagrams the platform overview carried (Clément Cazaud); the same day the services
  // were deleted, and the files that held them left the corpus, recorded as removed; on 1 December, the titles of the
  // founders who sign the notes; on 2 December, the products of SAF aligned with its documentation (Clément Cazaud: the
  // Agentic Workspace no longer a product, the SAF Agentic Organization Manager a new one); on 4 December, how the harness
  // selects a model, by capability, the cheaper only between equals (Clément Cazaud, on the answer about AI costs); that
  // evening, the texts of the catalog, six insights and the comparisons said as done ("act as if it were done", then
  // "yes, everywhere").
  assert.deepEqual(manifest.revisions.map((revision) => revision.date), ['2026-11-27', '2026-11-29', '2026-12-01', '2026-12-02', '2026-12-04', '2026-12-04']);
  for (const revision of manifest.revisions) assert.deepEqual(revision.files.filter((path) => !(path in manifest.files)), [], revision.date);
  for (const revision of manifest.revisions) for (const path of revision.removed ?? []) {
    assert.ok(!(path in manifest.files), path);
    assert.ok(!existsSync(here(`../${path}`)), `${path} is recorded as removed`);
  }
  for (const [path, expected] of entries) {
    const revision = [...manifest.revisions].reverse().find((entry) => entry.files.includes(path));
    const recorded = revision ? `its revision of ${revision.date}` : manifest.base.slice(0, 7);
    assert.equal(createHash('sha256').update(readFileSync(here(`../${path}`))).digest('hex'), expected, `${path} differs from ${recorded}`);
  }
  // Nothing was added to the corpus without being recorded: no rewritten or generated article.
  assert.deepEqual(noteFiles().filter((file) => !(`src/content/insights/${file}` in manifest.files)), []);
  assert.equal(noteFiles().length, 18);
  // Three data modules changed, and only in how they derive a route: the menu, and two helpers that pointed at the
  // former homepage (a third, of the services, was deleted with them). They are listed, not hashed.
  assert.deepEqual(manifest.rerouted, ['src/data/poesis-platform.ts', 'src/data/site-navigation.ts', 'src/data/usage.ts']);
});

test('on a preview served under a prefix, the links of a page keep it; on poesis.cloud nothing changes', () => {
  // Clément Cazaud, 2 December 2026: navigating the documentation of a preview mixed in pages of an older preview of the
  // same repository, reached when a browser sent no Referer and the cookie named the last preview opened.
  const layout = read('../src/layouts/BaseLayout.astro');
  for (const part of ["var route = document.body.getAttribute('data-path') || '';", 'if (!route || route === here || here.slice(-route.length) !== route) return;', "document.querySelectorAll('a[href^=\"/\"]').forEach(function (link) { fix(link, 'href'); });", "event.target.closest('a[href^=\"/\"]')"]) assert.ok(layout.includes(part), part);
  assert.ok(layout.includes('data-path={Astro.url.pathname}'));
});

test('Knowledge routes are classified without ambiguity', () => {
  // Every resource of Knowledge is under /knowledge/, a product under its solution (Clément Cazaud, 29 November 2026).
  for (const path of ['/knowledge/', '/knowledge/platform/', '/knowledge/actors/delivery-agent/', '/knowledge/solutions/saf/', '/knowledge/solutions/saf/agentic-harness/', '/knowledge/use-cases/read-governance-model/', '/knowledge/comparisons/leanix/', '/knowledge/case-studies/']) {
    assert.deepEqual(knowledgeContext(path), { inKnowledge: true, archive: false, isHub: path === '/knowledge/' }, path);
  }
  assert.deepEqual([...knowledgePrefixes], ['/knowledge']);
  // Insights, the articles, are a section of their own, out of Knowledge (the same day).
  for (const path of ['/insights/', '/insights/agentic-safe/', '/insights/thesis/']) assert.equal(knowledgeContext(path).inKnowledge, false, path);
  // The Knowledge Catalog is the one hub; the Knowledge of a solution is the catalog narrowed to it (29 November 2026).
  assert.equal(knowledgeContext('/knowledge/saf/').isHub, false);
  for (const path of ['/knowledge/archive/llm-vendor-value-proposal', '/knowledge/archive/llm-vendor-value-proposal/']) assert.equal(knowledgeContext(path).archive, true, path);
  // The services are deleted (29 November 2026): their former addresses are no archived Knowledge page.
  assert.deepEqual([...archivePaths], []);
  assert.deepEqual([...archivePrefixes], ['/knowledge/archive']);
  for (const path of ['/services/pilot', '/services/oip-saas/', '/catalog/services']) assert.equal(knowledgeContext(path).archive, false, path);
  // The views of the catalog folded into the Knowledge Catalog (29 November 2026): their addresses only forward.
  for (const path of ['/catalog/usage', '/catalog/pains/', '/solutions/saf', '/usage/read-governance-model', '/it/alternatives/leanix/', '/partnerships/llm-vendor-value-proposal']) assert.equal(knowledgeContext(path).inKnowledge, false, path);
  for (const path of conversionPages) assert.equal(knowledgeContext(path).inKnowledge, false, path);
  // A prefix never swallows a sibling: /italy is not /it/, /servicesx is not /services.
  assert.equal(knowledgeContext('/italy/').inKnowledge, false);
  assert.equal(knowledgeContext('/servicesx').inKnowledge, false);
  for (const prefix of archivePrefixes) assert.ok(knowledgePrefixes.some((root) => prefix.startsWith(`${root}/`)));
  assert.equal(platformOverviewPath, '/knowledge/platform/');
  assert.equal(thesisPath, '/insights/thesis/');
});

// ---- 2. what the site may claim about SAF ---------------------------------------------------

test('SAF facts keep their alpha status, verified host and preview-channel install', () => {
  assert.equal(maturityLabel, 'Alpha preview');
  // The two products are released separately: each carries its own pre-release, and the latest of the two dates the state.
  for (const release of [preReleases.harness, preReleases.organization]) {
    assert.match(release.version, /^\d+\.\d+\.\d+-alpha\.\d+$/);
    assert.equal(release.tag, `v${release.version}`);
    assert.ok(verifiedOn >= release.publishedOn);
  }
  assert.ok([preReleases.harness, preReleases.organization].includes(latestPreRelease));
  assert.ok(latestPreRelease.publishedOn >= preReleases.harness.publishedOn && latestPreRelease.publishedOn >= preReleases.organization.publishedOn);
  assert.match(verifiedOn, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(verifiedOn >= latestPreRelease.publishedOn);
  assert.deepEqual(installCommands, [
    'copilot plugin marketplace add poesis-cloud/saf-marketplace#preview',
    'copilot plugin install poesis-saf-agentic-harness@poesis-saf-preview',
    'copilot plugin install poesis-saf-agentic-organization@poesis-saf-preview',
  ]);
  assert.notEqual(marketplace.preview.id, marketplace.stable.id);
  // Published, implemented, in progress and planned are kept apart, and none of them oversells.
  for (const list of [maturity.published, maturity.implemented, maturity.partial, maturity.planned, knownLimits]) {
    assert.ok(list.length);
    assert.doesNotMatch(list.join(' '), /production-ready|enterprise-ready|general availability|Cursor/i);
  }
  assert.ok(maturity.planned.some((item) => item.startsWith('Authenticated human approval')));
  assert.ok(maturity.planned.some((item) => /stable channel/.test(item)));
  assert.ok(maturity.published.some((item) => item.includes(preReleases.harness.version) && item.includes(preReleases.organization.version) && item.includes('preview channel')));
  // The human gate: the decision is recorded, and nobody claims that the person is authenticated.
  assert.ok(maturity.planned.some((item) => /recorded as a committed artifact; who decided is not yet authenticated/.test(item)));
  assert.ok(organizationCatalog.startsWith(`${organization.repository}/blob/main/`));
  // The SAF documentation is on this site, under /docs/saf/ (Clément Cazaud, 29 November 2026).
  assert.ok(safLinks.limitations.startsWith('/docs/saf/'));
  assert.match(cliVersionNote, /current version of the Copilot CLI/);
  // Claude Code beside GitHub Copilot since 4 December 2026 (harness 1.0.0-alpha.4, organization 1.0.0-alpha.5).
  assert.deepEqual(supportedHosts.map((host) => host.name), ['GitHub Copilot', 'Claude Code']);
  assert.deepEqual(supportedHosts, [copilotHost, claudeCodeHost]);
  assert.ok(maturity.planned.includes('AI assistants other than GitHub Copilot and Claude Code: none is supported'));
  assert.deepEqual(safProducts, [harness, organization]);
  for (const product of safProducts) {
    // No licence is named while the licence files of the repositories differ from the licence they declare: the pages link to the file.
    assert.equal('license' in product, false);
    assert.equal(product.licenceFile, `${product.repository}/blob/main/LICENSE`);
    // No count of agents, skills or workflows: the numbers changed between two pre-releases.
    assert.doesNotMatch([product.summary, ...product.provides].join(' '), /\b(\d+|two|three|four|five|six|seven|eight|nine|ten|fourteen|twenty-five)\s+(agents|skills|workflows|orchestrators)\b/i);
    for (const link of [product.repository, product.releases, product.contributing, product.issues]) assert.ok(link.startsWith(`https://github.com/poesis-cloud/${product.technicalName}`), link);
    assert.ok(product.docs.startsWith('/docs/saf/'));
    // The marketing name never carries the SAFe mark; the technical name stays exact.
    assert.doesNotMatch(product.name, /SAFe/);
    assert.doesNotMatch([product.summary, product.audience, ...product.provides].join(' '), /SAFe|production-ready|enterprise-ready|\bGA\b|general availability/i);
  }
});

test('FAQ covers the questions buyers and developers ask, and structured data repeats it word for word', () => {
  // The home page answers SAF first, as the page is (Clément Cazaud, 29 November 2026: simple, helpful, pertinent): what
  // SAF and the category are, in words a search engine or a language model can quote, how SAF differs, where it runs,
  // how ready and open it is; then a decision-maker's questions; who makes it last.
  assert.deepEqual(homeFaq.map((item) => item.question), [
    'What is SAF?',
    'What is an agentic organization?',
    'How is SAF different from other agentic frameworks?',
    'Can I use SAF with my existing AI tools?',
    'Is SAF production-ready?',
    'Is SAF open source?',
    'Where should we start?',
    'What changes for our people?',
    'How are risks and compliance handled?',
    'Can SAF help reduce AI costs?',
    'What does the first pilot involve?',
    'What is Poesis?',
  ]);
  // Poesis created SAF, and develops it in the open: it is said nowhere to make it, which would slight its open source
  // contributors (Clément Cazaud, 2 December 2026).
  assert.ok(homeFaq.find((item) => item.question === 'What is Poesis?').answer[0].startsWith('The company that created SAF, and develops it in the open.'));
  // The cost of AI is answered with what SAF does, and no figure until one is measured; the tools, with every AI
  // assistant, each through its adapter (Clément Cazaud, 4 December 2026: the target of the roadmaps said as done,
  // "yes, everywhere").
  const costs = homeFaq.find((item) => item.question === 'Can SAF help reduce AI costs?').answer.join(' ');
  assert.match(costs, /Poesis publishes no figure until it has measured one\.$/);
  assert.doesNotMatch(costs, /\d/);
  const tools = homeFaq.find((item) => item.question === 'Can I use SAF with my existing AI tools?').answer.join(' ');
  assert.ok(tools.includes(copilotHost.name) && tools.includes(claudeCodeHost.name) && tools.includes('the other AI assistants'));
  assert.doesNotMatch(tools, /\byet\b|\bnext\b|planned|today/i);
  assert.ok(homeFaq.find((item) => item.question === 'What is SAF?').answer.join(' ').includes(safFullName));
  // Risks are answered with what SAF does, and never as a claim of conformity.
  const risks = homeFaq.find((item) => item.question === 'How are risks and compliance handled?').answer.join(' ');
  assert.match(risks, /It is not a claim of conformity\.$/);
  assert.doesNotMatch(risks, /\b(compliant|certified|conforms? to)\b/i);
  for (const set of [homeFaq, pilotFaq]) {
    const ld = faqLd(set);
    assert.equal(ld['@type'], 'FAQPage');
    assert.deepEqual(ld.mainEntity.map((entry) => entry.name), set.map((item) => item.question));
    for (const [index, entry] of ld.mainEntity.entries()) assert.equal(entry.acceptedAnswer.text, set[index].answer.join(' '));
  }
  // One journey, told the same way everywhere: four stages of the seed, each saying who does the work.
  // The method of SAF (Clément Cazaud, 2 December 2026): a design, then the three phases the organization manager carries;
  // until that day, Mirror, Generate, Plant and Evolve.
  assert.deepEqual(methodSteps.map((step) => step.title), ['Design', 'Build', 'Integrate', 'Run']);
  for (const step of methodSteps) for (const key of ['summary', 'what', 'who', 'saf', 'result', 'decision', 'phase']) assert.ok(step[key].trim(), `${step.title}: ${key}`);
  // What carries each step in SAF: no command for the design, the commands of the organization manager for the others, as
  // the documentation of the lifecycle names them.
  assert.deepEqual(methodSteps.map((step) => step.phase), ['No command: the work of people', 'saf build: generate, validate, test, package, publish', 'saf integrate: contextualize, cognify, test', 'saf run: observe, feedback']);
  // Each step says what the roadmap defines as done, and nothing of the alpha (Clément Cazaud, 4 December 2026: "act as
  // if it were done", then "yes, everywhere").
  for (const step of methodSteps) assert.doesNotMatch(`${step.phase} ${step.saf}`, /\byet\b|alpha|as the roadmap of SAF defines/i, step.title);
  for (const step of methodSteps.slice(1)) assert.match(step.saf, /commands of the organization manager/, step.title);
  // No duration, price or result is promised by the method.
  const promise = /\d+\s*(?:weeks?|days?|months?)\b|\d+\s*%|\b\d+x\b|\bROI\b|guarantee/i;
  assert.doesNotMatch(JSON.stringify(methodSteps), promise);
  // The guard itself: it catches a figure, and does not trip on ordinary words.
  for (const text of ['cuts lead time by 30% in the pilot', 'done in 6 weeks', 'a 3x gain', 'a clear ROI', 'we guarantee it']) assert.match(text, promise, text);
  for (const text of ['an android app', 'four stages', 'the first three steps']) assert.doesNotMatch(text, promise, text);
  // Three offers, in the order of the lifecycle of an organization (Clément Cazaud, 2 December 2026): no price, no
  // duration and no result, each agreed in writing. The community is no level of them (the same day).
  // Two dimensions, named apart and said of anyone who leads a transformation (Clément Cazaud, 2 December 2026): the
  // stages over time and scope, Design, Pilot, Scale; the phases of the lifecycle at each scope, Build, Integrate, Run.
  // A Discovery first since 3 December 2026 (Clément Cazaud: "we miss a discovery phase").
  assert.deepEqual(stages.map((stage) => [stage.key, stage.name]), [['discovery', 'Discovery'], ['design', 'Design'], ['pilot', 'Pilot'], ['scale', 'Scale']]);
  assert.deepEqual(lifecyclePhases.map((phase) => [phase.key, phase.name, phase.docs]), [['build', 'Build', '/docs/saf/agentic-organization-lifecycle/build/'], ['integrate', 'Integrate', '/docs/saf/agentic-organization-lifecycle/integrate/'], ['run', 'Run', '/docs/saf/agentic-organization-lifecycle/run/']]);
  // An offer of Poesis at each stage, and support while the organization runs.
  // Named as their pages, in the footer and in the trail (the same day): the service carries "by Poesis".
  // The Discovery first, from a first call to a proposal, before any stage (the night of 2 December 2026: the pre-sale of
  // Poesis, offered as a service).
  assert.deepEqual(serviceOrder.map((key) => [key, services[key].name, services[key].covers]), [['discovery', 'Discovery', ['discovery']], ['design', 'Design', ['design']], ['pilot', 'Pilot', ['pilot']], ['scale', 'Scaling', ['scale']], ['support', 'Support', ['pilot', 'scale']]]);
  // Its steps as Brahim Ben Helal, the CRO, qualified them (the night of 2 December 2026), the demo an option before them;
  // the needs, the context, the objectives, the scope, the value and the feasibility are the Discovery's, no other offer's.
  assert.deepEqual(services.discovery.steps.map((step) => step.name), ['Discovery call', 'Qualified opportunity', 'Tailored proposal']);
  assert.match(services.discovery.steps[0].body, /needs.*context.*objectives/);
  assert.match(services.discovery.steps[1].body, /scope.*value.*feasibility/);
  assert.match(services.discovery.steps[2].body, /^A design or a pilot/);
  assert.equal(services.discovery.option.name, 'Demo');
  for (const key of serviceOrder.filter((key) => key !== 'discovery')) assert.doesNotMatch([services[key].promise, ...services[key].gives].join(' '), /\bneeds\b|\bobjectives\b|\bfeasibility\b|criteria, written|written first/i, key);
  assert.ok(serviceOrder.filter((key) => key !== 'discovery').every((key) => !services[key].steps), 'only the Discovery says its steps');
  // One service, named Agentic transformation, its three offers its phases (the same day).
  assert.equal(serviceName, 'Agentic Transformation by Poesis');
  assert.doesNotMatch(JSON.stringify(services), promise);
  assert.doesNotMatch(JSON.stringify(services), /€|\$|\bprice|per (month|year|seat)|\bfree\b/i);
  // Readiness is said as done, as the whole site says the target of the roadmaps (Clément Cazaud, 4 December 2026:
  // "act as if it were done", then "yes, everywhere"); until that evening it answered "Not yet", with the version.
  const readiness = homeFaq.find((item) => item.question === 'Is SAF production-ready?').answer.join(' ');
  assert.match(readiness, /^Yes\./);
  assert.doesNotMatch(readiness, /\byet\b|alpha|pre-release/i);
});

test('no case study is published without evidence, stated limits and clearance', () => {
  // Decision of Clément Cazaud, 23 November 2026: two cases, Poesis itself and a large French
  // company. The second stays a draft until the company has agreed in writing. The first was withdrawn on 2 December
  // 2026 ("remove this case study for now; delete the page completely"): a draft again, no case is published.
  assert.deepEqual(caseStudies.map((study) => [study.slug, study.status, study.kind]), [
    ['poesis-runs-poesis-on-saf', 'draft', 'operational-deployment'],
    ['architecture-practice-mirrored', 'draft', 'pilot'],
  ]);
  assert.deepEqual(publishedCaseStudies.map((study) => study.slug), []);
  for (const study of publishedCaseStudies) {
    assert.ok(study.evidence.length > 0 && study.evidence.every((item) => /^https:\/\//.test(item.href)), study.slug);
    assert.ok(study.limits.trim(), study.slug);
    assert.match(study.publicationClearance.clearedOn, /^\d{4}-\d{2}-\d{2}$/);
    // Nothing measured is claimed until it is measured: no figure without its method.
    for (const result of study.measuredResults) assert.ok(result.method.trim(), result.indicator);
    assert.doesNotMatch(JSON.stringify(study), /\d+\s*%|\b\d+x\b|guarantee/i);
  }
  // A draft names no client.
  for (const study of caseStudies.filter((item) => item.status === 'draft')) assert.doesNotMatch(study.context, /\b(SA|SAS|Group|Groupe)\b/);
  assert.ok(publicationChecklist.length >= 5);
  // Decision of the team, 22 November 2026: no fictional client on the site, even labelled as fiction.
  assert.equal(illustrativeExample, null);
  assert.equal(shownExample, null);
  for (const phrase of ['Fictional example.', 'does not exist', 'not a client of Poesis', 'nothing was measured']) assert.ok(fictionalNotice.includes(phrase), phrase);
  const record = {
    slug: 'sample', status: 'published', kind: 'pilot', title: 't', summary: 's', context: 'c', problem: 'p', scope: 's', method: 'm',
    agentsAndWorkflows: 'a', humanControls: 'h', period: 'p', evidence: [{ label: 'e', href: 'https://example.org' }],
    measuredResults: [{ indicator: 'i', value: 'v', method: 'measured' }], limits: 'l', learnings: 'l', nextStep: 'n',
    publicationClearance: { clearedBy: 'someone', clearedOn: '2026-01-01' },
  };
  assert.doesNotThrow(() => validateCaseStudies([record]));
  assert.throws(() => validateCaseStudies([{ ...record, publicationClearance: { clearedBy: '', clearedOn: '2026-01-01' } }]), /without clearance/);
  assert.throws(() => validateCaseStudies([{ ...record, evidence: [] }]), /without inspectable evidence/);
  assert.throws(() => validateCaseStudies([{ ...record, limits: ' ' }]), /without stated limits/);
  assert.throws(() => validateCaseStudies([{ ...record, measuredResults: [{ indicator: 'i', value: 'v', method: '' }] }]), /Unsourced result/);
  assert.throws(() => validateCaseStudies([record, record]), /Duplicate/);
  assert.doesNotThrow(() => validateCaseStudies([{ ...record, status: 'draft', evidence: [], limits: '' }]));
});

test('the site gives contact@poesis.cloud wherever a visitor writes to Poesis, support@poesis.cloud on the forms of the offers', () => {
  // Clément Cazaud, 5 December 2026: "intègre ... les adresses email suivantes: support@poesis.cloud,
  // contact@poesis.cloud. Intègre l'une ou l'autre selon si c'est le plus approprié". Each place that gave an address,
  // partner@poesis.cloud until then, is one to write to Poesis: the contact form and the structured data, the legal
  // notice, the privacy policy (updated that day), the licence of the site. Later that day, the forms of the offers of
  // services to support@ ("Les pages offres de service: support."; the evening: "Les cinq offres"), and no other place;
  // the page of the transformation with them, its form booking the Discovery. The Support offer's alone for a few hours.
  assert.equal(contactEmail, 'contact@poesis.cloud');
  assert.equal(supportEmail, 'support@poesis.cloud');
  assert.match(read('../src/components/ContactForm.astro'), /\nconst email = offer \? supportEmail : contactEmail;\n/);
  for (const file of ['../src/pages/legal/privacy.astro', '../src/pages/legal/mentions-legales.astro']) {
    const page = read(file);
    assert.match(page, /import \{[^}]*\bcontactEmail\b[^}]*\} from '\.\.\/\.\.\/data\/site\.ts';/, file);
    assert.doesNotMatch(page, /@poesis\.cloud/, file);
  }
  assert.ok(read('../src/pages/legal/privacy.astro').includes('Last updated: 2026-12-05.'));
  assert.ok(read('../LICENSE').includes('To request permission for any use of the Materials, contact:\n\n  Clément Cazaud\n  <contact@poesis.cloud>'));
});

test('a contact request becomes an email draft or a payload, within the bounds the receiver enforces', () => {
  const values = { name: 'Ada Lovelace', email: 'ada@example.org', company: '', goal: 'Our release process.', interest: '' };
  const brief = composeBrief(values);
  assert.ok(brief.startsWith('Message to Poesis'));
  assert.ok(brief.includes('Name: Ada Lovelace'));
  assert.ok(brief.includes('Our release process.'));
  assert.ok(!brief.includes('Organization'), 'empty optional fields are left out');
  assert.ok(!brief.includes('Topic'));
  // The optional choice is written in words, the way a reader of the email will see it.
  assert.ok(composeBrief({ ...values, interest: 'partnership' }).includes('Topic: A partnership'));
  assert.deepEqual(Object.entries(INTERESTS), interestOptions.map((option) => [option.value, option.label]));
  const { href, shortened } = briefMailto(contactEmail, values);
  assert.equal(shortened, false);
  assert.ok(href.startsWith(`mailto:${contactEmail}?subject=`));
  assert.ok(decodeURIComponent(href).includes('Our release process.'));
  const long = briefMailto(contactEmail, { ...values, goal: 'x'.repeat(2000) });
  assert.equal(long.shortened, true);
  assert.ok(long.href.length <= MAILTO_LIMIT);
  // Oversized short fields cannot push the link past the limit either.
  const oversized = briefMailto(contactEmail, { ...values, company: 'o'.repeat(3000), goal: 'x'.repeat(2000) });
  assert.equal(oversized.shortened, true);
  assert.ok(oversized.href.length <= MAILTO_LIMIT);
  // A hostile value stays inert text inside the link.
  const hostile = briefMailto(contactEmail, { ...values, name: 'a&bcc=evil@example.org\r\nBcc: evil@example.org' });
  assert.equal((hostile.href.match(/[?&]bcc=/gi) ?? []).length, 0);
  assert.equal(hostile.href.split('?').length, 2);
  assert.doesNotMatch(hostile.href, /[\r\n]/);

  // The form and the receiver agree on names and bounds.
  assert.deepEqual(contactFields.map((field) => field.key), ['interest', 'name', 'email', 'company', 'goal']);
  assert.deepEqual(contactFields.filter((field) => field.required).map((field) => field.key), ['name', 'email', 'goal']);
  for (const field of contactFields) assert.equal(field.maxLength, LIMITS[field.key], field.key);
  assert.deepEqual(buildPayload(values, { source: 'home', elapsedMs: 4321.6, trap: '' }), { ...values, source: 'home', elapsedMs: 4322, _gotcha: '' });

  // "Sent" means the receiver said so, and nothing else does.
  assert.deepEqual(interpretResponse(200, { ok: true }), { state: 'sent' });
  for (const [status, body] of [[200, null], [200, {}], [200, { ok: 'true' }], [204, null], [302, { ok: true }], [500, { ok: true }], [0, null]]) {
    assert.deepEqual(interpretResponse(status, body), { state: 'failed' }, `${status} ${JSON.stringify(body)}`);
  }
  assert.deepEqual(interpretResponse(429, { ok: false }), { state: 'throttled' });
  assert.deepEqual(interpretResponse(422, { ok: false, errors: { email: 'invalid', nonsense: 'x' } }), { state: 'invalid', fields: ['email'] });
  assert.deepEqual(interpretResponse(422, { ok: false, errors: {} }), { state: 'failed' });
  // Under plain Node there is no build environment: no receiver.
  assert.equal(contact, null);
});

test('the form posts only to a complete, safe configuration; anything else is no receiver or a failed build', () => {
  assert.equal(contactTransport({}), null);
  assert.equal(contactTransport({ PUBLIC_CONTACT_ENDPOINT: '  ', PUBLIC_CONTACT_PROCESSOR: '' }), null);
  assert.deepEqual(contactTransport({ PUBLIC_CONTACT_ENDPOINT: ' https://receiver.example/contact ', PUBLIC_CONTACT_PROCESSOR: ' Example Forms ' }), { endpoint: 'https://receiver.example/contact', processor: 'Example Forms' });
  // A local receiver is accepted for tests on this machine only.
  assert.ok(contactTransport({ PUBLIC_CONTACT_ENDPOINT: 'http://127.0.0.1:4601/contact', PUBLIC_CONTACT_PROCESSOR: 'local test receiver' }));
  // Half a configuration never ships: the privacy policy must be able to name who receives the request.
  assert.throws(() => contactTransport({ PUBLIC_CONTACT_ENDPOINT: 'https://receiver.example/contact' }), /PUBLIC_CONTACT_PROCESSOR/);
  assert.throws(() => contactTransport({ PUBLIC_CONTACT_PROCESSOR: 'Example Forms' }), /PUBLIC_CONTACT_ENDPOINT/);
  for (const endpoint of ['http://receiver.example/contact', 'ftp://receiver.example', 'receiver.example/contact', 'javascript:alert(1)', 'https://receiver.example/"onload="x', 'http://127.0.0.1.evil.example/contact']) {
    assert.throws(() => contactTransport({ PUBLIC_CONTACT_ENDPOINT: endpoint, PUBLIC_CONTACT_PROCESSOR: 'Example Forms' }), /https URL/, endpoint);
  }
});

test('menu, call to action, footer and legal links point at distinct, well-formed destinations', () => {
  const internal = [...siteNavigation, navigationCta, ...footerNavigation.flatMap((group) => group.items)].filter((item) => !item.external);
  for (const item of internal) assert.match(item.href, /^\//, item.href);
  // Services first (Clément Cazaud, 2 December 2026: one link, to the page of the Agentic Transformation by Poesis),
  // then Docs, then Knowledge (29 November 2026: Docs before Knowledge), then Insights, the articles, right after
  // Knowledge (the same day), then the call to contribute. No parent "Agentic transformations" in the menu any more, no
  // Run page, and the case studies belong to Knowledge. Since 3 December 2026 Services has pages of its own, in a panel
  // under it: its page, then its offers in the order of the transformation, each with a line, the same pages as the
  // column Services of the footer.
  assert.deepEqual(siteNavigation.map((item) => [item.label, item.href, (item.children ?? []).length]), [
    ['Services', '/agentic-transformation/', 6],
    ['Docs', '/docs/saf/', 0],
    ['Knowledge', '/knowledge/?solution=saf', 0],
    ['Insights', '/insights/', 0],
    ['Contribute', '/#open-source', 0],
  ]);
  const servicesMenu = siteNavigation[0].children;
  assert.deepEqual(servicesMenu.map((item) => [item.label, item.href]), [['Agentic Transformation by Poesis', '/agentic-transformation/'], ...serviceOrder.map((key) => [services[key].name, services[key].href])]);
  assert.deepEqual(servicesMenu.slice(1).map((item) => item.description), serviceOrder.map((key) => services[key].promise));
  assert.ok(servicesMenu.every((item) => item.description));
  assert.deepEqual(footerNavigation.find((group) => group.label === 'Services').items.map((item) => item.href), servicesMenu.map((item) => item.href));
  assert.deepEqual(siteNavigation.filter((item) => item.cta).map((item) => item.href), ['/#open-source']);
  // The paths are out of the menu (29 November 2026): reached from "Get started".
  assert.equal(siteNavigation.filter((item) => item.href.startsWith('/path-')).length, 0);
  assert.ok(siteNavigation.every((item) => !('column' in item)));
  // The footer (Clément Cazaud, 29 November 2026): four columns, from left to right, SAF, Legal, Privacy, Company; five
  // since 2 December 2026, Services right after SAF; eight the same night, Docs, Knowledge and Insights after Services,
  // the other items of the menu. Seven since 3 December 2026: the legal notice moved to Company, the column Legal gone
  // with its link to the intellectual property (Clément Cazaud).
  assert.deepEqual(footerNavigation.map((group) => group.label), ['SAF', 'Services', 'Docs', 'Knowledge', 'Insights', 'Privacy', 'Company']);
  const footerOf = (label) => footerNavigation.find((group) => group.label === label).items.map((item) => [item.label, item.href]);
  // SAF: each section of the home page by its eyebrow, not its title, under the column named SAF (29 November 2026);
  // the hero no more, the top of the home page (Clément Cazaud, 3 December 2026: "in SAF, remove the first link").
  assert.deepEqual(footerOf('SAF'), homeSections.filter((section) => section.id !== 'hero').map((section) => [section.eyebrow, `/#${section.id}`]));
  assert.deepEqual(footerOf('SAF')[0], ['The concerns', '/#concerns']);
  // The section of the paths is named "The paths", as the others are named (Clément Cazaud, 30 November 2026; it was
  // "Get started", which stays the name of the button that leads to it, at the same address). "The situations" for an
  // hour the night of 2 December 2026, then "The paths" again: the visitor selects their path from their starting point.
  assert.deepEqual(footerOf('SAF')[5], ['The paths', '/#get-started']);
  assert.deepEqual(homeSections.map((section) => section.id), ['hero', 'concerns', 'use-case', 'solution', 'grounding', 'open-source', 'get-started', 'questions']);
  // Services: the pages of the services outside the documentation, the page of Poesis services and the page of the
  // pilot, then the other two offers at their sections (Clément Cazaud, 2 December 2026).
  // The Discovery first among the offers (the night of 2 December 2026).
  // The page of the service without "by Poesis", which the column says (Clément Cazaud, 3 December 2026).
  assert.deepEqual(footerOf('Services'), [['Agentic Transformation', '/agentic-transformation/'], ['Discovery', DISCOVERY_PAGE], ['Design', '/agentic-transformation/design/'], ['Pilot', '/agentic-transformation/pilot/'], ['Scaling', '/agentic-transformation/scaling/'], ['Support', '/agentic-transformation/support/']]);
  // The offers indented under the page of the transformation, their parent (Clément Cazaud, 3 December 2026).
  assert.deepEqual(footerNavigation.find((group) => group.label === 'Services').items.map((item) => Boolean(item.child)), [false, true, true, true, true, true]);
  // Docs and Knowledge: their main pages for SAF ("they must be those of SAF"); Insights: its own, on the whole stack.
  // Since 3 December 2026 the lifecycle is one page, Build, Integrate and Run its pages, and Running workflows is back at
  // the root of the documentation (Clément Cazaud).
  assert.deepEqual(footerOf('Docs'), [['Overview', '/docs/saf/'], ['Agentic transformation', '/docs/saf/agentic-transformation/'], ['Agentic organization lifecycle', '/docs/saf/agentic-organization-lifecycle/'], ['Running workflows', '/docs/saf/usage/'], ['Agentic Organization', '/docs/saf/safe-agentic-organization/'], ['Agentic Harness', '/docs/saf/agentic-harness/'], ['Agentic Organization Manager', '/docs/saf/agentic-organization-manager/'], ['Contributing', '/docs/saf/contributing/']]);
  // Knowledge: its catalog, then each type of the menu of the catalog of SAF but Solutions, in its order and under its
  // name, the catalog narrowed to it; a type with nothing of SAF has none, and the affordances neither (Clément Cazaud,
  // 3 December 2026).
  // No roadmap while the site says the target of the roadmaps as done (Clément Cazaud, 4 December 2026, target.ts).
  assert.deepEqual(footerOf('Knowledge'), [['Catalog', '/knowledge/?solution=saf'], ...[['product', 'Products'], ...(showsTargetAsDone ? [] : [['roadmap', 'Roadmaps']]), ['capability', 'Capabilities'], ['feature', 'Features'], ['quality', 'Qualities'], ['usage', 'Use cases'], ['actor', 'Actors'], ['pain', 'Pain points'], ['value', 'Values']].map(([type, label]) => [label, `/knowledge/?solution=saf&type=${type}`])]);
  // The premises after the thesis, as the page of the insights lists them (Clément Cazaud, 3 December 2026).
  assert.deepEqual(footerOf('Insights'), [['All insights', '/insights/'], ['The thesis', '/insights/thesis/'], ['The premises', '/insights/?kind=premises'], ['Feed', '/insights/feed.xml']]);
  assert.deepEqual(footerOf('Privacy'), [['Privacy policy', '/legal/privacy/'], ['Cookie policy', '/legal/cookies/'], ['Cookie settings', '/legal/cookies/']]);
  assert.deepEqual(footerNavigation.find((group) => group.label === 'Privacy').items.map((item) => Boolean(item.cookieSettings)), [false, false, true]);
  // Company: About and Contact, then the legal notice (3 December 2026); the address of Poesis is not a link of the footer.
  assert.deepEqual(footerOf('Company'), [['About', '/about/'], ['Contact', '/contact/'], ['Legal notice', '/legal/mentions-legales/']]);
  assert.ok(internal.every((item) => !item.href.startsWith('mailto:')));
  // Every destination of the menu and the footer is distinct, but the choice of cookies, which reopens the banner, and
  // the items of the menu that have a column of the footer, Services, Docs, Knowledge and Insights, which lead where its
  // first link does (2 December 2026). The call of the pages, "Start a pilot", is in neither since 28 November 2026; it
  // leads to the page of the pilot, which the column Services lists (2 December 2026).
  const columns = new Set(footerNavigation.map((group) => group.label));
  const destinations = internal.filter((item) => item !== navigationCta && !item.cookieSettings && !item.cta && !(siteNavigation.includes(item) && columns.has(item.label))).map((item) => item.href);
  assert.equal(new Set(destinations).size, destinations.length);
  assert.deepEqual([navigationCta.label, navigationCta.href], [CONTACT_ACTION, CONTACT_PAGE]);
  // The main button of the header is "Get started", to the section of the home page, in place of "Start a pilot"
  // (Clément Cazaud, 28 November 2026); the pilot stays the call of the paths and of the pages.
  assert.deepEqual([headerCta.label, headerCta.href], ['Get started', '/#get-started']);
  assert.deepEqual([developerCta.label, developerCta.href], [DEVELOPER_ACTION, '/docs/saf/agentic-organization-lifecycle/build/']);
});

// ---- 3. the built site ------------------------------------------------------------------------

builtTest('every address the previous site served still resolves', () => {
  const routes = read('./fixtures/legacy-routes.txt').split('\n').filter(Boolean);
  assert.equal(routes.length, 213);
  const missing = routes.filter((route) => !existsSync(here(distFile(route))));
  assert.deepEqual(missing, []);
});

builtTest('the home page states the offer with its category, opens on getting started, and keeps one tone', () => {
  const home = built('/');
  const main = mainOf(home);
  const headings = elements(home, (node) => node.tagName === 'h1');
  assert.equal(headings.length, 1);
  assert.equal(clean(text(headings[0])), HERO_TITLE);
  assert.equal(clean(text(first(home, 'title'))), `${HERO_TITLE.replace(/\.$/, '')} · Poesis`);
  const hero = elements(main, (node) => node.tagName === 'section' && hasClass(node, 'masthead'))[0];
  assert.equal(clean(text(elements(hero, (node) => hasClass(node, 'masthead__accent'))[0])), HERO_ACCENT);
  // The CRO's eyebrow over the title (27 November 2026), naming SAF (29 November 2026); no second line under it from
  // 28 November 2026, then the slogan of the operational twin (1 December 2026: "encode your expertise, and run it toward
  // your objectives following your rules"; placed under the title by proposal; then its subject the visitor's expertise,
  // not the visitor, who an order gave the work to), the slogan of Poesis, dropped from the hero the same day ("drop from
  // hero"): it follows the name in the footer (src/data/slogan.ts), whose words are these.
  const head = elements(hero, (node) => hasClass(node, 'masthead__head'))[0];
  assert.deepEqual(head.childNodes.filter((node) => node.tagName).map((node) => [node.tagName, clean(text(node))]), [['p', HERO_EYEBROW], ['h1', HERO_TITLE]]);
  // "Expertise", without "your" (3 December 2026); "by AI" after "executed" (4 December 2026).
  assert.equal(slogan, 'Expertise, encoded and executed by AI, under your deterministic control.');
  assert.ok(hasClass(head.childNodes.filter((node) => node.tagName)[0], 'eyebrow'));
  // The framework's lifecycles (Clément Cazaud, 29 November 2026): the first sentence is labelled Build, the second
  // Run, the third Outcome (Grow until 1 December 2026), each label with its number; the drawing has no label (no text in it), and the words of the
  // sentence keep the colour of the text.
  assert.deepEqual(elements(hero, (node) => hasClass(node, 'masthead__phase')).map((node) => [clean(text(node)), attr(node.parentNode, 'class')]), [['Build', 'masthead__beat masthead__beat--mirror'], ['Run', 'masthead__beat masthead__beat--supervise'], ['Outcome', 'masthead__beat masthead__beat--result']]);
  assert.equal(elements(hero, (node) => hasClass(node, 'peers__label') || hasClass(node, 'masthead__step')).length, 0);
  // The lead, read whole: its two paragraphs, one after the other, without the labels.
  assert.equal(elements(hero, (node) => hasClass(node, 'masthead__lead')).map((node) => withoutPhase(clean(text(node)))).join(' '), HERO_LEAD);
  // The outcome is what The concerns are titled, in bold, and its qualities are their classes, in their order
  // (2 December 2026): their title opens on it, word for word, its first phrase since 5 December 2026, its first
  // sentence until then.
  const outcome = elements(hero, (node) => hasClass(node, 'masthead__lead--result'))[0];
  const concernsTitle = clean(text(elements(home, (node) => attr(node, 'id') === 'concerns-title')[0]));
  assert.equal(clean(text(first(outcome, 'strong'))).toLowerCase(), concernsTitle.split(/(?<=[.,]) /)[0].replace(/[.,]$/, '').toLowerCase());
  assert.deepEqual(clean(text(outcome)).split(': ')[1].replace(/\.$/, '').split(/, (?:and |yet )?| and /), ['more productive', 'cost-efficient', 'of higher quality', 'secure', 'supervised', 'regulated', 'governed', 'sovereign']);
  assert.deepEqual(outcomeSuits.map((suit) => suit.key), ['productivity', 'cost', 'quality', 'security', 'supervision', 'regulation', 'governance', 'sovereignty']);
  // No slogan under the title any more (Clément Cazaud, 1 December 2026: "drop from hero"); the FAQ's definition opens on
  // the operational twin.
  assert.equal(elements(hero, (node) => hasClass(node, 'masthead__slogan')).length, 0);
  assert.doesNotMatch(clean(text(hero)), /under deterministic control/);
  assert.ok(homeFaq.find((item) => item.question === 'What is an agentic organization?').answer[0].startsWith('The operational twin of your organization: your expertise, encoded'));
  assert.ok(homeFaq.find((item) => item.question === 'What is an agentic organization?').answer[0].includes('executed by AI agents toward your objectives, under deterministic control.'));
  // The products of SAF are out of the hero (26 November 2026): they are the solution, under the use case.
  assert.equal(elements(hero, (node) => hasClass(node, 'component')).length, 0);
  // No pill in the hero (26 November 2026).
  assert.equal(elements(hero, (node) => hasClass(node, 'masthead__pill')).length, 0);
  // The hero is a short animated story (Clément Cazaud, 27 November 2026): its lead stays one paragraph of real text, cut
  // into three sentences, one per beat of a drawing; the drawing is inline, with a description for who cannot see it.
  // Still no film, no picture file, no founder and no signature.
  const story = elements(hero, (node) => hasAttr(node, 'data-story'));
  assert.equal(story.length, 1);
  // The lead is two paragraphs (Clément Cazaud, 27 November 2026): what the framework does, builds and runs; then
  // the result, apart. In the page, the drawing comes just under the title, as it is shown on a phone.
  const leads = elements(story[0], (node) => node.tagName === 'p' && hasClass(node, 'masthead__lead'));
  assert.deepEqual(leads.map((lead) => elements(lead, (node) => hasClass(node, 'masthead__beat')).map((node) => withoutPhase(clean(text(node))))), [HERO_LEAD.match(/[^.]+\./g).map((sentence) => sentence.trim()).slice(0, 2), HERO_LEAD.match(/[^.]+\./g).map((sentence) => sentence.trim()).slice(2)]);
  const order = (story[0].childNodes ?? []).filter((node) => node.tagName && node.tagName !== 'script').map((node) => node.tagName === 'p' || node.tagName === 'div' || node.tagName === 'ul' ? attr(node, 'class') : node.tagName);
  assert.deepEqual(order, ['masthead__head', 'figure', 'masthead__lead', 'masthead__lead masthead__lead--result', 'masthead__actions']);
  const drawing = elements(story[0], (node) => node.tagName === 'figure' && hasClass(node, 'peers'));
  assert.equal(drawing.length, 1);
  assert.equal(elements(drawing[0], (node) => node.tagName === 'svg' && hasClass(node, 'peers__svg')).length, 1);
  assert.ok(clean(text(elements(drawing[0], (node) => node.tagName === 'figcaption')[0])).startsWith('Illustration.'));
  // Who works when, by one rule, in each team apart (Clément Cazaud, 1 December 2026: "human worker n, orchestrator
  // agent, worker agent n, orchestrator agent, worker agent n-1, orchestrator agent, worker agent n+1; isolated in each
  // team"): in one loop, each agent works on its own turn, then the agent before it in its team challenges its draft,
  // then the agent after it, where there is one; the third and the sixth do their work again when it is sent back.
  // Each node named under the pointer (29 November 2026), the agent coordinator so again since 5 December 2026 (Clément
  // Cazaud: "agent coordinator in hero animation infobulle, not orchestrator agent"; "Orchestrator agent" from 1 December).
  assert.deepEqual([...new Set([...mirrorPeople, ...mirrorAgents].map((node) => node.name))].sort(), ['Agent coordinator', 'Agent worker', 'Human coordinator', 'Human worker']);
  const agentWork = mirrorAgents.filter((agent) => agent.name === 'Agent worker')
    .flatMap((agent) => agent.work.map((moment) => [moment.at, mirrorColumns.indexOf(agent.x) + 1]))
    .sort((a, b) => a[0] - b[0]).map(([, position]) => position);
  // Each challenger answers with a thumb up or a thumb down (the same day: "if thumb down, the coordinator resends to the
  // initial worker, and redoes the cycle"): agent 3 turns down the second peer's first draft, agent 6 the seventh's;
  // the peer works again, and the challenges start over.
  assert.deepEqual(agentWork, [1, 2, 2, 1, 3, 2, 1, 3, 3, 2, 4, 3, 4, 3, 5, 6, 6, 5, 7, 6, 7, 6, 7, 6, 8, 8, 7]);
  const turnedDown = mirrorAgents.filter((agent) => agent.name === 'Agent worker').flatMap((agent) => agent.answers.filter((answer) => answer.down).map(() => mirrorColumns.indexOf(agent.x) + 1));
  assert.deepEqual(turnedDown, [3, 6]);
  assert.ok(read('../src/scripts/peer-mirror.ts').includes("href: `#${id}-thumb-down`"));
  // A pencil on the peer while it writes its draft, the first and each one again (the same day: "the main worker writes,
  // with a writing icon, the same way as with thumb icons"). Every mark one size, on a node's corners (the same day:
  // "green or red"; "for the pen, leave the colour of its agent"): on the left, what the node does, in its own colour,
  // the agent's pencil, a person's word; on the right, a verdict, in the nodes' two colours (below).
  assert.deepEqual(mirrorAgents.filter((agent) => agent.name === 'Agent worker').map((agent) => agent.writes.length), [1, 2, 2, 1, 1, 2, 2, 1]);
  const marks = read('../src/components/PeerMirror.astro');
  for (const [mark, side] of [['write', '-24'], ['say', '-24'], ['thumb-up', '24'], ['tick', '24'], ['thumb-down', '24'], ['sent-back', '24']]) {
    assert.match(marks, new RegExp(`id=\\{\`\\$\\{id\\}-${mark}\`\\}><circle class="peers__tick" cx="${side}" cy="-24" r="13" /><path class="peers__icon" `), mark);
  }
  // Every mark in the colours of the nodes of its organization (the same day: "all action icons on each organization,
  // matching their node colors"; green and red, then teal and dark by verdict, until then), given by its node through
  // custom properties, which reach inside a mark drawn once and pointed at; a verdict is read by its icon.
  assert.match(marks, /\.peers \[data-person\] \{\n    --peers-mark-fill: var\(--peers-disc-fill\);\n    --peers-mark-edge: var\(--peers-disc-stroke\);\n    --peers-mark-ink: var\(--peers-person-ink\);/);
  assert.match(marks, /\.peers \[data-agent\] \{\n    --peers-mark-fill: var\(--peers-box-fill\);\n    --peers-mark-edge: var\(--bg\);\n    --peers-mark-ink: var\(--peers-agent-ink\);/);
  assert.match(marks, /\.peers__tick \{\n    fill: var\(--peers-mark-fill\);\n    stroke: var\(--peers-mark-edge\);/);
  assert.match(marks, /\.peers__icon \{\n    fill: none;\n    stroke: var\(--peers-mark-ink\);/);
  assert.doesNotMatch(marks, /peers__tick--|peers__icon--|--verdict-/);
  // The human reviewers answer as the agents do (the same day: "the human reviewer also thumb up or down"): the fourth
  // worker turns down the third's work and the fifth the sixth's, which their worker then sends back; every person states
  // their intent once in a loop, the pencil's equivalent for a person.
  const mirrorWorkers = mirrorPeople.filter((person) => person.name === 'Human worker');
  assert.deepEqual(mirrorWorkers.map((person) => person.answers.length), [1, 2, 2, 2, 2, 2, 2, 1]);
  assert.deepEqual(mirrorWorkers.flatMap((person) => person.answers.filter((reply) => reply.down).map(() => mirrorColumns.indexOf(person.x) + 1)), [4, 5]);
  assert.deepEqual(mirrorWorkers.flatMap((person) => person.decisions.filter((decision) => decision.sentBack).map(() => mirrorColumns.indexOf(person.x) + 1)), [3, 6]);
  assert.deepEqual(mirrorPeople.map((person) => person.says.length), [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  // The two ends of the value stream, the pain point and the value, drawn as the people (the same day: "the pain point
  // and the value in the flow matching the human nodes colors"; in the sand of the cross until then).
  assert.match(marks, /\.peers__end circle:first-child \{\n    fill: var\(--peers-disc-fill\);\n    stroke: var\(--peers-disc-stroke\);/);
  assert.match(marks, /\.peers__end path \{\n    fill: none;\n    stroke: var\(--peers-person-ink\);/);
  assert.doesNotMatch(marks, /\.peers__end--(?:cross|check) /);
  // Every link of the drawing a plain line (Clément Cazaud, 1 December 2026: "make all links plain, no dotted"). A
  // branch keeps one dash as long as itself, which draws it as it appears: the charts are drawn only when their people
  // and their agents are (its absence showed the agents' chart before they were built). A person's link to their
  // orchestrator too, drawn down to it once it is there (the same day: "the links between humans and agents appear too
  // early, before the agents; that looks broken").
  const mirrorStyles = read('../src/components/PeerMirror.astro');
  const ruleOf = (selector) => mirrorStyles.slice(mirrorStyles.indexOf(selector), mirrorStyles.indexOf('}', mirrorStyles.indexOf(selector)));
  assert.doesNotMatch(ruleOf('.peers__rail {'), /dasharray/);
  for (const line of ['.peers__branch {', '.peers__link {']) assert.match(ruleOf(line), /stroke-dasharray: 1 1;/, line);
  assert.ok(mirrorAppear.leadLink > mirrorAppear.orchestrator);
  for (const x of mirrorColumns) assert.ok(mirrorAppear.link(x) > mirrorAppear.orchestrator && mirrorAppear.link(x) > mirrorAppear.agent(x), String(x));
  assert.match(mirrorStyles, /<g class="peers__fade" style=\{`--d:\$\{seconds\(appear\.link\(x\)\)\}`\}><path class="peers__link" d=\{link\(x\)\} pathLength="1"/);
  assert.match(mirrorStyles, /<g class="peers__fade" style=\{`--d:\$\{seconds\(appear\.leadLink\)\}`\}>\{teams\.map\(\(team\) => <path class="peers__link" d=\{spine\(team\)\} pathLength="1"/);
  // Two colours for the two organizations, reversed (Clément Cazaud, 1 December 2026: "teal and dark, with teal edge
  // when dark background on dark theme"): a person dark, their icon teal, edged in teal on the dark theme only; an
  // agent teal, its icon dark, in both themes; what belongs to the people in the ink of the page; no indigo left.
  const peersRule = mirrorStyles.slice(mirrorStyles.indexOf('  .peers {'), mirrorStyles.indexOf('}', mirrorStyles.indexOf('  .peers {')));
  // On the light theme, its teal and white (the same day: "on white theme, the secondary color changes, and node color
  // should reuse this secondary color, with white, not black anymore as the other color"): the site's teal, --accent.
  for (const [name, value] of [['disc-fill', '#0b1020'], ['disc-stroke', 'var(--accent)'], ['person-ink', 'var(--accent)'], ['box-fill', 'var(--accent)'], ['agent-ink', '#0b1020'], ['people', '#e6fffa']]) assert.ok(peersRule.includes(`--peers-${name}: ${value};`), name);
  const lightPeers = mirrorStyles.slice(mirrorStyles.indexOf(':root[data-theme="light"] .peers {'));
  for (const [name, value] of [['disc-fill', '#ffffff'], ['disc-stroke', 'var(--accent)'], ['person-ink', 'var(--accent)'], ['box-fill', 'var(--accent)'], ['agent-ink', '#ffffff'], ['people', '#0b1020']]) assert.ok(lightPeers.includes(`--peers-${name}: ${value};`), `light ${name}`);
  assert.doesNotMatch(mirrorStyles, /#818cf8|#a5b4fc|#c7d2fe|#6366f1|129, 140, 248|var\(--gov\)/);
  assert.match(mirrorStyles, /class="peers__branch peers__branch--agents" d=\{curve\(branch\(x, true\)\)\} pathLength="1" style=\{`--d:\$\{seconds\(appear\.below\)\}`\}/);
  // The title and the actions belong to the story, and never wait for it.
  assert.equal(elements(story[0], (node) => node.tagName === 'h1').length, 1);
  assert.equal(elements(hero, (node) => ['video', 'picture', 'img', 'blockquote'].includes(node.tagName)).length, 0);
  assert.ok(!existsSync(here('../dist/hero/')), 'the former film is no longer shipped');
  assert.doesNotMatch(clean(text(main)), /Clément|seed of an agentic organization/);
  for (const heading of elements(home, (node) => /^h[1-6]$/.test(node.tagName ?? ''))) assert.ok(clean(text(heading)).split(' ').length <= 14, clean(text(heading)));
  assert.doesNotMatch(clean(text(hero)), /fully automat|autonomous|without (people|humans)|no human|instantly|Build your|Scale without/i);
  // Three actions in the hero (Clément Cazaud, 27 November 2026, restored on 28 November): see the outcomes, the use
  // cases, then "Get started" (the former "Find your path"), on their right since 29 November, each with its arrow down.
  const actions = elements(hero, (node) => node.tagName === 'a' && hasClass(node, 'btn'));
  assert.deepEqual(actions.map((node) => [clean(text(node)), attr(node, 'href')]), [['See the concerns', '/#concerns'], ['See the use cases', '/#use-case'], ['Get started', '/#get-started']]);
  assert.ok(hasClass(actions[2], 'btn-primary') && hasClass(actions[2], 'btn-lg'));
  for (const action of actions) assert.equal(elements(action, (node) => node.tagName === 'svg').length, 1, clean(text(action)));
  for (const action of actions.slice(0, 2)) assert.ok(hasClass(action, 'btn-ghost'), clean(text(action)));
  // The actions close the hero: the CRO's trust indicators under them were taken off (Clément Cazaud, 29 November 2026).
  assert.equal(elements(hero, (node) => hasClass(node, 'masthead__trust')).length, 0);
  assert.doesNotMatch(clean(text(hero)), /Portable & distributable|Supervised, regulated, governed/);
  // The sections, in the order of the argument (Clément Cazaud, 28 November 2026): the outcomes, the use cases, the
  // solution, the open source DNA; then "Get started", staying informed, and the questions last. No proof
  // section, no SAF in action, no closing: they were the CRO's, and were undone; no case studies section (the same day).
  // The grounding, Poesis running on Poesis (Clément Cazaud, 1 December 2026), where the paths landed, before the
  // questions; above the paths since 4 December 2026 ("then place the grounding above the paths"); just below the
  // solution since 5 December 2026 ("move the grounding just below the solution section"), above the open source DNA.
  const sections = elements(main, (node) => node.tagName === 'section');
  // "Stay informed" left the page (Clément Cazaud, 29 November 2026).
  assert.deepEqual(sections.map((node) => attr(node, 'id')), ['hero', 'concerns', 'use-case', 'solution', 'grounding', 'open-source', 'get-started', 'questions']);
  // Each section says its name over its title, the name the SAF column of the footer gives it.
  assert.deepEqual(sections.map((node) => clean(text(elements(node, (child) => hasClass(child, 'eyebrow'))[0]))), homeSections.map((section) => section.eyebrow));
  // The bands alternate, so that no two neighbours share a ground.
  assert.deepEqual(sections.slice(1).map((node) => hasClass(node, 'band--raised')), [true, false, true, false, true, false, true]);
  // The main action is on the right of the other in every section (Clément Cazaud, 29 November 2026): last of its row,
  // the row on the left of the section, as the action of each card of the paths (the same day: they sat at the right
  // for a few hours).
  const rows = elements(main, (node) => hasClass(node, 'path-cta'));
  assert.ok(rows.length >= 5);
  for (const row of rows) {
    const links = elements(row, (node) => node.tagName === 'a');
    assert.ok(hasClass(links.at(-1), 'btn-primary'), clean(text(row)));
    assert.ok(links.slice(0, -1).every((link) => !hasClass(link, 'btn-primary')), clean(text(row)));
  }
  const css = readdirSync(here('../dist/_astro/')).filter((file) => file.endsWith('.css')).map((file) => read(`../dist/_astro/${file}`)).join('\n');
  assert.doesNotMatch(css, /\.path-cta\{[^}]*justify-content:flex-end/);
  // The two guides of a card on its left, side by side (2 December 2026).
  assert.match(css, /\.path5__actions\{display:flex/);
  assert.doesNotMatch(css, /\.path5__actions\{[^}]*justify-content:(flex-)?end/);
  for (const section of sections) assert.ok(hasAttr(section, 'aria-labelledby'), attr(section, 'id') ?? 'hero');
  // One tone: no light band. The demonstration of an organization at work is here, in the use case, and only here.
  assert.equal(elements(main, (node) => hasClass(node, 'band--light')).length, 0);
  assert.deepEqual(elements(main, (node) => hasAttr(node, 'data-prompt')).map((node) => attr(node.parentNode, 'class')?.includes('intro--demo-band') ?? false), [true]);
  // "Get started" (the former "Find your path"; Clément Cazaud, 28 November 2026): the visitor's domain first, then five
  // simple cards, one per path of the tree of two layers they come from (a grid laid out as the tree was tried, then put
  // back to cards, the same day). No path guide to answer, and no lead under the title.
  const getStartedSection = elements(main, (node) => attr(node, 'id') === 'get-started')[0];
  assert.equal(elements(getStartedSection, (node) => node.tagName === 'p' && !hasClass(node, 'eyebrow') && node.parentNode && hasClass(node.parentNode, 'band-head')).length, 0);
  assert.equal(elements(main, (node) => hasAttr(node, 'data-finder') || hasClass(node, 'finder')).length, 0);
  // Two ways in (Clément Cazaud, 2 December 2026, at the request of the CRO): first guided by Poesis, from the first call,
  // its four steps and one main call, the demo; then the guide, from the situation the visitor qualifies alone.
  // One row since the night of the same day, so that the section is not too tall: the card of the Discovery, then the
  // guide, its domain and its three situations.
  const ways = getStartedSection.childNodes.find((node) => hasClass(node, 'container')).childNodes.filter((node) => node.tagName).map((node) => attr(node, 'class'));
  assert.deepEqual(ways, ['band-head', 'ways']);
  const waysRow = elements(getStartedSection, (node) => hasClass(node, 'ways'))[0];
  // One row of four cards of one size since 3 December 2026 ("the layout is unbalanced; the cards the same height"): with
  // Poesis, its title out of its card, beside the guide's; its demo beside the domain of the guide; the card of the
  // Discovery drawn as the three others, without the option of the demo; a line of the teal of the site between them.
  assert.deepEqual(waysRow.childNodes.filter((node) => node.tagName).map((node) => attr(node, 'class')), ['ways__poesis', 'ways__rule', 'ways__guide']);
  const poesisWay = elements(getStartedSection, (node) => hasAttr(node, 'data-poesis-way'))[0];
  assert.deepEqual(poesisWay.childNodes.filter((node) => node.tagName).map((node) => attr(node, 'class')), ['tree__title', 'ways__demo', 'path5 path5--poesis']);
  // "With Poesis" and "With the community guide" since 5 December 2026, under the title that says the path ("Find your
  // path with Poesis" and "Find your path with the community guide" from 3 December 2026, "in the guide, with the
  // community" until then).
  assert.deepEqual(elements(getStartedSection, (node) => hasClass(node, 'tree__title')).map((node) => clean(text(node))), ['With Poesis', 'With the community guide']);
  const discoveryCard = elements(poesisWay, (node) => hasAttr(node, 'data-discovery-card'))[0];
  assert.deepEqual(['path5__key', 'path5__name', 'path5__desc'].map((name) => clean(text(elements(discoveryCard, (node) => hasClass(node, name))[0]))), ['Discovery', 'Guided by Poesis, from the first call', serviceName]);
  assert.deepEqual(elements(discoveryCard, (node) => node.tagName === 'li').map((node) => clean(text(first(node, 'strong')))), ['Discovery call', 'Qualified opportunity', 'Tailored proposal']);
  assert.equal(elements(getStartedSection, (node) => hasClass(node, 'presale__option') || hasClass(node, 'presale')).length, 0);
  // No line saying where it starts over its call (3 December 2026: "remove the useless line").
  assert.equal(elements(discoveryCard, (node) => hasClass(node, 'path5__entry')).length, 0);
  // Its demo, a line over it leading to it, at its natural width (the same day; as wide as its column for an hour).
  const demo = elements(poesisWay, (node) => hasClass(node, 'ways__demo'))[0];
  // Its line on one line, written as the label of the domain beside it, the demo as tall as the select: the two ways the
  // same, row by row (the same day: "not aligned with your domain; not balanced, not symmetric").
  assert.deepEqual(demo.childNodes.filter((node) => node.tagName).map((node) => [node.tagName, clean(text(node))]), [['p', 'See SAF at work first'], ['a', 'Book a demo']]);
  assert.match(read('../src/styles/site.css'), /\n\.ways__demo-lead \{\n  margin: 0;\n  font-size: 1rem;\n  font-weight: 600;\n  line-height: 1\.6;\n  color: var\(--ink\);\n\}\n\n\.ways \.ways__poesis \.ways__demo > \.btn \{\n  min-height: var\(--target\);/);
  assert.match(read('../src/styles/site.css'), /\n\.ways__demo \{\n  display: grid;\n  justify-items: start;/);
  assert.doesNotMatch(read('../src/styles/site.css'), /\.ways__demo \.btn \{[^}]*width: 100%/);
  // Its main call, the discovery call (3 December 2026: "book a discovery call is a primary CTA too"), to the form of the
  // Discovery; the demo a secondary call (the same day: "book a demo as secondary CTA"), to the same form, its option
  // chosen.
  assert.deepEqual(elements(getStartedSection, (node) => node.tagName === 'a' && hasClass(node, 'btn-primary')).map((node) => [clean(text(node)), attr(node, 'href')]), [['Book a discovery call', `${DISCOVERY_PAGE}#contact`]]);
  assert.deepEqual(elements(poesisWay, (node) => node.tagName === 'a' && hasClass(node, 'btn-ghost')).map((node) => [clean(text(node)), attr(node, 'href')]), [['Book a demo', `${DISCOVERY_PAGE}?first=demo#contact`]]);
  assert.deepEqual(elements(discoveryCard, (node) => node.tagName === 'a').map((node) => [clean(text(node)), attr(node, 'href'), hasClass(node, 'btn-primary')]), [['Book a discovery call', `${DISCOVERY_PAGE}#contact`, true]]);
  assert.ok(read('../src/scripts/contact-form.ts').includes("if (new URLSearchParams(location.search).get('first') === 'demo') first.value = 'demo';"));
  // One grid, its rows shared by both ways: the four cards on one row, of one height.
  const waysCss = read('../src/styles/site.css');
  assert.match(waysCss, /@media \(min-width: 1180px\) \{\n  \.ways \{\n    grid-template-columns: minmax\(0, 1fr\) 1\.5rem repeat\(3, minmax\(0, 1fr\)\);\n    grid-template-rows: auto auto 1fr;/);
  for (const rule of ['.ways__poesis {', '.ways__guide {', '.ways .tree {']) assert.match(waysCss.slice(waysCss.indexOf(`\n  ${rule}`), waysCss.indexOf('}', waysCss.indexOf(`\n  ${rule}`))), /grid-template-rows: subgrid;/, rule);
  assert.match(waysCss, /\n  \.ways \.paths5 \{\n    grid-column: 1 \/ -1;\n    grid-template-columns: subgrid;/);
  // "Or" blended into the line between the two ways (3 December 2026): the line fades out on each side of the word.
  assert.equal(clean(text(elements(waysRow, (node) => hasClass(node, 'ways__rule'))[0])), 'or');
  assert.match(waysCss, /\n\.ways__rule::before \{\n  background: linear-gradient\(90deg, transparent, var\(--accent\) 20%, var\(--accent\) 80%, transparent\);/);
  assert.match(waysCss, /\n  \.ways__rule::before \{\n    background: linear-gradient\(180deg, transparent, var\(--accent\) 20%, var\(--accent\) 80%, transparent\);/);
  const tree = elements(getStartedSection, (node) => hasAttr(node, 'data-tree'))[0];
  assert.deepEqual(tree.childNodes.filter((node) => node.tagName).map((node) => attr(node, 'class')), ['tree__domain', 'paths5']);
  // The domain, on top of the cards (Clément Cazaud, 28 November 2026): one labelled select, nothing chosen beforehand; where
  // ready-made organizations are positioned, several possible per domain; one choice with the use cases'.
  const domainSelect = elements(tree, (node) => node.tagName === 'select' && hasAttr(node, 'data-tree-domain'))[0];
  assert.equal(elements(tree, (node) => node.tagName === 'select').length, 1);
  assert.equal(elements(tree, (node) => node.tagName === 'label' && attr(node, 'for') === attr(domainSelect, 'id')).length, 1);
  const optionsOf = (node) => elements(node, (child) => child.tagName === 'option' && attr(child, 'value')).map((child) => [attr(child, 'value'), clean(text(child))]);
  // A group can be chosen as a whole.
  assert.deepEqual(optionsOf(domainSelect), [
    ...organizationDomainGroups.flatMap((group) => [[group.key, `All ${group.name}`], ...organizationDomains.filter((domain) => domain.group === group.key).map((domain) => [domain.key, domain.name])]),
    ...organizationDomains.filter((domain) => !domain.group).map((domain) => [domain.key, domain.name]),
  ]);
  assert.deepEqual(elements(domainSelect, (node) => node.tagName === 'optgroup').map((node) => attr(node, 'label')), ['IT and digital delivery']);
  // Nothing chosen beforehand (26 November 2026); the use case opens on the default domain.
  assert.deepEqual(elements(domainSelect, (node) => node.tagName === 'option' && hasAttr(node, 'selected')).map((node) => attr(node, 'value')), ['']);
  assert.equal(defaultDomain, 'it-digital');
  const promptDomain = elements(main, (node) => node.tagName === 'select' && hasAttr(node, 'data-prompt-domain'))[0];
  assert.deepEqual(optionsOf(promptDomain), optionsOf(domainSelect));
  assert.deepEqual([domainSelect, promptDomain].map((node) => hasAttr(node, 'data-domain-choice')), [true, true]);
  const readyOf = Object.fromEntries(elements(domainSelect, (node) => node.tagName === 'option').map((node) => [attr(node, 'value'), attr(node, 'data-ready')]));
  for (const group of organizationDomainGroups) assert.equal(readyOf[group.key], group.organizations.length ? 'some' : 'none', group.key);
  for (const domain of organizationDomains) {
    for (const entry of domain.organizations) {
      assert.ok(runnableOrganizations.some((item) => item.key === entry.organization && item.status === 'available'), `${domain.key}: only a published organization is positioned`);
      for (const name of entry.orchestrators) assert.ok(orchestrators.includes(name), `${domain.key}: ${name}`);
    }
    assert.equal(readyOf[domain.key], domain.organizations.length ? 'some' : 'none', domain.key);
    assert.ok(!domain.group || organizationDomainGroups.some((group) => group.key === domain.group), domain.key);
  }
  assert.deepEqual(organizationDomains.filter((domain) => !domain.organizations.length).map((domain) => domain.key), ['other']);
  // The tree the situations come from: its two layers, in the order a visitor reads them; no grid of it on the page.
  assert.deepEqual(moves.map((move) => move.key), ['adopt', 'generate']);
  assert.deepEqual(definitions.map((definition) => definition.key), ['explicit', 'implicit']);
  assert.equal(elements(tree, (node) => hasClass(node, 'tree__move') || hasClass(node, 'tree__definition') || hasClass(node, 'tree__grid')).length, 0);
  // Its edges are the situations, paths until the night of 2 December 2026: A adopts, whatever the definition; B and C
  // generate, from an explicit, then an implicit organization (the adapt paths were dropped on 28 November, and the
  // paths lettered again).
  assert.deepEqual(situations.map((situation) => [situation.key, situation.move, situation.definition ?? null]), [['A', 'adopt', null], ['B', 'generate', 'explicit'], ['C', 'generate', 'implicit']]);
  assert.deepEqual(['A', ...['explicit', 'implicit'].map((definition) => situationAt('generate', definition).key)], ['A', 'B', 'C']);
  // Each enters the one path at a stage: A at the pilot, B and C at the design (Clément Cazaud, the night of 2 December 2026).
  assert.deepEqual(situations.map((situation) => [situation.entry, entryOf(situation).docs]), [['pilot', stageRoutes[2]], ['design', stageRoutes[1]], ['design', stageRoutes[1]]]);
  // Three simple cards, A to C.
  const pathCards = elements(tree, (node) => hasAttr(node, 'data-path-card'));
  assert.deepEqual(pathCards.map((card) => [card.tagName, attr(card, 'data-path')]), [['li', 'A'], ['li', 'B'], ['li', 'C']]);
  for (const card of pathCards) {
    const path = situations.find((entry) => entry.key === attr(card, 'data-path'));
    // Its letter, its title, the transformation it leads to, its name under it, what it does (Clément Cazaud, 2 December
    // 2026, late: a situation still, titled by its transformation), the stage it enters the path at, marked by a pin, as a
    // starting point is on a map, not by a flag, which marks a finish; then how it is taken, its time to build, and its
    // guide; no fit it would claim (28 November 2026: it "should not always be the case to take that path"), no pilot,
    // no demo.
    assert.deepEqual([clean(text(elements(card, (node) => hasClass(node, 'path5__key'))[0])), clean(text(first(card, 'h3')))], [`Situation ${path.key}`, path.title], path.key);
    assert.equal(elements(card, (node) => hasClass(node, 'path5__fits')).length, 0, path.key);
    const lines = card.childNodes.filter((node) => node.tagName);
    const description = lines[lines.indexOf(first(card, 'h3')) + 1];
    assert.deepEqual([hasClass(description, 'path5__desc'), clean(text(description))], [true, path.name], path.key);
    const entry = lines[lines.indexOf(description) + 1];
    assert.deepEqual([hasClass(entry, 'path5__entry'), clean(text(entry)), attr(entry, 'data-entry')], [true, `Starts at the ${entryOf(path).name.toLowerCase()}`, path.entry], path.key);
    assert.ok(attr(first(entry, 'path'), 'd').startsWith('M20 10c0 4.99'), path.key);
    assert.ok(hasClass(lines[lines.indexOf(entry) + 1], 'path5__who'), path.key);
    const time = elements(card, (node) => hasClass(node, 'path5__time'))[0];
    assert.equal(clean(text(time)), path.time, path.key);
    assert.equal(elements(time, (node) => node.tagName === 'svg').length, 1, path.key);
    // Every path with the community, free, or with Poesis, the offers it brings on that path (Clément Cazaud, 2 December
    // 2026: who takes the path with you, the community being no offer of Poesis): premium support on every one; a pilot and an agentic transformation where an
    // organization is generated, the transformation recommended on C.
    assert.equal(clean(text(elements(card, (node) => hasClass(node, 'path5__who'))[0])), 'With the community, free', path.key);
    // Then the phases of the agentic transformation of Poesis on the path, leading to them, path by path, on the page of
    // Poesis services (Clément Cazaud, 2 December 2026: the phases in the choice of the path).
    const withPoesis = elements(card, (node) => hasClass(node, 'path5__poesis'))[0];
    assert.equal(clean(text(withPoesis)), {
      A: 'By Poesis: a pilot, its scaling and support',
      B: 'By Poesis: its design, a pilot, its scaling and support',
      C: 'By Poesis: its design (recommended), a pilot, its scaling and support',
    }[path.key], path.key);
    // Said, not linked (Clément Cazaud, 2 December 2026). One button, the guide (the night of 2 December 2026: "Take it
    // with Poesis" removed; each stage page leads to the offer of Poesis at its stage), secondary since the pre-sale is the
    // first way in, above the guide.
    assert.equal(elements(withPoesis, (node) => node.tagName === 'a').length, 0, path.key);
    assert.deepEqual(elements(card, (node) => node.tagName === 'a').map((node) => [clean(text(node)), attr(node, 'href'), hasClass(node, 'btn-ghost'), hasAttr(node, 'data-path-link')]), [['Follow the guide', entryOf(path).docs, true, true]], path.key);
    // A path that starts from a ready-made organization says so, to be greyed out where none covers the domain.
    assert.equal(hasAttr(card, 'data-ready-made'), path.key === 'A', path.key);
    assert.equal(elements(card, (node) => hasAttr(node, 'data-path-none')).length, hasAttr(card, 'data-ready-made') ? 1 : 0, path.key);
  }
  assert.deepEqual(situations.map((path) => [Object.keys(path.poesis), path.recommended]), [[['pilot', 'scale', 'support'], undefined], [['design', 'pilot', 'scale', 'support'], undefined], [['design', 'pilot', 'scale', 'support'], 'design']]);
  // A phase Poesis does not bring on a path says why: on A, the pilot and the build.
  assert.deepEqual(situations.map((path) => Object.keys(path.notNeeded ?? {})), [['design'], [], []]);
  // The stages each path holds, and the phases of the lifecycle of each: on A, no design, and nothing to build.
  // The discovery in every situation, building nothing (3 December 2026).
  assert.deepEqual(situations.map((path) => stages.map((stage) => [path.stages[stage.key].needed, path.stages[stage.key].phases])), [
    [[true, []], [false, []], [true, ['integrate', 'run']], [true, ['integrate', 'run']]],
    [[true, []], [true, []], [true, ['build', 'integrate', 'run']], [true, ['build', 'integrate', 'run']]],
    [[true, []], [true, []], [true, ['build', 'integrate', 'run']], [true, ['build', 'integrate', 'run']]],
  ]);
  // Named by Clément Cazaud (28 November 2026).
  // Titled by the transformation each leads to, from its starting point (Clément Cazaud, 2 December 2026, late).
  assert.deepEqual(situations.map((path) => path.title), ['Transformation from a ready-made organization', 'Transformation from your documentation', 'Transformation from how your people work']);
  assert.deepEqual(situations.map((path) => path.name), ['Adopt ready-made', 'Generate new agentic organization from explicit definition', 'Generate new agentic organization from implicit definition']);
  // No pilot and no demo on the cards (28 November 2026); the demo is the call of the pre-sale, above them, since
  // 2 December 2026, at the request of the CRO.
  assert.doesNotMatch(clean(text(tree)), /Start a pilot|Book a demo|Answer three questions/);
  // Times: A builds nothing; B's and C's from adopters' feedback, which the page that sums the path up says.
  assert.deepEqual(situations.map((path) => path.time), ['Nothing to build: ready-made', '15 to 30 days to build', '30 to 60 days to build']);
  // No domain is chosen beforehand, and path A, which starts from a ready-made organization, is greyed out, still shown,
  // until a domain one covers is chosen (Clément Cazaud, 28 November 2026).
  const treeScript = read('../src/scripts/path-tree.ts');
  for (const behaviour of ['const unset = !select.value', "dataset.ready === 'none'", 'const unavailable = unset || uncovered', "classList.toggle('is-unavailable', unavailable)", "setAttribute('aria-disabled', 'true')", 'event.preventDefault()']) assert.ok(treeScript.includes(behaviour), behaviour);
  const noteA = elements(pathCards[0], (node) => hasAttr(node, 'data-path-none'))[0];
  assert.deepEqual([attr(noteA, 'data-unset-text'), attr(noteA, 'data-none-text')], ['Choose your domain: situation A starts from a ready-made organization that covers it.', 'No ready-made organization covers your domain.']);
  // Every section but the hero and "Get started" itself ends with the way to it (Clément Cazaud, 26 November 2026; named
  // "Get started" on 28 November). Above it, "See" the next section beside it, its arrow down; under it, "Get started"
  // alone (27 November 2026).
  const ids = sections.map((node) => attr(node, 'id') ?? 'hero');
  const guideAt = ids.indexOf('get-started');
  for (const section of sections.filter((node) => !['hero', 'get-started'].includes(attr(node, 'id') ?? 'hero'))) {
    const back = elements(section, (node) => hasAttr(node, 'data-path-cta'));
    assert.deepEqual(back.map((node) => [clean(text(node)), attr(node, 'href')]), [['Get started', '/#get-started']], attr(section, 'id'));
    // "Get started" is always the main action: the last button, on the right (Clément Cazaud, 29 November 2026; it was
    // the first), and the only primary one. (The demonstration's own "Get started", shown when no organization covers
    // the domain, is apart.)
    const inDemo = new Set(elements(section, (node) => hasAttr(node, 'data-prompt')).flatMap((prompt) => elements(prompt, () => true)));
    const buttons = elements(section, (node) => node.tagName === 'a' && hasClass(node, 'btn') && !inDemo.has(node));
    assert.ok(hasClass(back[0], 'btn-primary') && buttons.at(-1) === back[0], attr(section, 'id'));
    assert.equal(buttons.filter((node) => hasClass(node, 'btn-primary')).length, 1, attr(section, 'id'));
    const at = ids.indexOf(attr(section, 'id'));
    const next = elements(section, (node) => hasAttr(node, 'data-next-cta')).map((node) => [clean(text(node)), attr(node, 'href')]);
    const below = ids[at + 1];
    const named = { 'use-case': 'the use cases', solution: 'the solution', 'open-source': 'the open source DNA', grounding: 'the grounding', case: 'the case studies' };
    assert.deepEqual(next, at < guideAt - 1 ? [[`See ${named[below]}`, `/#${below}`]] : [], attr(section, 'id'));
    assert.equal(attr(back[0], 'data-track-id')?.endsWith('-path'), true, attr(section, 'id'));
    assert.equal(elements(back[0], (node) => node.tagName === 'svg').length, 1, attr(section, 'id'));
  }
  // "Get started" itself has neither action.
  const finderSection = sections.find((node) => attr(node, 'id') === 'get-started');
  assert.equal(elements(finderSection, (node) => hasAttr(node, 'data-path-cta') || hasAttr(node, 'data-next-cta')).length, 0);
  // Where adoption stalls is said on the Build and Run pages, each for its side, not on the home page (26 November 2026).
  assert.equal(elements(main, (node) => attr(node, 'id') === 'stalls').length, 0);
  // The solution: the three products, in the order an artifact goes through them, each said for what it is technically,
  // then by its features as the platform map lists them (Clément Cazaud, 26 November 2026).
  const solution = elements(main, (node) => attr(node, 'id') === 'solution')[0];
  assert.equal(clean(text(elements(solution, (node) => hasClass(node, 'eyebrow'))[0])), 'The solution');
  // The SAF components carry their prefix (27 November 2026); the SAF Agentic Context was drawn, then dropped.
  // One plugin (29 November 2026), embedding the organization and the harness. The two managers and the host adapter
  // were drawn in it for a day, then taken off (Clément Cazaud, 30 November 2026: "from the solution, remove manager
  // and the adapter"): nothing of the section names them any more, the words read to a screen reader included.
  // The boxes of SAF, and no other: the harness of the agent runtime had a box of the same form until 2 December 2026.
  // The agent runtime a card since 3 December 2026, its name not a title (the same day: "just fat and white").
  assert.deepEqual(elements(solution, (node) => hasClass(node, 'component__product')).map((node) => clean(text(node))), ['SAF Agentic Organization', 'SAF Agentic Harness', 'SAF Agentic Workspace']);
  assert.equal(elements(solution, (node) => hasClass(node, 'component--host')).length, 0);
  assert.doesNotMatch(clean(text(solution)), /\bManager\b|\bAdapter\b|\badapter\b/);
  assert.equal(elements(solution, (node) => hasClass(node, 'component--compact') || hasClass(node, 'component__steps') || hasClass(node, 'plugin__part')).length, 0);
  // Its title says what the drawing shows: the framework at runtime, SAF's (Clément Cazaud, 29 November 2026); without
  // its verb since 5 December 2026.
  assert.equal(clean(text(first(solution, 'h2'))), 'The SAF agentic framework at runtime.');
  // As it was (Clément Cazaud, 28 November 2026): no steps over the products, no third action.
  assert.equal(elements(solution, (node) => hasClass(node, 'component__step') || hasClass(node, 'btn-quiet')).length, 0);
  for (const heading of elements(solution, (node) => hasClass(node, 'component__product'))) assert.equal(heading.tagName, 'h3');
  // No description: the titles, the pills and the drawing say it all (26 November 2026).
  assert.equal(elements(solution, (node) => hasClass(node, 'component__kind') || hasClass(node, 'runtime__hosts')).length, 0);
  assert.equal(elements(elements(solution, (node) => hasClass(node, 'band-head'))[0], (node) => node.tagName === 'p' && !hasClass(node, 'eyebrow')).length, 0);
  // What each is delivered as: one plugin for all of SAF's parts in the assistant, a managed Git repository.
  // The plugin is named (Clément Cazaud, 30 November 2026: "plugin: Agentic Org Plugin"; 1 December 2026: "plugin
  // name: SAF as plugin").
  assert.deepEqual(elements(solution, (node) => hasClass(node, 'component__pill') || hasClass(node, 'plugin__pill')).map((node) => clean(text(node))), ['SAF as plugin']);
  // The AI assistant holds the plugin and, apart from it, its agent runtime, which holds only its own harness, with
  // its hooks, each reaching ours as a command (saf-agentic-harness/def).
  const runtimeFrame = elements(solution, (node) => hasClass(node, 'runtime'))[0];
  // The AI assistant is the window of the use cases seen from behind (Clément Cazaud, 30 November 2026; again on
  // 2 December 2026: "as we had done before, the other way round, to show that we are behind the scene"): the same
  // window, bar and title, the bar mirrored by the styles, the letters of the title in their order in the page.
  assert.ok(hasClass(runtimeFrame, 'app-window') && hasClass(runtimeFrame, 'app-window--behind'));
  const behind = elements(runtimeFrame, (node) => hasClass(node, 'app-window__bar'))[0];
  assert.equal(elements(behind, (node) => hasClass(node, 'app-window__dots')).length, 1);
  assert.equal(clean(text(elements(behind, (node) => hasClass(node, 'app-window__title'))[0])), 'Your AI Assistant augmented by the Poesis SAF plugin');
  assert.match(read('../src/styles/site.css'), /\n\.app-window--behind > \.app-window__bar \{\n  transform: scaleX\(-1\);\n\}/);
  // The SAF Agentic Workspace (Clément Cazaud, 30 November 2026: "no more specifically a Git repo as workspace; a
  // workspace is a group of context tools used by the agent and human organization; it is the agent runtime that writes
  // in these tools; the SAF harness just controls its writing at the hook"; then "SAF Agentic Workspace", "artefacts
  // under their respective context tools"): a box of SAF, its context tools, a folder of files under Git being one of
  // them, each with its artifacts under it. No Git server, no managed repository, no separate list of writes.
  const tools = elements(solution, (node) => hasClass(node, 'tools'))[0];
  const workspaceCard = elements(tools, (node) => hasClass(node, 'component'))[0];
  assert.ok(workspaceCard && !hasClass(workspaceCard, 'component--host'));
  assert.equal(clean(text(first(workspaceCard, 'h3'))), 'SAF Agentic Workspace');
  // The visitor's own tools, the ones they chose to integrate, neither imposed nor hosted by Poesis (Clément Cazaud,
  // 2 December 2026): "Your context tools", as the window is "Your AI Assistant".
  assert.deepEqual(elements(workspaceCard, (node) => hasClass(node, 'component__label')).map((node) => clean(text(node))), ['Your context tools']);
  const toolItems = elements(workspaceCard, (node) => hasAttr(node, 'data-tool'));
  // Its tools in this order, no others (Clément Cazaud, 30 November 2026: "backlog, reference framework, code,
  // documents, remove the rest"); each artifact named by a URI with its scheme ("reference artefacts as URIs, with
  // protocols"); since 2 December 2026 the artifact's own address ("a real URI, technically conformant to the
  // standards"): https in Jira or SharePoint, whose MCP servers serve tools, not resources of a scheme of theirs; file:
  // for a file under Git. jira:// and sharepoint:// stood for them for a day. The reference
  // framework in files under Git, as Poesis recommends it, and the documents in Microsoft 365 through an MCP server, in
  // Word, Excel and PowerPoint (2 December 2026: "not an MCP server; files and Git"; "PowerPoint, XLS…, with
  // SharePoint"); Confluence held the reference framework until then.
  // The documents in Microsoft 365 left on 3 December 2026 ("delete the context tool documents"): three tools. The files
  // named Files since 5 December 2026 ("call files instead than files and Git").
  assert.deepEqual(toolItems.map((node) => attr(node, 'data-tool')), ['backlog', 'reference-framework', 'code']);
  assert.deepEqual(toolItems.map((node) => clean(text(elements(node, (child) => hasClass(child, 'tools__name'))[0]))), ['Backlog', 'Reference framework', 'Code']);
  // The address of an issue shortened, without the /browse/ of Jira (3 December 2026: "you can shorten it").
  const schemes = { backlog: 'https://acme.atlassian.net/PAY-', 'reference-framework': 'file:///', code: 'file:///' };
  assert.doesNotMatch(read('../src/pages/index.astro') + read('../src/scripts/solution-flow.ts'), /'(jira|sharepoint|confluence):\/\//);
  assert.deepEqual(toolItems.map((node) => clean(text(elements(node, (child) => hasClass(child, 'tools__kind'))[0]))), ['MCP server', 'Files', 'Files']);
  assert.doesNotMatch(read('../src/pages/index.astro') + read('../src/scripts/solution-flow.ts'), /sharepoint\.com|'documents'/);
  for (const item of toolItems) {
    assert.equal(elements(item, (node) => hasClass(node, 'tools__row')).length, 1, attr(item, 'data-tool'));
    const uris = elements(item, (node) => hasClass(node, 'tools__artifact')).map((node) => clean(text(node)));
    // Its last two (three until 2 December 2026, when the workspace was set as tall as the plugin beside it).
    assert.equal(uris.length, 2, attr(item, 'data-tool'));
    for (const uri of uris) assert.ok(uri.startsWith(schemes[attr(item, 'data-tool')]), uri);
  }
  assert.doesNotMatch(clean(text(solution)), /Git server|Managed Git|commit|Checked writes/i);
  assert.equal(elements(solution, (node) => hasClass(node, 'gitlog') || hasAttr(node, 'data-git-log') || hasAttr(node, 'data-writes')).length, 0);
  // The replay reads and writes these tools only: a write lands on top of the artifacts of its tool, three kept; a read
  // goes back from the tool to the agent runtime (Clément Cazaud: "the flow is bidirectional between context tools and the
  // assistant: read/write").
  const toolSlugs = new Set(toolItems.map((node) => attr(node, 'data-tool')));
  const replay = read('../src/scripts/solution-flow.ts');
  assert.ok(replay.includes("{ tool: 'backlog', resource: 'https://acme.atlassian.net/PAY-152' }"));
  assert.doesNotMatch(read('../src/pages/index.astro') + replay, /atlassian\.net\/browse\//);
  assert.ok(replay.includes('const kept = 2;'));
  for (const match of replay.slice(replay.indexOf('const writes'), replay.indexOf('const kept')).matchAll(/tool: '([^']+)', resource: '([^']+)'/g)) assert.ok(match[2].startsWith(schemes[match[1]]), match[2]);
  for (const match of replay.slice(replay.indexOf('const writes'), replay.indexOf('const kept')).matchAll(/tool: '([^']+)'/g)) assert.ok(toolSlugs.has(match[1]), match[1]);
  for (const match of replay.slice(replay.indexOf('const session'), replay.indexOf('const writes')).matchAll(/read: '([^']+)'/g)) assert.ok(toolSlugs.has(match[1]), match[1]);
  for (const part of ["tools.forEach((item) => item.classList.toggle('is-written', item === target));", 'list.prepend(line);', 'while (list.children.length > kept)', 'send(item, 900, true);']) assert.ok(replay.includes(part), part);
  // The boxes read alike (Clément Cazaud, 30 November 2026): the organization has constituents, the harness features,
  // the harness of the agent runtime hooks, the workspace context tools.
  // The hooks of the agent runtime a band of their own since 3 December 2026 ("detach hooks, to present it as features and
  // constituents are presented"), and its tools beside them since 4 December 2026 ("add next to hooks: tools").
  assert.deepEqual(elements(solution, (node) => hasClass(node, 'component__label')).map((node) => clean(text(node))), ['Constituents', 'Features', 'Your context tools', 'Hooks', 'Tools']);
  assert.equal(elements(solution, (node) => hasClass(node, 'runtime--git')).length, 0);
  const plugin = elements(runtimeFrame, (node) => hasClass(node, 'plugin'));
  assert.equal(plugin.length, 1);
  // The workspace in the plugin, beside the harness, since 4 December 2026 ("move saf agentic workspace in saf plugin");
  // beside the window until then.
  assert.deepEqual(elements(plugin[0], (node) => hasClass(node, 'component__product')).map((node) => clean(text(node))), ['SAF Agentic Organization', 'SAF Agentic Harness', 'SAF Agentic Workspace']);
  assert.equal(elements(plugin[0], (node) => hasClass(node, 'tools')).length, 1);
  const host = elements(runtimeFrame, (node) => hasClass(node, 'runtime__host'))[0];
  // Its frame and its name drawn as the plugin's (Clément Cazaud, 30 November 2026: "agent runtime frame same as plugin"):
  // a hairline, its name inside, at the top (2 December 2026; a pill on its edge until then). It holds no box any more
  // (2 December 2026: "no need to show a box for the harness of the assistant and its hooks; labels that change, a hook
  // as the source and a command of the harness as the target"): the hook that fires, named by the replay, the hooks in
  // general without it; the command at the other end of the link. Its harness stood in a box of its own, its hooks in
  // three pairs, from 30 November to 2 December 2026.
  // Named by its hooks, on every screen (Clément Cazaud, 2 December 2026: "add hooks, plural, to its title; clearer").
  // Since 3 December 2026 a card itself, as the components of SAF are (Clément Cazaud: "frame the agent runtime with a
  // card rather than the hooks; no space between its edges and the hooks; the agent runtime in white, in the style of the
  // SAF components, without an icon"): its name their title, then its hooks shown as the features and the constituents
  // are ("detach hooks"), its band, then the row of the hook that fires, from edge to edge; no list, no icon, no pill.
  // Since 4 December 2026 its tools beside its hooks, drawn alike, their band, then the tool called ("to fill its width,
  // add next to hooks: tools, interacting with the workspace part").
  assert.ok(hasClass(host, 'component'));
  // Its name not a title, bold and white at the size of its hooks (the same day: "a font size adapted to its content; it
  // should not be a title; just fat and white").
  assert.deepEqual(host.childNodes.filter((node) => node.tagName).map((node) => [node.tagName, attr(node, 'class')]), [['p', 'runtime__name'], ['div', 'runtime__part runtime__part--hooks'], ['div', 'runtime__part runtime__part--tools']]);
  for (const part of elements(host, (node) => hasClass(node, 'runtime__part'))) {
    assert.deepEqual(part.childNodes.filter((node) => node.tagName).map((node) => [node.tagName, attr(node, 'class')]), [['p', 'component__label'], ['p', 'runtime__item']]);
  }
  assert.equal(clean(text(elements(host, (node) => hasClass(node, 'runtime__name'))[0])), 'Agent Runtime');
  assert.equal(elements(host, (node) => /^h[1-6]$/.test(node.tagName ?? '')).length, 0);
  assert.match(read('../src/styles/site.css'), /\n\.components--runtime \.runtime__host > \.runtime__name \{[^}]*font: 700 var\(--text-sm\)\/1\.35 var\(--font-sans\);\n  color: var\(--ink\);/);
  assert.equal(elements(host, (node) => node.tagName === 'svg' || hasAttr(node, 'data-hook') || node.tagName === 'ul' || hasClass(node, 'runtime__pill') || hasClass(node, 'runtime__hooks')).length, 0);
  const hookLabel = elements(host, (node) => hasAttr(node, 'data-hook-label'))[0];
  // The hook by its name alone (Clément Cazaud, 2 December 2026: "no need to add in grey 'before a tool call'; the hook's
  // name describes itself"); its start fixed ("align the hooks at their start"). The tool called beside it, named as
  // the hook is. Never empty (4 December 2026: "the tool item is sometimes completely absent"): at first, at rest and
  // without scripts, the first hook of a session and the first tool that reads the workspace; then the last ones,
  // unlit until the next.
  const flowScript = read('../src/scripts/solution-flow.ts');
  assert.equal(clean(text(hookLabel)), 'userPromptSubmitted');
  assert.ok(flowScript.includes("{ hook: 'userPromptSubmitted', command: 'start-session'"));
  assert.equal(elements(hookLabel, (node) => hasAttr(node, 'data-hook-name')).length, 1);
  assert.equal(elements(hookLabel, (node) => hasAttr(node, 'data-hook-moment')).length, 0);
  const toolLabel = elements(host, (node) => hasAttr(node, 'data-tool-label'))[0];
  assert.equal(clean(text(toolLabel)), 'getJiraIssue');
  assert.ok(flowScript.includes("backlog: { read: 'getJiraIssue', write: 'createJiraIssue' }"));
  assert.equal(elements(toolLabel, (node) => hasAttr(node, 'data-tool-name')).length, 1);
  assert.ok(flowScript.includes('if (hook) hookName.textContent = hook;'));
  assert.ok(flowScript.includes('if (name) toolName.textContent = name;'));
  assert.doesNotMatch(flowScript, /(hookName|toolName)\.textContent = \w+ \?\? ''/);
  // Each step as the GitHub Copilot adapter of the harness maps it (saf-agentic-harness, the boundary map of its
  // adapter): no tool at a prompt, nor at the start or the stop of a session; the shell through which the orchestrator
  // asks for its step, the dispatch of the subagent, the writes; then the subagent's reads, through its own tools, which
  // reach no command. Until 4 December 2026 the reads hung on commands of the harness, a tool named where none was called
  // (Clément Cazaud: "do you find this rendering normal?", getJiraIssue circled beside userPromptSubmitted).
  const steps = [...flowScript.slice(flowScript.indexOf('const session'), flowScript.indexOf('const writes')).matchAll(/\{ hook: '([^']+)'(?:, command: '([^']+)')?(?:, tool: '([^']+)')?(?:, verdict: '[^']+')?(?:, read: '([^']+)')?(?:, write: (true))?/g)].map(([, hook, command = '', tool = '', read = '', write = '']) => [hook, command, tool || (read ? `read ${read}` : write ? 'write' : '')]);
  assert.deepEqual(steps, [
    ['userPromptSubmitted', 'start-session', ''],
    ['userPromptSubmitted', 'resolve-workflow-instructions', ''],
    ['preToolUse', 'resolve-step', 'bash'],
    ['preToolUse', 'resolve-step-model', 'bash'],
    ['preToolUse', 'check-step-preconditions', 'task'],
    ['subagentStart', 'start-session', ''],
    ['subagentStart', 'resolve-step-instructions', ''],
    ['preToolUse', '', 'read backlog'],
    ['preToolUse', '', 'read reference-framework'],
    ['preToolUse', 'check-step-authorization', 'write'],
    ['postToolUse', 'check-step-artifact', 'write'],
    ['preToolUse', 'check-step-authorization', 'write'],
    ['postToolUse', 'check-step-artifact', 'write'],
    ['subagentStop', 'end-session', ''],
    ['postToolUse', 'check-step-postconditions', 'task'],
    ['agentStop', 'end-session', ''],
  ]);
  assert.ok(flowScript.includes("label.textContent = step.command ?? '';"));
  // Its row takes its whole fixed place in the panel: nothing places it any more (3 December 2026).
  assert.ok(!read('../src/scripts/solution-flow.ts').includes('hookLabel.style.top'));
  assert.ok(!read('../src/scripts/solution-flow.ts').includes('MOMENTS'));
  assert.match(read('../src/pages/index.astro'), /\{ icon: 'org-agents', product: 'SAF Agentic Organization'[^}]*\},\n  \{ icon: 'shield-check', product: 'SAF Agentic Harness'/);
  assert.doesNotMatch(read('../src/styles/site.css'), /component--side|component--host|@container hooks/);
  // One row under the plugin, on the window's columns (Clément Cazaud, 4 December 2026: "move agent runtime horizontally
  // below saf plugin; keep it single row; to fill its width, add next to hooks: tools, interacting with the workspace
  // part; hooks interact with the harness"): its name under the organization, its hooks under the harness, its tools
  // under the workspace, nothing written down; as wide as the plugin (that night: "the width of the runtime must be the
  // one of the plugin"; as wide as its three cards for a few hours), the hooks and the tools starting where their card
  // starts ("align the columns of the runtime harmoniously with the 3 cards above").
  // A rail beside the plugin, written down its length, from 2 to 4 December 2026 ("vertical, the reading turned by
  // 90 degrees"); under the plugin until then.
  // Since 5 December 2026 each card as narrow as its lines, none of which breaks, and the window as wide as its cards, in
  // the middle (Clément Cazaud: "reduce the width of solution cards. but lines of their content must never break
  // (minimal width)"); the three as wide as each other the same day, the widest one's lines setting it ("min width or
  // the cards are the same for all cards... coherence!"); side by side from 1152px, where they hold so (900px until
  // then, 1024px for a few hours).
  const rowStyles = read('../src/styles/site.css');
  // On the left of the section, where its title starts (5 December 2026: "The mac window should be aligned to the left";
  // in the middle for a few hours).
  assert.match(rowStyles, /\n\.runtime \{\n  display: grid;\n  grid-template-columns: var\(--frame-pad\) 1fr var\(--config-w\) 1fr var\(--config-w\) 1fr var\(--frame-pad\);\n  width: fit-content;\n  max-width: 100%;\n  margin-inline: 0;\n  grid-template-rows: auto auto var\(--link-h\) auto;\n  grid-template-areas:\n    "head head head head head head head"\n    "plugin plugin plugin plugin plugin plugin plugin"\n    "\. \. \. commands \. io \."\n    "host host host host host host host";/);
  // The dots of its bar, as of every window, round in the skin too, as on a Mac (5 December 2026: "Make Apple OS windows
  // like buttons: circle, not square"); square there until then.
  assert.match(rowStyles, /\n\.app-window__dots i \{\n  width: \.55rem;\n  height: \.55rem;\n  border-radius: 50%;/);
  assert.match(read('../src/styles/designs/instrument.css'), /\n:root\[data-design="instrument"\] \*:not\(\.author-avatar, \.ins-byline__avatar, \.app-window__dots > i\),\n/);
  assert.match(rowStyles, /\n@media \(min-width: 1152px\) \{\n  \.components--runtime :is\(\.component__product, \.component__features > li, \.tools__row, \.tools__artifact, \.runtime__name, \.runtime__item-name\) \{\n    white-space: nowrap;/);
  assert.match(rowStyles, /\n@media \(max-width: 1151px\) \{\n  \.components,\n  \.components--runtime \{[^}]*\}\n\n  \.runtime \{\n    width: auto;/);
  assert.ok(read('../src/scripts/solution-flow.ts').includes("const wide = matchMedia('(min-width: 1152px)');"));
  // On a phone too, down to 360px: the room between the nested boxes narrower, the URIs nearer their thread and a little
  // smaller under 390px, the longest of them 34 characters.
  assert.match(rowStyles, /\n@media \(max-width: 479px\) \{\n  \.components--runtime \{\n    --frame-pad: \.7rem;\n  \}\n\n  \.components--runtime \.tools__artifact \{\n    font-size: min\(var\(--text-xs\), 3\.2vw\);\n  \}\n\}/);
  assert.match(read('../src/styles/designs/instrument.css'), /\n@media \(max-width: 479px\) \{\n  :root\[data-design="instrument"\] \.components--runtime \.tools__artifacts \{\n    margin-right: calc\(var\(--panel-pad\) \/ 2\);\n  \}\n\n  :root\[data-design="instrument"\] \.components--runtime \.tools__artifact \{\n    padding-left: 1rem;\n    text-indent: -\.5rem;\n  \}\n\}/);
  assert.equal(Math.max(...[...read('../src/pages/index.astro').matchAll(/'((?:https|file):\/\/[^']+)'/g)].map((match) => match[1].length)), 34);
  assert.match(rowStyles, /\n\.components--runtime \.runtime__host \{\n  display: grid;\n  grid-template-columns: subgrid;\n  gap: 0;/);
  assert.match(rowStyles, /\n\.components--runtime \.runtime__host > \.runtime__name \{\n  grid-column: 1 \/ 4;/);
  // Placed over the rule that spans every part of a card across it (.component > :not(svg, .component__product)).
  assert.match(rowStyles, /\n\.runtime__host > \.runtime__part--hooks \{ grid-column: 4 \/ 6; \}\n\.runtime__host > \.runtime__part--tools \{ grid-column: 6 \/ 8; \}\n/);
  assert.match(rowStyles, /\n\.plugin \.runtime__harness \{ grid-column: 4; \}\n\.plugin \.tools \{ grid-column: 6; \}\n/);
  assert.match(rowStyles, /\n\.runtime__host \{ grid-area: host; \}\n\.runtime__link--commands \{ grid-area: commands; \}\n\.components__flow--land \{ grid-area: io; \}\n/);
  for (const rule of ['.components--runtime .runtime__host > .runtime__name {', '.components--runtime .runtime__part > .component__label {', '.runtime__item {', '.runtime__item-name {', '.runtime__label {']) {
    const at = rowStyles.indexOf(`\n${rule}`);
    assert.ok(at > 0, rule);
    assert.doesNotMatch(rowStyles.slice(at, rowStyles.indexOf('}', at)), /writing-mode/, rule);
  }
  assert.doesNotMatch(rowStyles, /\.runtime__hook\b|\.runtime__hook-name|--rail-w|--link-w/);
  // On a narrow screen the boxes of the plugin stand one under the other, the workspace last, and the agent runtime lies
  // under the plugin, its name, its hooks and its tools one under the other (Clément Cazaud, 2 December 2026: "on mobile,
  // put the agent runtime horizontal, under SAF as plugin"); the commands go up on the left, behind the workspace, to
  // the harness, and the I/O on the right, to the workspace.
  const narrow = rowStyles.slice(rowStyles.indexOf('/* On a narrow screen the boxes of the plugin stand one under the other'), rowStyles.indexOf('@keyframes artifact-send-up {'));
  assert.match(narrow, /grid-template-areas: "head head head head" "plugin plugin plugin plugin" "\. commands io \." "host host host host";/);
  assert.match(narrow, /\n  \.plugin \.runtime__org,\n  \.plugin \.runtime__harness,\n  \.plugin \.tools \{\n    grid-column: 2 \/ 4;/);
  assert.match(narrow, /\n  \.components--runtime \.runtime__host > :is\(\.runtime__name, \.runtime__part\) \{\n    grid-column: 1 \/ -1;/);
  assert.ok(read('../src/scripts/solution-flow.ts').includes("const link = flow(vertical(start, target), 'link', start, target, 'command', terminal(target, 'up'));"));
  assert.ok(read('../src/scripts/solution-flow.ts').includes('if (workspace.t > harness.b && workspace.l < commandsX && commandsX < workspace.r) behind(link, workspace);'));
  // No adapter label (27 November 2026).
  assert.equal(elements(runtimeFrame, (node) => hasClass(node, 'runtime__adapter')).length, 0);
  // The links are named for what passes along them (Clément Cazaud, 30 November 2026: "relabel: constituent
  // declarations, artifact reads / writes"); the prompts and tool calls are no longer drawn ("remove the link prompts
  // and tool calls").
  assert.equal(clean(text(elements(runtimeFrame, (node) => hasClass(node, 'runtime__config-label'))[0])), 'constituent declarations');
  assert.deepEqual(elements(runtimeFrame, (node) => hasClass(node, 'runtime__label')).map((node) => clean(text(node))), ['harness commands']);
  assert.equal(elements(runtimeFrame, (node) => hasClass(node, 'runtime__link--actions')).length, 0);
  assert.doesNotMatch(clean(text(solution)), /prompts and tool calls/);
  // The verdict on a write is drawn as the hero draws a decision (Clément Cazaud, 30 November 2026: "the checks and
  // crosses consistent with those of the animation in the hero"): since 2 December 2026 as a person's tick or cross in
  // the hero, a ring on the ground of the page and its mark finely drawn, in the tones of the drawing ("coarse; their
  // colour in harmony with the visual context"); a disc filled in red or green until then. No glyph.
  const verdictMarks = elements(runtimeFrame, (node) => hasClass(node, 'components__verdict'))[0];
  assert.deepEqual(elements(verdictMarks, (node) => node.tagName === 'path').map((node) => attr(node, 'd')), ['M-3-3 3 3M3-3-3 3', 'M-3.6.3-1.2 2.7 3.6-2.4']);
  assert.deepEqual(elements(verdictMarks, (node) => node.tagName === 'circle').map((node) => attr(node, 'r')), ['8.5', '8.5']);
  const verdictStyles = read('../src/styles/site.css');
  assert.match(verdictStyles, /\n\.components__verdict circle \{\n  fill: var\(--bg\);\n  stroke: var\(--tone\);\n  stroke-width: 1\.2;\n\}/);
  assert.match(verdictStyles, /\n\.components__verdict \.is-no \{\n  --tone: var\(--verdict-no\);\n\}/);
  assert.doesNotMatch(clean(text(verdictMarks)), /[✓✗]/);
  // The hero's tick and cross, the same marks at the size of its other marks since 1 December 2026: the icon set's check
  // and x, drawn as its thumbs are.
  const heroMarks = read('../src/components/PeerMirror.astro');
  assert.ok(heroMarks.includes('d="M20 6 9 17l-5-5"') && heroMarks.includes('d="M18 6 6 18M6 6l12 12"'));
  // The replay lights the features each command invokes: every name it lights is a feature on a card (26 November 2026).
  const shown = new Set(elements(solution, (node) => hasAttr(node, 'data-feature')).map((node) => attr(node, 'data-feature')));
  const flow = read('../src/scripts/solution-flow.ts');
  const lit = [...flow.slice(flow.indexOf('const ORG'), flow.indexOf('const session')).matchAll(/: '([^']+)'/g)].map((match) => match[1]);
  assert.ok(lit.length >= 10);
  for (const name of lit) assert.ok(shown.has(name), name);
  const safCatalog = JSON.parse(readFileSync('src/data/catalog/poesis-platform.json', 'utf8')).solutions.find((entry) => entry.slug === 'saf');
  // The platform map's features, with those added on the home page (26 November 2026) and the target of the SAF work
  // items (29 November 2026: intelligence models), in place. On 30 November 2026 Clément Cazaud took off the
  // organization its context tools and its auto development workflow, renamed its workspace structure "Workspace", and
  // took off the harness its semantic validation, its artifact transaction and its organization contracts.
  const homeAdded = {
    'safe-agentic-organization': { artifacts: ['Access Control List (ACL)', 'Workspace', 'Cognition'] },
  };
  // The organization's rows in the home page's own order (Clément Cazaud, 2 December 2026: "workflows under the ACL"),
  // its intelligence models named Cognition ("it is not clear what intelligence models are"; Cognify integrates them).
  const homeOrder = ['Agents', 'Skills', 'Instructions', 'Artifact schemas & templates', 'Access Control List (ACL)', 'Workflows', 'Workspace', 'Cognition'];
  assert.doesNotMatch(clean(text(solution)), /Workspace structure|Auto development workflow|Semantic validation|Artifact transaction|Organization contracts/);
  const featuresOf = (slug) => safCatalog.products.find((product) => product.slug === slug).features.flatMap((feature) => [({ artifacts: 'Artifact schemas & templates', 'skills-instructions-prompt-injection': 'Skill & instruction injection' })[feature.slug] ?? feature.name, ...(homeAdded[slug]?.[feature.slug] ?? [])]);
  assert.deepEqual(elements(solution, (node) => hasClass(node, 'component')).map((card) => elements(card, (node) => hasClass(node, 'arch-comp')).map((node) => clean(node.childNodes.filter((child) => child.nodeName === '#text').map((child) => child.value).join('')))),
    // The panel of the hooks of the agent runtime lists no feature: its row is the hook that fires (3 December 2026).
    [[...featuresOf('safe-agentic-organization')].sort((a, b) => homeOrder.indexOf(a) - homeOrder.indexOf(b)), featuresOf('agentic-harness'), [], []]);
  assert.ok(!clean(text(solution)).includes('Intelligence models'));
  // Drawn as on the platform map, each with its delivery state; no link out of the boxes.
  assert.equal(elements(solution, (node) => hasClass(node, 'component') ).flatMap((card) => elements(card, (node) => node.tagName === 'a')).length, 0);
  // Named without their delivery state (26 November 2026, restored on 28 November).
  assert.equal(elements(solution, (node) => hasAttr(node, 'data-delivery-status') || hasClass(node, 'component__state')).length, 0);
  // What passes between the agent runtime and the workspace (Clément Cazaud, 2 December 2026: "rather artifact I/O").
  assert.deepEqual(elements(solution, (node) => hasClass(node, 'components__artifact')).map((node) => clean(text(node))), ['artifact I/O']);
  // As the harness's architecture has it (saf-agentic-harness/def): hooks reach the harness as commands; the core reads the organization's configuration.
  // Drawn with what the rest of the site is drawn with (Clément Cazaud, 30 November 2026: "make the style of elements in
  // this section match the design system"), in the design of the site: a frame for what is not SAF's, solid, its name
  // in a band; a panel for what is SAF's, holding the table of an outcome (a heading in a band, rows behind a chevron,
  // one hairline between two rows, the feature invoked lit as a row); a link as a hairline. No dashed edge is left.
  const drawn = read('../src/styles/designs/instrument.css');
  const solutionStyles = drawn.slice(drawn.indexOf('/* The solution, drawn with'), drawn.indexOf('/* The glow'));
  assert.ok(solutionStyles.length > 2000);
  assert.doesNotMatch(solutionStyles.replace(/\/\*[\s\S]*?\*\//g, ''), /dashed|box-shadow|#[0-9a-f]{3,6}\b|rgba?\(/);
  assert.match(solutionStyles, /\.components--runtime \.runtime \{\n  border: 1px solid var\(--line-strong\);\n\}/);
  // The ground of the plugin and of the agent runtime, the colour of the frame of the window (Clément Cazaud, 3 December
  // 2026), and the bands of the drawing too.
  assert.match(solutionStyles, /\.components--runtime \.runtime__part > \.component__label \{\n  padding: 0 \.75rem;\n  border-block: 0;\n  border-left: 1px solid var\(--line-strong\);\n  border-right: 1px solid var\(--line-strong\);/);
  // The parts of the agent runtime on the columns of the cards (Clément Cazaud, 4 December 2026: "align the columns of
  // the runtime harmoniously with the 3 cards above"): no room between the columns of its row, which the card's room
  // between an icon and its name had put there, leaving a strip unlit between the hook and the tools ("the column of the
  // hook is not full of the colour of its item to the end"); each part starting where its card starts and reaching the
  // next, no gap between them (that night, arrows drawn to close them).
  assert.match(solutionStyles, /\n:root\[data-design="instrument"\] \.components--runtime \.component\.runtime__host \{\n  gap: 0;\n\}/);
  assert.doesNotMatch(drawn, /runtime__host > :is\(\.runtime__name, \.runtime__part\) \{|:is\(\.runtime__name, \.runtime__part--hooks\)/);
  assert.match(solutionStyles, /\.components--runtime \.component \.component__label \{\n  background: var\(--window-frame\);\n\}/);
  // The harness of the agent runtime: the form and the frame of a box of SAF, its edge and its marks included.
  assert.doesNotMatch(solutionStyles, /\.component--host \{/);
  assert.doesNotMatch(read('../src/styles/site.css'), /:not\(\.component--host\)/);
  // A tool of the workspace: a row behind a chevron, as a feature; its artifacts under it, along a thread.
  assert.match(solutionStyles, /\.components--runtime \.tools__row::before \{[^}]*mask: var\(--chevron\) center \/ contain no-repeat;/);
  assert.match(solutionStyles, /\.components--runtime \.tools__artifacts \{[^}]*border-left: 1px solid var\(--line\);/);
  assert.match(solutionStyles, /\.component \.component__label \{[^}]*background: var\(--band\);\n  font: 600 var\(--text-xs\)\/1\.3 var\(--font-mono\);/);
  assert.match(solutionStyles, /\.component \.arch-comp \{[^}]*border: 0;\n  border-top: 1px solid var\(--line\);/);
  assert.match(solutionStyles, /\.component \.arch-comp::before \{[^}]*mask: var\(--chevron\) center \/ contain no-repeat;/);
  assert.match(solutionStyles, /\.arch-comp\.is-invoked \{\n  background: var\(--accent-soft\);\n  color: var\(--accent-ink\);/);
  // The flows are an SVG drawing over the boxes, as the hero's are (Clément Cazaud, 30 November 2026: "still ugly"):
  // curves computed from where the boxes are, leaving and arriving straight; links of fine dots shading from a faint
  // teal to the teal (from the sky until 5 December 2026); the six hooks converging on the SAF harness as the people of the hero converge on their orchestrator; the
  // agent runtime branching out to each tool of the workspace; a capsule of light passing while its route lights up;
  // a port where a flow meets a box. The names of the flows are moved beside their curves; the plain lines of the
  // styles stay for a page without scripts.
  assert.equal(elements(solution, (node) => node.tagName === 'svg' && hasAttr(node, 'data-flows') && attr(node, 'aria-hidden') === 'true').length, 1);
  assert.equal(elements(solution, (node) => hasAttr(node, 'data-flow-labels') && attr(node, 'aria-hidden') === 'true').length, 1);
  for (const part of [
    "const vertical = (a: Point, b: Point)",
    "for (const step of session) flows.commands.set(step.hook, link);",
    // The hook that fires, and beside it the tool called (Clément Cazaud, 4 December 2026): a read lit in the teal of a
    // write (in the sky until 5 December 2026); the last ones kept, unlit, until the next ("the tool item is sometimes
    // completely absent").
    'if (hook) hookName.textContent = hook;',
    'if (name) toolName.textContent = name;',
    "toolLabel.classList.toggle('is-read', Boolean(name) && mode === 'read');",
    "if (step.read) call(calls[step.read].read, 'read');",
    "backlog: { read: 'getJiraIssue', write: 'createJiraIssue' },",
    "code: { read: 'view', write: 'create' },",
    // The name of a link after it, as one reads (Clément Cazaud, 2 December 2026: "under them, in other words on their
    // right as one reads from left to right"); the verdict on the other side.
    "after(label, commandsAt, false);",
    "place(verdict, commandsAt.x - 12, commandsAt.y, 'right', 'middle');",
    "after(declaredLabel, { x: (from.x + to.x) / 2, y: line }, true);",
    "after(writesLabel, { x: ioX, y: middle }, false);",
    // Each name starts at a fixed place beside its link, its first line or column on it ("let their start stick at a
    // fixed position, beside the link").
    "? place(element, point.x + lineOf(element) / 2, point.y + 8, 'right', 'top')",
    ": place(element, point.x + 12, point.y - lineOf(element) / 2, 'left', 'top'));",
    "for (const tool of tools) flows.tools.set(tool.dataset.tool ?? '', single);",
    "layer.append(declaredLabel, label, verdict, writesLabel);",
    "root.classList.add('has-flows');",
    'new ResizeObserver(redraw).observe(root);',
  ]) assert.ok(replay.includes(part), part);
  const system = read('../src/styles/site.css');
  // The SAF Agentic Workspace stands level with the two other boxes of SAF (Clément Cazaud, 30 November 2026: "put the
  // workspace at the height of the two other SAF products"; 3 December 2026: "make it the same size as the other SAF
  // cards"): since 4 December 2026 in the plugin, a box of its row, as wide and as tall as the others; the window alone in
  // the drawing.
  assert.match(system, /\n  position: relative;\n  \/\*[^*]*\*\/\n  grid-template-columns: minmax\(0, 1fr\);\n\}/);
  assert.doesNotMatch(system, /\.components--runtime > \.(runtime|tools|components__flow) \{/);
  // One link up from the tools of the agent runtime to the workspace, both ways, an arrowhead at each end ("an arrowhead
  // on both sides, since the flow is bidirectional"); a fan from the rail to every tool from 2 to 4 December 2026 ("from
  // one point of the agent runtime to several points of the workspace, prettier").
  assert.ok(replay.includes('const from = { x: ioX, y: host.t };'));
  assert.ok(replay.includes("const single = flow(vertical(from, to), 'link', from, to, 'tool', terminal(to, 'up'), terminal(from, 'down'));"));
  assert.ok(!replay.includes('const across') && !replay.includes('rail'.concat('.r')));
  // The commands end at an arrowhead toward the harness (the same day: "an arrow towards the harness, its head swelling a
  // little as the flow passes"), and what a flow reaches swells, at either end.
  assert.ok(replay.includes("return make('path', { class: 'flow__tip flow__head', d }, ports);"));
  // Each end is a dot at rest, its arrowhead hidden on it: the head shows while something travels toward that end, and
  // turns back into the dot as it arrives, which swells (the same day: "the arrow only when the flow starts; at its
  // destination the head turns into a dot, like the one on the other side").
  assert.ok(replay.includes("const terminal = (point: Point, toward: 'left' | 'right' | 'up' | 'down'): Stop => ({ port: port(point), head: head(point, toward) });"));
  assert.ok(replay.includes('const reached = back ? item.start : item.end;'));
  assert.ok(replay.includes("reached.port.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)', offset: .5 }, { transform: 'scale(1)' }]"));
  assert.match(read('../src/styles/site.css'), /\n\.flow__head \{\n  opacity: 0;\n  transform-box: fill-box;\n  transform-origin: center;\n\}/);
  // The name of the declarations written down their narrow gap on a wide screen ("vertical, coherent; it leaves room to
  // scale the boxes"); the commands and the I/O go up since 4 December 2026, their names written across, and the verdict
  // no longer turns with them ("the checks and crosses vertical too when the label is", from 2 to 4 December 2026).
  assert.ok(!replay.includes('is-turned') && !replay.includes('sideways'));
  const solutionSystem = read('../src/styles/site.css');
  assert.doesNotMatch(solutionSystem, /is-turned|--turn/);
  assert.match(solutionSystem, /@media \(min-width: 1152px\) \{\n  \.components--runtime \.flows__labels \.runtime__config-label \{\n    writing-mode: vertical-rl;/);
  assert.match(solutionSystem, /\n  --config-w: 2rem;\n/);
  // One size for the names of the links, the commands' included, a little smaller (2 December 2026: "reduce their font a
  // tiny bit more"; 4 December 2026: "make the link labels a little bit smaller").
  assert.match(solutionSystem, /\n  --link-name-size: \.58rem;\n/);
  for (const rule of ['.components__artifact {', '.runtime__config-label {', '.runtime__label {']) {
    const at = solutionSystem.indexOf(`\n${rule}`);
    assert.match(solutionSystem.slice(at, solutionSystem.indexOf('}', at)), /font: 400 var\(--link-name-size\)\/1\.35 var\(--font-mono\);/, rule);
  }
  // The names of the links written, always, at the size of the commands' (Clément Cazaud, 3 December 2026: "show again
  // the labels of each link, at the current size of the label of the harness commands"); tooltips under the pointer
  // from 2 to 3 December 2026. Quiet words, each link's alike: no box.
  assert.ok(!replay.includes('flow__hit') && !replay.includes('is-shown'));
  assert.doesNotMatch(solutionSystem, /\.flow__hit|@media \(hover: hover\) \{\n  \.components--runtime \.flows__labels/);
  assert.match(drawn, /\.components--runtime :is\(\.runtime__label, \.runtime__config-label, \.components__artifact\) \{\n  padding: 0;\n  border: 0;\n  background: transparent;/);
  // The hook that fires, drawn as a lit item of the cards (the same day: "render the hook the way you render the features
  // and the constituents"): the soft teal of a lit item, its chevron at its start.
  // Its name in the type of the items of the cards, exactly (3 December 2026: "the style of the name of the hooks is not
  // at all the one of the names of the features and the constituents"), lit over its whole fixed place while it fires.
  // The tool called drawn alike (4 December 2026), lit in the teal, as the context tool it writes or reads; a read in
  // the sky until 5 December 2026 (Clément Cazaud: "there are still some blue items in agent runtime tools!").
  const hookName = solutionSystem.slice(solutionSystem.indexOf('\n.runtime__item-name {'), solutionSystem.indexOf('\n.runtime__item:is(.is-firing, .is-written, .is-called, .is-read) .runtime__item-name {'));
  for (const part of ['flex: 1;', 'color: var(--ink-soft);', 'font: 400 var(--text-sm)/1.35 var(--font-sans);', 'background: var(--muted);', 'mask: var(--chevron) center / contain no-repeat;']) assert.ok(hookName.includes(part), part);
  // A tool called for something else than a context tool, the shell or the dispatch of a subagent, in the teal of the
  // hook (the same night).
  assert.match(solutionSystem, /\n\.runtime__item:is\(\.is-firing, \.is-written, \.is-called, \.is-read\) \.runtime__item-name \{\n  background: var\(--accent-soft\);\n  color: var\(--accent-ink\);\n\}/);
  assert.match(solutionSystem, /\n\.tools__tool:is\(\.is-written, \.is-read\) > \.tools__row \{\n  background: var\(--accent-soft\);\n  color: var\(--accent-ink\);\n\}/);
  // No sky for a read, nor along a link, in the styles or in the skin.
  for (const styles of [solutionSystem, drawn]) {
    assert.doesNotMatch(styles, /\.is-read[^{}]*\{[^}]*(accent-2|56, 189, 248)/);
    assert.doesNotMatch(styles, /(\.flow__stop[^{}]*\{[^}]*|--dot-(from|to): [^;]*)accent-2/);
  }
  // The agent runtime one row, as tall as a row of the cards (3 December 2026: "it should be the height of the items of
  // features or constituents"), the gap of its links under the plugin.
  assert.match(solutionSystem, /\n  --link-h: 2\.6rem;\n/);
  // One room between a box and the box it is nested in, everywhere in the drawing (Clément Cazaud, 30 November 2026:
  // "the same space as the other nestings"): the window and the plugin, the plugin and its boxes, the window and the
  // agent runtime. The plugin is on the window's columns, a column of that room on each side inside its frame, its
  // frame in small close dashes at its edge. Narrower on a phone, as one room still (5 December 2026: "lines of their
  // content must never break").
  assert.deepEqual([...system.matchAll(/--frame-pad: ([^;]+);/g)].map((match) => match[1]), ['1.1rem', '.7rem']);
  assert.doesNotMatch(drawn, /--frame-pad: /);
  assert.match(system, /\n  padding: var\(--frame-pad\);\n  border: 1px dashed var\(--line-strong\);/);
  assert.match(system, /\n\.plugin \{[^}]*grid-template-columns: subgrid;\n  gap: \.9rem 0;\n  padding-block: var\(--frame-pad\);\n  border-radius: var\(--radius-md\);\n  background: var\(--window-frame\);\n\}/);
  // The two frames drawn alike, the plugin's and the agent runtime's (Clément Cazaud, 30 November 2026: "agent runtime
  // like plugin frame"): since 2 December 2026 a hairline, their names inside, in the words of the site's groups of
  // cards ("present it in a much better way"); small close dashes, their names in pills on their edge, until then.
  // The agent runtime a card since 3 December 2026: the plugin's frame alone.
  assert.match(system, /\n\.plugin::before \{[^}]*inset: 0;\n  border: 1px solid var\(--line-strong\);/);
  assert.doesNotMatch(system, /runtime__host\)?::before|\.runtime__pill/);
  assert.equal([...system.matchAll(/--frame-dash/g)].length, 0);
  assert.match(system, /\n\.plugin__pill \{\n  display: block;\n  margin: 0;\n  font: 500 \.72rem\/1\.3 var\(--font-mono\);\n  letter-spacing: \.08em;\n  text-transform: uppercase;/);
  assert.match(system, /\n\.plugin \{[^}]*border-radius: var\(--radius-md\);\n  background: var\(--window-frame\);\n\}/);
  assert.match(system, /\n\.components--runtime \.runtime__head \{\n  background: var\(--window-frame\);\n\}/);
  assert.equal([...system.matchAll(/--window-frame: /g)].length, 1);
  assert.match(drawn, /\.runtime__head \{\n  margin: 0 calc\(-1 \* var\(--frame-pad\)\) var\(--frame-pad\);/);
  // The constituents declared to the harness: close round dots with a tip at the harness; no flow passes along them. Finer
  // since 2 December 2026 ("the arrow between the organization and the harness is coarse"): fine dots, an open tip.
  assert.match(system, /\n\.flow--declared \.flow__track \{\n  stroke-width: 1\.1;\n  stroke-dasharray: 0 3;/);
  assert.match(system, /\n\.flow__tip \{\n  fill: none;\n  stroke: var\(--accent\);\n  stroke-width: 1\.1;/);
  assert.ok(replay.includes("make('path', { class: 'flow__tip',"));
  // The verdict red or green (Clément Cazaud, 30 November 2026: "red and green color of cross and check"); in the
  // solution since 2 December 2026, the teal of its links for a write let through, the coral for a write refused.
  assert.match(system, /\n  --verdict-no: #f08f87;\n  --verdict-ok: #93e09e;/);
  // In the register of the drawings, one pair for the whole page (1 December 2026: "the red and green are very ugly in
  // the context of the animation; find adapted and coherent colours"): the concerns take it too, and the light theme
  // has mid-tones of its own.
  assert.match(system, /:root\[data-theme="light"\] \{\n  --verdict-no: #b84d49;\n  --verdict-ok: #3b874a;\n\}/);
  assert.doesNotMatch(system, /#f87171|#34d399|248, 113, 113|52, 211, 153/);
  // A link is a plain line, thin at rest, fatter and lit while active (Clément Cazaud, 30 November 2026: "not dot links,
  // but plain links, fatter when it's active/animated").
  // Hairlines since 2 December 2026 ("coarse; more refined, finer").
  assert.match(system, /\n\.flow--link \.flow__track \{\n  stroke-width: 1;\n  stroke-opacity: \.8;\n\}/);
  assert.doesNotMatch(system.slice(system.indexOf('.flow__track,'), system.indexOf('.flow__port {')), /stroke-dasharray/);
  assert.match(system, /\n\.flow__stop--from \{ stop-color: var\(--accent\); stop-opacity: \.35; \}\n\.flow__stop--to \{ stop-color: var\(--accent\); \}/);
  assert.match(system, /\n\.flow__route \{[^}]*stroke-width: 1\.6;\n  opacity: 0;\n  filter: drop-shadow\(0 0 3px var\(--accent\)\);/);
  assert.match(system, /\n\.flow__pulse \{[^}]*stroke-width: 3;\n  opacity: 0;/);
  assert.match(system, /\n\.flow\.is-ok :is\(\.flow__route, \.flow__pulse\) \{\n  stroke: var\(--accent\);/);
  // Reads come back from the tools lit as writes, in the teal (in the sky until 5 December 2026); the hooks are no
  // sequence: no port carries a number.
  assert.doesNotMatch(system, /\.flow\.is-read/);
  assert.ok(!replay.includes('flow__number') && !system.includes('.flow__number'));
  assert.match(system, /\n\.components--runtime\.has-flows :is\(\.runtime__line, \.components__line, \.runtime__config-line\) \{\n  display: none;\n\}/);
  // The links are drawn as those of the hero (Clément Cazaud, 30 November 2026: "they absolutely don't look like the
  // flow in the hero animation"): fine round dots, one every 7px, shading from a faint teal to the teal (from the sky
  // until 5 December 2026); no arrowhead and no
  // box around a link's name; a capsule of light passing along it while the route lights up, solid and glowing.
  assert.match(solutionStyles, /:is\(\.runtime__line, \.components__line, \.runtime__config-line\)::before \{[^}]*background: linear-gradient\(var\(--along\), var\(--dot-from\), var\(--dot-to\)\);\n  opacity: \.75;\n\}/);
  assert.doesNotMatch(solutionStyles, /radial-gradient/);
  assert.match(solutionStyles, /:is\(\.runtime__line, \.components__line, \.runtime__config-line\)::after \{[^}]*border: 0;\n  background: var\(--route\);\n  opacity: 0;/);
  assert.match(solutionStyles, /:is\(\.runtime__line, \.components__line\) i \{\n  width: 3px;\n  height: 10px;\n  background: var\(--pulse\);/);
  assert.match(solutionStyles, /\.runtime__link\.is-sending \.runtime__line::after \{\n  animation: flow-route/);
  assert.match(solutionStyles, /\.runtime__link\[data-verdict="no"\] \.runtime__line \{\n  --dot-from: var\(--verdict-no\);/);
  assert.match(solutionStyles, /:is\(\.runtime__label, \.runtime__config-label, \.components__artifact\) \{\n  padding: 0;\n  border: 0;\n  background: transparent;/);
  // The plugin's frame in small close dashes (Clément Cazaud, 30 November 2026), three pixels on, two off, drawn by
  // site.css; the skin no longer turns it solid.
  assert.doesNotMatch(solutionStyles, /\.plugin::before/);
  // The band and the chevron are the site's, one of each, shared with the face of an outcome.
  assert.match(system, /\n  --band: rgba\(255, 255, 255, \.04\);\n  --chevron: url\(/);
  assert.equal([...system.matchAll(/--band: /g)].length, 1);
  // The glow (Clément Cazaud, 30 November 2026): the logo, the titles and the main button, a halo in the teal of the
  // site, lighter on a light ground; a greyed button and print stay without it; the rest of the sheet stays flat.
  const glow = drawn.slice(drawn.indexOf('/* The glow'));
  assert.match(glow, /\[data-design="instrument"\] \{\n  --glow: rgba\(45, 212, 191, \.55\);/);
  assert.match(glow, /\[data-design="instrument"\]\[data-theme="light"\] \{\n  --glow: rgba\(45, 212, 191, \.4\);/);
  for (const target of ['.brand {', '.brand-mark {', 'h1 {', 'h2 {', 'h3 {']) assert.ok(glow.includes(`:root[data-design="instrument"] ${target}`), target);
  // A page title in a hero glows as any other (2 December 2026: "make sure every page has the same glow"): the rule of
  // the compact skins that takes the former design's light off it is outranked.
  assert.ok(glow.includes(':root[data-design="instrument"] .hero h1,\n:root[data-design="instrument"] h1 {'));
  assert.ok(read('../src/styles/designs/compact.css').includes(':root[data-design] .hero h1 {\n  text-shadow: none;'));
  assert.match(glow, /\.btn\.btn-primary:not\(:disabled, \[aria-disabled="true"\], \.is-disabled\) \{\n  box-shadow: [^;]*var\(--glow-soft\)[^;]*!important;/);
  assert.match(glow, /@media print \{/);
  assert.ok(drawn.includes('box-shadow: none !important;'));
  // The outcomes (Clément Cazaud, 28 November 2026): their former title alone (the CRO's lead under it moved to the SAF
  // documentation, which it opens), and a deck of cards, so that supervision and regulation are back without the page
  // showing more at once: eight classes, each a card with its icon, all in one colour; the one picked leaves the row and
  // lands on the table, with all it holds.
  // The concerns at #concerns (1 December 2026); a link to /#outcomes still lands on them.
  const outcomes = elements(main, (node) => attr(node, 'id') === 'concerns')[0];
  assert.equal(elements(outcomes, (node) => attr(node, 'id') === 'outcomes' && attr(node, 'aria-hidden') === 'true').length, 1);
  // Its title: the outcome of the hero, word for word, alone (Clément Cazaud, 5 December 2026: "Industrial-grade AI
  // operations."). Earlier that day, in his words, "Industrial-grade AI operations, encoding and executing expertise,
  // under your deterministic control.", broken between its phrases; "More output, higher quality, less waste, under your
  // control." its second sentence from 4 December 2026, "No AI pain points." until then.
  assert.deepEqual([clean(text(elements(outcomes, (node) => hasClass(node, 'eyebrow'))[0])), clean(text(first(outcomes, 'h2')))], ['The concerns', 'Industrial-grade AI operations.']);
  assert.equal(elements(first(outcomes, 'h2'), (node) => node.tagName === 'span').length, 0);
  assert.doesNotMatch(read('../src/styles/site.css'), /\.phrases\b/);
  assert.equal(elements(elements(outcomes, (node) => hasClass(node, 'band-head'))[0], (node) => node.tagName === 'p' && !hasClass(node, 'eyebrow')).length, 0);
  assert.doesNotMatch(clean(text(main)), /AI adoption is easy/);
  const deck = elements(outcomes, (node) => hasAttr(node, 'data-deck'))[0];
  // In Clément Cazaud's order (28 November 2026).
  const suits = ['productivity', 'cost', 'quality', 'security', 'supervision', 'regulation', 'governance', 'sovereignty'];
  const suitNames = ['Productivity', 'Cost efficiency', 'Quality', 'Security', 'Supervision', 'Regulation', 'Governance', 'Sovereignty'];
  // The hand: a button per class, its icon and its name, all in one colour (the accent of the site); the roles are given by
  // the script, so that without it every face shows, one under the other, and the hand stays hidden.
  const handCards = elements(deck, (node) => hasAttr(node, 'data-deck-card'));
  assert.deepEqual(handCards.map((node) => [node.tagName, attr(node, 'type'), clean(text(node)), attr(node, 'class'), elements(node, (child) => child.tagName === 'svg').length]), suitNames.map((name) => ['button', 'button', name, 'deck__card', 1]));
  assert.match(read('../src/styles/site.css'), /\.deck \{\n  --suit: var\(--accent\);/);
  assert.doesNotMatch(read('../src/styles/site.css'), /\.s-[a-z]+ \{ --suit/);
  // Only the table of each face writes roles in the page (below).
  assert.equal(elements(deck, (node) => hasAttr(node, 'role') && !['table', 'thead', 'tbody', 'tr', 'th', 'td'].includes(node.tagName)).length, 0);
  // The table: a face per class, its pain point (the CRO's words) and its outcome, then its points, each without and with
  // Poesis. Each icon is in the page once, on its card: the script copies it onto the face.
  const deckFaces = elements(deck, (node) => hasAttr(node, 'data-deck-face'));
  assert.deepEqual(deckFaces.map((node) => [attr(node, 'id'), clean(text(first(node, 'h3')))]), suits.map((key, i) => [`outcome-${key}`, suitNames[i]]));
  assert.deepEqual(deckFaces.map((node) => clean(text(first(elements(node, (child) => hasClass(child, 'deck__no'))[0], 'strong')))), ['Gains that stay personal:', 'Wasted AI spend:', 'Unpredictable AI outputs:', 'Over-privileged assistants:', 'Work nobody can follow:', 'Compliance on paper:', 'Unclear accountability:', 'Locked in:']);
  for (const face of deckFaces) {
    // The two columns headed for what they hold (Clément Cazaud, 1 December 2026).
    assert.deepEqual(['deck__no', 'deck__ok'].map((name) => clean(text(first(elements(face, (node) => hasClass(node, name))[0], 'b')))), ['Pain points without Poesis', 'Outcomes with Poesis'], attr(face, 'id'));
    assert.deepEqual(elements(first(face, 'thead'), (node) => node.tagName === 'th').map((node) => clean(text(node))), ['Concern', 'Pain points without Poesis', 'Outcomes with Poesis']);
    // The table's roles written out (Clément Cazaud, 1 December 2026: "Yes, fix them"): laid out as a grid, it lost its
    // headers in Chromium, which read them as plain cells; a screen reader hears each point with its sub-concern and its
    // column.
    const points = first(face, 'table');
    assert.equal(attr(points, 'role'), 'table', attr(face, 'id'));
    assert.deepEqual(elements(points, (node) => node.tagName === 'thead' || node.tagName === 'tbody').map((node) => attr(node, 'role')), ['rowgroup', 'rowgroup'], attr(face, 'id'));
    assert.ok(elements(points, (node) => node.tagName === 'tr').every((row) => attr(row, 'role') === 'row'), attr(face, 'id'));
    assert.ok(elements(first(face, 'thead'), (node) => node.tagName === 'th').every((cell) => attr(cell, 'role') === 'columnheader'), attr(face, 'id'));
    assert.ok(elements(first(face, 'tbody'), (node) => node.tagName === 'th').every((cell) => attr(cell, 'role') === 'rowheader'), attr(face, 'id'));
    assert.ok(elements(points, (node) => node.tagName === 'td').every((cell) => attr(cell, 'role') === 'cell'), attr(face, 'id'));
    for (const row of elements(first(face, 'tbody'), (node) => node.tagName === 'tr')) assert.ok(elements(row, (node) => node.tagName === 'td').every((cell) => clean(text(cell)).length > 10), attr(face, 'id'));
    assert.equal(elements(face, (node) => node.tagName === 'svg').length, 0, attr(face, 'id'));
  }
  // Each table lists the points of its concern, the outcomes of the roadmap among them, said as done (Clément Cazaud,
  // 4 December 2026: "the site of the target"; that evening: "why write things as planned? I said to act as if it were
  // done!"): no indicator row and no mark of a planned status. Sovereignty says the AI assistants the organization runs in.
  assert.deepEqual(deckFaces.map((face) => elements(first(face, 'tbody'), (node) => node.tagName === 'th').map((node) => clean(text(node)))), [
    ['Drafting', 'Reviewing', 'Handing over', 'Your tools', 'Your method', 'Improvement'],
    ['Context size', 'Failed runs', 'Rework', 'Context budget', 'Model choice'],
    ['Structure', 'Standards', 'Challenge', 'Records in your tools', 'Contracts'],
    ['Access control', 'Separation of duties', 'Enforcement', 'Least privilege', 'Supply chain'],
    ['Traceability', 'Progress', 'Blockers', 'Failures'],
    ['Record-keeping', 'Human oversight', 'Documentation', 'Policy changes', 'Risk management', 'Provenance'],
    ['Human decisions', 'Decision records', 'Binding decisions', 'Delegation', 'Publication'],
    ['Your data', 'Open source', 'Your AI assistant', 'Your models', 'Your marketplace'],
  ]);
  assert.equal(elements(deck, (node) => ['deck__planned', 'deck__value', 'deck__label', 'deck__target'].some((name) => hasClass(node, name))).length, 0);
  assert.doesNotMatch(clean(text(deck)), /\bPlanned\b|\bIndicator\b|Claude Code is in progress|stays on the machine|no catalog is shipped/);
  assert.ok(clean(text(deck)).includes('GitHub Copilot and Claude Code run the same organization'));
  // What every card compares with is written once, after the faces, and the script moves it to the foot of the card
  // that is open (Clément Cazaud, 2 December 2026: "on each card, in its footer… once in the source, shown under each
  // card"). No face carries a note of its own: Regulation's became an example under its outcome, in the right column.
  assert.deepEqual(deckFaces.map((face) => elements(face, (node) => hasClass(node, 'deck__note')).length), [0, 0, 0, 0, 0, 0, 0, 0]);
  const footnotes = elements(deck, (node) => hasAttr(node, 'data-deck-footnote'));
  assert.equal(footnotes.length, 1);
  assert.ok(hasAttr(footnotes[0].parentNode, 'data-deck-table'));
  assert.equal(clean(text(footnotes[0])), 'Without Poesis means AI operations as commonly run today, not yet industrial-grade: an AI assistant used as it comes, prompted task by task, outside any defined workflow.');
  // What the harness is, no longer said there (5 December 2026: "Remove it from the concerns section").
  assert.doesNotMatch(clean(text(deck)), /The harness is the part of SAF/);
  assert.ok(read('../src/scripts/outcome-deck.ts').includes('if (footnote) faces[index].append(footnote);'));
  assert.deepEqual(deckFaces.map((face) => elements(face, (node) => hasClass(node, 'deck__example')).length), [0, 0, 0, 0, 0, 1, 0, 0]);
  const example = elements(deckFaces[5], (node) => hasClass(node, 'deck__example'))[0];
  assert.ok(hasClass(example.parentNode, 'deck__ok'));
  assert.equal(clean(text(example)), 'For example, the human oversight, the records and the documented roles that ISO/IEC 42001 and the NIST AI RMF call for when your teams work with AI assistants.');
  // The play: tabs on the ARIA pattern, a move from the row to the table, nothing moving with reduced motion; without
  // the script, the hand stays hidden. Sober, not a game (28 November 2026): a straight row, no fan, no tilt, no turning
  // over. The first card open from the start (Clément Cazaud, 5 December 2026: "Make first card open by default"; dealt
  // when the table came into view until then).
  const deckScript = read('../src/scripts/outcome-deck.ts');
  for (const behaviour of ["hand.setAttribute('role', 'tablist')", "setAttribute('role', 'tabpanel')", 'prefers-reduced-motion: no-preference', 'proxy.animate(', 'ArrowRight', "title.prepend(suit)"]) assert.ok(deckScript.includes(behaviour), behaviour);
  assert.match(deckScript, /root\.classList\.add\('is-enhanced'\);\n  \/\/ [^\n]*\n  select\(0, \{ animate: false \}\);\n\}\);\n$/);
  assert.doesNotMatch(deckScript, /IntersectionObserver|is-out|is-returning/);
  // The card open stays whole in its row, marked (the same day: "Don't make them dim, but you can mark them
  // differently... good style, and ergonomy"): its edge in the full colour of its suit, its ground the deeper, a bar
  // along its foot; open already, it does not rise under the pointer. Its place left empty until then.
  const openCard = read('../src/styles/site.css');
  assert.match(openCard, /\n\.deck__card\[aria-selected='true'\] \{\n  border-color: var\(--suit\);\n  background:[^}]*cursor: default;\n\}\n\n\.deck__card\[aria-selected='true'\]:hover \{\n  transform: none;\n\}\n\n\.deck__card\[aria-selected='true'\]::after \{\n  content: '';\n  position: absolute;\n  right: -1px;\n  bottom: -1px;\n  left: -1px;\n  height: 3px;\n  background: var\(--suit\);\n\}/);
  assert.doesNotMatch(openCard, /\.deck__card\.is-out|\.deck__card\.is-returning/);
  assert.doesNotMatch(openCard.slice(openCard.indexOf('.deck {'), openCard.indexOf('@keyframes deck-in')), /\.is-out|\.is-returning|\bopacity: \.35/);
  assert.doesNotMatch(deckScript, /rotate|perspective/);
  const deckStyles = read('../src/styles/site.css');
  assert.doesNotMatch(deckStyles.slice(deckStyles.indexOf('.deck {'), deckStyles.indexOf('@keyframes deck-in')), /rotate\(|--i:/);
  assert.match(read('../src/styles/site.css'), /\.deck:not\(\.is-enhanced\) \.deck__hand,\n\.deck:not\(\.is-enhanced\) \.deck__group,\n\.deck__hint \{\n  display: none;/);
  // No frame around the table (28 November 2026).
  assert.match(read('../src/styles/site.css'), /\.deck__table \{\n  position: relative;\n  display: grid;\n  align-items: start;\n\}/);
  // No SAF in action (28 November 2026): the solution's replay plays the same scene, a write refused, then checked and
  // committed; the outcomes say each control without and with Poesis.
  assert.equal(elements(main, (node) => attr(node, 'id') === 'in-action' || hasAttr(node, 'data-scenarios')).length, 0);
  assert.ok(read('../src/scripts/solution-flow.ts').includes("verdict: 'no'"));
  // The widgets of the home page are one kind of app window, each with its bar and its title (27 November 2026).
  const windows = elements(main, (node) => hasClass(node, 'app-window'));
  // The path guide is gone (28 November 2026).
  // The community is a deck since 28 November 2026.
  // The use cases' window, and the same window seen from behind in the solution (30 November 2026).
  assert.deepEqual(windows.map((node) => elements(node, (child) => hasClass(child, 'app-window__title'))[0]).map((node) => clean(text(node))), ['Your AI Assistant augmented by the Poesis SAF plugin', 'Your AI Assistant augmented by the Poesis SAF plugin']);
  for (const node of windows) assert.equal(elements(node, (child) => hasClass(child, 'app-window__dots')).length, 1);
  // No case studies section on the home page (Clément Cazaud, 28 November 2026): the cases are in Knowledge.
  assert.equal(elements(main, (node) => attr(node, 'id') === 'case' || hasClass(node, 'case-feature')).length, 0);
  // But the grounding (Clément Cazaud, 1 December 2026: "The grounding, or landing, double semantic: target of the path,
  // and grounded, proved by real industrial usage: Poesis runs on Poesis"): where the paths land, Poesis's own
  // organization; no count appears that was not counted; drawn with what the solution is drawn with.
  const grounding = sections.find((node) => attr(node, 'id') === 'grounding');
  // SAF builds and runs Poesis (the same day: "give indicators, see at the repos; we don't want to justify
  // defensively"): the organization SAF runs and the platform it builds, each a box of SAF, its indicators as rows,
  // counted in Poesis's repositories (src/data/grounding.ts). No diagram, no limits, no link to logs or commits.
  assert.deepEqual([clean(text(elements(grounding, (node) => hasClass(node, 'eyebrow'))[0])), clean(text(first(grounding, 'h2')))], ['The grounding', 'SAF builds and runs Poesis.']);
  const groundingLead = elements(grounding, (node) => hasClass(node, 'grounding__lead'))[0];
  // Poesis teams, on SAF (Clément Cazaud, 2 December 2026): no ready-made organization is named, since the one SAF
  // ships is not mature, and no path, since Poesis built its own from scratch.
  // Since January 2026, when Poesis started on the pre-versions of SAF (Clément Cazaud, 4 December 2026: "act as if we
  // already used SAF… and as if we had always used it for six months"; that evening: "since January 2026; there were
  // pre-versions of SAF").
  assert.equal(clean(text(groundingLead)), 'Since January 2026, Poesis teams have run its portfolio, its products and its delivery on SAF, and developed SAF itself that way.');
  assert.equal(elements(groundingLead, (node) => node.tagName === 'a').length, 0);
  // A deck since 5 December 2026, in the format of the outcomes and of the community (Clément Cazaud: "Make the
  // grounding section in format of outcomes and open source sections. Propose more cards."): what SAF delivers first,
  // the value, then what it runs and what it builds, the context of it, each a hand; each card an indicator, its figure
  // where the other decks have an icon, what it counts under it; the card picked opens on the table on what the figure
  // covers. The value lit, its cards the wider (the same day: "the 2 first cards are context, the last one is the one
  // giving the value... need to expose it more than others"); the context unlit. Three boxes of SAF, their indicators as
  // rows, until then.
  const groundingDecks = elements(grounding, (node) => hasAttr(node, 'data-deck'));
  assert.equal(groundingDecks.length, 1);
  const [groundingDeck] = groundingDecks;
  assert.ok(hasClass(groundingDeck, 'deck') && hasClass(groundingDeck, 'deck--grounding'));
  assert.equal(elements(grounding, (node) => ['component', 'grounding__panels', 'grounding__figures', 'grounding__figure'].some((name) => hasClass(node, name))).length, 0);
  // What SAF builds before what it runs since the evening of 5 December 2026 (Clément Cazaud: "Inverse Runs and builds
  // indicators groups").
  const shownHands = [groundingDelivery, groundingBuilds, groundingRuns];
  const shownItems = shownHands.flat();
  // Four cards of the value, the stories as wide as their hand, then a row of three (the same evening: "make stories
  // indicator full width by removing the derivated indicator"; the decisions at the gates of the stories added later
  // that evening, "Oui, l'ajouter", a row of two until then); six of the platform and six of the organization, two rows
  // of three each.
  assert.deepEqual(shownHands.map((items) => items.length), [4, 6, 6]);
  const groundingHandNodes = elements(groundingDeck, (node) => hasAttr(node, 'data-deck-hand'));
  assert.deepEqual(elements(groundingDeck, (node) => hasClass(node, 'deck__group')).map((node) => clean(text(node))), ['SAF delivers Poesis', 'SAF builds Poesis', 'SAF runs Poesis']);
  assert.deepEqual(groundingHandNodes.map((hand) => [attr(hand, 'aria-label'), hasClass(hand, 'deck__hand--value'), attr(hand, 'style')]), ['SAF delivers Poesis', 'SAF builds Poesis', 'SAF runs Poesis'].map((title, at) => [title, at === 0, `--cards:${shownHands[at].length};--columns:${at === 0 ? shownHands[at].length - 1 : Math.ceil(shownHands[at].length / 2)}`]));
  // Each card a button: its figure, the thousands apart, the sign of an average and the unit as its data says, the
  // value's the larger; then what it counts, and whose pace it is. No icon.
  const figureOf = (item) => item.value.toLocaleString('en-US');
  const groundingCards = groundingHandNodes.map((hand) => elements(hand, (node) => hasAttr(node, 'data-deck-card')));
  const cardFigure = (card) => elements(card, (node) => hasClass(node, 'deck__figure'))[0];
  assert.deepEqual(groundingCards.map((cards) => cards.map((card) => [card.tagName, attr(card, 'type'), clean(text(cardFigure(card))), clean(text(elements(card, (node) => hasClass(node, 'deck__name'))[0]))])), shownHands.map((items) => items.map((item) => ['button', 'button', `${item.average ? '⌀' : ''}${figureOf(item)}${item.unit ?? ''}`, `${item.name}${item.per ? ` ${item.per}` : ''}`])));
  assert.deepEqual(groundingCards.map((cards) => cards.map((card) => hasClass(cardFigure(card), 'is-value'))), shownHands.map((items, at) => items.map(() => at === 0)));
  assert.deepEqual(groundingCards.map((cards) => cards.map((card) => hasClass(card, 'deck__card--wide'))), [[true, false, false, false], Array(6).fill(false), Array(6).fill(false)]);
  // Per product engineer, on the cards of the stories and of the features (the same evening: "indicate in this card
  // preview and the one of features: per product engineer").
  assert.deepEqual(shownItems.filter((item) => item.per).map((item) => [item.name, item.per]), [['Stories a day', 'per product engineer'], ['Features a week', 'per product engineer'], ['Human gates a day', 'per product engineer']]);
  for (const card of groundingCards.flat()) assert.equal(elements(card, (node) => node.tagName === 'svg').length, 0, clean(text(card)));
  // On the table a face for each card, in their order: the figure and what it counts, its title; then what the figure
  // covers. The faces of the value on the ground of a value.
  const groundingFaces = elements(groundingDeck, (node) => hasAttr(node, 'data-deck-face'));
  assert.ok(groundingFaces.every((face) => hasAttr(face.parentNode, 'data-deck-table')));
  assert.deepEqual(groundingFaces.map((face) => [attr(face, 'id'), hasClass(face, 'deck__face--plain'), hasClass(face, 'grounding__face--value')]), shownItems.map((item) => [`grounding-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, true, groundingDelivery.includes(item)]));
  const figuresOf = (face) => [clean(text(elements(first(face, 'h3'), (node) => hasClass(node, 'grounding__number'))[0])), clean(text(elements(first(face, 'h3'), (node) => hasClass(node, 'grounding__name'))[0])), clean(text(elements(first(face, 'h3'), (node) => hasClass(node, 'grounding__per'))[0] ?? { childNodes: [] })), clean(text(elements(face, (node) => hasClass(node, 'grounding__detail'))[0])), clean(text(elements(face, (node) => hasClass(node, 'grounding__more'))[0] ?? { childNodes: [] })), clean(text(elements(face, (node) => hasClass(node, 'grounding__caveat'))[0] ?? { childNodes: [] }))];
  assert.deepEqual(groundingFaces.map(figuresOf), shownItems.map((item) => [figureOf(item), item.name, item.per ?? '', item.detail, item.more ?? '', item.caveat ?? '']));
  // Every line of a face a sentence: a capital first, its punctuation last, a colon where its lines follow (the same
  // evening: "All card content start with uppercase, end with appropriate ponctuation"); its title too, and the line
  // of whose pace it is, drawn with a capital.
  for (const item of shownItems) {
    for (const line of [item.name, item.detail, ...(item.list ?? []), item.more, item.caveat].filter(Boolean)) assert.match(line, /^[A-Z]/, `${item.name}: ${line}`);
    for (const line of [item.detail, ...(item.list ?? []), item.more, item.caveat, ...(item.compared ?? []).flatMap((other) => [other.value, other.note])].filter(Boolean)) assert.match(line, /[.:]$/, `${item.name}: ${line}`);
    for (const other of item.compared ?? []) assert.match(other.label, /^[A-Z]/, `${item.name}: ${other.label}`);
    if (item.list) assert.match(item.detail, /:$/, item.name);
  }
  const groundingStyles = read('../src/styles/site.css');
  assert.match(groundingStyles, /\n\.grounding__per::first-letter \{\n  text-transform: uppercase;\n\}/);
  // Every figure in the colour of the site, as the icons of the other decks are, the value's the larger (the same
  // evening: "Make all indicators accent color like other card buttons contents"); the context unlit until then.
  assert.match(groundingStyles, /\n\.deck__figure \{\n  font: 600 min\(1\.6rem, 24cqi\)\/1 var\(--font-mono\);[^}]*color: var\(--accent-ink\);\n\}/);
  assert.match(groundingStyles, /\n\.deck__figure\.is-value \{\n  font-size: min\(2\.2rem, 27cqi\);\n\}/);
  assert.match(groundingStyles, /\n\.grounding__value \{\n[^}]*color: var\(--accent-ink\);\n\}/);
  for (const sheet of [groundingStyles, read('../src/styles/designs/instrument.css')]) assert.doesNotMatch(sheet, /deck__hand:not\(\.deck__hand--value\)|\.grounding__face--value \.grounding__value \{/);
  assert.match(groundingStyles, /@media \(min-width: 1200px\) \{\n  \.deck--grounding \.deck__hands \{\n    grid-template-columns: minmax\(0, 4\.2fr\) minmax\(0, 3fr\) minmax\(0, 3fr\);\n  \}\n\n  \.deck--grounding \.deck__hand \{\n    grid-template-columns: repeat\(var\(--columns\), minmax\(0, 1fr\)\);\n  \}\n\n  \.deck--grounding \.deck__card--wide \{\n    grid-column: 1 \/ -1;\n  \}\n\n  \/\* Whose pace it is on one line, [^]*?\*\/\n  \.deck--grounding \.deck__per \{/);
  assert.match(groundingStyles, /@media \(min-width: 760px\) and \(max-width: 1199px\) \{\n  \.deck--grounding \.deck__hand \{\n    grid-template-columns: repeat\(var\(--cards\), minmax\(0, 1fr\)\);/);
  assert.match(read('../src/styles/designs/instrument.css'), /\n:root\[data-design="instrument"\] \.grounding__face--value \{\n  background: var\(--ticks\), linear-gradient\(var\(--value-wash\), var\(--value-wash\)\), var\(--card-bg\);\n\}/);
  // The organization, in the order its card in the solution lists its constituents, with its skills and its
  // instructions; its artifact kinds by what they come with, no word of their validation (Clément Cazaud, 4 December
  // 2026: "add the number of skills and the number of instructions; artifact kinds… schemas and templates… you only
  // enumerate, you should not say that they are validated").
  assert.deepEqual(groundingRuns.map((item) => [item.value, item.name]), [[38, 'Agents'], [38, 'Skills'], [77, 'Instructions'], [34, 'Artifact kinds'], [150, 'Grants'], [61, 'Workflows']]);
  assert.equal(groundingSkills, 38);
  assert.deepEqual(instructionsByLevel, { portfolio: 18, solution: 17, art: 19, team: 11, shared: 12 });
  assert.deepEqual(artifactKinds, { schemas: 34, templates: 48 });
  assert.equal(groundingRuns.find((item) => item.name === 'Artifact kinds').detail, 'A schema for each, and 48 templates to write them from.');
  // Its grants a card of their own since 5 December 2026 (Clément Cazaud: "Propose more cards"), the access control list
  // of the organization's card in the solution, between its artifact kinds and its workflows: one role for each agent,
  // granting the creation and the update of the kinds its steps deliver, none the deletion.
  assert.deepEqual(grantsByAction, { create: 75, update: 75 });
  assert.equal(groundingRuns.find((item) => item.name === 'Grants').detail, 'In the access control list: 75 to create an artifact kind and 75 to update one; none to delete.');
  for (const item of groundingRuns) assert.doesNotMatch(`${item.detail} ${item.more ?? ''} ${(item.list ?? []).join(' ')}`, /validat/i, item.name);
  // What each is made of, then an example, read in the organization (5 December 2026: "Add more content (pertinent
  // content, think) in the full cards of all grounding indicators"): its agents by kind, as its catalog says them; the
  // workflows that have experts challenge each draft, Feature refinement's six among them.
  assert.deepEqual(groundingRuns.find((item) => item.name === 'Agents').list, [
    `${spelled(4)} orchestrators, the agents you talk to, one for each layer.`,
    'Nine SAFe roles, who author the main artifacts: a feature is the Product Manager’s.',
    'Twenty-five experts, from software engineer to security expert, who challenge a draft without editing it.',
  ]);
  assert.deepEqual([spelled(4), spelled(25), spelled(36), challengedWorkflows, featureRefinementExperts], ['Four', 'Twenty-five', 'Thirty-six', 36, 6]);
  assert.equal(groundingRuns.find((item) => item.name === 'Workflows').more, 'Thirty-six of them have 2 to 6 experts challenge each draft: Feature refinement, for one, has 6.');
  // The platform: four solutions, GSM, SIE, OIP and SAF, their products and the repositories of those products on the
  // map; their lines of code and their tests, unit and functional in one figure, in all those repositories, private and
  // public (the same night: "count only 4 solutions: GSM, SIE, OIP, SAF, and of them only their products and repos").
  assert.deepEqual(countedSolutions, ['gsm', 'sie', 'oip', 'saf']);
  const countedProducts = countedSolutions.flatMap((slug) => platformSolutions.find((solution) => solution.slug === slug).products);
  assert.deepEqual(groundingRepositories, countedProducts.flatMap((product) => (product.repos ?? []).map((repo) => repo.label)));
  assert.ok(publicRepositories.every((repo) => groundingRepositories.includes(repo)));
  // Their products a figure of their own since 5 December 2026 ("balance height of each card... adding/compacting
  // content / indicators"); of the solutions, SAF alone named, the home page keeping OIP out of its words. Their
  // features a figure of their own since that evening, in place of their open source repositories ("Replace open source
  // repos non sense indicator (when we have already repos indicator) with another indicator, pertinent one"), which are
  // said under the repositories again. The lines of code and the tests summed from those of each repository.
  const countedFeatures = countedProducts.flatMap((product) => product.features);
  assert.deepEqual(groundingBuilds.map((item) => [item.value, item.name, item.detail]), [
    [4, 'Software solutions', 'Solutions of the Poesis platform, each a set of products, SAF itself among them.'],
    [countedProducts.length, 'Products', 'The products of those solutions, as the platform map gives them.'],
    [countedFeatures.length, 'Features', 'What those products do, feature by feature, on the platform map.'],
    [13, 'Repositories', 'The repositories of those products, on GitHub.'],
    [80204, 'Lines of code', 'Across those repositories, private and public.'],
    [2595, 'Tests', 'Unit and functional, across those repositories.'],
  ]);
  assert.deepEqual([Object.values(codeAndTests).reduce((total, entry) => total + entry.code, 0), Object.values(codeAndTests).reduce((total, entry) => total + entry.tests, 0)], [80204, 2595]);
  assert.ok(Object.keys(codeAndTests).every((repo) => groundingRepositories.includes(repo)));
  assert.equal(groundingBuilds.find((item) => item.name === 'Repositories').more, 'Eleven of them are open source, the SAF Agentic Harness and the SAF Agentic Organization among them.');
  const safProducts = platformSolutions.find((solution) => solution.slug === 'saf').products;
  assert.equal(groundingBuilds.find((item) => item.name === 'Products').more, 'SAF’s are three: the SAF Agentic Harness, the SAF Agentic Organization and the SAF Agentic Organization Manager.');
  assert.deepEqual(safProducts.map((product) => product.name), ['SAF Agentic Harness', 'SAF Agentic Organization', 'SAF Agentic Organization Manager']);
  const harnessFeatures = safProducts[0].features.map((feature) => feature.name);
  assert.deepEqual([harnessFeatures.length, harnessFeatures[0], harnessFeatures.at(-1)], [6, 'Workflow & step resolution', 'Logging']);
  assert.equal(groundingBuilds.find((item) => item.name === 'Features').more, 'For example, the 6 of the SAF Agentic Harness, from workflow and step resolution to logging.');
  assert.ok(groundingBuilds.every((item) => !/open source repositories/.test(item.name)));
  assert.equal(publicRepositories.length, 11);
  assert.ok(['saf-agentic-harness', 'saf-agentic-organization'].every((repo) => publicRepositories.includes(repo)));
  // The pace of the delivery (Clément Cazaud, 4 December 2026: "the most telling sample… there is more than the
  // implementation"; "we extrapolate toward the target… act as if we already used SAF"): the rates measured in the
  // busiest week and on its busiest day, said as a pace. That evening, the best day is the pace, the lead time of that
  // day replaces the stories a week, and no rate says "at its best" or "at full pace" (Clément Cazaud: "take the at its
  // best as the average… find a third indicator replacing the weekly one").
  // Later that evening: the artifacts per day, the quality of the code in place of the lead time, an average marked ⌀,
  // and per product engineer (Clément Cazaud: "the number of artifacts per day, not per week; an average symbol in front
  // of the measured pace figures where it applies; per person becomes per product engineer").
  // Later still (Clément Cazaud: "indicator about test coverage is non sense, it's not a matter of SAF… indicators must
  // not be about code quality. also stories are artefacts and come with its artefacts… one indicator per layer: first,
  // average number of stories…, second, average number of features…"; the concerns measurable from the work before
  // SAF third, "or more"): the stories and the features, real averages marked ⌀, each with what comes with them.
  // Then, in place of the three rows of the concerns, the quality of the artifacts, as every write is validated
  // (Clément Cazaud, the same night: "100% qualitative artifacts... coherently formated, referenced, etc... turn it nice
  // and clean").
  // And, after the stories, the morning of 5 December 2026, their pace against that of AI assistants alone, a card of
  // its own ("Propose more cards"; a proposal, derived, not measured): the stories a day of a product engineer divided by
  // the ends of the range with AI assistants, 7.9 and 12.5 times, said 8 to 12. In the face of the stories since that
  // evening, whose card spans its hand ("make stories indicator full width by removing the derivated indicator.
  // Derivate the pace in the full card content of this indicator instead"): with SAF, after the two other paces, how it
  // is derived in its tooltip.
  assert.deepEqual(groundingDelivery.map((item) => [item.average === true ? '⌀' : '', item.value, item.unit ?? '', item.name]), [
    ['⌀', 1.5, '', 'Stories a day'],
    ['⌀', 1.9, '', 'Features a week'],
    ['⌀', 2.5, '', 'Human gates a day'],
    ['', 100, '%', 'Artifact quality'],
  ]);
  const [stories] = groundingDelivery;
  assert.deepEqual([stories.value, withAiRange], [storiesADay, [0.12, 0.19]]);
  const withSaf = stories.compared[2];
  assert.deepEqual([withSaf.label, withSaf.value], ['With SAF', `${Math.round(stories.value / withAiRange[1])} to ${Math.floor(stories.value / withAiRange[0])} times the pace with AI assistants alone.`]);
  assert.equal(withSaf.value, '8 to 12 times the pace with AI assistants alone.');
  assert.ok(withSaf.note.startsWith(`Derived, not measured: 1.5 stories a day per product engineer, against 0.12 to 0.19 a day per person with AI assistants alone, is ${(1.5 / 0.19).toFixed(1)} to ${(1.5 / 0.12).toFixed(1)} times.`), withSaf.note);
  assert.doesNotMatch(read('../src/pages/index.astro') + read('../src/data/grounding.ts'), /upTo/);
  // What makes the quality of the artifacts SAF produces, one line each, as its harness and its organization make it
  // (Clément Cazaud, 4 December 2026: "I meant 100% artifact quality; then evaluate it yourself and transcribe well
  // everything that makes the quality of the artifacts so produced"; src/data/grounding.ts), but its sharing once
  // checked and its versioning under Git, taken off the next day (5 December 2026: "remove these").
  // Each a sentence since the evening of 5 December 2026, the first, what a write that fails its schema comes to; then
  // what no check tells ("Add more content (pertinent content, think) in the full cards of all grounding indicators").
  const quality = groundingDelivery.find((item) => item.name === 'Artifact quality');
  assert.equal(quality.detail, 'Each artifact SAF produces is:');
  assert.deepEqual(quality.list, [
    'Valid against the schema of its kind: a write that fails it is undone.',
    'Written only by an authorized agent, in its step and its place.',
    'Attributed to its owner, with the history of its steps.',
    'Challenged by experts, each finding answered.',
    'Accepted by a person at its gate, the decision recorded.',
  ]);
  // What no check tells, at the foot of its face, apart, as the paces have theirs (the same evening: "this in the card
  // "footer" like the footer section in pace cards"; under the list until then).
  assert.equal(quality.more, undefined);
  assert.equal(quality.caveat, 'Whether what it says is right is for the person who decides at its gate: no check can tell.');
  // The features' pace, what it enables: the stories keep theirs (the same evening: "Add in features cards that this
  // enables consequently story pace (no bottleneck at product/feature level)").
  assert.ok(groundingDelivery[1].detail.endsWith(' That pace is what lets the stories keep theirs: no team waits for a feature, and the product level is no bottleneck.'), groundingDelivery[1].detail);
  // The human gates of the stories, at their pace, after the features (the same evening: "are there enough data to
  // calculate how many average human gates validated against returned, at that pace for story level artifacts, or
  // feature level, or all?"; "Oui, l'ajouter"): the decisions of their busiest week over its days worked, those accepted
  // as many as the stories done, those sent back with feedback; recounted in the repositories (src/data/grounding.ts).
  const gates = groundingDelivery[2];
  assert.deepEqual(storyGates, { decisions: 10, accepted: 6, sentBack: 4, daysWorked: 4 });
  assert.equal(storyGates.accepted + storyGates.sentBack, storyGates.decisions);
  assert.deepEqual([gates.name, gates.per, gates.average, gates.value], ['Human gates a day', 'per product engineer', true, storyGates.decisions / storyGates.daysWorked]);
  assert.equal(storyGates.accepted / storyGates.daysWorked, storiesADay);
  assert.equal(gates.detail, 'At the gate of a story, a person decides on it, once experts have challenged it. At the pace of the stories, a day:');
  assert.deepEqual(gates.list, ['Accepted: 1.5, as many as the stories done.', 'Sent back with feedback: 1, the story then running again with it, up to its gate.']);
  assert.equal(gates.more, 'Each decision is recorded with its story: who took it, and why.');
  assert.deepEqual(groundingDelivery.filter((item) => item.average).map((item) => [item.name, item.per]), [['Stories a day', 'per product engineer'], ['Features a week', 'per product engineer'], ['Human gates a day', 'per product engineer']]);
  // Under the paces, apart: they were measured with our team (the same evening: "Add in story and feature indicators
  // content cards, that what has been measured as pace with our team might sensibly differ in other teams").
  const withOurTeam = 'Measured with our team: in another team, on other work, the pace may differ noticeably.';
  assert.deepEqual(groundingDelivery.map((item) => item.caveat ?? null), [withOurTeam, withOurTeam, withOurTeam, quality.caveat]);
  assert.deepEqual(shownItems.filter((item) => item.caveat).map((item) => item.name), ['Stories a day', 'Features a week', 'Human gates a day', 'Artifact quality']);
  for (const item of groundingDelivery) assert.doesNotMatch(`${item.name} ${item.detail}`, /cover|code quality|besides the code/i, item.name);
  for (const item of groundingDelivery) assert.doesNotMatch(item.detail, /at its best|at full pace|per person/, item.name);
  // Every figure on the table shows its sign of an average and its unit as its data says, the sign with its word for
  // screen readers.
  assert.equal(groundingFaces.length, shownItems.length);
  groundingFaces.forEach((face, index) => {
    const sign = elements(face, (node) => hasClass(node, 'grounding__average'));
    assert.equal(sign.length, shownItems[index].average ? 1 : 0, shownItems[index].name);
    if (sign.length) assert.equal(clean(text(sign[0])), '⌀Average:', shownItems[index].name);
    assert.equal(clean(text(elements(face, (node) => hasClass(node, 'grounding__unit'))[0] ?? { childNodes: [] })), shownItems[index].unit ?? '', shownItems[index].name);
  });
  // Under the stories, the work before AI, informally (Clément Cazaud, 4 December 2026: "put in informal comparison the
  // pre-AI average of a dev, with its source, without a link"): Mike Cohn's guideline of 1 to 1.5 items per person a
  // sprint; then with AI assistants, extrapolated from the gain in tasks completed that Faros AI and Cui, Demirer et al.
  // measure; both in the unit of the figure, stories a day per person (that night: "add the post-AI measures,
  // extrapolated to our format of story / day / person"; src/data/grounding.ts). Then only the figures, in the colour of
  // the figure; how each is worked out and its sources, named and not linked, in a tooltip, marked (the same night: "the
  // rest in a tooltip, marking that details can be had on hover; in the colour of the main indicator"). The features
  // have no such figure per person. The pace against AI assistants alone, the range it is worked out from.
  // "Before Gen AI" since the evening of 5 December 2026 ("> Before AI: 0.1 to 0.15 a day per person / Before Gen
  // AI."), each line a sentence, its period after its figure.
  assert.deepEqual(groundingDelivery.map((item) => item.compared?.map((other) => [other.label, other.value]) ?? null), [[
    ['Before Gen AI', '0.1 to 0.15 a day per person.'],
    ['With AI assistants', '0.12 to 0.19 a day per person.'],
    ['With SAF', '8 to 12 times the pace with AI assistants alone.'],
  ], null, null, null]);
  assert.equal(groundingDelivery[0].compared[0].note, "Mike Cohn's guideline (Mountain Goat Software): 1 to 1.5 product backlog items per person in a sprint; here a two-week sprint, 10 days worked.");
  assert.match(groundingDelivery[0].compared[1].note, /^Extrapolated: the range before Gen AI with 21% to 26% more tasks completed, as measured by Faros AI .* and by Cui, Demirer et al\. /);
  assert.doesNotMatch(clean(text(grounding)), /Before AI\b|before AI\b/);
  // Each line: its words, the mark of more, and the tooltip it is described by, reached on hover and on focus.
  groundingFaces.forEach((face, index) => {
    const lines = elements(face, (node) => hasClass(node, 'grounding__compared'));
    const expected = shownItems[index].compared ?? [];
    assert.equal(lines.length, expected.length, shownItems[index].name);
    lines.forEach((line, at) => {
      const tip = elements(line, (node) => hasClass(node, 'grounding__tip'))[0];
      assert.deepEqual([attr(line, 'tabindex'), attr(tip, 'role'), attr(line, 'aria-describedby')], ['0', 'tooltip', attr(tip, 'id')]);
      assert.equal(clean(text(tip)), expected[at].note);
      assert.equal(clean(clean(text(line)).replace(clean(text(tip)), '')), `${expected[at].label}: ${expected[at].value}`);
      assert.equal(elements(line, (node) => node.tagName === 'svg').length, 1);
    });
  });
  const comparedStyles = read('../src/styles/site.css');
  assert.match(comparedStyles, /\n\.grounding__compared \{[^}]*color: var\(--accent-ink\);\n  cursor: help;\n\}/);
  assert.match(comparedStyles, /\n\.grounding__compared:is\(:hover, :focus\) \.grounding__tip \{\n  opacity: 1;\n  visibility: visible;\n\}/);
  assert.match(comparedStyles, /\n\.grounding__tip \{[^}]*opacity: 0;\n  visibility: hidden;/);
  // The lines of a figure, after its detail, a tick before each.
  assert.deepEqual(groundingFaces.map((face) => elements(face, (node) => node.tagName === 'li' && hasClass(node.parentNode, 'grounding__list')).map((node) => clean(text(node)))), shownItems.map((item) => item.list ?? []));
  assert.match(comparedStyles, /\n\.grounding__list li::before \{[^}]*background: var\(--accent-ink\);\n  mask: url\("data:image\/svg\+xml,[^"]*M20 6 9 17l-5-5/);
  // Said in the unit of the figure, on ten days worked a sprint, the gains of 21% and 26.08% applied to the ends of the
  // range.
  const [beforeAi, withAi] = groundingDelivery[0].compared;
  assert.equal(beforeAi.value, `${1 / 10} to ${1.5 / 10} a day per person.`);
  assert.equal(withAi.value, `${Math.round((1 / 10) * 1.21 * 100) / 100} to ${Math.round((1.5 / 10) * 1.2608 * 100) / 100} a day per person.`);
  assert.equal(withAi.value, `${withAiRange[0]} to ${withAiRange[1]} a day per person.`);
  assert.doesNotMatch(read('../src/pages/index.astro'), /grounding__before|grounding__source/);
  // Nothing under the indicators (Clément Cazaud, 2 December 2026: "remove the part counted in the repositories, read
  // the case study"), and no link but the calls of its end: "Get started", and "See" the section under it, the open
  // source DNA, since it is just below the solution (5 December 2026).
  assert.equal(elements(grounding, (node) => hasClass(node, 'grounding__note')).length, 0);
  assert.deepEqual(elements(grounding, (node) => node.tagName === 'a' && !hasAttr(node, 'data-path-cta')).map((node) => [attr(node, 'href'), hasAttr(node, 'data-next-cta')]), [['/#open-source', true]]);
  assert.doesNotMatch(clean(text(grounding)), /measured gain|predate|github\.com|commit|Counted in|case study/i);
  assert.ok(!read('../src/styles/site.css').includes('grounding__note'));
  assert.equal(elements(grounding, (node) => hasClass(node, 'grounding__level') || hasClass(node, 'grounding__controls') || hasClass(node, 'grounding__evidence')).length, 0);
  assert.ok(!read('../src/styles/site.css').includes('case-feature'));
  for (const draft of ['architecture-practice-mirrored', 'poesis-runs-poesis-on-saf']) assert.ok(!read('../dist/index.html').includes(draft), draft);
  // The community as a deck of cards, as the outcomes are (28 November 2026; an app until then, the section having been too
  // verbose): two hands, what it gives you, support in the broad sense up to the maintainers of SAF and Poesis, and how you give back;
  // the card picked moves to the table, with its action. The monthly call and the help to get started are its bridges to
  // a conversation. No lead paragraph.
  const oss = elements(main, (node) => attr(node, 'id') === 'open-source')[0];
  assert.equal(elements(elements(oss, (node) => hasClass(node, 'band-head'))[0], (node) => node.tagName === 'p' && !hasClass(node, 'eyebrow')).length, 0);
  const app = elements(oss, (node) => hasAttr(node, 'data-community'))[0];
  assert.ok(hasClass(app, 'deck') && hasAttr(app, 'data-deck') && !hasClass(app, 'app-window'));
  assert.deepEqual(elements(app, (node) => hasClass(node, 'deck__group')).map((node) => clean(text(node))), ['What the community gives you', 'How you give back']);
  for (const hand of elements(app, (node) => hasAttr(node, 'data-community-tabs'))) assert.ok(hasAttr(hand, 'data-deck-hand'));
  // All its cards in one row (Clément Cazaud, 28 November 2026): the two hands side by side, each as wide as its cards;
  // one under the other only under 1200px, where the longest word of a name would break.
  const row = elements(app, (node) => hasClass(node, 'deck__hands'))[0];
  const counts = elements(row, (node) => hasAttr(node, 'data-deck-hand')).map((hand) => elements(hand, (node) => hasAttr(node, 'data-deck-card')).length);
  assert.equal(counts.length, 2);
  assert.ok((attr(row, 'style') ?? '').startsWith(`--sides:${counts.map((count) => `minmax(0, ${count}fr)`).join(' ')};`));
  assert.match(read('../src/styles/site.css'), /\.deck__hands \{\n  display: grid;\n  grid-template-columns: var\(--sides\);/);
  assert.match(read('../src/styles/site.css'), /@media \(max-width: 1199px\) \{\n  \.deck__hands \{\n    grid-template-columns: minmax\(0, 1fr\);/);
  // A card's name never breaks inside a word (Clément Cazaud, 28 November 2026): each deck gives the length of its
  // longest word, and the names are sized to the width of their card so that it fits.
  for (const deck of elements(main, (node) => hasAttr(node, 'data-deck'))) {
    const longest = Math.max(...elements(deck, (node) => hasClass(node, 'deck__name')).flatMap((node) => clean(text(node)).split(' ').map((word) => word.length)));
    // Whose pace it is, on one line under the name of a card of the grounding, sized to its card (the evening of
    // 5 December 2026, the human gates added: "Oui, l'ajouter"): that deck gives the length of the longest such line too.
    const pers = elements(deck, (node) => hasClass(node, 'deck__per')).map((node) => clean(text(node)).length);
    assert.equal(attr(deck, 'style'), `--fit:${longest}${pers.length ? `;--per-fit:${Math.max(...pers)}` : ''}`);
  }
  assert.ok(read('../src/styles/site.css').includes('font-size: min(var(--name-size), calc(100cqi / (var(--fit, 12) * .7)));'));
  assert.match(read('../src/styles/site.css'), /\n  \.deck--grounding \.deck__per \{\n    font-size: min\(1em, calc\(100cqi \/ \(var\(--per-fit, 20\) \* \.7\)\)\);\n    white-space: nowrap;\n  \}\n\}/);
  for (const card of elements(app, (node) => hasAttr(node, 'data-community-tab'))) assert.ok(hasAttr(card, 'data-deck-card') && card.tagName === 'button' && elements(card, (node) => node.tagName === 'svg').length === 1);
  for (const face of elements(app, (node) => hasAttr(node, 'data-community-panel'))) assert.ok(hasAttr(face, 'data-deck-face'));
  assert.deepEqual(elements(app, (node) => hasAttr(node, 'data-community-tabs')).map((list) => elements(list, (node) => hasAttr(node, 'data-community-tab')).map((node) => clean(text(node)))), [
    ['Answers to your questions', 'Documentation and guides', 'Ready-made organizations, free', 'A monthly community call', 'Help to get started'],
    ['Share your experience', 'Propose an improvement', 'Contribute to SAF', 'Publish an organization of your own', 'Spread the word'],
  ]);
  const panes = elements(app, (node) => hasAttr(node, 'data-community-panel'));
  assert.deepEqual(panes.map((pane) => [clean(text(first(pane, 'h3'))), attr(elements(pane, (node) => hasClass(node, 'community__action'))[0], 'href')]), [
    // Each to its precise place (Clément Cazaud, 29 November 2026): a category of GitHub Discussions, to read or to open a
    // discussion in, or the documentation; contributing is the guide of SAF as a whole, not one product's.
    ['Answers to your questions', `${safLinks.discussions}/categories/q-a`], ['Documentation and guides', safLinks.docs], ['Ready-made organizations, free', '/docs/saf/agentic-transformation/pilot/#install-it'], ['A monthly community call', `${safLinks.discussions}/categories/announcements`], ['Help to get started', `${safLinks.discussions}/new?category=q-a`],
    ['Share your experience', `${safLinks.discussions}/new?category=show-and-tell`], ['Propose an improvement', `${safLinks.discussions}/new?category=ideas`], ['Contribute to SAF', '/docs/saf/contributing/'], ['Publish an organization of your own', safLinks.createOrganization], ['Spread the word', safLinks.repositories],
  ]);
  assert.ok(existsSync(here('../dist/docs/saf/contributing/index.html')));
  // The roles are given by the script, so that without it every item shows, one under the other.
  assert.equal(elements(app, (node) => hasAttr(node, 'role')).length, 0);
  assert.ok(read('../src/scripts/outcome-deck.ts').includes("for (const hand of hands) hand.setAttribute('role', 'tablist')"));
  assert.ok(!existsSync(here('../src/scripts/tabset.ts')));
  // A command where one makes the item concrete: the install line of the ready-made organization, the sign-off of a commit.
  assert.deepEqual(elements(app, (node) => hasClass(node, 'community__code')).map((node) => clean(text(node))), [installOneLiner, 'git commit -s']);
  // Help to get started is asked in the open, in a new discussion of the Q&A, not through the contact form (Clément
  // Cazaud, 29 November 2026), and measured as a visit to GitHub.
  const help = elements(oss, (node) => attr(node, 'href') === `${safLinks.discussions}/new?category=q-a`)[0];
  assert.equal(attr(help, 'data-track'), 'developer_repo_click');
  assert.equal(elements(oss, (node) => attr(node, 'href')?.startsWith('/contact/')).length, 0);
  // No promise of a response time from the community; a commitment is a pilot.
  assert.ok(clean(text(oss)).includes('no response-time commitment'));
  // The community: its title says what it gives and asks (Clément Cazaud, 29 November 2026); without its verb since
  // 5 December 2026, and what it gives alone since that evening ("Free support from the open source community.").
  assert.equal(clean(text(first(oss, 'h2'))), 'Free support from the open source community.');
  // No section to stay informed any more (Clément Cazaud, 29 November 2026): the channels are in the menu.
  assert.equal(elements(main, (node) => attr(node, 'id') === 'stay-informed' || hasClass(node, 'news')).length, 0);
  const ld = elements(home, (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json').map((node) => JSON.parse(text(node)));
  assert.deepEqual(ld.find((entry) => entry['@type'] === 'FAQPage').mainEntity.map((entry) => entry.name), homeFaq.map((item) => item.question));
  // The slogan in the structured data, and the description in Clément Cazaud's words (1 December 2026), with SAF and
  // the slogan as it stands since 4 December 2026.
  assert.equal(ld.find((entry) => entry['@type'] === 'Organization').slogan, slogan);
  assert.equal(attr(elements(home, (node) => node.tagName === 'meta' && attr(node, 'name') === 'description')[0], 'content'), 'Become an agentic organization with SAF, the open source agentic framework of Poesis: expertise, encoded and executed by AI, under your deterministic control.');
  // No closing of the CRO's (28 November 2026): "Get started" is the former "Find your path" and that closing in one, its
  // five paths checked above. Former links to "#find-your-path" land on it.
  assert.equal(elements(main, (node) => attr(node, 'id') === 'start' || hasClass(node, 'route')).length, 0);
  const getStarted = sections.find((node) => attr(node, 'id') === 'get-started');
  // Its eyebrow and title, as they were before the night of 2 December 2026, when they were "The situations" and "Start
  // the path where your organization stands." for an hour (Clément Cazaud: "it stays your path"); the title without its
  // verb since 5 December 2026.
  assert.deepEqual([clean(text(elements(getStarted, (node) => hasClass(node, 'eyebrow'))[0])), clean(text(first(getStarted, 'h2')))], ['The paths', 'Your path to becoming an agentic organization.']);
  assert.equal(elements(getStarted, (node) => attr(node, 'href') === '/agentic-transformation/').length, 0);
  assert.equal(elements(getStarted, (node) => attr(node, 'id') === 'find-your-path').length, 1);
  // One column no wider than the screen: the domain's select no longer widens the page at 320 px (WCAG 1.4.10; Clément
  // Cazaud, 1 December 2026).
  const pathStyles = read('../src/styles/site.css');
  for (const box of ['.tree {', '.tree__domain {']) assert.match(pathStyles.slice(pathStyles.indexOf(`\n${box}`), pathStyles.indexOf('}', pathStyles.indexOf(`\n${box}`))), /grid-template-columns: minmax\(0, 1fr\);/, box);
  assert.match(pathStyles, /\n\.tree__select \{\n  width: 100%;\n  min-width: 0;/);
  // No class of who leads a path (Clément Cazaud, 28 November 2026: those classes made no sense).
  assert.doesNotMatch(clean(text(getStarted)), /Transform yourself|Transform by Poesis/);
  // The form asks for no demo and no pilot (Clément Cazaud, 1 December 2026: "drop all the demo and pilot stuff").
  assert.ok(!interestOptions.some((option) => ['demo', 'pilot'].includes(option.value)));
  // The questions are the last section of the page (Clément Cazaud, 28 November 2026), titled "Your questions & answers."
  // under its eyebrow, "The FAQ" (5 December 2026; "Find your answers." from 29 November 2026).
  assert.equal(attr(sections.at(-1), 'id'), 'questions');
  assert.equal(clean(text(first(sections.at(-1), 'h2'))), 'Your questions & answers.');
  // The words: no former positioning, no Git, no defensive absence, nothing no check can back.
  const copy = clean(text(main));
  for (const phrase of ['Organizational Intelligence Platform', 'OIP', 'Partnership', 'SaaS', 'No case is published', 'hosts nothing', 'For developers', 'For Developers', 'For organizations', 'For enterprises', 'For Enterprises', 'your Git', 'checks every write']) assert.ok(!copy.includes(phrase), phrase);
  // Durations are said once, as an estimate of the time to build each path (Clément Cazaud, 26 November 2026), and nowhere else.
  // The words, not the code: what style and script elements hold is not read. The indicators of the grounding are counts
  // of what the repositories hold (Clément Cazaud, 1 December 2026: "give indicators, see at the repos"), backed by a
  // check that counts them again (CHECK_WORKSPACE_GROUNDING): they are not read here either, their deck (cards and
  // faces) since 5 December 2026.
  const outside = (node) => attr(node, 'id') === 'questions' || hasAttr(node, 'data-build-time') || hasClass(node, 'deck--grounding') || ['style', 'script'].includes(node.tagName) ? '' : node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(outside).join('');
  assert.doesNotMatch(clean(outside(main)), /\d+\s+(agents|skills|workflows|experts)|alpha\.\d|no hallucination|guarantee|fully secure|compliant|production-ready|\d+\s*%|\d+\s*(days?|weeks?|months?)\b/i);
  // An anchor within the page is allowed: a hand-off of the demonstration leads to the next session.
  // An internal link may carry one parameter, such as the subject of the contact; the anchor of a section of the
  // documentation may start with its number (#1-design).
  for (const link of elements(main, (node) => node.tagName === 'a')) assert.match(attr(link, 'href') ?? '', /^(#[a-z-]+|\/([a-z0-9-]+\/)*(\?[a-z]+=[a-z-]+)?(#[a-z0-9-]+)?|https:\/\/[^\s]+|mailto:[^\s]+)$/, clean(text(link)));
  for (const id of ['pains', 'affordances', 'usage', 'qualities', 'services', 'portfolio']) assert.equal(elements(home, (node) => attr(node, 'id') === id).length, 0, id);
  const html = read('../dist/index.html');
  assert.ok(html.includes("fetch('/knowledge/platform/')"));
  assert.ok(html.includes("location.replace('/knowledge/platform/#' + hash)"));
  // The home page stays light: 145 kB since each face of the grounding says more, what it counts and what it holds
  // (Clément Cazaud, the evening of 5 December 2026: "Add more content (pertinent content, think) in the full cards of
  // all grounding indicators"; 141.8 kB that evening); 140 kB since the grounding became a deck, each indicator a card
  // and a face, three more among them (5 December 2026); 135 kB since the concerns took their indicators and the outcomes the roadmap plans (4
  // December 2026); 125 kB since the pre-sale joined it, above the guide (2 December 2026); 120 kB until then.
  assert.ok(statSync(here('../dist/index.html')).size < 145_000);
});

builtTest('the home page replays every human profile of the organization, each with its own workflows, connected by hand-offs, the visitor deciding at each gate, and no other page repeats it', () => {
  // Decisions of Clément Cazaud, 26 November 2026: a neutral prompt replays sessions written from the
  // workflows of the first ready-made organization; each human profile is the user of the agent that owns
  // the main artifacts of their trade; the sessions are connected by hand-offs between people (the Product
  // Manager to the System Architect, the Product Owner to the developer); no example wording. And of 4 December 2026:
  // the gate is the visitor's (review the artifact, give feedback, accept), feedback runs the same workflow again, and
  // the visitor goes on to the next workflow when they choose.
  assert.deepEqual(layers.map((layer) => layer.key), ['portfolio', 'solution', 'art', 'team']);
  assert.equal(new Set(profiles.map((profile) => profile.key)).size, profiles.length);
  assert.equal(profiles.length, 15);
  // Every owner of a loop the use case replays is a profile, and every profile owns at least one of them.
  const owners = new Set(Object.values(safWorkflows).filter((workflow) => workflow.kind === 'loop').map((workflow) => workflow.owner));
  assert.deepEqual([...owners].sort(), profiles.map((profile) => profile.agent).sort());
  for (const profile of profiles) {
    const own = scenes[profile.key];
    assert.ok(own.length >= 1, profile.key);
    // The profile's agent owns each of its workflows, all with one orchestrator, that of its layer.
    for (const scene of own) {
      const workflow = safWorkflows[scene.workflow];
      assert.ok(workflow, scene.workflow);
      assert.equal(workflow.owner, profile.agent, `${profile.key} ${scene.workflow}`);
      assert.equal(workflow.orchestrator, orchestratorOf(profile.key), `${profile.key} ${scene.workflow}`);
      assert.equal(workflow.layer, profile.layer, `${profile.key} ${scene.workflow}`);
      assert.ok(['loop', 'transition'].includes(workflow.kind), scene.workflow);
    }
    assert.ok(orchestrators.includes(orchestratorOf(profile.key)), profile.key);
    // Each profile works in domains an organization covers, where its orchestrator is one a person talks to.
    for (const key of profile.domains) assert.ok(organizationDomains.find((domain) => domain.key === key)?.organizations.some((entry) => entry.orchestrators.includes(orchestratorOf(profile.key))), `${profile.key} ${key}`);
  }
  // Every domain an organization covers opens on a profile that works in it.
  assert.deepEqual(Object.keys(domainOpening).sort(), organizationDomains.filter((entry) => entry.organizations.length).map((entry) => entry.key).sort());
  for (const [domain, key] of Object.entries(domainOpening)) assert.ok(profiles.find((profile) => profile.key === key)?.domains.includes(domain), domain);
  /** Everything a line of a session says: its text, the review's title and findings, the gate's artifact and choices. */
  const wordsOf = (line) => [line.text, line.title, ...(line.rows ?? []).map((row) => row.finding), line.artifact?.kind, line.artifact?.name, ...(line.artifact?.facts ?? []), ...(line.choices ?? [])].filter(Boolean);
  const identifiers = [...Object.keys(safWorkflows), ...Object.values(safWorkflows).map((entry) => entry.orchestrator), ...Object.values(scenes).flat().map((entry) => entry.slug)].filter((slug) => slug.includes('-'));
  for (const [key, own] of Object.entries(scenes)) {
    for (const [index, scene] of own.entries()) {
      const workflow = safWorkflows[scene.workflow];
      const lines = linesOf(scene);
      const label = `${key} ${scene.workflow}`;
      // In plain words, for a prospect (26 November 2026): the person asks, the agent proposes and waits for a yes;
      // agents are named by their role, items by their name, and the harness says what it checked in one line, without its calls.
      const asked = lines.filter((line) => line.kind !== 'from');
      assert.deepEqual(asked.slice(0, 3).map((line) => line.kind), ['you', 'agent', 'you'], label);
      assert.equal(asked[1].name, agentName(workflow.orchestrator), label);
      assert.match(asked[1].text, /Shall I (run .+ on|record that) “[^”]+”/, label);
      // No identifier left: no workflow, agent or item slug, in anything the visitor reads, the artifact reviewed included.
      const reviewed = workflow.kind === 'loop' ? [artifactOf(scene, 2)].flatMap((artifact) => [...artifact.facts, ...artifact.fields.flatMap((field) => [field.label, ...field.entries.map((entry) => entry.text)])]) : [];
      const said = [...lines.flatMap(wordsOf), ...reviewed, ...(scene.findings ?? []).map((finding) => finding.answer)];
      for (const words of said) for (const slug of identifiers) assert.ok(!new RegExp(`(?<![\\w-])${slug}(?![\\w-])`).test(words), `${label}: ${slug} in ${words}`);
      assert.ok(said.every((words) => !words.includes('resolve-step')), label);
      // No note of what the harness checked (the evening of 4 December 2026: "the scenario must demonstrate these features
      // concretely"); what is recorded, the orchestrator says.
      assert.ok(lines.every((line) => ['from', 'you', 'agent', 'review', 'harness', 'gate', 'to'].includes(line.kind)), label);
      assert.ok(said.every((words) => !/Checked by the harness/.test(words)), label);
      const records = lines.filter((line) => line.kind === 'agent' && line.text.startsWith('Recorded: '));
      assert.deepEqual(records.map((line) => line.name), [agentName(workflow.orchestrator)], label);
      // Each line at a step of its workflow, the steps in order within the run, the run again and the decision.
      const steps = workflow.kind === 'loop' ? loopSteps : transitionSteps;
      for (const part of [undefined, 'feedback', 'decision']) {
        const at = lines.filter((line) => line.part === part).map((line) => line.step);
        assert.ok(at.every((step, rank) => step >= 1 && step <= steps.length && (rank === 0 || step >= at[rank - 1])), `${label} ${part ?? 'run'}`);
      }
      if (workflow.kind === 'loop') {
        // Your agent drafts and revises; every expert of the workflow challenges, each with its verdict, and the
        // findings are theirs; the person decides at the gate.
        const reviews = lines.filter((line) => line.kind === 'review');
        assert.equal(reviews.length, 2, label);
        for (const review of reviews) assert.deepEqual([review.name, review.rows.map((row) => row.expert)], [agentName(workflow.orchestrator), workflow.experts], label);
        assert.ok(scene.findings?.length, label);
        for (const finding of scene.findings) assert.ok(workflow.experts.includes(finding.by), `${label} ${finding.by}`);
        assert.equal(new Set(scene.findings.map((finding) => finding.by)).size, scene.findings.length, label);
        assert.deepEqual(reviews[0].rows.filter((row) => row.finding).map((row) => row.expert), workflow.experts.filter((expert) => scene.findings.some((finding) => finding.by === expert)), label);
        // The run again, on the visitor's feedback, finds nothing new.
        assert.ok(reviews[1].rows.every((row) => !row.finding), label);
        // The harness at work: an expert with a finding tries to edit the artifact itself, and the harness denies the
        // write, since only the owner's agent may write it (docs/saf/agentic-harness/write-governance.md); then the
        // owner's agent answers the findings.
        const denials = lines.filter((line) => line.kind === 'harness');
        assert.equal(denials.length, 1, label);
        assert.deepEqual([denials[0].part, denials[0].step, lines.indexOf(denials[0])], [undefined, loopSteps.findIndex((entry) => entry.name === 'Challenge') + 1, lines.indexOf(reviews[0]) + 1], label);
        assert.ok(scene.findings.some((finding) => denials[0].text === `The ${agentName(finding.by)} tried to edit the ${scene.artifact.kind} directly: only your ${agentName(workflow.owner)} may. Its finding goes to your agent instead.`), label);
        assert.deepEqual([lines[lines.indexOf(denials[0]) + 1].kind, lines[lines.indexOf(denials[0]) + 1].role], ['agent', 'owner'], label);
        // No reject: the visitor gives feedback to the orchestrator, and the same workflow runs again with it as its
        // subject (docs/saf/usage.md, "The user gate"), up to a second gate, where they accept.
        const gates = lines.filter((line) => line.kind === 'gate');
        assert.deepEqual(gates.map((gate) => [gate.round, gate.choices.length, gate.name]), [[1, 2, agentName(workflow.orchestrator)], [2, 1, agentName(workflow.orchestrator)]], label);
        assert.equal(gates[1].choices[0], gates[0].choices[0], label);
        assert.ok(gates.flatMap((gate) => gate.choices).every((choice) => !/reject/i.test(choice)), label);
        for (const gate of gates) assert.equal(lines[lines.indexOf(gate) + 1].kind, 'you', label);
        const again = lines.filter((line) => line.part === 'feedback');
        assert.deepEqual(again.slice(0, 2).map((line) => [line.kind, line.text]), [['you', scene.feedback.text], ['agent', `${workflowName(scene.workflow)} runs again, with your feedback as its subject.`]], label);
        assert.equal(lines.filter((line) => line.part === 'decision')[0].kind, 'you', label);
        // The artifact at the gate, simplified; what the feedback adds, marked new once the workflow has run again.
        assert.ok(scene.artifact?.fields.length && scene.artifact.facts.length, label);
        assert.ok(scene.feedback?.adds.length, label);
        const added = (round) => artifactOf(scene, round).fields.flatMap((field) => field.entries).filter((entry) => entry.added).map((entry) => entry.text);
        assert.deepEqual([added(1), added(2)], [[], scene.feedback.adds.map(([, text]) => text)], label);
        // The decision is recorded by the workflow that records it: the owner's transition, or the layer's gate decision.
        assert.ok(scene.then?.length, label);
        for (const record of scene.then) {
          const next = safWorkflows[record.workflow];
          assert.ok(next, record.workflow);
          if (next.kind === 'transition') assert.ok(next.owner === workflow.owner && record.to, `${label} ${record.workflow}`);
          else assert.ok(next.kind === 'gate' && next.layer === workflow.layer, `${label} ${record.workflow}`);
        }
      } else {
        assert.ok(scene.state, label);
        assert.equal(lines.filter((line) => ['gate', 'review', 'harness'].includes(line.kind)).length, 0, label);
      }
      // The way on is the visitor's to take: where a hand-off leads, else the person's next workflow, else the next person.
      const next = nextOf(key, index);
      assert.ok(scenes[next.profile]?.[next.scene], label);
      if (scene.to) assert.deepEqual([next.why, next.profile], ['hand-off', scene.to.profile], label);
      else assert.equal(next.why, index + 1 < own.length ? 'next-workflow' : 'next-profile', label);
    }
  }
  // The harness is no step: it checks every write of every step (a step "Check" until the evening of 4 December 2026).
  assert.deepEqual(loopSteps.map((step) => step.name), ['Ask', 'Draft', 'Challenge', 'Revise', 'Decide', 'Record']);
  assert.deepEqual(transitionSteps.map((step) => step.name), ['Ask', 'Record']);
  // The hand-offs asked for: the Product Manager to the System Architect, the Product Owner to the developer.
  assert.deepEqual(followOf('product-manager', scenes['product-manager'][0]), { profile: 'system-architect', scene: 0 });
  assert.deepEqual(followOf('product-owner', scenes['product-owner'][0]), { profile: 'developer', scene: 0 });
  assert.deepEqual(nextOf('product-manager', 0), { profile: 'system-architect', scene: 0, why: 'hand-off' });
  // Every hand-off received was given by the one it names.
  for (const [key, own] of Object.entries(scenes)) for (const scene of own.filter((entry) => entry.from)) assert.ok(scenes[scene.from.profile].some((entry) => entry.to?.profile === key && entry.to.text === scene.from.text), `${key} ${scene.workflow}`);
  // The organization never merges code: the developer does, and the Story is accepted only once its change is merged.
  const implementation = scenes.developer[0];
  assert.ok(implementation.gate.includes('The organization never merges code'));
  assert.deepEqual(implementation.choices, ['Approve and merge', 'Request changes']);
  // Nor does it sign or commit: budgets and agreements stay with those who hold that authority.
  assert.ok(scenes['portfolio-manager'][1].gate.includes('committing a budget stays with those who hold that authority'));
  assert.ok(scenes['procurement-manager'][0].gate.includes('The organization signs nothing'));

  // The demonstration lives on the home page only, under the hero: no other page repeats it (26 November 2026).
  for (const route of ['/agentic-transformation/', ...stageRoutes]) assert.equal(elements(built(route), (node) => hasAttr(node, 'data-prompt')).length, 0, route);
  for (const route of ['/']) {
    const page = built(route);
    const prompts = elements(page, (node) => hasAttr(node, 'data-prompt'));
    assert.equal(prompts.length, 1, route);
    const prompt = prompts[0];
    const words = clean(text(prompt));
    // No host and no brand in the window: a prompt, with the SAF plugins, replayed.
    // Any AI assistant, with the SAF plugins of Poesis (27 November 2026).
    assert.equal(clean(text(elements(prompt, (node) => hasClass(node, 'prompt__where'))[0])), 'Your AI Assistant augmented by the Poesis SAF plugin', route);
    // No session line: the conversation is the chat alone; the person's messages are typed in the input first.
    assert.equal(elements(prompt, (node) => hasClass(node, 'prompt__session')).length, 0, route);
    assert.equal(elements(prompt, (node) => hasAttr(node, 'data-prompt-draft')).length, 1, route);
    // Poesis is named by the window's title only, as the maker of its plugins (27 November 2026); never in the conversation.
    assert.doesNotMatch(words.replace('Your AI Assistant augmented by the Poesis SAF plugin', ''), /Poesis|Copilot|Claude|GPT|Ask Poesis/, route);
    assert.doesNotMatch(words, /\bexample\b/i, route);
    assert.doesNotMatch(words, /\breject\b/i, route);
    assert.equal(elements(prompt, (node) => ['img', 'video', 'picture', 'canvas', 'iframe', 'input', 'textarea', 'form'].includes(node.tagName)).length, 0, route);
    for (const drawing of elements(prompt, (node) => node.tagName === 'svg')) assert.equal(attr(drawing, 'aria-hidden'), 'true', route);
    // In a sidebar of the window, as an AI assistant lists its conversations (Clément Cazaud, 1 December 2026; three
    // choices above the window and the workflows as tabs until then): the domain and the organizations that cover it
    // and yours, then every human profile by layer, each with its workflows.
    const selects = elements(prompt, (node) => node.tagName === 'select');
    assert.deepEqual(selects.map((node) => ['data-prompt-domain', 'data-prompt-organization'].find((name) => hasAttr(node, name))), ['data-prompt-domain', 'data-prompt-organization'], route);
    for (const node of selects) assert.equal(elements(prompt, (label) => label.tagName === 'label' && attr(label, 'for') === attr(node, 'id')).length, 1, route);
    const [, organizationSelect] = selects;
    assert.deepEqual(elements(organizationSelect, (node) => node.tagName === 'option').map((node) => [attr(node, 'value'), clean(text(node))]), [['scaled-agile', organization.name], ['own', 'Your own organization…']], route);
    const coverage = JSON.parse(attr(organizationSelect, 'data-coverage'));
    for (const domain of [...organizationDomainGroups, ...organizationDomains]) assert.deepEqual(coverage[domain.key].map(([key]) => key), domain.organizations.map((entry) => entry.organization), domain.key);
    const side = elements(prompt, (node) => hasAttr(node, 'data-prompt-side'))[0];
    const id = attr(side, 'id').replace(/-side$/, '');
    const openingPerson = profiles.find((profile) => profile.key === openingProfile);
    // The people are written by the replay, so that the page stays light (4 December 2026); read here as it writes them.
    const sessions = elements(side, (node) => hasAttr(node, 'data-prompt-sessions'))[0];
    assert.equal(sessions.childNodes.filter((node) => node.tagName).length, 0, route);
    const sidebar = parseFragment(sidebarHtml(openingProfile, 0));
    const layerGroups = elements(sidebar, (node) => node.tagName === 'details');
    assert.deepEqual(layerGroups.map((node) => clean(text(first(node, 'summary')))), layers.map((layer) => layer.name), route);
    // The layer of the person at work open, the others folded; the person lit, the workflow playing marked.
    assert.deepEqual(layerGroups.map((node) => hasAttr(node, 'open')), layers.map((layer) => layer.key === openingPerson.layer), route);
    const persons = elements(sidebar, (node) => hasAttr(node, 'data-person'));
    assert.deepEqual(persons.map((node) => [attr(node, 'data-person'), clean(text(elements(node, (child) => hasClass(child, 'prompt__profile'))[0]))]), layers.flatMap((layer) => profiles.filter((profile) => profile.layer === layer.key).map((profile) => [profile.key, profile.name])), route);
    for (const person of persons) assert.deepEqual(elements(person, (node) => hasClass(node, 'prompt__workflow')).map((node) => clean(text(node))), scenes[attr(person, 'data-person')].map((scene) => workflowName(scene.workflow)), route);
    assert.deepEqual(persons.filter((node) => hasAttr(node, 'data-current')).map((node) => attr(node, 'data-person')), [openingProfile], route);
    assert.deepEqual(elements(sidebar, (node) => attr(node, 'aria-current') === 'true').map((node) => [attr(node, 'data-pick'), attr(node, 'data-scene')]), [[openingProfile, '0']], route);
    // Who "You" is, over the chat, and the workflow, with its state (4 December 2026: plain at first sight); on a
    // phone, the line that opens the sidebar.
    const youLine = elements(prompt, (node) => hasAttr(node, 'data-prompt-you'))[0];
    assert.equal(clean(text(youLine)), `You are the ${openingPerson.name} Workflow ${workflowName(scenes[openingProfile][0].workflow)}`, route);
    assert.equal(attr(youLine, 'aria-controls'), attr(side, 'id'), route);
    // Under it, the steps of the workflow, each with who acts at it: the person, agents, or the harness; as a trail, each
    // a button that plays the session again from it (Clément Cazaud, 5 December 2026: "Make steps (being like
    // breadcrumb somehow) clickable / playable"), the replay's to enable up to the next decision not taken.
    assert.equal(elements(prompt, (node) => hasAttr(node, 'data-prompt-steps')).length, 1, route);
    const trail = elements(parseFragment(stepsHtml(openingProfile, 0)), (node) => hasClass(node, 'prompt__step'));
    assert.deepEqual(trail.map((node) => [clean(text(node)), attr(node, 'data-actor')]), loopSteps.map((step) => [step.name, step.actor]), route);
    assert.deepEqual(trail.map((node) => elements(node, (child) => child.tagName === 'button').map((button) => [attr(button, 'data-goto'), attr(button, 'title'), hasAttr(button, 'disabled')])), loopSteps.map((step, at) => [[String(at + 1), `Play from ${step.name}`, true]]), route);
    // A domain no organization covers yet leads to "Find your path".
    assert.deepEqual(elements(elements(prompt, (node) => hasAttr(node, 'data-prompt-none'))[0], (node) => node.tagName === 'a').map((node) => attr(node, 'href')), ['/#get-started'], route);
    // No line on what the agent owns: the form says enough (26 November 2026).
    assert.equal(elements(prompt, (node) => hasAttr(node, 'data-prompt-owns')).length, 0, route);
    // The labels of the sidebar (1 December 2026).
    assert.deepEqual(elements(prompt, (node) => node.tagName === 'label').map((node) => clean(text(node))), ['Your domain', 'Your organization model'], route);
    assert.equal(elements(prompt, (node) => attr(node, 'role') === 'tab' || hasClass(node, 'prompt__tabs') || hasAttr(node, 'data-prompt-profile')).length, 0, route);
    // The opening profile's first session, in the page, readable without the script: line for line, the visitor's
    // feedback at the first gate and their acceptance at the second; the replay writes the others the same way.
    const scene = scenes[openingProfile][0];
    const logs = elements(prompt, (node) => hasAttr(node, 'data-log'));
    assert.deepEqual(logs.map((node) => [attr(node, 'data-log'), attr(node, 'data-scene')]), [[openingProfile, '0']], route);
    assert.equal(attr(logs[0], 'aria-label'), `${openingPerson.name}: ${workflowName(scene.workflow)}`, route);
    assert.deepEqual(elements(logs[0], (node) => hasAttr(node, 'data-line')).map((node) => attr(node, 'data-kind')), [...linesOf(scene).map((line) => line.kind), ...(scene.to ? [] : ['next'])], route);
    // An agent is shown by the agent icon of the hero, beside its name, no longer by an "AI" avatar (4 December 2026);
    // the harness by its shield, a person handing work over by the person of the hero. Every line but the person's in
    // one form (the same evening: "the same style for reviews and gates"): a message, its icon, its name, what it says,
    // and what it carries in one card; no note in the middle.
    assert.equal(elements(prompt, (node) => hasClass(node, 'prompt__avatar') || hasClass(node, 'prompt__note') || hasClass(node, 'prompt__handoff-card') || hasClass(node, 'prompt__review')).length, 0, route);
    const iconOf = { agent: 'prompt__bot', review: 'prompt__bot', gate: 'prompt__bot', harness: 'prompt__shield', from: 'prompt__human', to: 'prompt__human' };
    const told = elements(logs[0], (node) => hasAttr(node, 'data-line') && iconOf[attr(node, 'data-kind')]);
    assert.ok(told.length, route);
    for (const node of told) {
      const message = node.childNodes.filter((child) => child.tagName);
      assert.deepEqual(message.map((child) => hasClass(child, 'prompt__msg')), [true], route);
      const who = elements(message[0], (child) => hasClass(child, 'prompt__who'))[0];
      assert.deepEqual(elements(who, (child) => ['prompt__bot', 'prompt__shield', 'prompt__human'].some((name) => hasClass(child, name))).map((child) => attr(child, 'class')), [iconOf[attr(node, 'data-kind')]], route);
    }
    assert.deepEqual(told.filter((node) => ['review', 'gate'].includes(attr(node, 'data-kind'))).map((node) => elements(node, (child) => hasClass(child, 'prompt__card')).length), [0, 1, 0, 1], route);
    // The expert agents of a review, as the orchestrator's subagents (Clément Cazaud, 4 December 2026: "present their
    // line as if they were subagents, the same form of output as the parent's, not in a frame"): each a message in its
    // form, its icon, its name and its part, then what it returns, no finding or the one it found; each shown by the
    // replay in its turn. In one card, each a row with its verdict in a tag, until then.
    const reviewLines = linesOf(scene).filter((line) => line.kind === 'review');
    const reviews = told.filter((node) => attr(node, 'data-kind') === 'review');
    assert.equal(reviews.length, reviewLines.length, route);
    reviews.forEach((node, at) => {
      const lists = elements(node, (child) => hasClass(child, 'prompt__subagents'));
      assert.equal(lists.length, 1, route);
      const subs = lists[0].childNodes.filter((child) => child.tagName);
      assert.deepEqual(subs.map((sub) => [sub.tagName, attr(sub, 'class'), hasAttr(sub, 'data-row')]), subs.map(() => ['li', 'prompt__msg prompt__sub', true]), route);
      assert.deepEqual(subs.map((sub) => {
        const [who, said, ...more] = sub.childNodes.filter((child) => child.tagName);
        return [elements(who, (child) => hasClass(child, 'prompt__bot')).length, clean(text(who)), clean(text(said)), more.length];
      }), reviewLines[at].rows.map((row) => [1, `${agentName(row.expert)} subagent`, row.finding ? `1 finding: ${row.finding}` : 'No finding.', 0]), route);
    });
    assert.doesNotMatch(words, /Checked by the harness|✓/, route);
    // The gates (Clément Cazaud, 5 December 2026: "Make a Review primary button, an accept secondary button, and find
    // some way to integrate an action in chat input for feedback"): accepting, then reviewing the artifact, its main
    // button while it waits; the feedback is given in the input, at the first gate only. Real buttons, the replay's to
    // enable; without it, the choices read as made: the feedback at the first gate, the message that follows it, and
    // accepting at the second. Review, feedback and accept side by side until then.
    const gates = elements(logs[0], (node) => hasAttr(node, 'data-line') && attr(node, 'data-kind') === 'gate');
    assert.deepEqual(gates.map((gate) => elements(gate, (node) => node.tagName === 'button').map((node) => [attr(node, 'data-act'), hasAttr(node, 'disabled')])), [[['accept', true], ['review', true]], [['accept', true], ['review', true]]], route);
    assert.deepEqual(gates.map((gate) => elements(gate, (node) => hasClass(node, 'is-picked')).map((node) => clean(text(node)))), [[], ['Accept']], route);
    const promptStyles = read('../src/components/AgentPrompt.astro');
    assert.match(promptStyles, /\n  \.prompt__line--gate \.prompt__acts \{\n    justify-content: flex-end;\n  \}/);
    assert.match(promptStyles, /\n  \.prompt__line--gate\.is-waiting \.prompt__act--review,\n  \.prompt__panel-foot \.prompt__act--accept,\n  \.prompt__continue \{\n    border-color: var\(--accent\);\n    background: var\(--accent\);/);
    // The input: what is typed there is drawn only, hidden from a screen reader, which reads the message once sent; at
    // the first gate, the feedback written for the session waits there, a button the replay writes and shows: its name
    // as the session gives it, its words, the arrow that sends it. Nothing for a workflow without a gate.
    const inputs = elements(prompt, (node) => hasAttr(node, 'data-prompt-input'));
    assert.deepEqual(inputs.map((node) => hasAttr(node, 'aria-hidden')), [false], route);
    assert.deepEqual(elements(inputs[0], (node) => hasClass(node, 'prompt__compose')).map((node) => attr(node, 'aria-hidden')), ['true'], route);
    assert.deepEqual(elements(inputs[0], (node) => hasAttr(node, 'data-prompt-feedback')).map((node) => [node.tagName, attr(node, 'type'), hasAttr(node, 'hidden'), clean(text(node))]), [['button', 'button', true, '']], route);
    const readyOf = (key, index) => {
      const fragment = parseFragment(feedbackHtml(key, index));
      const part = (name) => elements(fragment, (node) => hasClass(node, name));
      return [...['prompt__suggest-tag', 'prompt__suggest-text'].map((name) => part(name).map((node) => clean(text(node)))), part('prompt__suggest-send').map((node) => attr(node, 'aria-hidden'))];
    };
    assert.deepEqual(readyOf(openingProfile, 0), [[scene.choices?.[1] ?? 'Feedback'], [scene.feedback.text], ['true']], route);
    assert.deepEqual(readyOf('developer', 0), [['Request changes'], [scenes.developer[0].feedback.text], ['true']], route);
    const transition = Object.entries(scenes).flatMap(([key, own]) => own.map((entry, index) => [key, index, entry])).find(([, , entry]) => safWorkflows[entry.workflow].kind === 'transition');
    assert.ok(transition, route);
    assert.equal(feedbackHtml(transition[0], transition[1]), '', route);
    // The Product Manager's hand-off leads to the System Architect's session, when the visitor chooses.
    assert.deepEqual(elements(logs[0], (node) => hasAttr(node, 'data-continue')).map((node) => [attr(node, 'data-continue'), attr(node, 'data-continue-scene'), attr(node, 'data-why'), clean(text(node))]), [['system-architect', '0', 'hand-off', 'Continue as the System Architect']], route);
    assert.equal(elements(prompt, (node) => hasAttr(node, 'data-follow')).length, 0, route);
    // The artifact under review: a dialog, written by the replay; what the feedback added, marked new; every expert's verdict.
    const panel = elements(prompt, (node) => hasAttr(node, 'data-prompt-panel'))[0];
    assert.deepEqual([attr(panel, 'role'), attr(panel, 'aria-modal'), attr(panel, 'aria-labelledby'), hasAttr(panel, 'hidden')], ['dialog', 'true', `${id}-panel-title`, true], route);
    const reviewOf = (round) => parseFragment(panelHtml(id, openingProfile, 0, round, true));
    const [opened, revised] = [reviewOf(1), reviewOf(2)];
    assert.equal(elements(opened, (node) => attr(node, 'id') === `${id}-panel-title`).length, 1, route);
    assert.deepEqual([opened, revised].map((review) => elements(review, (node) => hasClass(node, 'prompt__new')).length), [0, scene.feedback.adds.length], route);
    assert.deepEqual(elements(opened, (node) => hasClass(node, 'prompt__expert')).map((node) => clean(text(node))), safWorkflows[scene.workflow].experts.map(agentName), route);
    assert.deepEqual([opened, revised].map((review) => elements(review, (node) => hasAttr(node, 'data-act')).map((node) => attr(node, 'data-act'))), [['feedback', 'accept'], ['accept']], route);
    for (const claim of ['autonomous', 'guarantee', 'unchecked', 'approved by', 'compliant', 'certified']) assert.ok(!words.toLowerCase().includes(claim), `${route} ${claim}`);
  }
  // Without JavaScript the session reads whole; the replay shows its lines one by one, at the visitor's pace.
  const styles = readdirSync(here('../dist/_astro/')).filter((file) => file.endsWith('.css')).map((file) => read(`../dist/_astro/${file}`)).join('\n');
  assert.match(styles, /\.prompt\.is-live \[data-line\]:not\(\.is-on\)[^{]*\{\s*display:\s*none/);
});

// The indicators of the grounding, counted again in the repositories beside this one (Clément Cazaud, 1 December 2026:
// "see at the repos"): on the dev VM, CHECK_WORKSPACE_GROUNDING=1; elsewhere the repositories are not there.
test('the indicators of the grounding are those of the repositories', { skip: !process.env.CHECK_WORKSPACE_GROUNDING }, () => {
  const sibling = (name) => here(`../../${name}`).pathname;
  const filesIn = (dir, suffix) => (existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((file) => String(file).endsWith(suffix)) : []);
  const organization = sibling('saf-agentic-organization');
  assert.equal(filesIn(`${organization}/agents`, '.agent.md').length, groundingRuns.find((item) => item.name === 'Agents').value);
  for (const [level, count] of Object.entries(workflowsByLevel)) assert.equal(filesIn(`${organization}/workflows/${level}`, '.workflow.conf.yaml').length, count, level);
  assert.equal(filesIn(`${organization}/artifacts`, '.artifact.schema.json').length, artifactKinds.schemas);
  assert.equal(filesIn(`${organization}/templates`, '.artifact-template.md').length, artifactKinds.templates);
  assert.equal(filesIn(`${organization}/skills`, '.skill.md').length, groundingSkills);
  for (const [level, count] of Object.entries(instructionsByLevel)) assert.equal(filesIn(`${organization}/instructions/${level}`, '.instructions.md').length, count, level);
  // Its grants by action, in its access control list; nobody deletes.
  const acl = `${organization}/conf/access-control-list.conf.yaml`;
  const grants = existsSync(acl) ? readFileSync(acl, 'utf8') : '';
  for (const [action, count] of Object.entries({ ...grantsByAction, delete: 0 })) assert.equal((grants.match(new RegExp(`^\\s*-?\\s*action: ${action}$`, 'gm')) ?? []).length, count, action);
  // The lines of code and the tests of the platform were counted at the head of the main branch of each repository on
  // GitHub (src/data/grounding.ts); the clones beside this one may be elsewhere.
});

builtTest('every page carries the same short menu and the call to action, and none carries the old groups', () => {
  assert.deepEqual(siteNavigation.map((item) => item.label), ['Services', 'Docs', 'Knowledge', 'Insights', 'Contribute']);
  // The register of the case studies only forwards while no case is published (2 December 2026).
  for (const route of [...conversionPages, ...(publishedCaseStudies.length ? ['/knowledge/case-studies/'] : []), '/knowledge/', platformOverviewPath, '/knowledge/actors/delivery-agent/', '/knowledge/solutions/saf/', '/knowledge/archive/llm-vendor-value-proposal/', '/insights/agentic-safe/', '/knowledge/use-cases/read-governance-model/', '/legal/privacy/', '/404.html']) {
    const header = first(built(route), 'header');
    const nav = first(header, 'nav');
    // Each entry is a link; the panel of Services holds its pages, each its name in bold, then a line that says what it is.
    const entries = first(nav, 'ul').childNodes.filter((node) => node.tagName === 'li');
    assert.deepEqual(entries.map((item) => first(item, 'a')).map((node) => [attr(node, 'href'), clean(text(node))]), siteNavigation.filter((item) => !item.cta).map((item) => [item.href, item.label]), route);
    const panel = elements(nav, (node) => hasClass(node, 'nav-group__panel'))[0];
    assert.deepEqual(elements(panel, (node) => node.tagName === 'a').map((node) => [attr(node, 'href'), clean(text(first(node, 'strong'))), clean(text(first(node, 'span')))]), siteNavigation[0].children.map((item) => [item.href, item.label, item.description]), route);
    // Its button says which panel it opens, and that it is closed until opened.
    const toggles = elements(nav, (node) => node.tagName === 'button');
    assert.deepEqual(toggles.map((node) => [attr(node, 'aria-controls'), attr(node, 'aria-expanded'), attr(node, 'aria-label')]), [[attr(panel, 'id'), 'false', 'Pages of Services']], route);
    // A page of the panel is current only where it is that page.
    assert.deepEqual(elements(panel, (node) => attr(node, 'aria-current')).map((node) => attr(node, 'href')), siteNavigation[0].children.filter((item) => item.href === route).map((item) => item.href), route);
    // The call to contribute comes after the channels, just before the call to start a pilot (Clément Cazaud,
    // 28 November 2026).
    assert.deepEqual(nav.childNodes.filter((node) => node.tagName === 'ul').map((node) => attr(node, 'class') ?? ''), ['', 'nav-channels', 'nav-calls'], route);
    assert.deepEqual(elements(elements(nav, (node) => hasClass(node, 'nav-calls'))[0], (node) => node.tagName === 'a').map((node) => [attr(node, 'href'), clean(text(node))]), siteNavigation.filter((item) => item.cta).map((item) => [item.href, item.label]), route);
    const afterNav = header.childNodes.find((node) => node.tagName === 'div').childNodes.filter((node) => node.tagName);
    assert.ok(hasClass(afterNav[afterNav.indexOf(nav) + 1], 'nav-cta'), route);
    // Beside the menu, the channels of Poesis (27 November 2026), named for screen readers and in the folded menu.
    const channelLinks = elements(elements(nav, (node) => hasClass(node, 'nav-channels'))[0], (node) => node.tagName === 'a');
    assert.deepEqual(channelLinks.map((node) => [attr(node, 'href'), clean(text(node)), attr(node, 'data-track')]), channels.map((channel) => [channel.href, channel.name, 'audience_follow_click']), route);
    // No parent entry that is not a page (29 November 2026): the paths are reached from "Get started". Docs opens the
    // SAF documentation, on this site since the same day, in the same tab, measured as a click to the documentation.
    assert.doesNotMatch(clean(text(header)), /Agentic transformations|Transform yourself|Transform by Poesis|Run agentic organizations/, route);
    const docs = elements(nav, (node) => attr(node, 'href') === '/docs/saf/')[0];
    assert.deepEqual([attr(docs, 'target'), attr(docs, 'rel'), attr(docs, 'data-track')], [undefined, undefined, 'developer_docs_click'], route);
    const cta = elements(header, (node) => hasClass(node, 'nav-cta'));
    assert.equal(cta.length, 1, route);
    // One label on every screen, and its name is what it shows (27 November 2026, WCAG 2.5.3): "Get started", to the
    // section of the home page (28 November 2026).
    assert.deepEqual([attr(cta[0], 'href'), attr(cta[0], 'aria-label') ?? null, clean(text(cta[0])), attr(cta[0], 'data-track')], ['/#get-started', null, 'Get started', 'business_transformation_click'], route);
    assert.equal(elements(header, (node) => node.tagName === 'button' && hasClass(node, 'nav-dropdown-trigger')).length, 0, route);
    assert.doesNotMatch(clean(text(header)), /Platform|Partnership|Run a Pilot|How It Works|Open Source|Developers/, route);
    // Services, first, one link to the page of the Agentic Transformation by Poesis (Clément Cazaud, 2 December 2026),
    // measured as a click towards the offer.
    const services = elements(nav, (node) => node.tagName === 'a' && clean(text(node)) === 'Services');
    assert.deepEqual(services.map((node) => [attr(node, 'href'), attr(node, 'data-track')]), [['/agentic-transformation/', 'business_transformation_click']], route);
  }
});

builtTest('conversion pages have one H1, a matching title, a unique description and valid structured data', () => {
  const descriptions = new Set();
  for (const route of conversionPages) {
    const document = built(route);
    const headings = elements(document, (node) => node.tagName === 'h1');
    assert.equal(headings.length, 1, route);
    const title = clean(text(first(document, 'title')));
    // Every title carries the name once: as a suffix, or because the title already names Poesis (2 December 2026, the
    // review before publication: "Agentic Transformation by Poesis: … · Poesis" said it twice).
    assert.ok(title.endsWith(' · Poesis') || /(^|\s)Poesis\b/.test(title), route);
    assert.equal(title.match(/\bPoesis\b/g).length, 1, route);
    assert.ok(!title.includes('Poesis · Poesis'), route);
    // Title and H1 are the same words (SEO register, rule 12), the home page included.
    assert.equal(title.replace(/ · Poesis$/, ''), clean(text(headings[0])).replace(/\.$/, ''), route);
    const description = attr(elements(document, (node) => node.tagName === 'meta' && attr(node, 'name') === 'description')[0], 'content');
    assert.ok(description.length >= 70 && description.length <= 200, `${route}: ${description.length}`);
    assert.ok(!descriptions.has(description), `${route}: duplicate description`);
    descriptions.add(description);
    const canonical = attr(elements(document, (node) => node.tagName === 'link' && attr(node, 'rel') === 'canonical')[0], 'href');
    assert.equal(canonical, `https://poesis.cloud${route}`);
    const blocks = elements(document, (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json').map((node) => JSON.parse(text(node)));
    assert.ok(blocks.some((block) => block['@type'] === 'Organization'), route);
    for (const block of blocks) {
      assert.equal(block['@context'], 'https://schema.org', route);
      // Nothing that would need evidence the site does not have.
      assert.doesNotMatch(JSON.stringify(block), /"(aggregateRating|review|offers|price|award)"/, route);
    }
    const visible = clean(text(mainOf(document)));
    for (const block of blocks.filter((candidate) => candidate['@type'] === 'FAQPage')) {
      for (const entry of block.mainEntity) {
        assert.ok(visible.includes(entry.name), `${route}: ${entry.name}`);
        assert.ok(visible.includes(clean(entry.acceptedAnswer.text).slice(0, 80)), `${route}: answer of ${entry.name}`);
      }
    }
  }
});

builtTest('Knowledge pages wear the trail, archived offers say so, and only the pages of resources enter the search index', () => {
  // Where a Knowledge page is, above it (Clément Cazaud, 29 November 2026: Knowledge had neither navigation nor
  // breadcrumb, and its sub-menu of sections is gone): Poesis, the Knowledge Catalog, the type of the resource, the
  // resource that holds it, the page; and beside it the search of the catalog, except on the catalog itself.
  const useCase = useCases.find((entry) => entry.slug === 'read-governance-model');
  const leanix = alternatives.find((entry) => entry.slug === 'leanix');
  const trails = [
    ['/knowledge/', ['Poesis', 'Knowledge Catalog']],
    [platformOverviewPath, ['Poesis', 'Knowledge Catalog', 'Platform']],
    ['/knowledge/actors/delivery-agent/', ['Poesis', 'Knowledge Catalog', 'Actors', 'Delivery agent']],
    ['/knowledge/pains/it-acquisition-blind-spots/', ['Poesis', 'Knowledge Catalog', 'Pain points', 'Collection scope, incomplete runs and stale evidence are mistaken for current coverage.']],
    ['/knowledge/solutions/saf/', ['Poesis', 'Knowledge Catalog', 'Solutions', 'SAF']],
    // The harness named as the documentation and the home page name it (2 December 2026).
    ['/knowledge/solutions/saf/agentic-harness/', ['Poesis', 'Knowledge Catalog', 'Solutions', 'SAF', 'SAF Agentic Harness']],
    ['/knowledge/use-cases/read-governance-model/', ['Poesis', 'Knowledge Catalog', 'Use cases', useCase.name]],
    ['/knowledge/comparisons/leanix/', ['Poesis', 'Knowledge Catalog', 'Comparisons', `Compared to ${leanix.name}`]],
    // The register of the case studies, while a case is published; it forwards to the page of the pilot otherwise.
    ...(publishedCaseStudies.length ? [['/knowledge/case-studies/', ['Poesis', 'Knowledge Catalog', 'Case studies']]] : []),
    ['/knowledge/archive/llm-vendor-value-proposal/', ['Poesis', 'Knowledge Catalog', 'Archive', 'LLM vendor partnership proposal']],
  ];
  for (const [route, expected] of trails) {
    const document = built(route);
    const bars = elements(document, (node) => hasClass(node, 'kb-trail'));
    assert.equal(bars.length, 1, route);
    const crumbs = elements(elements(bars[0], (node) => hasClass(node, 'kb-trail__crumbs'))[0], (node) => node.tagName === 'li');
    assert.deepEqual(crumbs.map((node) => clean(text(node))), expected, route);
    // Every crumb leads up, but the page itself; the type leads to the catalog narrowed to it.
    assert.deepEqual(crumbs.map((node) => Boolean(first(node, 'a'))), expected.map((_, index) => index < expected.length - 1), route);
    assert.equal(attr(elements(crumbs.at(-1), (node) => attr(node, 'aria-current') === 'page')[0], 'aria-current'), 'page', route);
    if (expected.length > 3) assert.match(attr(first(crumbs[2], 'a'), 'href'), /^\/knowledge\/(\?type=[a-z-]+|case-studies\/)$/, route);
    // The hierarchy of the address is the trail's: every crumb that names a page is a part of the address.
    for (const href of crumbs.map((node) => attr(first(node, 'a'), 'href')).filter((href) => href && href !== '/' && !href.includes('?'))) assert.ok(route.startsWith(href.replace(/\/?$/, '/')), `${route} <- ${href}`);
    assert.equal(elements(bars[0], (node) => node.tagName === 'form' && attr(node, 'action') === '/knowledge/').length, route === '/knowledge/' ? 0 : 1, route);
    // Search engines read the same trail.
    const ld = elements(document, (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json').map((node) => JSON.parse(text(node))).find((block) => block['@type'] === 'BreadcrumbList');
    assert.deepEqual(ld.itemListElement.map((item) => item.name), expected, route);
    assert.equal(elements(document, (node) => hasClass(node, 'kb-trail__archive')).length, route.startsWith('/knowledge/archive/') ? 1 : 0, route);
    // The catalog lists every resource: it is not in the search index, whose results are its resources.
    assert.equal(hasAttr(mainOf(document), 'data-pagefind-body'), route !== '/knowledge/', route);
  }
  // Insights, the articles, a section of their own (29 November 2026): Insights, then the article; its search is the
  // search of the articles; out of the index of Knowledge.
  const insightTrails = [
    ['/insights/', ['Poesis', 'Insights']],
    ['/insights/agentic-safe/', ['Poesis', 'Insights', clean(text(first(built('/insights/agentic-safe/'), 'h1')))]],
    [thesisPath, ['Poesis', 'Insights', 'The thesis']],
  ];
  for (const [route, expected] of insightTrails) {
    const document = built(route);
    const bar = elements(document, (node) => hasClass(node, 'kb-trail'))[0];
    assert.deepEqual(elements(elements(bar, (node) => hasClass(node, 'kb-trail__crumbs'))[0], (node) => node.tagName === 'li').map((node) => clean(text(node))), expected, route);
    assert.equal(elements(bar, (node) => node.tagName === 'form' && attr(node, 'action') === '/insights/').length, route === '/insights/' ? 0 : 1, route);
    assert.equal(attr(first(document, 'body'), 'data-area'), 'insights', route);
    assert.ok(!hasAttr(mainOf(document), 'data-pagefind-body'), route);
  }
  const notice = elements(built('/knowledge/archive/llm-vendor-value-proposal/'), (node) => hasClass(node, 'kb-trail__archive'))[0];
  assert.ok(clean(text(notice)).startsWith('Archived offer.'));
  assert.ok(elements(notice, (node) => attr(node, 'href') === SERVICES_PAGE).length);
  // No sub-menu of sections any more, and no Knowledge page of a solution.
  assert.ok(!existsSync(here('../src/components/KnowledgeBar.astro')));
  assert.ok(!existsSync(here('../src/pages/knowledge/[solution].astro')));
  // Every other page but the home page says where it is in the same bar, without a search, and none writes a trail of
  // its own in its page any more (Clément Cazaud, 1 December 2026: a breadcrumb on the pages outside Docs, Knowledge and
  // Insights, "in the same form" as theirs).
  const siteTrails = [
    ['/about/', ['Poesis', 'About']],
    ['/contact/', ['Poesis', 'Contact']],
    // The pilot is the first offer of Poesis services (2 December 2026); How It Works, which it was under, folded into them.
    [SERVICES_PAGE, ['Poesis', 'Agentic Transformation by Poesis']],
    // A page for each offer, under the agentic transformation (2 December 2026).
    [CONTACT_PAGE, ['Poesis', 'Agentic Transformation by Poesis', 'Pilot']],
    ['/agentic-transformation/design/', ['Poesis', 'Agentic Transformation by Poesis', 'Design']],
    ['/agentic-transformation/scaling/', ['Poesis', 'Agentic Transformation by Poesis', 'Scaling']],
    ['/agentic-transformation/support/', ['Poesis', 'Agentic Transformation by Poesis', 'Support']],
    ['/legal/mentions-legales/', ['Poesis', 'Legal notice']],
    ['/legal/privacy/', ['Poesis', 'Privacy policy']],
    ['/legal/cookies/', ['Poesis', 'Cookie policy']],
    ['/404.html', ['Poesis', 'Page not found']],
  ];
  for (const [route, expected] of siteTrails) {
    const document = built(route);
    const bars = elements(document, (node) => hasClass(node, 'kb-trail'));
    assert.equal(bars.length, 1, route);
    const crumbs = elements(elements(bars[0], (node) => hasClass(node, 'kb-trail__crumbs'))[0], (node) => node.tagName === 'li');
    assert.deepEqual(crumbs.map((node) => clean(text(node))), expected, route);
    assert.deepEqual(crumbs.map((node) => Boolean(first(node, 'a'))), expected.map((_, index) => index < expected.length - 1), route);
    assert.equal(elements(bars[0], (node) => hasClass(node, 'kb-trail__search')).length, 0, route);
    assert.equal(attr(first(document, 'body'), 'data-area'), 'site', route);
    assert.equal(elements(mainOf(document), (node) => attr(node, 'aria-label') === 'Breadcrumb').length, 0, route);
    const ld = elements(document, (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json').map((node) => JSON.parse(text(node))).find((block) => block['@type'] === 'BreadcrumbList');
    assert.deepEqual(ld.itemListElement.map((item) => item.name), expected, route);
  }
  assert.equal(elements(built('/'), (node) => hasClass(node, 'kb-trail')).length, 0);
  for (const route of conversionPages) assert.ok(!hasAttr(mainOf(built(route)), 'data-pagefind-body'), route);
  // Nothing outside the corpus is indexed: no conversion page, and no bundle shipped under public/.
  const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
    return entry.isDirectory() ? (entry.name === 'pagefind' ? [] : walk(path)) : entry.name.endsWith('.html') ? [path] : [];
  });
  const root = here('../dist/');
  const indexed = walk(root).filter((file) => readFileSync(file, 'utf8').includes('data-pagefind-body')).map((file) => `/${file.pathname.slice(root.pathname.length)}`);
  assert.ok(indexed.length > 150);
  assert.deepEqual(indexed.filter((path) => !knowledgeContext(path.replace(/index\.html$/, '')).inKnowledge), []);
  assert.ok(existsSync(here('../dist/pagefind/pagefind-ui.js')));
  // Every page of the site has the bar, but the home page; the addresses kept for old links only redirect.
  const pages = walk(root).map((file) => [`/${file.pathname.slice(root.pathname.length)}`, readFileSync(file, 'utf8')]).filter(([, html]) => html.includes('<main id="main"'));
  assert.ok(pages.length > 200);
  assert.deepEqual(pages.filter(([path, html]) => html.includes('<div class="kb-trail"') === (path === '/index.html')).map(([path]) => path), []);
});

builtTest('the Knowledge Catalog lists every resource, one section per type, under the query of the reader', () => {
  // Clément Cazaud, 29 November 2026: the Knowledge page is the catalog index, titled Knowledge Catalog; the platform
  // and the articles are resources of it; the map and the other sections are gone; it shows the result of the query.
  const page = built('/knowledge/');
  const main = mainOf(page);
  assert.equal(clean(text(first(page, 'h1'))), 'Knowledge Catalog');
  assert.equal(clean(text(first(page, 'title'))), 'Knowledge Catalog · Poesis');
  const entries = elements(main, (node) => hasAttr(node, 'data-kc-entry'));
  const hrefs = entries.map((entry) => attr(first(entry, 'a'), 'href'));
  assert.equal(new Set(entries.map((entry) => attr(entry, 'id'))).size, entries.length);
  for (const href of [platformOverviewPath, '/knowledge/archive/llm-vendor-value-proposal/']) assert.ok(hrefs.includes(href), href);
  // The articles are Insights, out of the catalog (Clément Cazaud, 29 November 2026); every resource is under /knowledge/.
  assert.ok(hrefs.every((href) => href.startsWith('/knowledge/')), hrefs.find((href) => !href.startsWith('/knowledge/')));
  for (const alternative of alternatives) assert.ok(hrefs.includes(`/knowledge/comparisons/${alternative.slug}/`), alternative.slug);
  for (const solution of platformSolutions) assert.ok(hrefs.includes(solutionHref(solution)), solution.slug);
  for (const study of publishedCaseStudies) assert.ok(hrefs.includes(`/knowledge/case-studies/${study.slug}/`), study.slug);
  assert.ok(hrefs.every((href) => !href.startsWith('/services') && !href.startsWith('/catalog/services')));
  for (const id of ['search', 'research', 'platform', 'catalog', 'solutions', 'comparisons', 'documentation', 'archive', 'portfolio']) assert.equal(elements(page, (node) => attr(node, 'id') === id).length, 0, id);
  // One section per type of resource, in the order of the families, each holding its own entries only.
  const sections = elements(main, (node) => node.tagName === 'section' && hasAttr(node, 'data-kc-section'));
  const types = sections.map((node) => attr(node, 'data-kc-section'));
  assert.deepEqual(types, knowledgeTypes.filter((type) => entries.some((entry) => attr(entry, 'data-type') === type)));
  assert.ok(['platform', 'solution', 'product', ...(showsTargetAsDone ? [] : ['roadmap']), 'comparison', 'archive'].every((type) => types.includes(type)));
  // While the site says the target of the roadmaps as done (Clément Cazaud, 4 December 2026, target.ts), it lists no roadmap.
  if (showsTargetAsDone) assert.ok(!types.includes('roadmap'));
  assert.ok(!types.includes('insight'));
  for (const section of sections) {
    const type = attr(section, 'data-kc-section');
    assert.equal(clean(text(first(section, 'h2'))).replace(/\s*\d+$/, ''), knowledgeTypeLabels[type].many, type);
    assert.ok(elements(section, (node) => hasAttr(node, 'data-kc-entry')).every((entry) => attr(entry, 'data-type') === type), type);
  }
  // The query: words, a solution, types, and a status unless the target is said as done, kept in the address by its
  // script.
  const form = elements(main, (node) => node.tagName === 'form' && attr(node, 'id') === 'kc-form')[0];
  assert.equal(attr(form, 'role'), 'search');
  // Its words are typed in the bar of the trail, in a field that belongs to this form (30 November 2026).
  assert.equal(elements(form, (node) => node.tagName === 'input' && attr(node, 'name') === 'q').length, 0);
  const words = elements(elements(built('/knowledge/'), (node) => hasClass(node, 'kb-trail'))[0], (node) => node.tagName === 'input' && attr(node, 'name') === 'q' && attr(node, 'type') === 'search');
  assert.deepEqual(words.map((node) => attr(node, 'form')), ['kc-form']);
  assert.deepEqual(elements(form, (node) => attr(node, 'name') === 'solution').map((node) => attr(node, 'value')).sort(), ['', ...platformSolutions.map((solution) => solution.slug)].sort());
  assert.deepEqual(elements(form, (node) => attr(node, 'name') === 'type').map((node) => attr(node, 'value')), types);
  assert.deepEqual(elements(form, (node) => attr(node, 'name') === 'status').map((node) => attr(node, 'value')), showsTargetAsDone ? [] : ['', 'delivered', 'partial', 'planned']);
  // The former addresses: the catalog index, and the Knowledge of each solution, now the catalog narrowed to it.
  assert.match(read('../dist/catalog/index.html'), /url=\/knowledge\/"/);
  for (const solution of platformSolutions) assert.match(read(`../dist/knowledge/${solution.slug}/index.html`), new RegExp(`url=/knowledge/\\?solution=${solution.slug}"`), solution.slug);
  // The thesis page keeps the argument the About page used to carry.
  const thesis = built(thesisPath);
  assert.equal(clean(text(first(thesis, 'h1'))), 'A thesis that refused to stay prose.');
  assert.ok(elements(thesis, (node) => attr(node, 'href')?.startsWith('/insights/')).length >= 8);
});

builtTest('internal links of the conversion pages and of the hub resolve, anchors included', () => {
  // The three in-page links of the platform overview that pointed at anchors that did not exist went with the
  // THINK/BUILD/RUN diagram that held them, into a research note, without them (29 November 2026).
  const knownDeadAnchors = new Set();
  const broken = [];
  for (const route of [...conversionPages, '/knowledge/', platformOverviewPath, thesisPath, '/404.html']) {
    for (const link of elements(built(route), (node) => node.tagName === 'a')) {
      const href = attr(link, 'href');
      if (!href || !/^[/#]/.test(href) || (route === platformOverviewPath && knownDeadAnchors.has(href))) continue;
      const target = new URL(href, `https://poesis.cloud${route}`);
      if (!existsSync(here(distFile(target.pathname)))) { broken.push(`${route} -> ${href}`); continue; }
      if (target.hash && !elements(built(target.pathname), (node) => attr(node, 'id') === decodeURIComponent(target.hash.slice(1))).length) broken.push(`${route} -> ${href} (anchor)`);
    }
  }
  assert.deepEqual(broken, []);
});

builtTest('external links of the conversion pages open safely and stay on approved hosts', () => {
  const hosts = new Set();
  for (const route of [...conversionPages, '/knowledge/']) {
    for (const link of elements(mainOf(built(route)), (node) => node.tagName === 'a' && /^https?:/.test(attr(node, 'href') ?? ''))) {
      const url = new URL(attr(link, 'href'));
      hosts.add(url.host);
      assert.equal(url.protocol, 'https:', url.href);
      if (attr(link, 'target') === '_blank') assert.match(attr(link, 'rel') ?? '', /noopener/, url.href);
    }
  }
  // The documentation is on this site since 29 November 2026: no link leaves for docs.poesis.cloud.
  assert.deepEqual([...hosts].sort(), ['github.com', 'www.linkedin.com']);
});

builtTest('the contact form is short, labelled, honest about its transport, and present where a prospect decides', () => {
  for (const route of formPages) {
    const page = built(route);
    const forms = elements(page, (node) => node.tagName === 'form' && hasAttr(node, 'data-contact-form'));
    assert.equal(forms.length, 1, route);
    const form = forms[0];
    const controls = elements(form, (node) => ['input', 'select', 'textarea'].includes(node.tagName) && hasAttr(node, 'data-key'));
    assert.deepEqual(controls.map((control) => attr(control, 'data-key')), contactFields.map((field) => field.key), route);
    // On the Discovery, a date proposed for the call, a time of the visitor's own zone and the demo first or not, all
    // optional (the night of 2 December 2026); nowhere else.
    const slot = elements(form, (node) => hasAttr(node, 'data-slot-key'));
    assert.deepEqual(slot.map((node) => [attr(node, 'data-slot-key'), node.tagName, hasAttr(node, 'required')]), route === DISCOVERY_PAGE ? [['date', 'input', false], ['time', 'select', false], ['first', 'select', false]] : [], route);
    for (const node of slot) assert.equal(elements(form, (label) => label.tagName === 'label' && attr(label, 'for') === attr(node, 'id')).length, 1, `${route} ${attr(node, 'id')}`);
    if (route === DISCOVERY_PAGE) {
      assert.deepEqual(elements(slot[1], (node) => node.tagName === 'option').map((node) => attr(node, 'value')), ['', ...slotTimes]);
      assert.deepEqual(elements(slot[2], (node) => node.tagName === 'option').map((node) => clean(text(node))), ['The discovery call', 'A demo of SAF, then the call']);
      assert.equal(clean(text(first(first(form, 'fieldset'), 'legend'))), 'Propose a date for the call (optional)');
    }
    for (const [index, control] of controls.entries()) {
      const id = attr(control, 'id');
      assert.equal(elements(form, (node) => node.tagName === 'label' && attr(node, 'for') === id).length, 1, `${route} ${id}`);
      assert.equal(hasAttr(control, 'required'), contactFields[index].required, `${route} ${id}`);
      if (control.tagName === 'select') {
        // The one choice of the form: optional, empty by default, and the same list the receiver accepts.
        assert.deepEqual(elements(control, (node) => node.tagName === 'option').map((node) => [attr(node, 'value'), clean(text(node))]), [['', 'Choose one'], ...interestOptions.map((option) => [option.value, option.label])], `${route} ${id}`);
      } else {
        assert.equal(Number(attr(control, 'maxlength')), contactFields[index].maxLength, `${route} ${id}`);
      }
    }
    // One optional choice, first (Clément Cazaud, 1 December 2026: "move the topic field first in the form"), then four
    // things to type, three of them required: nothing else is asked.
    assert.deepEqual(contactFields.map((field) => [field.key, field.required]), [['interest', false], ['name', true], ['email', true], ['company', false], ['goal', true]]);
    assert.equal(elements(form, (node) => attr(node, 'type') === 'checkbox').length, 0, `${route}: no forced consent, no newsletter`);
    assert.equal(elements(form, (node) => ['file', 'password', 'tel'].includes(attr(node, 'type'))).length, 0, route);
    // The placement it carries: the last segment of the address of its page.
    assert.equal(attr(form, 'data-source'), route.split('/').filter(Boolean).at(-1), route);
    // Without JavaScript the form is the browser's own mailto, with native validation.
    assert.equal(attr(form, 'action'), `mailto:${route === '/contact/' ? contactEmail : supportEmail}?subject=Message%20to%20Poesis`, route);
    assert.equal(attr(form, 'enctype'), 'text/plain', route);
    assert.ok(!hasAttr(form, 'novalidate'), route);
    // The result of a submission is announced, and never pre-written as a success.
    const scope = elements(page, (node) => hasClass(node, 'contact-form'))[0];
    const status = elements(scope, (node) => hasAttr(node, 'data-contact-status'))[0];
    assert.equal(attr(status, 'role'), 'status', route);
    assert.equal(clean(text(status)), '', route);
    // Without scripts the form can only prepare an email: no hidden field sits in the markup to leak into that draft.
    assert.equal(elements(form, (node) => hasAttr(node, 'data-trap') || attr(node, 'name') === '_gotcha').length, 0, route);
    const fallback = elements(scope, (node) => hasAttr(node, 'data-contact-fallback'));
    const button = clean(text(elements(form, (node) => node.tagName === 'button' && attr(node, 'type') === 'submit')[0]));
    const done = elements(scope, (node) => hasAttr(node, 'data-contact-done'));
    if (hasAttr(form, 'data-endpoint')) {
      // A receiver is configured: the confirmation exists but is hidden until the receiver answers, and the page says
      // where what one types goes.
      assert.match(attr(form, 'data-endpoint'), /^https:\/\/|^http:\/\/(127\.0\.0\.1|localhost)[:/]/, route);
      assert.equal(button, 'Send my message', route);
      assert.equal(done.length, 1, route);
      assert.ok(hasAttr(done[0], 'hidden'), route);
      assert.ok(elements(form, (node) => node.tagName === 'noscript').length, `${route}: wording for visitors without scripts`);
      assert.ok(elements(form, (node) => attr(node, 'href') === '/legal/privacy/').length, `${route}: privacy link`);
      // The fallback link will carry the request once filled in: it must not be sent to analytics by its address.
      assert.equal(fallback.length, 1, route);
      assert.ok(!hasAttr(fallback[0], 'data-track'), route);
    } else {
      // No receiver: one button, which says what it does, and nothing written under the form (Clément Cazaud, 1 December
      // 2026: "remove blabla"; "keep only the main CTA, and rename it: Send via my email app"). It posts nowhere and has
      // no "sent" panel at all.
      assert.equal(button, 'Send via my email app', route);
      assert.equal(elements(scope, (node) => node.tagName === 'button').length, 1, route);
      assert.equal(fallback.length, 0, route);
      assert.equal(elements(scope, (node) => hasClass(node, 'brief-form__note') || hasClass(node, 'field-hint')).length, 0, route);
      assert.equal(done.length, 0, route);
      assert.doesNotMatch(clean(text(scope)), /has reached Poesis|Message sent|was sent\b/i, route);
    }
  }
  const contact = built('/contact/');
  // The contact page, generic and simple (Clément Cazaud, 1 December 2026: "drop all the demo and pilot stuff; prospects
  // should feel welcome to bring us any of their concerns; open to any sort of partnership"): its title, one sentence and
  // the form, nothing beside it (the same day: "remove blabla", "remove also all the right column"); no promised delay.
  assert.equal(clean(text(first(contact, 'h1'))), 'Contact us.');
  assert.equal(clean(text(elements(mainOf(contact), (node) => hasClass(node, 'intro__lead'))[0])), 'Whatever brings you, write to us. A person at Poesis reads every message, and answers it.');
  assert.equal(elements(mainOf(contact), (node) => node.tagName === 'aside').length, 0);
  const contactCopy = clean(text(mainOf(contact)));
  assert.doesNotMatch(contactCopy, /\bpilot|\bdemo/i);
  // Nor the terms of the services: they are said on their pages (src/data/services.ts).
  assert.doesNotMatch(contactCopy, /terms agreed in writing|premium support/i);
  assert.doesNotMatch(contactCopy, /within \d+|\d+ (hours?|days?|business days?)|book a|calendar|newsletter/i);
  // No third-party form service and no key in any page that carries the form.
  for (const route of formPages) assert.doesNotMatch(read(distFile(route)), /formspree|getform|netlify|hubspot|typeform|web3forms|api[_-]?key|secret/i, route);
  // The privacy policy describes the transport that was actually built.
  const posting = hasAttr(first(built('/contact/'), 'form'), 'data-endpoint');
  const privacy = clean(text(mainOf(built('/legal/privacy/'))));
  assert.ok(privacy.includes(posting ? 'The contact form sends what you enter' : 'The contact form runs entirely in your browser'));
});

builtTest('the About page says what Poesis does under its title, then its founders and its name, with plain links', () => {
  // Clément Cazaud, 1 December 2026: the three under the title, in place of an introduction that said them again; their
  // links lead to the documentation ("everything should be in the docs"); autopoiesis said explicitly; links, not
  // buttons ("why a CTA on Read the thesis…"); no list of places to check what Poesis says.
  const main = mainOf(built('/about/'));
  const intro = elements(main, (node) => node.tagName === 'section')[0];
  assert.equal(clean(text(first(intro, 'h1'))), 'About Poesis.');
  assert.deepEqual(elements(intro, (node) => node.tagName === 'h2').map((node) => clean(text(node))), ['We created SAF.', 'We transform organizations with it.', 'We run on it.']);
  assert.equal(elements(intro, (node) => hasClass(node, 'intro__lead')).length, 0);
  assert.deepEqual(elements(intro, (node) => node.tagName === 'a').map((node) => attr(node, 'href').replace(/^(\/docs\/).*$/, '$1')), ['/docs/', '/docs/', '/docs/']);
  // Its sections as the home page's: an eyebrow, "The …" where it reads naturally, then a title with its keywords.
  assert.deepEqual(elements(main, (node) => node.tagName === 'h2' && hasAttr(node, 'id')).map((node) => clean(text(node))), ['Three careers in enterprise technology.', 'Poesis comes from autopoiesis.', 'Talk to us.']);
  assert.deepEqual(elements(main, (node) => hasClass(node, 'eyebrow')).map((node) => clean(text(node))), ['The founders', 'The name', 'The contact']);
  assert.equal(elements(main, (node) => hasClass(node, 'btn')).length, 0);
  assert.doesNotMatch(clean(text(main)), /check what we say/i);
  assert.match(clean(text(main)), /Poesis comes from autopoiesis\./);
});

builtTest('each stage of the path is a page of the SAF documentation, leading to the next, and each situation enters the path at one of them', () => {
  // Clément Cazaud, the night of 2 December 2026: the paths were starting points, and links from one path to another
  // made no sense ("we can share resources, but not that way"). They are situations, each entering the one path of a
  // transformation earlier or later: a page for each stage, linked in sequence, and a page that sums the path up, for
  // reading only, which no situation leads to. Until then each path had a guide of its own (29 November to 2 December).
  const names = ['Discovery', 'Design', 'Pilot', 'Scale'];
  assert.deepEqual(stages.map((stage) => [stage.name, stage.docs]), names.map((name, index) => [name, stageRoutes[index]]));
  for (const [index, route] of stageRoutes.entries()) {
    const main = mainOf(built(route));
    const article = first(main, 'article');
    // In the menu of the SAF documentation: the page that sums the path up, the stages its pages, in their order (3 December
    // 2026), with no heading over them since the same day (Clément Cazaud: "now there are parent pages, remove these 2
    // redundant menu categories").
    const group = docsGroup(main, '/docs/saf/agentic-transformation/');
    assert.deepEqual(elements(group, (node) => node.tagName === 'a').map((node) => [clean(text(node)), attr(node, 'href')]), [['Agentic transformation', '/docs/saf/agentic-transformation/'], ...names.map((name, at) => [name, stageRoutes[at]])], route);
    assert.deepEqual(elements(main, (node) => hasClass(node, 'docs-nav__heading')).map((node) => clean(text(node))), ['Products'], route);
    // Each leads to the next: the pager of the documentation follows the menu, the last to the lifecycle.
    const next = elements(main, (node) => hasClass(node, 'docs-pager__link--next'))[0];
    assert.equal(attr(next, 'href'), stageRoutes[index + 1] ?? '/docs/saf/agentic-organization-lifecycle/', route);
    // No page of a path left to link to. Its first section, under its head, is always "With the community, or by
    // Poesis" (Clément Cazaud, 2 December 2026, late: "systematically, on the four pages of the transformation"; "On your
    // own, or with Poesis" for an hour, then named for the open source community, and "by Poesis" as the service is): the
    // way of the community, then the offer of Poesis at its stage.
    const links = elements(article, (node) => node.tagName === 'a').map((node) => attr(node, 'href') ?? '');
    assert.ok(!links.some((href) => /path-[abc]-/.test(href)), route);
    const opening = first(article, 'h2');
    assert.equal(clean(text(opening)), 'With the community, or by Poesis', route);
    const ways = elements(after(opening), (node) => node.tagName === 'li').map((node) => clean(text(node)));
    assert.deepEqual(ways.map((way) => way.split(':')[0]), ['With the community', 'By Poesis'], route);
    const wayLinks = elements(after(opening), (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
    for (const href of ['/#open-source', services[stages[index].key].href]) assert.ok(wayLinks.includes(href), `${route} ${href}`);
    // Its first lines say where each situation starts on it, all three named.
    assert.match(clean(text(article)), index === 3 ? /Situation C: .+ Situation B: .+ Situation A: / : /Situation/, route);
    // The page of each stage is a page of the page of the transformation, its parent in the trail.
    assert.ok(elements(main, (node) => hasClass(node, 'docs-nav__link') && attr(node, 'href') === '/docs/saf/agentic-transformation/' && hasClass(node, 'is-within')).length, route);
    // Nothing is fixed first (Clément Cazaud, 1 December 2026: the approach is agile), and no term of the former method.
    assert.doesNotMatch(clean(text(article)), /fix first what|redesign|\bmirror/i, route);
    // No licence is named while the licence files do not match what the repositories declare; no count that the next
    // pre-release would contradict; no assistant SAF does not support yet (Claude Code is, since 4 December 2026).
    assert.doesNotMatch(clean(text(article)), /Apache|\bMIT\b|\b\d+\s+(agents|skills|workflows)\b|Cursor|production-ready|enterprise-ready/i, route);
  }
  // A link to a section lands its line on the line of the trail, one line under the header (Clément Cazaud, 2 December
  // 2026, late): the section takes back the rem the page leaves under the trail; a section with no line keeps it.
  // As a section of the home page lands its line on the line of the header: the design says so, in one place.
  const instrument = read('../src/styles/designs/instrument.css');
  assert.match(instrument, /:root\[data-design="instrument"\] \.docs-content h2 \{ scroll-margin-top: calc\(env\(safe-area-inset-top, 0px\) - 1rem\); \}/);
  assert.match(instrument, /:root\[data-design="instrument"\] \.docs-content :is\(hr, h1\) \+ h2 \{ scroll-margin-top: 0; \}/);
  // The discovery, the same in every situation (3 December 2026): the needs, the context and the objectives, the scope,
  // its value and its feasibility, and the success criteria of the pilot, which the design and the pilot no longer
  // write; then each situation to its next stage, C and B to the design, A to the pilot.
  const discovery = first(mainOf(built(stageRoutes[0])), 'article');
  assert.deepEqual(elements(discovery, (node) => node.tagName === 'h2').map((node) => clean(text(node))), ['With the community, or by Poesis', 'Gather your needs, context and objectives', 'Choose the scope', 'Weigh its value and its feasibility', 'Write the success criteria', 'What you have at the end']);
  const discoveryLinks = elements(discovery, (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
  for (const href of [`${stageRoutes[1]}#map-one-scope`, `${stageRoutes[1]}#write-it-down`, `${stageRoutes[2]}#install-it`, '/agentic-transformation/discovery/#contact']) assert.ok(discoveryLinks.includes(href), href);
  // The design: situation C starts at Map one scope, B at Write it down; A has nothing to design, and starts at the pilot.
  const design = first(mainOf(built(stageRoutes[1])), 'article');
  assert.deepEqual(elements(design, (node) => node.tagName === 'h2').map((node) => clean(text(node))), ['With the community, or by Poesis', 'Map one scope', 'Write it down', 'What you have at the end']);
  const designLinks = elements(design, (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
  for (const href of ['#map-one-scope', '#write-it-down', stageRoutes[0], stageRoutes[2]]) assert.ok(designLinks.includes(href), href);
  for (const route of stageRoutes.slice(1)) assert.doesNotMatch(clean(text(first(mainOf(built(route)), 'article'))), /Choose the scope|agreed in writing|criteria written first/, route);
  // It says what Poesis architects bring, and that the situation does not require them (2 December 2026: "our services
  // include architects specialized in such agentic transformations ... even if the organization is not obliged to").
  const designText = clean(text(design));
  assert.ok(designText.includes('Poesis architects specialize in agentic transformation') && designText.includes('your own architects can take this stage too'));
  assert.ok(designText.includes('in situation C, Poesis recommends its Design, the stage its architects take with you before a pilot'));
  // The pilot: B and C start at Build it, A at Install it, nothing to build. From there it is the quickstart of SAF
  // (2 December 2026): the install and the first run the SAF facts give, in GitHub Copilot and, since 4 December 2026, in
  // Claude Code, the limits of the alpha, and the pilot with Poesis.
  const pilot = first(mainOf(built(stageRoutes[2])), 'article');
  assert.deepEqual(elements(pilot, (node) => node.tagName === 'h2').map((node) => clean(text(node))), ['With the community, or by Poesis', 'Build it', 'Install it', 'Integrate it', 'Run it']);
  const pilotLinks = elements(pilot, (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
  for (const href of ['#build-it', '#install-it']) assert.ok(pilotLinks.includes(href), href);
  assert.ok(clean(text(pilot)).includes('It is also the quickstart of SAF'));
  const blocks = elements(pilot, (node) => node.tagName === 'pre').map((node) => text(node).trim());
  assert.deepEqual(blocks.filter((_, index) => index !== 2), [installCommands.join('\n'), installOneLiner, claudeCodeInstallCommands.join('\n'), `${firstRunCommand}\n${claudeCodeFirstRunCommand}`]);
  assert.deepEqual(JSON.parse(blocks[2]), claudeCodePreviewSettings);
  assert.equal(elements(pilot, (node) => attr(node, 'href') === safLinks.limitations).length, 1);
  assert.deepEqual(elements(pilot, (node) => node.tagName === 'a' && /^\/(pilot|contact|services|agentic-transformation)\//.test(attr(node, 'href') ?? '')).map((node) => attr(node, 'href')), ['/agentic-transformation/pilot/', '/agentic-transformation/discovery/', '/agentic-transformation/pilot/#faq', '/agentic-transformation/pilot/#contact']);
  // The scale: each next scope from where its situation enters the path; then, while it runs, the community and Support.
  const scale = first(mainOf(built(stageRoutes[3])), 'article');
  assert.deepEqual(elements(scale, (node) => node.tagName === 'h2').map((node) => clean(text(node))), ['With the community, or by Poesis', 'Scope after scope', 'While it runs']);
  const scaleLinks = elements(scale, (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
  for (const href of ['/#open-source', '/agentic-transformation/support/', safLinks.usage]) assert.ok(scaleLinks.includes(href), href);
  // Build, integrate and run, the same for every situation, each a page of its own (Clément Cazaud, 1 December 2026: "a
  // distinct page for build, integrate and run"), the pages of the page Agentic organization lifecycle since 3 December
  // 2026 ("create a parent page agentic organization lifecycle"), after the stages of the path; a section of the menu of
  // that name until then (2 December 2026: "Lifecycle should be more explicit: it is an agentic organization that the
  // Agentic Organization Manager operates").
  const lifecycle = [['Build', '/docs/saf/agentic-organization-lifecycle/build/'], ['Integrate', '/docs/saf/agentic-organization-lifecycle/integrate/'], ['Run', '/docs/saf/agentic-organization-lifecycle/run/']];
  const lifecycleRoute = '/docs/saf/agentic-organization-lifecycle/';
  const lifecycleMain = mainOf(built(lifecycleRoute));
  assert.equal(clean(text(first(lifecycleMain, 'h1'))), 'Agentic organization lifecycle');
  const lifecycleGroup = docsGroup(lifecycleMain, lifecycleRoute);
  assert.deepEqual(first(lifecycleGroup, 'ul').childNodes.filter((node) => node.tagName === 'li').map((item) => elements(item, (node) => node.tagName === 'a')[0]).map((node) => [clean(text(node)), attr(node, 'href')]), lifecycle);
  // Its page says each phase, what it does and its commands, each linked.
  const lifecycleLinks = elements(first(lifecycleMain, 'article'), (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
  for (const [, href] of lifecycle) assert.ok(lifecycleLinks.includes(href), href);
  const buildPage = mainOf(built('/docs/saf/agentic-organization-lifecycle/build/'));
  // Each phase holds its commands, one page each (Clément Cazaud, 1 December 2026: "one
  // command, one page, a sub-page of its phase; with all the parameters; what would serve the user"): what one can do
  // with it, its options, what one gets.
  const commands = { build: ['generate', 'validate', 'test', 'package', 'publish'], integrate: ['contextualize', 'cognify', 'test'], run: ['observe', 'feedback'] };
  for (const [phase, names] of Object.entries(commands)) {
    const phaseLinks = elements(first(mainOf(built(`/docs/saf/agentic-organization-lifecycle/${phase}/`)), 'article'), (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
    for (const name of names) {
      const route = `/docs/saf/agentic-organization-lifecycle/${phase}/${name}/`;
      assert.ok(phaseLinks.includes(route), route);
      assert.ok(lifecycleLinks.includes(route), route);
      const article = first(mainOf(built(route)), 'article');
      // Said as done, without the callout that said it ahead of its release until 4 December 2026 (Clément Cazaud: "act
      // as if it were done", then "yes, everywhere").
      assert.doesNotMatch(clean(text(article)), /Planned|ahead of its release|may still change/, route);
      assert.ok(clean(text(first(article, 'pre'))).startsWith(`saf ${phase} ${name}`), route);
      assert.deepEqual(elements(article, (node) => node.tagName === 'h2').map((node) => clean(text(node))).slice(0, 3), ['What you can do with it', 'Options', 'What you get'], route);
      assert.ok(elements(article, (node) => node.tagName === 'table').length, route);
    }
  }
  // The Build page says what an organization is made of, before its commands (path B's page did until the night of
  // 2 December 2026).
  assert.deepEqual(elements(first(buildPage, 'article'), (node) => node.tagName === 'h2').map((node) => clean(text(node))).slice(0, 6), ['What an organization is made of', '1. Generate', '2. Validate', '3. Test', '4. Package', '5. Publish']);
  assert.deepEqual(elements(first(mainOf(built('/docs/saf/agentic-organization-lifecycle/integrate/')), 'article'), (node) => node.tagName === 'h2').map((node) => clean(text(node))).slice(0, 3), ['1. Contextualize', '2. Cognify', '3. Test']);
  // Run is the management of the organization, observe and feedback; running its workflows is its use, a page at the
  // root of the documentation, where it was until 2 December 2026 (Clément Cazaud, 3 December 2026: "take out running a
  // workflow from run; it is usage, not organization management; back where it was").
  const runMain = mainOf(built('/docs/saf/agentic-organization-lifecycle/run/'));
  assert.deepEqual(elements(first(runMain, 'article'), (node) => node.tagName === 'h2').map((node) => clean(text(node))).slice(0, 2), ['1. Observe', '2. Feedback']);
  assert.equal(elements(docsGroup(runMain, '/docs/saf/agentic-organization-lifecycle/run/'), (node) => node.tagName === 'a' && attr(node, 'href') === safLinks.usage).length, 0);
  assert.equal(safLinks.usage, '/docs/saf/usage/');
  assert.ok(elements(first(runMain, 'article'), (node) => attr(node, 'href') === safLinks.usage).length);
  // In the first section of the menu, after the transformation and the lifecycle; no section heading but Products.
  const usageMain = mainOf(built(safLinks.usage));
  const topLevel = elements(usageMain, (node) => node.tagName === 'ul' && hasClass(node, 'docs-nav__list') && !attr(node, 'aria-labelledby') && !attr(node, 'id'))[0];
  assert.deepEqual(topLevel.childNodes.filter((node) => node.tagName === 'li').map((item) => [clean(text(first(item, 'a'))), attr(first(item, 'a'), 'href')]), [['Overview', '/docs/saf/'], ['Agentic transformation', '/docs/saf/agentic-transformation/'], ['Agentic organization lifecycle', lifecycleRoute], ['Running workflows', safLinks.usage], ['Contributing', '/docs/saf/contributing/']]);
  assert.equal(clean(text(first(usageMain, 'h1'))), 'Running workflows');
  assert.ok(!existsSync(here('../dist/docs/saf/run/')));
  // The pilot and the scale take each scope through the three phases of its lifecycle.
  for (const route of stageRoutes.slice(2)) {
    const linked = new Set(elements(first(mainOf(built(route)), 'article'), (node) => node.tagName === 'a').map((node) => attr(node, 'href')));
    assert.deepEqual(lifecycle.filter(([, href]) => linked.has(href)).map(([name]) => name), ['Build', 'Integrate', 'Run'], route);
  }
  // The SAF documentation tells search engines what the SAF repositories are (path B's page did), naming no licence.
  const htmlSaf = read(distFile('/docs/saf/'));
  for (const product of safProducts) assert.ok(htmlSaf.includes(product.repository), product.repository);
  assert.ok(htmlSaf.includes('SoftwareSourceCode'));
  assert.doesNotMatch(htmlSaf, /apache\.org/);
  // The pages of the paths, their guides, and the components only they used, are gone.
  for (const file of ['../src/pages/path-a-install-ready-made.astro', '../src/pages/path-b-generate-from-documentation.astro', '../src/pages/path-c-generate-from-practice.astro', '../src/components/PathPage.astro', '../src/components/PathGuide.astro', '../src/components/AdoptionStalls.astro', '../src/components/MirrorDiagram.astro', '../src/components/ProductPanel.astro', '../src/data/adoption.ts', '../src/data/paths.ts', ...formerPathRoutes.map((route) => `../src/content${route.replace(/\/$/, '.md')}`)]) assert.ok(!existsSync(here(file)), file);
  // The former addresses of the guides forward to the stage their situation enters the path at: the pilot for A, the
  // design for B and C. The pages of the paths and the developers' page, never published, forward no more (Clément
  // Cazaud, 3 December 2026: "yes, delete them").
  const forwards = (from, to) => assert.ok(read(distFile(from)).includes(`<meta http-equiv="refresh" content="0;url=${to}">`), `${from} → ${to}`);
  for (const gone of ['/path-a-install-ready-made/', '/path-b-generate-from-documentation/', '/path-c-generate-from-practice/', '/path-c-generate-from-documentation/', '/path-e-generate-from-practice/', '/path-d-mirror-and-transform/', '/path-b-adapt-ready-made/', '/path-d-adapt-to-practice/', '/developers/']) assert.ok(!existsSync(here(`../dist${gone}`)), gone);
  forwards(formerPathRoutes[0], stageRoutes[2]);
  forwards(formerPathRoutes[1], stageRoutes[1]);
  forwards(formerPathRoutes[2], stageRoutes[1]);
  forwards('/docs/saf/quickstart/', `${stageRoutes[2]}#install-it`);
  // The pages of the stages were at the root of the SAF documentation from 2 to 3 December 2026, never published: their
  // addresses forward nowhere.
  for (const gone of ['/docs/saf/design/', '/docs/saf/pilot/', '/docs/saf/scale/']) assert.ok(!existsSync(here(`../dist${gone}`)), gone);
  assert.ok(!existsSync(here('../dist/open-source/')));
});

builtTest('community support has one home, the community on the home page, where every path built yourself leads; the Run page is gone, to the SAF documentation', () => {
  // Clément Cazaud, 28 November 2026: the Run page is removed, its content moved to the SAF documentation (Running
  // workflows, which now says how to get help); its address forwards there. Every path built yourself leads to the
  // community on the home page, which says what it does not commit to.
  assert.ok(!existsSync(here('../src/pages/run.astro')));
  // Its address, never published, forwards no more (3 December 2026).
  assert.ok(!existsSync(here('../dist/run/')));
  for (const route of stageRoutes) assert.equal(elements(mainOf(built(route)), (node) => (attr(node, 'href') ?? '').startsWith('/run/')).length, 0, route);
  for (const route of [stageRoutes[3], '/docs/saf/agentic-transformation/']) assert.ok(elements(mainOf(built(route)), (node) => attr(node, 'href') === '/#open-source').length, route);
  const oss = elements(mainOf(built('/')), (node) => attr(node, 'id') === 'open-source')[0];
  assert.ok(clean(text(oss)).includes('no response-time commitment'));
});

builtTest('every section of the main pages has an eyebrow for orientation and a heading with its keywords, and SAF is named in full', () => {
  // Clément Cazaud, 26 November 2026: an eyebrow says what a section is for (e.g. "Find your path"); the
  // heading carries the keywords; "Systemic Agentic Framework" is said, "agentic framework" being a keyword.
  for (const route of ['/', SERVICES_PAGE, CONTACT_PAGE, ...OFFER_PAGES]) {
    const main = mainOf(built(route));
    for (const heading of elements(main, (node) => node.tagName === 'h2' && !hasClass(node, 'sr-only'))) {
      const siblings = heading.parentNode.childNodes.filter((node) => node.tagName);
      const before = siblings[siblings.indexOf(heading) - 1];
      assert.ok(before && hasClass(before, 'eyebrow'), `${route}: "${clean(text(heading))}" has no eyebrow`);
      assert.ok(clean(text(before)).length <= 24, `${route}: the eyebrow "${clean(text(before))}" stays short`);
    }
    const copy = clean(text(main));
    if (copy.includes('SAF')) assert.ok(copy.includes(safFullName), `${route} names SAF in full`);
  }
  // Named as the sections of the home page are, "The …", where it reads naturally (Clément Cazaud, 1 December 2026: "be
  // coherent with the home page"); the contact section keeps "Contact".
  const eyebrowsOf = (route) => elements(mainOf(built(route)), (node) => hasClass(node, 'eyebrow')).map((node) => clean(text(node)));
  // The hero of each page of the service says its name in the trail, after "The" (2 December 2026).
  // Its offers, and nothing after them (Clément Cazaud, 3 December 2026); its concerns, those of the home page, for an
  // hour the same day.
  // Every page of the service: its hero, its offer, its contact and its questions last (Clément Cazaud, 3 December 2026).
  assert.deepEqual(eyebrowsOf(SERVICES_PAGE), ['The Agentic Transformation by Poesis', 'The offers', 'The contact', 'The FAQ']);
  // The contact is "The contact" since 3 December 2026 (Clément Cazaud).
  assert.deepEqual(eyebrowsOf(CONTACT_PAGE), ['The Pilot', 'The offer', 'The contact', 'The FAQ']);
  // The Discovery comes before every situation and qualifies it: no section of the situations on its page.
  // How it works is the offer since 3 December 2026 ("merge both under the offer with the form of how it works"); where
  // each offer fits, situation by situation, and the scopes of a scaling, are among the questions since the same day.
  for (const route of OFFER_PAGES) assert.deepEqual(eyebrowsOf(route), [`The ${{ discovery: 'Discovery', design: 'Design', scaling: 'Scaling', support: 'Support' }[route.split('/').filter(Boolean).at(-1)]}`, 'The offer', 'The contact', 'The FAQ'], route);
  assert.deepEqual(eyebrowsOf('/insights/'), ['The latest', 'The argument', 'The articles']);
  assert.deepEqual(['ins-start-title', 'ins-all-title'].map((id) => clean(text(elements(mainOf(built('/insights/')), (node) => attr(node, 'id') === id)[0]))), ['Start with the thesis, then its premises.', 'Every research note, the latest first.']);
  assert.ok(elements(mainOf(built('/')), (node) => node.tagName === 'h2' && clean(text(node)).includes('agentic framework')).length + elements(mainOf(built('/')), (node) => node.tagName === 'h2' && clean(text(node)).includes(safFullName)).length >= 1);
});

test('a card is as tall in the two decks, the concerns filling their row, and a face of the outcomes is one table of three columns', () => {
  const css = read('../src/styles/site.css');
  // Clément Cazaud, 30 November 2026: the cards of the outcomes and of the community the same size, those of the
  // community having been too big. A card is one of the columns the screen gives a deck: ten on a wide screen, where
  // the two hands of the community are side by side across a wider gap; eight, then four, narrower.
  assert.match(css, /\n\.deck__hand \{\n  display: grid;\n  grid-template-columns: repeat\(var\(--cards, 8\), calc\(\(100% - 8 \* \.75rem - 1\.5rem\) \/ 10\)\);\n  gap: \.75rem;/);
  assert.match(css, /\n\.deck__hands \{\n  display: grid;\n  grid-template-columns: var\(--sides\);\n  column-gap: 1\.5rem;/);
  assert.match(css, /@media \(min-width: 960px\) and \(max-width: 1199px\) \{\n  \.deck__hand \{\n    grid-template-columns: repeat\(var\(--cards, 8\), calc\(\(100% - 7 \* \.75rem\) \/ 8\)\);/);
  assert.match(css, /@media \(min-width: 760px\) and \(max-width: 959px\) \{\n  \.deck__hand \{\n    grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);/);
  // On a phone, each hand is one row the thumb slides, three cards and a half in view (Clément Cazaud, 2 December 2026:
  // "on mobile, one line"); between a phone and a laptop, the community's hands are a row of five each.
  assert.match(css, /@media \(max-width: 759px\) \{\n  \.deck__hand \{\n    grid-template-columns: none;\n    grid-auto-flow: column;\n    grid-auto-columns: calc\(\(100% - 3 \* \.5rem\) \/ 3\.5\);[^}]*overflow-x: auto;[^}]*scroll-snap-type: x mandatory;/);
  assert.match(css, /@media \(min-width: 760px\) and \(max-width: 959px\) \{\n  \.deck__hand \{\n    grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);\n  \}\n\n  \.deck--community \.deck__hand \{\n    grid-template-columns: repeat\(var\(--cards\), minmax\(0, 1fr\)\);/);
  // The community has no card of its own any more: neither its columns, nor its height, nor the size of its names.
  for (const rule of css.matchAll(/\.deck--community \.deck__(?:card|hand|name) \{([^}]*)\}/g)) assert.doesNotMatch(rule[1], /aspect-ratio|min-height|--name-size|repeat\((3|var\(--most)/, rule[0]);
  assert.match(css, /\n\.deck__card \{\n  position: relative;\n  min-width: 0;\n  aspect-ratio: 4 \/ 5;/);
  // On a wide screen the concerns' eight cards fill their row too (Clément Cazaud, 1 December 2026: "make the cards fill
  // all the width"), as tall as the community's cards: wider, not taller.
  assert.match(css, /@media \(min-width: 1200px\) \{\n  \.deck--concerns \.deck__hand \{\n    container-type: inline-size;\n    grid-template-columns: repeat\(8, minmax\(0, 1fr\)\);\n  \}\n\n  \.deck--concerns \.deck__card \{\n    aspect-ratio: auto;\n    height: calc\(\(100cqw - 8 \* \.75rem - 1\.5rem\) \/ 10 \* 1\.25\);/);
  assert.match(read('../src/components/OutcomeDeck.astro'), /<div class="deck deck--concerns" data-deck /);

  // The same day: the attributes under the title of the card, where the synthesis was; the synthesis over the columns
  // it sums up. The rows of the points are laid on the columns of the face, so that each lines up under its head.
  assert.match(css, /\n\.deck__face \{\n  --face-columns: minmax\(0, 13rem\) minmax\(0, 1fr\) minmax\(0, 1\.2fr\);\n  --face-gap: 1\.5rem;\n  display: grid;\n  grid-template-columns: var\(--face-columns\);/);
  assert.match(css, /\n\.deck__sum \{\n  display: contents;\n\}/);
  assert.match(css, /\n\.deck__no \{\n  grid-column: 2;\n\}\n\n\.deck__ok \{\n  grid-column: 3;\n\}/);
  assert.match(css, /\n\.deck__points \{\n  display: block;\n  grid-column: 1 \/ -1;\n  grid-row: 2;/);
  assert.match(css, /\n\.deck__points tbody tr \{\n  display: grid;\n  grid-template-columns: var\(--face-columns\);\n  column-gap: var\(--face-gap\);/);
  // The names of the columns stay for a screen reader; on the screen the heads say them.
  assert.match(css, /\n\.deck__points thead \{\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;/);
  // The same day, seeing it: the whole of the "without" and "with" columns in their colour, under their heading; the
  // properties indented under the name of the card, behind an indent mark; the synthesis, the first row, noticed first.
  // Then: the lines running on from left to right, the first column with its heading too, no icon, the whole consistent.
  const table = css.slice(css.indexOf('/* From a tablet up, a face of the outcomes is one table'), css.indexOf('/* The community as a deck'));
  // One table, edge to edge of its card, its columns side by side.
  assert.match(table, /@media \(min-width: 760px\) \{\n  \.deck__face:not\(\.deck__face--plain\) \{[^}]*gap: 0;\n    padding: 0;/);
  // Three headings in bands of the same letters and the same height: the first drawn by the styles over the name of
  // the card, the two others the labels of the boxes.
  const band = (rule) => ['padding: .6rem var(--face-pad) .55rem', 'border-bottom: 1px solid var(--line-strong);'].every((part) => rule.includes(part));
  const heading = table.match(/\.deck__title::before \{([^}]*)\}/)[1];
  // The first column is headed by what the section is now named for (Clément Cazaud, 1 December 2026: "the concerns").
  assert.ok(heading.includes('content: "Concern" / "";') && band(heading) && heading.includes('font: 600 var(--text-xs)/1.3 var(--font-mono);'));
  const labels = table.match(/\.deck__no b,\n  \.deck__ok b \{([^}]*)\}/)[1];
  assert.ok(band(labels) && labels.includes('font-size: var(--text-xs);') && labels.includes('font-weight: 600;'));
  // The first row is the synthesis, in the size and the ink of a sentence; the points under it are smaller and softer.
  assert.match(table, /\.deck__face:not\(\.deck__face--plain\) \.deck__no,\n  \.deck__face:not\(\.deck__face--plain\) \.deck__ok \{[^}]*border: 0;\n    border-left: 1px solid var\(--line\);[^}]*font-size: var\(--text-base\);[^}]*color: var\(--ink\);/);
  assert.match(css, /\n\.deck__points \{[^}]*font-size: var\(--text-sm\);/);
  // One hairline rules a row from the left edge of the card to the right, across the three columns; one sets a column
  // apart; the columns keep their tint down to the last row.
  assert.match(table, /\.deck__points tbody tr \{\n    column-gap: 0;\n    border-top: 1px solid var\(--line\);/);
  assert.match(table, /\.deck__points tbody td \{\n    border-left: 1px solid var\(--line\);\n    background: color-mix\(in srgb, var\(--verdict-no\) 5%, transparent\);\n    color: var\(--ink-soft\);/);
  assert.match(table, /\.deck__points tbody td:nth-child\(3\) \{\n    background: color-mix\(in srgb, var\(--verdict-ok\) 7%, transparent\);/);
  assert.doesNotMatch(table, /border-(top|bottom|left|inline)[a-z-]*: 1px solid rgba/);
  // A property is indented behind a chevron drawn by the styles, under the name of the card.
  assert.match(table, /\.deck__points tbody th \{[^}]*padding-left: calc\(var\(--face-pad\) \+ 1\.3rem\);/);
  assert.match(css, /\n  --chevron: url\("data:image\/svg\+xml,[^"]*M9 5l7 7-7 7[^"]*"\);/);
  assert.match(table, /\.deck__points tbody th::before \{[^}]*background: var\(--muted\);[^}]*mask: var\(--chevron\) center \/ contain no-repeat;/);
  // No icon on a face of the outcomes: only a face of the community wears the icon of its card.
  assert.ok(read('../src/scripts/outcome-deck.ts').includes("if (glyph && title && faces[i].classList.contains('deck__face--plain')) {"));
  // On a phone a face is one column, as it was.
  assert.match(css, /\n  \.deck__face \{\n    grid-template-columns: minmax\(0, 1fr\);\n  \}\n\n  \.deck__sum \{\n    display: grid;/);
  // In the page: the title, the pain point and the outcome, in that order, then the points under three named columns.
  const deck = read('../src/components/OutcomeDeck.astro');
  assert.ok(deck.indexOf('class="deck__title"') < deck.indexOf('class="deck__no"') && deck.indexOf('class="deck__no"') < deck.indexOf('class="deck__ok"') && deck.indexOf('class="deck__ok"') < deck.indexOf('class="deck__points"'));
  assert.ok(deck.includes('<thead role="rowgroup"><tr role="row"><th role="columnheader">Concern</th><th role="columnheader">Pain points without Poesis</th><th role="columnheader">Outcomes with Poesis</th></tr></thead>'));
  // The table as tall as the card picked, the section with it (Clément Cazaud, 1 December 2026: "adjust the section
  // height to the height of the active open card"): the other faces take no room, and the table eases from one height
  // to the next.
  const deckStyles = read('../src/styles/site.css');
  assert.match(deckStyles, /\n\.deck\.is-enhanced \.deck__face:not\(\.is-on\) \{\n  display: none;\n\}/);
  assert.ok(read('../src/scripts/outcome-deck.ts').includes("table.animate([{ height: `${before}px` }, { height: `${after}px` }]"));
});

test('the bar of the trail stays under the header, and a link stops under the two', () => {
  // Clément Cazaud, 30 November 2026: the same breadcrumb bar in the documentation as in Insights and Knowledge, and
  // the bars fixed under the header. The bar is one line of a fixed height, so that what stays in place under it and a
  // link to a place in a page can count it.
  const css = read('../src/styles/site.css');
  assert.match(css, /\n:root \{\n  --trail-h: 0px;\n\}\n\n:root\[data-trail\] \{\n  --trail-h: calc\(3rem - 1px\);\n\}/);
  assert.match(css, /\n\.kb-trail \{\n  position: sticky;\n  top: calc\(var\(--header-h\) \+ env\(safe-area-inset-top, 0px\)\);\n  z-index: 50;\n  height: calc\(var\(--trail-h\) \+ 1px\);/);
  assert.match(css, /\n\.kb-trail__crumbs ol \{[^}]*overflow-x: auto;[^}]*white-space: nowrap;/);
  assert.match(read('../src/styles/designs/compact.css'), /:root\[data-design\]\[data-trail\] \{\n  --trail-h: calc\(2\.75rem - 1px\);/);
  // What stays in place under it starts under it: the menu and the sections of the documentation, the query of the
  // catalog, the sections of an article.
  assert.match(read('../src/styles/docs.css'), /--docs-top: calc\(var\(--header-h\) \+ var\(--trail-h\) \+ env\(safe-area-inset-top\)\);/);
  assert.match(read('../src/styles/knowledge.css'), /--kc-top: calc\(var\(--header-h\) \+ var\(--trail-h\) \+ env\(safe-area-inset-top\)\);/);
  assert.match(read('../src/styles/insights.css'), /top: calc\(var\(--header-h\) \+ var\(--trail-h\) \+ var\(--space-5\)\);/);
  // One place says where a link stops: no heading, section or card of the pages adds a distance of its own (those that
  // did stopped a link 87px low). The demo keeps its own, inside its window.
  for (const file of ['global.css', 'site.css', 'docs.css', 'knowledge.css', 'insights.css', 'designs/compact.css']) assert.doesNotMatch(read(`../src/styles/${file}`), /scroll-margin/, file);
  // The layout gives the bar to every page that has a trail, all but the home page, and says so on the root; what is
  // said of an archived page is under the bar, not in it, and scrolls away.
  const layout = read('../src/layouts/BaseLayout.astro');
  assert.ok(layout.includes("const trail = knowledge.inKnowledge ? knowledgeTrail(Astro.url.pathname, title) : insights ? insightsTrail(Astro.url.pathname, title) : breadcrumbs;"));
  const bar = read('../src/components/KnowledgeTrail.astro');
  assert.ok(bar.indexOf('<div class="kb-trail-note"') > bar.indexOf('</nav>'));
  assert.ok(bar.includes('list.scrollLeft = list.scrollWidth'));
});

builtTest('the search of a section is in the bar of its trail, at its right, on every page of the section', () => {
  // Clément Cazaud, 30 November 2026: in the documentation, Knowledge and Insights, the search box always in the
  // section of the breadcrumb, on the right, and the same style for the boxes.
  const cases = [
    // Knowledge: a field that opens the catalog with the words; on the catalog, the field of its own query.
    ['/knowledge/', 'Search the Knowledge Catalog', 'kc-form'],
    ['/knowledge/solutions/saf/agentic-harness/', 'Search the Knowledge Catalog', undefined],
    ['/knowledge/platform/', 'Search the Knowledge Catalog', undefined],
    // Insights: the same, with its index.
    ['/insights/', 'Search the insights', 'ins-query'],
    ['/insights/agentic-safe/', 'Search the insights', undefined],
    ['/insights/thesis/', 'Search the insights', undefined],
  ];
  for (const [route, label, owner] of cases) {
    const page = built(route);
    const bar = elements(page, (node) => hasClass(node, 'kb-trail'))[0];
    const inner = elements(bar, (node) => hasClass(node, 'kb-trail__inner'))[0];
    // The trail, then the search: the last thing of the bar, so at its right.
    assert.deepEqual(inner.childNodes.filter((node) => node.tagName).map((node) => attr(node, 'class')), ['kb-trail__crumbs', 'kb-trail__search'], route);
    const fields = elements(bar, (node) => node.tagName === 'input');
    assert.deepEqual(fields.map((node) => [attr(node, 'type'), attr(node, 'name'), attr(node, 'placeholder'), attr(node, 'aria-label'), attr(node, 'form')]), [['search', 'q', label, label, owner]], route);
    const box = elements(bar, (node) => hasClass(node, 'kb-trail__search'))[0];
    if (owner) {
      // On the index the field belongs to the query of the page, which has no field of its own for the words.
      assert.equal(box.tagName, 'div', route);
      const form = elements(mainOf(page), (node) => node.tagName === 'form' && attr(node, 'id') === owner)[0];
      assert.ok(form, route);
      assert.equal(elements(form, (node) => node.tagName === 'input' && attr(node, 'type') === 'search').length, 0, route);
    } else {
      assert.equal(box.tagName, 'form', route);
      assert.equal(attr(box, 'action'), route.startsWith('/knowledge') ? '/knowledge/' : '/insights/', route);
    }
    // No other search box on the page.
    assert.equal(elements(mainOf(page), (node) => node.tagName === 'input' && attr(node, 'type') === 'search').length, 0, route);
    // The glass of the box, in the bar.
    assert.equal(box.childNodes.filter((node) => node.tagName)[0].tagName, 'svg', route);
  }
  // One field, and no box (the same day: the whole of the section next to the breadcrumb a search bar, with no edge
  // other than the section's): it has no border and no ground of its own, runs from the end of the trail to the end
  // of the bar and is as tall as it; while one types, that part of the bar is tinted. The field the search of the
  // documentation brings is drawn the same.
  const css = read('../src/styles/site.css');
  assert.match(css, /\n\.kb-trail__crumbs \{\n  flex: 0 1 auto;\n  min-width: 0;\n\}/);
  assert.match(css, /\n\.kb-trail__search \{\n  position: relative;\n  flex: 1 1 12rem;\n  align-self: stretch;/);
  assert.match(css, /\n\.kb-trail__search input \{\n  width: 100%;\n  height: var\(--trail-h\);\n  padding: 0 1\.75rem 0 \.75rem;\n  border: 0;\n  border-radius: 0;\n  background: transparent;\n  color: var\(--ink\);\n  font: inherit;\n  text-align: right;/);
  // At rest its label is set to the right, against the glass, the last thing of the bar; clicked, the field is the bar
  // from the end of the trail on, and what is typed starts there.
  assert.match(css, /\n\.kb-trail__search input:focus,\n\.kb-trail__search input:not\(:placeholder-shown\) \{\n  text-align: left;\n\}/);
  assert.match(css, /\n\.kb-trail__search > svg \{\n  position: absolute;\n  top: 50%;\n  right: \.15rem;/);
  assert.match(css, /\n\.kb-trail__search:focus-within \{\n  background: var\(--accent-soft\);\n\}/);
  assert.match(css, /\n\.kb-trail__search:focus-within > svg \{\n  stroke: var\(--accent\);\n\}/);
  // The field of the documentation blends into the bar on both themes: no fill of Pagefind's own to outweigh it once
  // turned for the light theme (Clément Cazaud, 1 December 2026: the box did not have the bar's background there).
  assert.doesNotMatch(read('../src/styles/global.css'), /\.pagefind-ui__search-input \{[^}]*background/);
  assert.match(read('../src/styles/docs.css'), /\.docs-search \.pagefind-ui__search-input \{\n  width: 100%;\n  height: var\(--trail-h\);\n  padding: 0 1\.75rem 0 \.75rem !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: transparent !important;/);
  for (const file of ['knowledge.css', 'insights.css']) assert.doesNotMatch(read(`../src/styles/${file}`), /\.(kc|ins)-search/, file);
  // The scripts of the two indexes read the words in the bar.
  for (const file of ['../src/scripts/knowledge-catalog.ts', '../src/pages/insights/index.astro']) assert.ok(read(file).includes(`document.querySelector<HTMLInputElement>('.kb-trail__search input[name="q"]')`), file);
});

test('no page is laid out with a timeline any more, and the method of the page of the transformation is gone', () => {
  // Clément Cazaud, 29 November 2026: the stages of How It Works were squeezed while their list was named "journey", as
  // the frame of the services page was; on 2 December 2026, the evening, that frame went with its timeline ("forget the
  // lateral timeline in the page Agentic Transformation"), and with it organizational intelligence, which will come back
  // as the semantic harness of SIE. On 3 December 2026 the method went with every section after the offers ("remove all
  // sections below the offers"), and its styles with it; its steps stay the data of the pages of the design and the
  // scaling (src/data/method.ts).
  const page = read('../src/pages/agentic-transformation/index.astro');
  assert.ok(!page.includes('class="method"') && !page.includes('methodSteps'));
  for (const file of ['../src/components/Journey.astro', '../src/components/OrganizationalIntelligence.astro']) assert.ok(!existsSync(here(file)), file);
  const css = ['global.css', 'site.css', 'designs/compact.css', 'designs/instrument.css'].map((file) => read(`../src/styles/${file}`)).join('\n');
  assert.doesNotMatch(css, /\.journey|\.intelligence__frame|\.method\b|\.method__|\.changes\b|\.changes__/);
});

builtTest('the page of the agentic transformation sells the offers of Poesis, one card each, with one main action', () => {
  // Clément Cazaud, 2 December 2026, the evening: the page of the agentic transformation is the overview of the offers of
  // Poesis, built to convert; each offer has a page under it; the transformation as such, its stages, its lifecycle and
  // its paths, is told in the documentation; no word of community support here, no timeline, and no organizational
  // intelligence. At /agentic-transformation/; /services/ forwards.
  // Clément Cazaud, 3 December 2026: its hero cut down ("very verbose hero"), its main call Book a discovery call, the
  // other the section below, as on the home page; its offers drawn as the cards of the site; nothing after them. The
  // concerns of the home page took the place of its aims for an hour, then went (the same day: "remove the concerns
  // section from the transformation service page").
  const page = built(SERVICES_PAGE);
  const main = mainOf(page);
  const section = (id) => elements(main, (node) => node.tagName === 'section' && attr(node, 'id') === id)[0];
  assert.equal(clean(text(first(page, 'h1'))), 'Agentic Transformation by Poesis: discovery, design, pilot, scale, support.');
  // Its offers, its contact, which books the Discovery, and its questions last (3 December 2026).
  assert.deepEqual(elements(main, (node) => node.tagName === 'section').map((node) => attr(node, 'id')), ['offer', 'offers', 'contact', 'faq']);
  assert.equal(elements(main, (node) => hasAttr(node, 'data-deck')).length, 0);
  assert.equal(elements(main, (node) => hasAttr(node, 'data-journey') || attr(node, 'id') === 'intelligence').length, 0);
  // The hero: its title, one line, and two calls, the section below, then the main one, on its right.
  const intro = section('offer');
  assert.deepEqual(elements(intro, (node) => node.tagName === 'p' && !hasClass(node, 'eyebrow')).map((node) => clean(text(node))), ['Poesis architects take your organization through its agentic transformation with you, from a first call to support while it runs. Poesis created SAF, the open source Systemic Agentic Framework the transformation runs on, and develops it in the open.']);
  assert.equal(elements(intro, (node) => hasClass(node, 'intro__note')).length, 0);
  assert.deepEqual(elements(intro, (node) => node.tagName === 'a').map((node) => [clean(text(node)), attr(node, 'href'), hasClass(node, 'btn-primary'), hasClass(node, 'btn-ghost')]), [['See the offers', '#offers', false, true], [services.discovery.action.label, '#contact', true, false]]);
  // The offers, one card each: the Discovery first, across the row, from the first call; then one for each stage, in their
  // order: where it stands, its page, its promise, what it gives, and its request.
  const offers = section('offers');
  assert.equal(elements(offers, (node) => node.tagName === 'p' && hasClass(node.parentNode, 'band-head') && !hasClass(node, 'eyebrow')).length, 0);
  assert.equal(elements(offers, (node) => hasClass(node, 'fineprint')).length, 0);
  const cards = elements(offers, (node) => hasClass(node, 'offer-card'));
  assert.deepEqual(cards.map((card) => hasClass(card, 'offer-card--entry')), serviceOrder.map((key) => key === 'discovery'));
  assert.deepEqual(cards.map((card) => [attr(card, 'data-offer'), clean(text(elements(card, (node) => hasClass(node, 'offer-card__stage'))[0])), clean(text(first(card, 'h3'))), attr(first(first(card, 'h3'), 'a'), 'href')]), [
    ['discovery', 'From the first call, before any engagement', 'Discovery', DISCOVERY_PAGE],
    ['design', 'Before the pilot, as your situation needs', 'Design', '/agentic-transformation/design/'],
    ['pilot', 'On one scope', 'Pilot', CONTACT_PAGE],
    ['scale', 'Scope after scope', 'Scaling', '/agentic-transformation/scaling/'],
    ['support', 'While it runs', 'Support', '/agentic-transformation/support/'],
  ]);
  for (const card of cards) {
    const key = attr(card, 'data-offer');
    assert.ok(clean(text(card)).includes(services[key].promise), key);
    const request = elements(card, (node) => hasClass(node, 'btn'))[0];
    assert.deepEqual([clean(text(request)), attr(request, 'href'), hasClass(request, key === 'discovery' ? 'btn-primary' : 'btn-ghost')], [services[key].action.label, key === 'discovery' ? '#contact' : services[key].action.href, true], key);
  }
  // Drawn as the cards of the site are: the hairline and the ground of the cards of the paths; in Instrument, the crop
  // marks of its panels. No teal border nor glow of their own.
  const css = read('../src/styles/site.css');
  const card = css.match(/\n\.offer-card \{([^}]*)\}/)[1];
  assert.match(card, /border: 1px solid var\(--line-strong\);/);
  assert.match(card, /background: var\(--card-bg\);/);
  assert.doesNotMatch(card, /box-shadow|rgba\(45, 212, 191/);
  assert.match(read('../src/styles/designs/instrument.css'), /:root\[data-design="instrument"\] :is\([^)]*\.offer-card[^)]*\) \{\n  border: 1px solid var\(--line-strong\);\n  background: var\(--ticks\), var\(--card-bg\);/);
  // No price, no duration and no result; no offer sold as a package.
  assert.doesNotMatch(clean(text(main)), /Agentic Organization Transformation|production-ready|deployed at scale|\d+\s*%|\d+\s*(days?|weeks?|months?|hours?)\b|\bROI\b|€|\$|per (month|year|seat)/i);
  // The main action, at the top and in the card of the Discovery, to the form of this page, which books the Discovery.
  const primary = elements(main, (node) => node.tagName === 'a' && hasClass(node, 'btn-primary'));
  assert.deepEqual(primary.map((node) => [clean(text(node)), attr(node, 'href')]), [[services.discovery.action.label, '#contact'], [services.discovery.action.label, '#contact']]);
  assert.equal(attr(elements(section('contact'), (node) => node.tagName === 'form')[0], 'data-offer'), 'discovery');
  // One Service in the structured data, under its name, and its questions.
  const blocks = elements(page, (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json').map((node) => JSON.parse(text(node)));
  assert.deepEqual(blocks.filter((block) => block['@type'] === 'Service').map((block) => block.name), [serviceName]);
  assert.deepEqual(blocks.filter((block) => block['@type'] === 'FAQPage').flatMap((block) => block.mainEntity.map((item) => item.name)), elements(section('faq'), (node) => node.tagName === 'h3').map((node) => clean(text(node))));
  // How It Works, never published, forwards no more (3 December 2026).
  assert.ok(!existsSync(here('../dist/how-it-works/')));
  // The earlier names of the offer are on no page that sells.
  for (const route of conversionPages) assert.ok(!clean(text(mainOf(built(route)))).includes('Agentic Organization Transformation'), route);
  for (const route of conversionPages) assert.ok(!clean(text(mainOf(built(route)))).includes('Poesis paid services'), route);
});

builtTest('each offer of Poesis has a page under the agentic transformation, to convert: the offer, where it fits on each path, how it works, and its form', () => {
  // Clément Cazaud, 2 December 2026: a page for each offer, Design, Pilot, Scaling and Support, consistent with one
  // another, built to convert; the pilot keeps its evidence and its questions.
  const pages = { discovery: DISCOVERY_PAGE, design: '/agentic-transformation/design/', pilot: CONTACT_PAGE, scale: '/agentic-transformation/scaling/', support: '/agentic-transformation/support/' };
  assert.deepEqual(serviceOrder.map((key) => services[key].href), serviceOrder.map((key) => pages[key]));
  // The offer said once, as it works (3 December 2026): its title, then its words or its steps; no section How it works.
  const offerTitles = { design: 'Map one scope with your people, and write it down as it is.', scale: 'At each scope, the method of SAF: design, then build, integrate, run.', support: 'A subscription, on terms agreed in writing.' };
  for (const key of ['design', 'scale', 'support']) {
    const page = built(pages[key]);
    const main = mainOf(page);
    const section = (id) => elements(main, (node) => node.tagName === 'section' && attr(node, 'id') === id)[0];
    assert.ok(clean(text(first(page, 'h1'))).startsWith(`${services[key].name}: `), key);
    // As on the home page (3 December 2026): the section below, then the main action, its request, to its form.
    const intro = elements(main, (node) => hasClass(node, 'intro'))[0];
    assert.deepEqual(elements(intro, (node) => node.tagName === 'a').map((node) => [clean(text(node)), attr(node, 'href'), hasClass(node, 'btn-primary')]), [['See the offer', '#offer', false], [services[key].action.label, '#contact', true]], key);
    assert.equal(clean(text(first(section('offer'), 'h2'))), offerTitles[key], key);
    assert.ok(elements(section('offer'), (node) => node.tagName === 'dl' && hasClass(node, 'spec')).length, key);
    assert.equal(section('how'), undefined, key);
    // One line under the title (3 December 2026: "very verbose hero").
    const lead = clean(text(elements(intro, (node) => hasClass(node, 'intro__lead'))[0]));
    assert.ok(lead.split(/(?<=\.) /).length === 1 && lead.length < 130, `${key}: ${lead}`);
    // The contact says no more than its title, what happens next and its form (3 December 2026: "remove from contact the
    // noise").
    assert.doesNotMatch(clean(text(section('contact'))), /A few lines are enough|^Then:|\bThen: /, key);
    // Its sections: the offer, the contact, then its questions, last (3 December 2026); no section of the situations
    // ("he doesn't want to read the guide"), and no line of SAF under the offer.
    assert.deepEqual(elements(main, (node) => node.tagName === 'section').map((node) => attr(node, 'id')).filter(Boolean), ['offer', 'contact', 'faq'], key);
    assert.doesNotMatch(clean(text(section('offer'))), /On SAF, the open source/, key);
    assert.ok(elements(section('faq'), (node) => node.tagName === 'details').length >= 4, key);
    // Its form, whose message starts with the offer (src/scripts/contact-form.ts).
    const form = elements(main, (node) => node.tagName === 'form')[0];
    assert.equal(attr(form, 'data-offer'), key, key);
    const blocks = elements(page, (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json').map((node) => JSON.parse(text(node)));
    assert.deepEqual(blocks.filter((block) => block['@type'] === 'Service').map((block) => block.name), [`${services[key].name}, ${serviceName}`], key);
    assert.deepEqual(blocks.filter((block) => block['@type'] === 'FAQPage').flatMap((block) => block.mainEntity.map((item) => item.name)), elements(section('faq'), (node) => node.tagName === 'h3').map((node) => clean(text(node))), key);
  }
  // The Discovery, before every situation: the same page, its steps in place of the situations, and no work agreed
  // before its proposal (the night of 2 December 2026).
  {
    const page = built(DISCOVERY_PAGE);
    const main = mainOf(page);
    const section = (id) => elements(main, (node) => node.tagName === 'section' && attr(node, 'id') === id)[0];
    assert.ok(clean(text(first(page, 'h1'))).startsWith('Discovery: '));
    const intro = elements(main, (node) => hasClass(node, 'intro'))[0];
    assert.deepEqual(elements(intro, (node) => node.tagName === 'a').map((node) => [clean(text(node)), attr(node, 'href'), hasClass(node, 'btn-primary')]), [['See the offer', '#offer', false], ['Book a discovery call', '#contact', true]]);
    // Its hero, one line and no note: the steps below say the rest (Clément Cazaud, 3 December 2026: "very verbose hero
    // again ... redundant with below redundant sections"); what the Discovery gives, where it said for an hour that there
    // was nothing to read first ("don't say that, it's ridiculous; find a much better argument").
    assert.deepEqual(elements(intro, (node) => node.tagName === 'p' && !hasClass(node, 'eyebrow')).map((node) => clean(text(node))), ['Know where to start, what it is worth and what it takes, before you commit to anything.']);
    // The offer, as How it works said it, one section ("merge both under the offer with the form of how it works"): the
    // demo as an option, then the three steps.
    assert.equal(section('how'), undefined);
    assert.equal(clean(text(first(section('offer'), 'h2'))), 'Three steps, from a discovery call to a tailored proposal.');
    assert.deepEqual(elements(section('offer'), (node) => hasClass(node, 'presale__step')).map((node) => clean(text(first(node, 'strong')))), services.discovery.steps.map((step) => step.name));
    assert.match(clean(text(section('offer'))), /Option Demo If you wish, before the call/);
    assert.equal(elements(section('offer'), (node) => node.tagName === 'ul').length, 0);
    assert.equal(section('situations'), undefined);
    assert.equal(attr(elements(main, (node) => node.tagName === 'form')[0], 'data-offer'), 'discovery');
    // The contact: its title, what happens next and the form, which asks the date and the demo itself; no line to tell
    // what to write ("remove from contact the noise").
    const contact = section('contact');
    assert.equal(clean(text(first(contact, 'p'))), 'The contact');
    assert.doesNotMatch(clean(text(contact)), /Propose a date for the call, say who you are|A few lines are enough/);
    // What follows the request: a date proposed, the call, then the proposal; every other offer starts with the
    // Discovery too, its call gathering what no form asks for (the night of 2 December 2026).
    const nextSteps = (route) => elements(mainOf(built(route)), (node) => node.tagName === 'li' && hasClass(node.parentNode, 'next-steps')).map((node) => clean(text(node)));
    assert.deepEqual(nextSteps(DISCOVERY_PAGE), ['You propose a date for the call, and say whether you would like a demo first.', 'We reply to set the call, or say that Poesis is not the right fit.', 'After the call, we agree on the scope, the value and the feasibility, then a tailored proposal in writing: nothing starts before you accept it.']);
    for (const route of [CONTACT_PAGE, ...OFFER_PAGES.filter((route) => route !== DISCOVERY_PAGE)]) assert.deepEqual(nextSteps(route), ['You tell us in a few lines who you are and what you would like to start.', 'We reply to set a discovery call, or say that Poesis is not the right fit.', 'After the call, a tailored proposal in writing: nothing starts before you accept it.'], route);
    // No form asks for the needs, the context or the scope: the discovery call gathers them.
    for (const route of [CONTACT_PAGE, ...OFFER_PAGES]) assert.doesNotMatch(clean(text(elements(mainOf(built(route)), (node) => attr(node, 'id') === 'contact')[0])), /perimeter|what hurts|which scope|the scope your pilot covered/i, route);
    const blocks = elements(page, (node) => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json').map((node) => JSON.parse(text(node)));
    assert.deepEqual(blocks.filter((block) => block['@type'] === 'Service').map((block) => block.name), [`Discovery, ${serviceName}`]);
  }
  // The pilot's form starts with the pilot; its page tells what comes before and after it.
  assert.equal(attr(elements(mainOf(built(CONTACT_PAGE)), (node) => node.tagName === 'form')[0], 'data-offer'), 'pilot');
  for (const key of ['discovery', 'design', 'scale', 'support']) assert.ok(elements(mainOf(built(CONTACT_PAGE)), (node) => attr(node, 'href') === pages[key]).length, key);
  // No word of community support on the page of the transformation, nor on the page of any offer (the same day: "we stay
  // focused on our service offer, our revenue, to convert").
  for (const route of [SERVICES_PAGE, ...Object.values(pages)]) {
    const main = mainOf(built(route));
    assert.doesNotMatch(clean(text(main)), /\bcommunity\b|on your own|\bfor free\b|GitHub Discussions/i, route);
    assert.equal(elements(main, (node) => attr(node, 'href') === '/#open-source').length, 0, route);
  }
});

builtTest('the documentation sums the agentic transformation up: the two ways, then each stage, situation by situation', () => {
  // Clément Cazaud, 2 December 2026, the evening: what needs a comparison, the stages and the lifecycle and how they
  // cross, is documentation, which is also free support: it opens the section "Agentic transformation" of the
  // documentation. Since the night, before the page of each stage, for reading only: no situation leads to it. Then
  // only its two ways and its table (Clément Cazaud, the same night: "remove all that blah-blah; keep each stage,
  // situation by situation; that is enough"), and no path said to be the same for every organization ("that is
  // wrong").
  const route = '/docs/saf/agentic-transformation/';
  const main = mainOf(built(route));
  const article = first(main, 'article');
  assert.equal(clean(text(first(main, 'h1'))), 'Agentic transformation');
  assert.deepEqual(elements(docsGroup(main, route), (node) => node.tagName === 'a').map((node) => attr(node, 'href')), [route, ...stageRoutes]);
  assert.deepEqual(elements(article, (node) => node.tagName === 'h2').map((node) => clean(text(node))), ['With the community, or by Poesis', 'Each stage, situation by situation']);
  // Its lead names the four stages, each leading to its page.
  assert.deepEqual(elements(first(article, 'p'), (node) => node.tagName === 'a').map((node) => attr(node, 'href')), stageRoutes);
  // Each stage, situation by situation: what each holds, and the phases of the lifecycle it goes through.
  const rows = elements(first(article, 'table'), (node) => node.tagName === 'tr').slice(1);
  assert.equal(rows.length, situations.length);
  assert.deepEqual(elements(first(first(article, 'table'), 'tr'), (node) => node.tagName === 'a').map((node) => attr(node, 'href')), stageRoutes);
  for (const [index, row] of rows.entries()) {
    const path = situations[index];
    const cells = elements(row, (node) => node.tagName === 'td').map((node) => clean(text(node)));
    assert.ok(cells[0].startsWith(`${path.key}: `), path.key);
    assert.equal(elements(row, (node) => node.tagName === 'a').length, 0, path.key);
    for (const [at, stage] of stages.entries()) {
      assert.ok(cells[at + 1].startsWith(path.stages[stage.key].says), `${path.key} ${stage.key}`);
      const phases = path.stages[stage.key].phases.map((key) => lifecyclePhases.find((phase) => phase.key === key).name);
      if (phases.length) assert.ok(cells[at + 1].endsWith(`${phases.join(', ').replace(/^./, (letter) => letter)}.`.replace(/^[A-Z]/, (letter) => letter)) || cells[at + 1].toLowerCase().endsWith(`${phases.join(', ').toLowerCase()}.`), `${path.key} ${stage.key}`);
    }
  }
  // With the community, and by Poesis, leading to its offers.
  const copy = clean(text(article));
  assert.doesNotMatch(copy, /same for every organization|on your own/i);
  const links = elements(article, (node) => node.tagName === 'a').map((node) => attr(node, 'href'));
  for (const key of serviceOrder) assert.ok(links.includes(services[key].href), key);
  assert.ok(links.includes('/#open-source'));
  assert.doesNotMatch(copy, /organizational intelligence|redesign/i);
});

builtTest('Poesis is said to have created SAF and to develop it in the open, never to make it alone', () => {
  // Clément Cazaud, 2 December 2026: "the team that makes SAF" would slight the open source contributors of SAF; the same
  // wording everywhere: Poesis created SAF, and develops it in the open.
  const maker = /\b(team|company|people) (that|who) (makes?|builds?) SAF\b|\bwe make SAF\b|\bPoesis (makes|builds) SAF\b|framework Poesis builds\b/i;
  for (const route of [...conversionPages, '/insights/', '/docs/saf/']) assert.doesNotMatch(clean(text(built(route))), maker, route);
  assert.doesNotMatch(read('../dist/llms.txt'), maker);
  assert.match(clean(text(mainOf(built('/about/')))), /We created SAF\./);
  assert.match(clean(text(mainOf(built(SERVICES_PAGE)))), /Poesis created SAF, the open source Systemic Agentic Framework the transformation runs on, and develops it in the open/);
});

builtTest('links that used to reach the former home page still reach it, and those of the services the current offer', () => {
  // Comparison pages and the architecture map point at the platform overview, not at the sales page.
  for (const alternative of alternatives) {
    const page = built(`/knowledge/comparisons/${alternative.slug}/`);
    assert.equal(elements(mainOf(page), (node) => node.tagName === 'a' && attr(node, 'href') === '/').length, 0, alternative.slug);
    assert.ok(elements(mainOf(page), (node) => attr(node, 'href') === platformOverviewPath).length >= 2, alternative.slug);
  }
  // The services are deleted, their pages and the pilot brief builder (Clément Cazaud, 29 November 2026): their former
  // addresses lead to what Poesis offers today, the agentic transformation (2 December 2026), and the builder's to the
  // page of a first pilot; /services/, its page for a day, leads there too.
  for (const slug of ['', 'oip-saas', 'gsm-certification', 'consulting', 'agentic-transformation']) assert.match(read(`../dist/services/${slug ? `${slug}/` : ''}index.html`), /url=\/agentic-transformation\/"/, slug);
  assert.match(read('../dist/catalog/services/index.html'), /url=\/agentic-transformation\/"/);
  // /services/pilot, never published, forwards no more (3 December 2026).
  assert.ok(!existsSync(here('../dist/services/pilot/')));
  // The page of the agentic transformation is a page, not a forward.
  assert.doesNotMatch(read('../dist/agentic-transformation/index.html'), /http-equiv="refresh"/);
  assert.ok(!read(distFile(CONTACT_PAGE)).includes('/services/pilot'));
  // The former page of the pilot forwards to it, its query and its anchor kept (Forward.astro).
  assert.match(read('../dist/pilot/index.html'), /const target = "\/agentic-transformation\/pilot\/";/);
});

builtTest('every page says the same thing about the human gate: the end of each workflow, not a step inside it', () => {
  // The harness specification: "the human checkpoint is the workflow return boundary", with no gate inside a workflow.
  const inside = /step (of|in) the workflow|review points?\b|points (the workflow names|you chose|where a person)|where a person reviews/i;
  for (const route of conversionPages) assert.doesNotMatch(clean(text(mainOf(built(route)))), inside, route);
  assert.doesNotMatch(read('../dist/llms.txt'), inside);
  for (const route of ['/', '/docs/saf/agentic-organization-lifecycle/build/']) assert.match(clean(text(mainOf(built(route)))), /ends (at a human gate|with a person|by handing its results to a person)|end of (each|every) workflow/, route);
  // Since the organization records the decision, no page says any more that nothing keeps it.
  for (const route of conversionPages) assert.doesNotMatch(clean(text(mainOf(built(route)))), /neither records|not yet recorded/, route);
  // A Knowledge note keeps its own title: the name is not dropped from titles that merely end with those letters.
  const note = built('/insights/governed-synthetic-autopoiesis/');
  assert.ok(clean(text(first(note, 'title'))).endsWith(' · Poesis'));
});

builtTest('llms.txt is generated from the SAF facts the pages use', () => {
  const llms = read('../dist/llms.txt');
  for (const fact of [verifiedOn, preReleases.harness.version, preReleases.organization.version, latestPreRelease.publishedOn, copilotHost.name, claudeCodeHost.name, aiAssistants, harness.repository, organization.repository, installOneLiner, ...serviceOrder.map((key) => services[key].name), 'a discovery, a design, as the situation needs, a pilot on one scope, then scale', 'build, integrate, run', 'Build agentic organizations', 'Running workflows', safLinks.usage, 'https://poesis.cloud/agentic-transformation/', 'https://poesis.cloud/agentic-transformation/pilot/', 'https://poesis.cloud/docs/saf/agentic-transformation/', ...stageRoutes.map((route) => `https://poesis.cloud${route}`), 'https://poesis.cloud/insights/', 'https://poesis.cloud/insights/thesis/']) assert.ok(llms.includes(fact), fact);
  assert.ok(!llms.includes('https://poesis.cloud/run/'));
  // The status is said as done (Clément Cazaud, 4 December 2026: "yes, everywhere"): no maturity, no assistant to come.
  assert.doesNotMatch(llms, /alpha preview|pre-releases|are planned|will follow/i);
  // The former page of the one offer, and How It Works, only forward (2 December 2026); so do the guides of the paths,
  // since the paths became situations (the same night).
  for (const gone of ['https://poesis.cloud/services/', 'https://poesis.cloud/how-it-works/', 'Poesis paid services', 'the one service', 'rollout', '/docs/saf/path-']) assert.ok(!llms.includes(gone), gone);
  assert.ok(llms.startsWith('# Poesis\n'));
  // The same words as the description of the home page (4 December 2026), and no claim that every write is checked:
  // the harness checks the artifact edits of a workflow.
  assert.ok(llms.includes('Become an agentic organization with SAF, the open source agentic framework of Poesis: expertise, encoded and executed by AI, under your deterministic control.'));
  assert.ok(!llms.includes('checks every write'));
  // Language models are not told what is missing, and drafts stay out.
  assert.doesNotMatch(llms, /undefined|\[object|production-ready|\/open-source\/|\/developers\/|Apache|No client case|architecture-practice-mirrored/);
});

builtTest('without a published case, the register forwards to how a pilot is judged and documented, and no case has a page', () => {
  // Clément Cazaud, 2 December 2026: "remove this case study for now; delete the page completely". The case of Poesis is
  // a draft again, and the register is in its state without a case (src/pages/knowledge/case-studies/index.astro): the
  // same day, a register with nothing in it left Knowledge, and its address forwards to the page of the pilot.
  const register = read('../dist/knowledge/case-studies/index.html');
  assert.match(register, /const target = "\/agentic-transformation\/pilot\/#faq";/);
  assert.match(register, /<meta name="robots" content="noindex">/);
  assert.match(register, /<link rel="canonical" href="https:\/\/poesis\.cloud\/agentic-transformation\/pilot\/">/);
  assert.deepEqual(readdirSync(here('../dist/knowledge/case-studies/')).sort(), ['index.html']);
  for (const gone of ['knowledge/case-studies/poesis-runs-poesis-on-saf', 'case-studies/poesis-runs-poesis-on-saf']) assert.ok(!existsSync(here(`../dist/${gone}`)), gone);
  // Where it leads: the questions of the page of the pilot, how its evidence is presented and how Poesis documents its
  // pilots (sections of their own until 3 December 2026). No client, real or invented, and no case: drafts and fiction
  // generate nothing.
  const pilot = mainOf(built(CONTACT_PAGE));
  const questions = elements(pilot, (node) => node.tagName === 'section' && attr(node, 'id') === 'faq')[0];
  const answerOf = (question) => clean(text(elements(questions, (node) => node.tagName === 'details' && clean(text(first(node, 'h3'))) === question)[0]));
  for (const label of ['Demonstration', 'Pilot', 'Operational deployment']) assert.ok(answerOf('How is the evidence of a pilot presented?').includes(`${label}:`), label);
  for (const item of publicationChecklist) assert.ok(answerOf('How does Poesis document its pilots?').includes(item.charAt(0).toLowerCase() + item.slice(1)), item);
  assert.doesNotMatch(clean(text(pilot)), /Published cases|Poesis runs Poesis on SAF|Fictional|retail bank|architecture practice|\d+\s*%/i);
  assert.equal(elements(pilot, (node) => attr(node, 'href') === '/knowledge/case-studies/').length, 0);
  // No page of the site names the withdrawn case, nor language models.
  for (const route of [...conversionPages, '/knowledge/', '/docs/saf/']) assert.ok(!read(distFile(route)).includes('poesis-runs-poesis-on-saf'), route);
  const llms = read('../dist/llms.txt');
  assert.doesNotMatch(llms, /poesis-runs-poesis-on-saf|## Case studies|case studies, comparisons|counted in/);
  // The catalog has no case study to show.
  const studies = elements(mainOf(built('/knowledge/')), (node) => attr(node, 'data-kc-section') === 'case-study');
  assert.deepEqual(studies.flatMap((section) => elements(section, (node) => node.tagName === 'a').map((node) => attr(node, 'href'))), []);
});

builtTest('the sitemap and the noindex directives agree, and archived offers are in neither index', () => {
  const sitemap = read('../dist/sitemap-0.xml');
  const listed = new Set([...sitemap.matchAll(/<loc>https:\/\/poesis\.cloud([^<]*)<\/loc>/g)].map((match) => match[1]));
  const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
    return entry.isDirectory() ? (entry.name === 'pagefind' || entry.name.startsWith('oap-') ? [] : walk(path)) : entry.name === 'index.html' ? [path] : [];
  });
  const root = here('../dist/');
  const archived = [];
  for (const file of walk(root)) {
    const route = `/${file.pathname.slice(root.pathname.length).replace(/index\.html$/, '')}`;
    const html = readFileSync(file, 'utf8');
    const blocked = /<meta name="robots" content="noindex/.test(html);
    assert.equal(listed.has(route), !blocked, `${route}: ${blocked ? 'noindex but in the sitemap' : 'indexable but missing from the sitemap'}`);
    // An archived offer is a page that carries the archive notice (the redirect stubs under /services/ do not).
    if (html.includes('kb-trail__archive')) {
      assert.ok(blocked, `${route}: archived offer still offered to search engines`);
      archived.push(route);
    }
  }
  // Archived offers: the partnership proposal; the services are deleted (29 November 2026). Their page is at /services/
  // again since 2 December 2026, and only it: the former offers under it only forward.
  assert.deepEqual(archived, ['/knowledge/archive/llm-vendor-value-proposal/']);
  assert.deepEqual([...listed].filter((route) => route.startsWith('/services')), []);
  assert.ok(!sitemap.includes('<loc>https://poesis.cloud/catalog/</loc>'));
  // The current offer and the corpus stay indexed.
  assert.ok(![...listed].some((route) => route.startsWith('/catalog/')), 'the former views of the catalog only forward');
  for (const route of [...conversionPages, '/knowledge/', '/knowledge/platform/', '/insights/thesis/', '/knowledge/actors/delivery-agent/', '/knowledge/solutions/saf/', '/insights/agentic-safe/', '/knowledge/comparisons/leanix/']) assert.ok(listed.has(route), route);
  assert.doesNotMatch(sitemap, /404|\/oap-|\/developers\/|architecture-practice-mirrored/);
  for (const route of ['/knowledge/case-studies/', '/knowledge/case-studies/poesis-runs-poesis-on-saf/']) assert.ok(!listed.has(route), route);
  // Nothing in robots.txt hides a page: a crawler must be able to read the noindex directive.
  assert.doesNotMatch(read('../dist/robots.txt'), /Disallow: \/\S/);
});


test('the light theme turns each colour for a light ground', async () => {
  const { lighten, lightenValue } = await import('./light-theme.mjs');
  // The deep ground becomes a near-white one, near-white text a near-black one, white hairlines dark ones.
  assert.equal(lighten('#070a12'), 'rgb(248, 249, 252)');
  assert.equal(lighten('#eaf0fa'), 'rgb(8, 12, 18)');
  assert.equal(lighten('rgba(255, 255, 255, .09)'), 'rgba(0, 0, 0, 0.09)');
  // The teal of the links keeps its hue, darkened to read on a light ground, a tinted one included, at 4.5:1 at least
  // (WCAG 1.4.3; 2 December 2026, the review before publication: it read at 4.2:1); shadows stay dark.
  assert.equal(lighten('#5eead4'), 'rgb(14, 108, 93)');
  const luminance = (rgb) => rgb.match(/\d+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  // 5.5:1 on the light ground of the page leaves 4.5:1 on a ground tinted with the accent.
  for (const accent of ['#2dd4bf', '#5eead4', '#38bdf8', '#818cf8', '#b59b70']) assert.ok((luminance(lighten('#070a12')) + 0.05) / (luminance(lighten(accent)) + 0.05) >= 5.5, accent);
  assert.equal(lightenValue('0 14px 40px rgba(0, 0, 0, .45)', 'box-shadow'), '0 14px 40px rgba(15, 23, 42, 0.099)');
  // Pictures drawn in a URL are left alone.
  assert.equal(lightenValue('url("data:image/svg+xml,%23fff") #000'), 'url("data:image/svg+xml,%23fff") rgb(255, 255, 255)');
});

/** The rules of a stylesheet: their selectors, split at the commas that are not inside :is(), :not() or :where(), and their declarations. */
const rulesOf = (source) => {
  const selectorsOf = (list) => {
    const parts = [''];
    let depth = 0;
    for (const char of list) {
      if (char === '(') depth++;
      if (char === ')') depth--;
      if (char === ',' && depth === 0) parts.push(''); else parts[parts.length - 1] += char;
    }
    return parts.map((part) => part.trim()).filter(Boolean);
  };
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import [^;]+;/g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selectors: selectorsOf(selector.replace(/@media[^{]*\{/, '')), body }));
  /** The declarations written for a selector, whichever of its rules holds them. */
  const bodyOf = (selector) => { const found = rules.filter(({ selectors }) => selectors.includes(selector)); return found.length ? found.map(({ body }) => body).join('\n') : undefined; };
  return { rules, bodyOf };
};
const SKINS = ['instrument', 'console', 'graphite'];
const DESIGN = 'instrument';
/** The file of the face the buttons of the design are drawn in, which the layout asks for with each page. */
const BUTTON_FACE = '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2?url';
/** The file of the face of its text and titles, which the layout asks for with each page too (2 December 2026). */
const TEXT_FACE = '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wdth-normal.woff2?url';

test('Instrument is the design of the site; the other skins are kept aside, out of the pages', () => {
  // Clément Cazaud, 29 November 2026: "keep Instrument, but keep on side other skins too to switch later; remove the
  // switcher, we'll publish soon the site". A design is a skin over the system: its stylesheet and its name on the root
  // of the page, side by side in the layout. Nothing on a page chooses another.
  const layout = read('../src/layouts/BaseLayout.astro');
  assert.deepEqual([...layout.matchAll(/import '\.\.\/styles\/designs\/([a-z-]+)\.css';/g)].map((match) => match[1]), [DESIGN]);
  assert.match(layout, new RegExp(`import '\\.\\./styles/designs/${DESIGN}\\.css';\\nconst design = '${DESIGN}';`));
  // The light theme beside it, the default since 4 December 2026 (the theme's own test, below).
  assert.ok(layout.includes('<html lang="en" data-design={design} data-theme="light" data-trail={trail ? \'\' : undefined}>'));
  for (const gone of ['DesignSwitch', 'poesis-design', 'previewHosts', 'designs.ts', "searchParams.get('design')"]) assert.ok(!layout.includes(gone), gone);
  for (const gone of ['../src/components/DesignSwitch.astro', '../src/data/designs.ts', '../src/styles/designs.css']) assert.ok(!existsSync(here(gone)), gone);
  // The skins, one file each beside what the compact ones share; the former design, Deep Field, is the system alone.
  assert.deepEqual(readdirSync(here('../src/styles/designs/')).sort(), ['compact.css', ...SKINS.map((skin) => `${skin}.css`)].sort());
  const sources = Object.fromEntries(['compact', ...SKINS].map((name) => [name, read(`../src/styles/designs/${name}.css`)]));
  for (const skin of SKINS) {
    const { rules, bodyOf } = rulesOf(sources[skin]);
    assert.ok(rules.length >= 20, skin);
    // Scoped to its name, so that it changes nothing of another design; it brings what the compact skins share.
    const scoped = new RegExp(`^(:where\\()?:root\\[data-design="${skin}"\\]\\)?`);
    for (const { selectors } of rules) for (const selector of selectors) assert.ok(scoped.test(selector), `${skin}: ${selector}`);
    assert.ok(bodyOf(`:root[data-design="${skin}"]`), skin);
    assert.ok(sources[skin].includes('@import "./compact.css";'), skin);
    // What it imports comes first, as a stylesheet requires.
    assert.ok(sources[skin].replace(/\/\*[\s\S]*?\*\//g, '').trimStart().startsWith('@import'), skin);
    // The grid is kept, and discreet: a faint line of its own, at most 3% of white.
    const line = bodyOf(`:root[data-design="${skin}"]`).match(/--grid-line:\s*rgba\(255, 255, 255, (\.\d+)\)/);
    assert.ok(line && Number(line[1]) > 0 && Number(line[1]) <= 0.03, skin);
  }
  // What the compact skins share is scoped to a page that carries a design: Deep Field, which carries none, is untouched.
  const compact = rulesOf(sources.compact);
  for (const { selectors } of compact.rules) for (const selector of selectors) assert.match(selector, /^(:where\()?:root\[data-design\]\)?/, selector);
  const ground = compact.bodyOf(':root[data-design] body::before');
  assert.match(ground, /background-image:\s*linear-gradient\(var\(--grid-line\) 1px, transparent 1px\),\s*linear-gradient\(90deg, var\(--grid-line\) 1px, transparent 1px\)/);
  assert.match(ground, /background-size:\s*64px 64px/);
  // Compact: a band, the header and the type take less room than in Deep Field (6rem, 68px, 17px); a button is 40 px
  // tall with a mouse only, and keeps the 44 px of the system where the pointer is a finger.
  assert.match(compact.bodyOf(':root[data-design]'), /--space-band:\s*clamp\(2\.5rem, [^;]+, 4rem\)/);
  assert.match(compact.bodyOf(':root[data-design]'), /--header-h:\s*56px/);
  assert.match(compact.bodyOf(':root[data-design] body'), /font-size:\s*16px/);
  assert.match(sources.compact, /@media \(hover: hover\) and \(pointer: fine\) \{\s*:root\[data-design\] \.btn \{\s*min-height: 40px;/);
  assert.equal((sources.compact.match(/min-height: 40px/g) ?? []).length, 1);
  // The card open marked over the ground the skin gives every card (5 December 2026); its place left empty until then.
  const open = compact.bodyOf(":root[data-design] .deck .deck__card[aria-selected='true']");
  assert.equal(compact.bodyOf(":root[data-design] .deck .deck__card[aria-selected='true']:hover"), open);
  assert.match(open, /border-color:\s*var\(--suit\)/);
  assert.match(open, /background:\s*color-mix\(in srgb, var\(--suit\) 16%, transparent\)/);
  assert.doesNotMatch(sources.compact, /dashed/);
  const all = Object.values(sources).flatMap((source) => rulesOf(source).rules);
  for (const { selectors, body } of all) {
    // The palette is kept: no skin restates the teal, the sky, or any other colour of the site by name.
    assert.doesNotMatch(body, /--(accent|accent-2|accent-3|accent-ink|accent-soft|ink|ink-soft|muted|bg|flow|flow-2|gov|alpha|planned)\s*:/, selectors.join(', '));
    for (const selector of selectors) {
      // The grid is never removed.
      if (selector.includes('body::before')) assert.doesNotMatch(body, /(content|display|background-image):\s*none/, selector);
      // The decks and the demo keep their principles: a skin draws a card and the card open (its place left empty
      // until 5 December 2026), and nothing else of them; it hides, moves or lays out none of their parts, and touches
      // no part of the demo (.prompt__*).
      assert.doesNotMatch(selector, /\.prompt(__|[^a-z-]|$)/, selector);
      if (/\.deck__/.test(selector)) assert.doesNotMatch(body, /(^|;|\s)(display|position|grid[a-z-]*|order|visibility|opacity|pointer-events|content|animation[a-z-]*)\s*:/, selector);
    }
  }
  // A skin brings its typefaces, which the site keeps installed, those of the skins kept aside included; Console is
  // written in the faces of the system. The two skins that were stopped left with theirs.
  const dependencies = JSON.parse(read('../package.json')).dependencies;
  for (const [skin, face, bundle] of [['instrument', 'IBM Plex Sans Variable', '@fontsource-variable/ibm-plex-sans'], ['instrument', 'IBM Plex Mono', '@fontsource/ibm-plex-mono'], ['graphite', 'Geist Variable', '@fontsource-variable/geist'], ['graphite', 'Geist Mono Variable', '@fontsource-variable/geist-mono']]) {
    assert.ok(rulesOf(sources[skin]).bodyOf(`:root[data-design="${skin}"]`).includes(`"${face}"`), face);
    assert.ok(sources[skin].includes(`@import "${bundle}/`), bundle);
    assert.ok(dependencies[bundle], bundle);
    // The layout imports no stylesheet of a face; of the design's, it asks only for the file its buttons are drawn in,
    // and the file of its text (the test that follows).
    assert.doesNotMatch(layout, new RegExp(`import '${bundle}/[^']*\\.css'`), bundle);
    assert.deepEqual([...layout.matchAll(new RegExp(`'${bundle}/[^']*'`, 'g'))].map(([found]) => found), { '@fontsource/ibm-plex-mono': [`'${BUTTON_FACE}'`], '@fontsource-variable/ibm-plex-sans': [`'${TEXT_FACE}'`] }[bundle] ?? [], bundle);
  }
  assert.doesNotMatch(sources.console, /@import "@fontsource/);
  assert.ok(!Object.keys(dependencies).some((name) => /newsreader|archivo/.test(name)));
  assert.doesNotMatch(Object.values(sources).join('\n'), /charter|poster|Newsreader|Archivo/i);
  // Nothing of the site imports a skin kept aside.
  const importers = (folder) => readdirSync(here(folder), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? importers(`${folder}${entry.name}/`) : /\.(astro|ts|mjs|css)$/.test(entry.name) ? [`${folder}${entry.name}`] : []));
  for (const file of importers('../src/').filter((path) => !path.startsWith('../src/styles/designs/'))) assert.doesNotMatch(read(file), /designs\/(console|graphite|compact)\.css/, file);
});

builtTest('every page asks for the face of its buttons with the page, so that no button is first drawn in another', () => {
  // Clément Cazaud, 2 December 2026: "sometimes the font of a CTA, a primary one especially, is not the same as that
  // same CTA elsewhere, or as other primary CTAs; the font, or at least its weight". Every button of Instrument is drawn
  // in one face, IBM Plex Mono 500, whatever its rank or size. Asked for once the stylesheet was read, that face came
  // after the first paint on a slow network: for nearly half a second the buttons were drawn in a fallback face.
  const { bodyOf } = rulesOf(read(`../src/styles/designs/${DESIGN}.css`));
  assert.match(bodyOf(`:root[data-design="${DESIGN}"]`), /--font-mono:\s*"IBM Plex Mono",/);
  const button = bodyOf(`:root[data-design="${DESIGN}"] .btn`);
  assert.match(button, /font-family:\s*var\(--font-mono\);/);
  assert.match(button, /font-weight:\s*500;/);
  assert.match(button, /font-size:\s*var\(--text-md\);/);
  // The file the stylesheet draws the buttons in is the one each page asks for.
  const css = readdirSync(here('../dist/_astro/')).filter((file) => file.endsWith('.css')).map((file) => read(`../dist/_astro/${file}`)).join('\n');
  const face = [...new Set(css.match(/\/_astro\/ibm-plex-mono-latin-500-normal\.[\w-]+\.woff2/g))];
  assert.equal(face.length, 1);
  // The face of the text and the titles too (2 December 2026, the review before publication): drawn first in a fallback
  // face, the text of a page moved under the reader once its own arrived, a layout shift near 0.1.
  const text = [...new Set(css.match(/\/_astro\/ibm-plex-sans-latin-wdth-normal\.[\w-]+\.woff2/g))];
  assert.equal(text.length, 1);
  for (const pathname of [...conversionPages, '/docs/saf/', '/docs/saf/agentic-organization-lifecycle/build/generate/', '/knowledge/', '/insights/', '/insights/agentic-safe/']) {
    const fonts = elements(built(pathname), (node) => node.tagName === 'link' && attr(node, 'rel') === 'preload' && attr(node, 'as') === 'font');
    assert.deepEqual(fonts.map((link) => [attr(link, 'href'), attr(link, 'type'), hasAttr(link, 'crossorigin')]), [[text[0], 'font/woff2', true], [face[0], 'font/woff2', true]], pathname);
  }
});

test('in Instrument a page is one flat sheet: one delimiter opens a section, the same everywhere', () => {
  // Clément Cazaud, 29 November 2026: "is it normal we have two section delimiters? That looks wrong"; "should we keep
  // the sections that slide over the ground, or make it all flat with the section delimiter of Instrument?". All flat:
  // no tone under one section in two, no line across the screen; one hairline as wide as the text, at the top of the
  // section it opens, for the bands, the sections of a resource and the closing call alike.
  const { rules, bodyOf } = rulesOf(read('../src/styles/designs/instrument.css'));
  const flat = bodyOf(':root[data-design="instrument"] :is(.band--raised, .section--soft, .section--ink, .closing)');
  assert.match(flat, /border:\s*0/);
  assert.match(flat, /background:\s*transparent/);
  const section = ':root[data-design="instrument"] #main > :is(section, div) + :is(.band, .section, .closing)';
  assert.match(bodyOf(section), /padding-top:\s*0/);
  assert.match(bodyOf(section), /border-top:\s*0/);
  const delimiter = bodyOf(`${section} > .container`);
  assert.match(delimiter, /background:\s*linear-gradient\(var\(--line-strong\), var\(--line-strong\)\) top center \/ calc\(100% - 2 \* var\(--rule-inset, var\(--gutter\)\)\) 1px no-repeat/);
  assert.match(delimiter, /padding-top:\s*\.85rem/);
  // It is the only one: the head of a band draws no line of its own any more, and no section has a ground of its own.
  for (const { selectors, body } of rules) {
    for (const selector of selectors) {
      if (/\.band-head/.test(selector)) assert.doesNotMatch(body, /border/, selector);
      if (/\.(band|section|closing)(--[a-z]+)?$/.test(selector) && !selector.includes(':is(.band--raised')) assert.doesNotMatch(body, /background:\s*(?!transparent)/, selector);
    }
  }
  // The system's own lines between sections are the ones it replaces (site.css, global.css): they are still there for
  // Deep Field.
  assert.match(read('../src/styles/site.css'), /#main > section \+ section,\s*#main > \.band \+ \.band \{\s*border-top: 1px solid var\(--line-strong\);/);
  // A link to a section lands on it exactly (Clément Cazaud, 30 November 2026): the page stops a link 1rem under the
  // header, a section takes that rem back, so that its hairline is on the line of the header. Under the strip of the
  // transformation page, on a narrow screen, it lands on the line of the strip, whose height is fixed.
  assert.match(read('../src/styles/site.css'), /html \{\s*scroll-padding-top: calc\(var\(--header-h\) \+ var\(--trail-h\) \+ 1rem\);/);
  assert.match(bodyOf(section), /scroll-margin-top:\s*calc\(env\(safe-area-inset-top, 0px\) - 1rem\)/);
  const instrument = read('../src/styles/designs/instrument.css');
  // No strip of a timeline any more (2 December 2026): no page is laid out with one.
  assert.doesNotMatch(instrument, /journey/);
  // The grid is drawn on the page and moves with it: nothing slides over anything.
  assert.match(bodyOf(':root[data-design="instrument"] body'), /position:\s*relative/);
  assert.match(bodyOf(':root[data-design="instrument"] body::before'), /position:\s*absolute/);
});

builtTest('a page is built in Instrument alone, with nothing to choose another design', () => {
  for (const route of ['/', '/knowledge/', '/insights/', '/docs/saf/', '/knowledge/solutions/saf/agentic-harness/', '/about/']) {
    const document = built(route);
    assert.equal(attr(first(document, 'html'), 'data-design'), DESIGN, route);
    assert.equal(elements(document, (node) => hasAttr(node, 'data-design-switch')).length, 0, route);
    assert.equal(elements(document, (node) => node.tagName === 'script' && /poesis-design|dataset\.design/.test(text(node))).length, 0, route);
  }
  const assets = readdirSync(here('../dist/_astro'));
  const styles = assets.filter((file) => file.endsWith('.css')).map((file) => read(`../dist/_astro/${file}`)).join('');
  assert.ok((styles.match(new RegExp(`data-design=(?:"${DESIGN}"|${DESIGN})\\]`, 'g')) ?? []).length > 20);
  // The light theme is derived for the skin as for the system.
  assert.ok(new RegExp(`data-theme=(?:"light"|light)\\]\\[data-design=(?:"${DESIGN}"|${DESIGN})\\]`).test(styles));
  // The skins kept aside, and their typefaces, are not in what is published.
  assert.doesNotMatch(styles, /data-design=(?:"?)(console|graphite|charter|poster|deep-field)/);
  assert.doesNotMatch(styles, /Geist/);
  assert.ok(assets.some((file) => /^ibm-plex-sans-latin-.*\.woff2$/.test(file)));
  assert.ok(!assets.some((file) => /geist/i.test(file)));
  // One delimiter: the rule of Instrument is in the styles.
  assert.match(styles, /\[data-design=instrument\] #main>:is\(section,div\)\+:is\(\.band,\.section,\.closing\)>\.container\{/);
});

builtTest('every page offers a theme switch, and the light theme is in the styles', () => {
  // The switch, floating at the bottom right of every page and outside the header, turns a theme on, and the choice
  // is applied before first paint (26 November 2026). Light by default, written in the page (Clément Cazaud,
  // 4 December 2026: "mettre le thème clair par défaut"; dark until then).
  for (const route of ['/', stageRoutes[1], '/knowledge/', '/docs/saf/']) {
    const document = built(route);
    const html = elements(document, (node) => node.tagName === 'html')[0];
    assert.equal(attr(html, 'data-theme'), 'light', route);
    assert.equal(attr(elements(first(document, 'head'), (node) => node.tagName === 'meta' && attr(node, 'name') === 'color-scheme')[0], 'content'), 'only light', route);
    assert.equal(elements(first(document, 'header'), (node) => hasAttr(node, 'data-theme-switch')).length, 0, route);
    const toggle = elements(first(document, 'body'), (node) => hasAttr(node, 'data-theme-switch'))[0];
    assert.ok(toggle, route);
    assert.equal(attr(toggle, 'role'), 'switch', route);
    assert.equal(attr(toggle, 'aria-checked'), 'true', route);
    assert.ok(attr(toggle, 'aria-label'), route);
    assert.ok(elements(first(document, 'head'), (node) => node.tagName === 'script' && text(node).includes("'poesis-theme'")).length, route);
  }
  const styles = readdirSync(here('../dist/_astro')).filter((file) => file.endsWith('.css')).map((file) => read(`../dist/_astro/${file}`)).join('');
  assert.ok((styles.match(/data-theme=(?:"light"|light)/g) ?? []).length > 100);
});

builtTest('the menu’s Contribute leads to the open-source section of the home page, which holds the community', () => {
  // No Contribute page (Clément Cazaud, 27 November 2026): the call to action leads to "The open source DNA", in the bar
  // just before the main button, "Get started" (28 November 2026).
  assert.ok(!existsSync(here('../dist/contribute/index.html')));
  const page = built('/');
  const cta = elements(first(page, 'header'), (node) => hasClass(node, 'nav-link--cta'));
  assert.deepEqual(cta.map((node) => [attr(node, 'href'), clean(text(node)), attr(node, 'data-track')]), [['/#open-source', 'Contribute', 'developer_repo_click']]);
  const section = elements(mainOf(page), (node) => attr(node, 'id') === 'open-source')[0];
  assert.equal(clean(text(elements(section, (node) => hasClass(node, 'eyebrow'))[0])), 'The open source DNA');
  assert.match(clean(text(first(section, 'h2'))), /open source community/);
  // The community: what it gives you, and how you give back, from sharing your experience to improving SAF.
  const actions = elements(section, (node) => hasClass(node, 'community__action'));
  assert.ok(actions.some((node) => clean(text(node)) === 'Share in Show and tell' && attr(node, 'href') === `${safLinks.discussions}/new?category=show-and-tell`));
  assert.ok(actions.some((node) => attr(node, 'href') === safLinks.contributing));
  assert.ok(actions.every((node) => attr(node, 'href') !== harness.contributing));
  assert.ok(clean(text(section)).includes('Star SAF and follow poesis-cloud on GitHub'));
  assert.equal(safLinks.discussions, 'https://github.com/orgs/poesis-cloud/discussions');
  assert.ok(!clean(text(section)).includes('tell us what breaks'));
});

builtTest('the page of the pilot in the documentation opens the pilot’s form, without a server', () => {
  // Clément Cazaud, 27 November 2026: no SMTP and no database; what the visitor comes for is in the address of the form.
  // The path guide that kept a path and its answers is gone (28 November 2026). The guide of each path passed its letter
  // to the pilot's form (?path=A) until the paths became situations (the night of 2 December 2026): the page of the
  // pilot is every situation's, and its link carries no letter.
  assert.ok(!existsSync(here('../src/components/PathFinder.astro')));
  assert.ok(elements(mainOf(built(stageRoutes[2])), (node) => attr(node, 'href') === '/agentic-transformation/pilot/#contact').length);
  for (const route of [...stageRoutes, '/docs/saf/agentic-transformation/']) assert.equal(elements(mainOf(built(route)), (node) => (attr(node, 'href') ?? '').includes('?path=')).length, 0, route);
  // The form shows what the page passed, for the visitor to see and change; nothing is sent by itself: an offer of
  // Poesis services passes its name (?offer=…, 2 December 2026), as premium support does to the contact page.
  const form = read('../src/scripts/contact-form.ts');
  for (const behaviour of ["params.get('interest')", "params.get('offer')", '`With Poesis, ${offer}.']) assert.ok(form.includes(behaviour), behaviour);
  assert.ok(!form.includes("params.get('path')"));
  const context = JSON.parse(attr(first(built('/contact/'), 'form'), 'data-context'));
  // The demo is the Discovery's, asked for on its page (the night of 2 December 2026): no ?offer=demo any more.
  assert.deepEqual(context, { offers: Object.fromEntries(serviceOrder.map((key) => [key, services[key].inRequest])) });
  assert.equal(services.discovery.inRequest, 'a discovery call');
});

builtTest('every call to talk and every step of the funnel is an event of the measurement plan', () => {
  const plan = new Set([...read('../src/data/site.ts').matchAll(/^\s+\| '([a-z_]+)'/gm)].map((match) => match[1]));
  for (const event of ['audience_subscribe_click', 'business_contact_intent', 'business_transformation_click']) assert.ok(plan.has(event), event);
  for (const event of ['business_path_answered', 'business_path_shared']) assert.ok(!plan.has(event), event);
  for (const route of [...conversionPages, ...stageRoutes, '/knowledge/']) {
    for (const node of elements(built(route), (child) => hasAttr(child, 'data-track'))) assert.ok(plan.has(attr(node, 'data-track')), `${route}: ${attr(node, 'data-track')}`);
  }
  // The single commercial call is measured as an intent to talk, wherever it is.
  for (const route of conversionPages) {
    for (const link of elements(built(route), (node) => node.tagName === 'a' && clean(text(node)) === CONTACT_ACTION)) assert.equal(attr(link, 'data-track'), 'business_contact_intent', route);
  }
});

builtTest('every address of Poesis in the built site is contact@poesis.cloud, but the forms of the offers', () => {
  // Since 5 December 2026 (partner@poesis.cloud until then): in the pages, their structured data, the feeds and the
  // scripts; support@poesis.cloud in the forms of the offers of services and of the page of the transformation alone
  // (later that day: "Les pages offres de service: support."; the evening: "Les cinq offres").
  const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
    return entry.isDirectory() ? (entry.name === 'pagefind' ? [] : walk(path)) : /\.(html|xml|txt|json|js|css)$/.test(entry.name) ? [path] : [];
  });
  const addresses = new Set(walk(here('../dist/')).flatMap((file) => readFileSync(file, 'utf8').match(/[\w.%+-]+@poesis\.cloud/g) ?? []));
  assert.deepEqual([...addresses].sort(), ['contact@poesis.cloud', 'support@poesis.cloud']);
  const offerPages = ['/agentic-transformation/', CONTACT_PAGE, ...OFFER_PAGES];
  const holding = walk(here('../dist/')).filter((file) => readFileSync(file, 'utf8').includes('support@poesis.cloud'));
  assert.deepEqual(holding.map((file) => file.pathname.replace(here('../dist/').pathname, '/')).sort(), offerPages.map((route) => `${route}index.html`).sort());
  // The contact form prepares its email to contact@ on the contact page, to support@ on the pages of the offers; the legal
  // pages give contact@.
  for (const route of [...formPages, '/agentic-transformation/']) {
    const form = elements(mainOf(built(route)), (node) => node.tagName === 'form' && hasAttr(node, 'data-contact-form'))[0];
    const email = offerPages.includes(route) ? 'support@poesis.cloud' : 'contact@poesis.cloud';
    assert.equal(attr(form, 'data-email'), email, route);
    assert.equal(attr(form, 'action'), `mailto:${email}?subject=Message%20to%20Poesis`, route);
  }
  for (const route of offerPages) assert.ok(!clean(text(mainOf(built(route)))).includes('contact@poesis.cloud'), route);
  for (const route of ['/legal/mentions-legales/', '/legal/privacy/']) {
    assert.ok(elements(mainOf(built(route)), (node) => attr(node, 'href') === 'mailto:contact@poesis.cloud' && clean(text(node)) === 'contact@poesis.cloud').length >= 1, route);
  }
  // The organization of the structured data of every page.
  assert.ok(read(distFile('/')).includes('"email":"contact@poesis.cloud"'));
});

builtTest('SAF news is a list kept by hand, described in the privacy policy', () => {
  const privacy = clean(text(mainOf(built('/legal/privacy/'))));
  for (const phrase of ['SAF news by email', 'no newsletter is sent from them', 'Legal basis: your consent', 'kept until you unsubscribe']) assert.ok(privacy.includes(phrase), phrase);
  // The list is still described, for whoever is on it; the section that offered it left the site (Clément Cazaud,
  // 29 November 2026: "Remove the stay informed section").
  assert.ok(!existsSync(here('../src/components/StayInformed.astro')));
});

builtTest('the footer carries the name, the slogan, its columns and the copyright; the trademarks are in the legal notice', () => {
  // Clément Cazaud, 29 November 2026: SAF, Legal, Privacy, Company; the name and the slogan kept; no channels (they are
  // in the menu), no address as a link, no "Founded by"; the notice of the trademarks in the legal notice. Services,
  // right after SAF, since 2 December 2026; Docs, Knowledge and Insights after it the same night. Legal no more since
  // 3 December 2026: its notice under Company.
  for (const route of ['/', '/knowledge/', '/legal/privacy/']) {
    const footer = first(built(route), 'footer');
    assert.deepEqual(elements(footer, (node) => node.tagName === 'h2').map((node) => clean(text(node))), ['SAF', 'Services', 'Docs', 'Knowledge', 'Insights', 'Privacy', 'Company'], route);
    // The offers indented under the page of the transformation (3 December 2026).
    assert.deepEqual(elements(footer, (node) => node.tagName === 'li' && hasClass(node, 'is-child')).map((node) => clean(text(node))), serviceOrder.map((key) => services[key].name), route);
    // Aligned with the page above them, with no indentation (5 December 2026: "Remove completly the indentation of subpages").
    assert.doesNotMatch(read('../src/styles/site.css'), /\.site-footer li\.is-child/, route);
    assert.equal(clean(text(elements(footer, (node) => hasClass(node, 'footer-tag'))[0])), slogan, route);
    assert.equal(elements(footer, (node) => hasClass(node, 'brand')).length, 1, route);
    assert.doesNotMatch(clean(text(footer)), /Founded by|trademark|@poesis\.cloud/, route);
    assert.equal(elements(footer, (node) => attr(node, 'href')?.startsWith('mailto:')).length, 0, route);
    assert.equal(elements(footer, (node) => hasAttr(node, 'data-cookie-settings')).length, 1, route);
    // The copyright names the company (Clément Cazaud, 1 December 2026: "in the copyright: Poesis SAS").
    assert.match(clean(text(elements(footer, (node) => hasClass(node, 'footer-legal'))[0])), /^© \d{4} Poesis SAS$/, route);
    // One grid (Clément Cazaud, 5 December 2026: "The footer layout is poorly structured... Poesis logo and slogan is
    // just thrown on top, and it miss overall consistency and harmony. Make it look nice."): the name and the slogan its
    // first column, beside the groups of links, each group saying which it is.
    const cells = elements(footer, (node) => hasClass(node, 'footer-grid'))[0].childNodes.filter((node) => node.tagName);
    assert.ok(hasClass(cells[0], 'footer-brand'), route);
    assert.deepEqual(cells.slice(1).map((node) => [node.tagName, attr(node, 'data-group')]), footerNavigation.map((group) => ['nav', group.label.toLowerCase()]), route);
  }
  // Five equal columns, the name of Poesis the first, the groups of links in two rows, Knowledge the length of both;
  // a column never narrower than its longest link. Two columns of links beside the name below 960px, two under it on a
  // phone (a single column until then). The headings labels in the mono, as the headings of the tables of the solution;
  // a link under the pointer in the teal of the site (white, which the light theme did not turn, until then).
  const footerGrid = read('../src/styles/site.css');
  assert.match(footerGrid, /\n\.footer-grid \{\n  display: grid;\n  grid-template-columns: minmax\(0, 1fr\) repeat\(4, minmax\(max-content, 1fr\)\);/);
  assert.match(footerGrid, /\n\.footer-brand \{\n  grid-row: span 2;\n\}\n\n\.footer-grid \[data-group="knowledge"\] \{\n  grid-row: span 2;\n\}/);
  assert.match(footerGrid, /\n@media \(max-width: 959px\) \{\n  \.footer-grid \{\n    grid-template-columns: minmax\(0, 1fr\) repeat\(2, minmax\(max-content, 1fr\)\);/);
  assert.match(footerGrid, /\n@media \(max-width: 639px\) \{\n  \.footer-grid \{\n    grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  assert.doesNotMatch(read('../src/styles/global.css'), /\.footer-grid \{\n    grid-template-columns: 1fr;/);
  assert.match(footerGrid, /\n\.footer-grid h2 \{[^}]*font: 600 var\(--text-xs\)\/1\.3 var\(--font-mono\);\n  letter-spacing: \.08em;\n  text-transform: uppercase;\n  color: var\(--muted\);/);
  assert.match(footerGrid, /\n\.site-footer li a:hover \{\n  color: var\(--accent-ink\);\n\}/);
  assert.doesNotMatch(footerGrid.slice(footerGrid.indexOf('/* ---- footer'), footerGrid.indexOf('/* ---- motion preferences')), /#fff/);
  // One line of the footer for its links, their headings and the name: a fingertip, or 2rem under a mouse.
  assert.match(footerGrid, /\n\.site-footer \{\n  --footer-line: 44px;\n\}/);
  assert.match(read('../src/styles/designs/compact.css'), /@media \(hover: hover\) and \(pointer: fine\) \{[^@]*:root\[data-design\] \.site-footer \{\n    --footer-line: 2rem;\n  \}/);
  // It opens as a section does, on the sheet, the hairline as wide as the text at its top, the name and the headings
  // sitting on it; the headings without the light of a title, grey in either theme.
  const footerSkin = read('../src/styles/designs/instrument.css');
  assert.match(footerSkin, /\n:root\[data-design="instrument"\] \.site-footer \{\n  padding-top: 0;\n  border-top: 0;\n  background: transparent;\n\}/);
  assert.match(footerSkin, /\n:root\[data-design="instrument"\] \.site-footer > \.container \{\n  padding-top: 1\.25rem;\n  background: linear-gradient\(var\(--line-strong\), var\(--line-strong\)\) top center \/ calc\(100% - 2 \* var\(--rule-inset, var\(--gutter\)\)\) 1px no-repeat;\n\}/);
  assert.match(footerSkin, /\n:root\[data-design="instrument"\] \.footer-grid h2 \{\n  font-stretch: 100%;\n  letter-spacing: \.08em;\n  text-shadow: none;\n  color: var\(--muted\);\n\}/);
  // The slogan and the copyright, white and lit as the name of the logo (the same day: "make it as white and glown as
  // the logo; same for the copyright").
  assert.match(read('../src/styles/designs/instrument.css'), /:root\[data-design="instrument"\] :is\(\.footer-tag, \.footer-legal\) \{\n  text-shadow: 0 0 2px var\(--glow-soft\), 0 0 14px var\(--glow\);/);
  for (const rule of ['.footer-tag {', '.footer-legal {']) {
    const css = read('../src/styles/site.css');
    assert.match(css.slice(css.indexOf(`\n${rule}`), css.indexOf('}', css.indexOf(`\n${rule}`))), /color: var\(--ink\);/, rule);
  }
  // Every page can be edited on GitHub, as the documentation can (the same day: "make all pages editable on GitHub,
  // like the docs"): its own file, or the Markdown of an insight or of a page of the documentation; once, in the last
  // line of the footer, beside the copyright, at the same place on every page (Clément Cazaud, 3 December 2026:
  // "consistently and coherently integrated in all pages, not just thrown in like that").
  const editLinks = (route) => elements(built(route), (node) => node.tagName === 'a' && clean(text(node)) === 'Edit this page on GitHub').map((node) => attr(node, 'href'));
  // The two actions read alike (Clément Cazaud, 2 December 2026: "either neither or both on GitHub"): neither says
  // GitHub on the screen, both say it to a screen reader; a pencil and a flag.
  const shown = (node) => (node.nodeName === '#text' ? node.value : hasClass(node, 'sr-only') ? '' : (node.childNodes ?? []).map(shown).join(''));
  // As much room under the last line as over it (Clément Cazaud, 5 December 2026: "too high, too much space below the
  // copyright line"), its links clear of the theme switch at the bottom right of the screen.
  const footerStyles = read('../src/styles/site.css');
  assert.match(footerStyles, /\n\.site-footer \{\n  padding: clamp\(3rem, 6vw, 5rem\) 0 calc\(\.5rem \+ env\(safe-area-inset-bottom\)\);/);
  assert.match(footerStyles, /\n\.footer-bottom \{[^}]*padding-top: \.5rem;\n  padding-right: max\(0px, calc\(4\.9rem - \(100vw - 100%\) \/ 2\)\);/);
  assert.match(footerStyles, /\n\.theme-switch \{\n  position: fixed;\n  right: max\(1rem, env\(safe-area-inset-right\)\);\n  bottom: max\(1rem, env\(safe-area-inset-bottom\)\);[^}]*width: 3\.4rem;/);
  for (const route of ['/', '/about/', '/docs/saf/', '/knowledge/', '/insights/agentic-safe/']) {
    const actions = elements(built(route), (node) => hasClass(node, 'page-actions'));
    assert.equal(actions.length, 1, route);
    const siteFooter = elements(built(route), (node) => node.tagName === 'footer' && hasClass(node, 'site-footer'))[0];
    assert.ok(hasClass(actions[0].parentNode, 'footer-bottom') && elements(siteFooter, (node) => node === actions[0]).length === 1, route);
    assert.equal(clean(text(elements(actions[0].parentNode, (node) => hasClass(node, 'footer-legal'))[0])).replace(/\d{4}/, 'YYYY'), '© YYYY Poesis SAS', route);
    assert.equal(elements(mainOf(built(route)), (node) => hasClass(node, 'page-actions') || hasClass(node, 'page-edit')).length, 0, route);
    assert.deepEqual(elements(actions[0], (node) => node.tagName === 'a').map((node) => [clean(shown(node)), clean(text(node)), elements(node, (child) => child.tagName === 'svg').length]), [['Edit this page', 'Edit this page on GitHub', 1], ['Report an issue', 'Report an issue on GitHub', 1]], route);
  }
  const repository = 'https://github.com/poesis-cloud/pis-corporate-site/edit/main/';
  for (const [route, file] of [['/', 'src/pages/index.astro'], ['/about/', 'src/pages/about.astro'], ['/contact/', 'src/pages/contact.astro'], ['/knowledge/', 'src/pages/knowledge/index.astro'], ['/legal/privacy/', 'src/pages/legal/privacy.astro'], ['/insights/agentic-ai-governance-that-executes/', 'src/content/insights/agentic-ai-governance-that-executes.md']]) {
    assert.deepEqual(editLinks(route), [repository + file], route);
  }
  assert.equal(editLinks('/docs/saf/').length, 1);
  // Each section of the home page the SAF column leads to exists there.
  const home = built('/');
  for (const section of homeSections) assert.equal(elements(home, (node) => node.tagName === 'section' && attr(node, 'id') === section.id).length, 1, section.id);
  const legal = mainOf(built('/legal/mentions-legales/'));
  assert.equal(clean(text(elements(legal, (node) => attr(node, 'id') === 'intellectual-property')[0])), 'Intellectual property');
  const words = clean(text(legal));
  for (const sentence of ['are trademarks of Clément Cazaud.', 'The SAF Agentic Harness and SAF Agentic Organization are open source, under the licence each repository carries; this website is proprietary.', 'SAFe® is a registered trademark of Scaled Agile, Inc.; its mention implies no affiliation or endorsement.']) assert.ok(words.includes(sentence), sentence);
});

builtTest('the consent gate is one file for every page, and the moving parts of the home page have no controls', () => {
  // public/consent.js, loaded with defer by every page: the pages stay light, and the gate is the same everywhere.
  const gate = read('../public/consent.js');
  for (const part of ["var KEY = 'poesis_consent_v1'", 'window.poesisLoadGA4()', 'deleteGACookies', "banner.id = 'consent-banner'", "banner.setAttribute('role', 'dialog')", 'data-consent="denied"', 'data-consent="granted"', 'href="/legal/privacy"']) assert.ok(gate.includes(part), part);
  for (const route of ['/', CONTACT_PAGE, '/knowledge/', '/legal/privacy/']) {
    const page = built(route);
    assert.equal(elements(page, (node) => node.tagName === 'script' && attr(node, 'src') === '/consent.js' && hasAttr(node, 'defer')).length, 1, route);
    // The banner is written by the gate, and only when it is shown: no page carries it.
    assert.equal(elements(page, (node) => attr(node, 'id') === 'consent-banner').length, 0, route);
    assert.ok(!read(`../dist${route}index.html`).includes("var KEY = 'poesis_consent_v1'"), route);
  }
  // The hero's drawing and the solution's flow play with no pause or replay button (Clément Cazaud, 29 November 2026);
  // both play only while in view, and stay still with reduced motion.
  assert.equal(elements(mainOf(built('/')), (node) => hasAttr(node, 'data-solution-pause') || hasAttr(node, 'data-peers-pause') || hasAttr(node, 'data-peers-replay')).length, 0);
  // A menu closes when the focus leaves it, so that its state is what the keyboard finds.
  assert.ok(read('../src/components/Nav.astro').includes("group.addEventListener('focusout'"));
});

test('a channel of Poesis shows once it has an address', () => {
  // LinkedIn and GitHub today; YouTube, for demos and tutorials, once it opens (Clément Cazaud, 27 November 2026).
  assert.deepEqual(allChannels.map((channel) => channel.key), ['linkedin', 'github', 'youtube']);
  assert.deepEqual(channels.map((channel) => channel.key), allChannels.filter((channel) => channel.href).map((channel) => channel.key));
  for (const channel of channels) assert.match(channel.href, /^https:\/\/(www\.linkedin\.com|github\.com|www\.youtube\.com)\//, channel.key);
  for (const channel of allChannels) assert.ok(channel.key in brandIcons, channel.key);
});

builtTest('the channels are in the header only, their marks served once', () => {
  const sprite = parse(read('../dist/icons.svg'));
  // The marks of a delivery status beside them, since 2 December 2026 (src/data/status-icons.ts).
  assert.deepEqual(elements(sprite, (node) => node.tagName === 'symbol').map((node) => attr(node, 'id')), [...Object.keys(brandIcons), 'status-planned', 'status-partial', 'status-delivered']);
  for (const route of ['/', CONTACT_PAGE, '/knowledge/']) {
    const page = built(route);
    // Not in the footer: the menu carries them (Clément Cazaud, 29 November 2026).
    const footer = first(page, 'footer');
    assert.equal(elements(footer, (node) => channels.some((channel) => attr(node, 'href') === channel.href)).length, 0, route);
    // A mark points at its symbol: the page does not carry its drawing.
    for (const use of elements(page, (node) => node.tagName === 'use' && /^\/icons\.svg#/.test(attr(node, 'href') ?? ''))) assert.ok(attr(use, 'href').slice('/icons.svg#'.length) in brandIcons || /^status-(planned|partial|delivered)$/.test(attr(use, 'href').slice('/icons.svg#'.length)), route);
    assert.ok(!read(`../dist${route}index.html`).includes(brandIcons.github), route);
  }
  // No channel without its address: nothing points at YouTube until it opens.
  if (!channels.some((channel) => channel.key === 'youtube')) assert.ok(!read('../dist/index.html').includes('youtube.com'));
});

// ---- the documentation, under /docs/ ------------------------------------------------------------

/** The Markdown files of the documentation (Clément Cazaud, 29 November 2026: the documentation site joins this one,
 * its pages kept editable as README files). */
const docsFiles = (folder = '') => readdirSync(here(`../src/content/docs/${folder}`), { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? docsFiles(`${folder}${entry.name}/`) : entry.name.endsWith('.md') ? [`${folder}${entry.name}`] : []));
const docsRoute = (file) => {
  const slug = file.replace(/\.md$/, '').replace(/(^|\/)README$/, '');
  return slug ? `/docs/${slug}/` : '/docs/';
};
const withoutCode = (markdown) => markdown.replace(/```[\s\S]*?```/g, '');

test('the documentation is Markdown that reads the same on GitHub: a README.md per folder, links between files, no Jekyll', () => {
  const files = docsFiles();
  assert.ok(files.length >= 50, `${files.length} files`);
  for (const file of ['README.md', 'saf/README.md', 'saf/agentic-transformation/README.md', 'saf/agentic-transformation/pilot.md', 'saf/agentic-organization-lifecycle/README.md', 'saf/agentic-organization-lifecycle/build/README.md', 'saf/usage.md']) assert.ok(files.includes(file), file);
  // The quickstart is path A, Running workflows is under Run, and "Create your own organization" folded into paths B
  // and C (Clément Cazaud, 2 December 2026); the same night the paths became situations, the quickstart the page of the
  // pilot from Install it: their former files are gone, their addresses forward.
  for (const file of ['saf/quickstart.md', 'saf/run/workflows.md', 'saf/create-your-own-organization.md', 'saf/path-a-adopt-ready-made.md', 'saf/path-b-generate-from-explicit-definition.md', 'saf/path-c-generate-from-implicit-definition.md']) assert.ok(!files.includes(file), file);
  // Milestones & Versions is a page of Knowledge, no longer of the documentation (Clément Cazaud, 30 November 2026): its
  // file left this folder, and the pages that led to it lead to its address in Knowledge.
  assert.ok(!files.includes('milestones.md'));
  assert.ok(existsSync(here('../src/content/knowledge/milestones.md')));
  for (const file of files) {
    const source = read(`../src/content/docs/${file}`);
    assert.doesNotMatch(source, /milestones\.md|\/docs\/milestones/, file);
    for (const [, target] of source.matchAll(/\[Milestones & Versions\]\(([^)]*)\)/g)) assert.equal(target, 'https://poesis.cloud/knowledge/milestones', file);
  }
  const folders = new Set(files.map((file) => file.split('/').slice(0, -1).join('/')).filter(Boolean));
  for (const folder of folders) assert.ok(files.includes(`${folder}/README.md`), `${folder}/ has no README.md`);
  for (const file of files) {
    const markdown = read(`../src/content/docs/${file}`);
    assert.match(markdown, /^---\ntitle: .+\n/, file);
    assert.doesNotMatch(file, /(^|\/)index\.md$/, `${file}: the page of a folder is its README.md`);
    // Liquid tags and kramdown attribute lists, from the Jekyll site, mean nothing on GitHub or here; nor its generated
    // table of contents: the page lists its sections beside it ("On this page").
    assert.doesNotMatch(withoutCode(markdown), /\{%|\{\{|\{:|^(1\.|-) TOC$|^#+ Table of contents$/m, file);
    // A page links to another by its file, and the file is there: the link works on GitHub and on the site.
    for (const [, target] of withoutCode(markdown).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#|\/)/.test(target)) continue;
      const path = target.split('#')[0];
      assert.match(path, /\.md$/, `${file}: ${target}`);
      assert.ok(files.includes(new URL(path, `file:///${file}`).pathname.slice(1)), `${file}: ${target}`);
    }
    assert.doesNotMatch(markdown, /docs\.poesis\.cloud/, file);
  }
});

test('Docs opens the SAF documentation, and the former addresses of the documentation lead to their pages', () => {
  assert.equal(siteNavigation.find((item) => item.label === 'Docs').href, '/docs/saf/');
  const routes = docsFiles().map(docsRoute);
  for (const href of [safLinks.docs, safLinks.usage, safLinks.writeGovernance, safLinks.limitations, safLinks.createOrganization, harness.docs, organization.docs]) {
    assert.ok(routes.includes(href), href);
  }
  for (const [from, to] of Object.entries(docsRedirects)) {
    assert.match(from, /^\/docs\/[^.]+[^/]$/, from);
    // A former address may lead to a section of its page (the quickstart, to Install it on the page of the pilot).
    assert.ok(routes.includes(to.split('#')[0]), `${from} → ${to}`);
    assert.ok(!routes.includes(`${from}/`), `${from} is a page of its own`);
  }
});

builtTest('the Knowledge Catalog chooses its solution with the switch of the documentation, above what scrolls', () => {
  // Clément Cazaud, 2 December 2026: the left navigation of Knowledge consistent with that of Docs: the solutions out of
  // the scroll, in one row, with no label shown, the same width; All first, the catalog of every solution.
  const query = elements(mainOf(built('/knowledge/')), (node) => hasClass(node, 'kc-query'))[0];
  const form = first(query, 'form');
  const parts = form.childNodes.filter((node) => node.tagName);
  assert.deepEqual(parts.map((node) => attr(node, 'class')), ['solution-switch kc-solutions', 'kc-filters-toggle', 'kc-facets']);
  const solutions = parts[0];
  assert.ok(hasClass(first(solutions, 'legend'), 'sr-only'));
  const labels = elements(solutions, (node) => node.tagName === 'label');
  // SAF first, as in the documentation, then the other solutions.
  assert.deepEqual(labels.map((node) => clean(text(node.childNodes[0]))), ['All', 'SAF', 'OIP', 'SIE', 'SIS', 'GSM', 'SIM']);
  for (const label of labels) assert.ok(clean(text(elements(label, (node) => hasClass(node, 'solution-switch__name'))[0])).length > 5, attr(label, 'for'));
  assert.equal(elements(parts[2], (node) => attr(node, 'name') === 'solution').length, 0);
  // One switch for both: its rules in site.css, none left in docs.css; the query of the catalog sized and held as the
  // menu of the documentation is.
  assert.match(read('../src/styles/site.css'), /\n\.solution-switch ul \{\n  display: grid;\n  grid-auto-flow: column;/);
  assert.doesNotMatch(read('../src/styles/docs.css'), /docs-solutions/);
  const css = read('../src/styles/knowledge.css');
  assert.match(css, /grid-template-columns: 15rem minmax\(0, 1fr\);/);
  assert.match(read('../src/styles/docs.css'), /grid-template-columns: 15rem minmax\(0, 1fr\);/);
  assert.match(css, /\.kc-query \{\n    position: sticky;\n    top: var\(--kc-top\);\n    height: calc\(100dvh - var\(--kc-top\)\);/);
  assert.match(css, /\.kc-facets \{\n    flex: 1;\n    min-height: 0;\n    overflow-y: auto;/);
});

builtTest('every page of the documentation has its menu, its trail, its sections and the link to edit its file', () => {
  for (const file of docsFiles()) {
    const route = docsRoute(file);
    const page = built(route);
    const main = mainOf(page);
    // The header of the site, its Docs item marked as the place the visitor is in.
    const docsItem = elements(first(first(page, 'header'), 'nav'), (node) => node.tagName === 'a' && attr(node, 'href') === '/docs/saf/')[0];
    assert.equal(attr(docsItem, 'aria-current'), route === '/docs/saf/' ? 'page' : 'true', route);
    assert.equal(elements(main, (node) => node.tagName === 'h1').length, 1, route);
    // The menu of the documentation: its search first, then the solutions by their acronym, the one read marked, its
    // full name said with it (Clément Cazaud, 29 November 2026); then its pages, the page marked, or the page that
    // stands for it when it is left out of the menu.
    const menu = elements(main, (node) => hasAttr(node, 'data-docs-menu'))[0];
    assert.deepEqual(menu.childNodes.filter((node) => node.tagName).map((node) => attr(node, 'class')), ['solution-switch', 'docs-nav'], route);
    const solutionLinks = elements(elements(menu, (node) => hasClass(node, 'solution-switch'))[0], (node) => node.tagName === 'a');
    assert.deepEqual(solutionLinks.map((node) => clean(text(elements(node, (child) => hasClass(child, 'solution-switch__code'))[0]))), ['SAF', 'OIP', 'SIE', 'SIS', 'GSM', 'SIM'], route);
    for (const link of solutionLinks) assert.ok(clean(text(elements(link, (child) => hasClass(child, 'solution-switch__name'))[0])).length > 10, route);
    const inSolution = route !== '/docs/';
    assert.equal(solutionLinks.filter((node) => attr(node, 'aria-current')).length, inSolution ? 1 : 0, route);
    const marked = elements(elements(menu, (node) => hasAttr(node, 'data-docs-nav'))[0], (node) => node.tagName === 'a' && attr(node, 'aria-current') === 'page');
    assert.equal(marked.length, 1, route);
    assert.ok(route.startsWith(attr(marked[0], 'href')), route);
    // Where the page is, in the bar under the header, the one of Knowledge and of Insights (Clément Cazaud, 30 November
    // 2026): from Poesis and the documentation to the page, not linked; at its right, the search of the documentation.
    assert.equal(elements(main, (node) => hasClass(node, 'docs-crumbs')).length, 0, route);
    const bars = elements(page, (node) => hasClass(node, 'kb-trail'));
    assert.equal(bars.length, 1, route);
    const crumbs = elements(elements(bars[0], (node) => hasClass(node, 'kb-trail__crumbs'))[0], (node) => node.tagName === 'li');
    assert.deepEqual(crumbs.slice(0, 2).map((node) => [clean(text(node)), attr(first(node, 'a'), 'href')]), route === '/docs/' ? [['Poesis', '/'], ['Docs', undefined]] : [['Poesis', '/'], ['Docs', '/docs/']], route);
    assert.equal(first(crumbs.at(-1), 'a'), undefined, route);
    assert.equal(attr(elements(crumbs.at(-1), (node) => hasAttr(node, 'aria-current'))[0], 'aria-current'), 'page', route);
    const search = elements(bars[0], (node) => hasClass(node, 'kb-trail__search'));
    assert.equal(search.length, 1, route);
    assert.ok(hasClass(search[0], 'docs-search') && hasAttr(search[0], 'data-docs-search') && hasAttr(search[0], 'hidden'), route);
    assert.equal(elements(search[0], (node) => attr(node, 'id') === 'docs-search').length, 1, route);
    assert.equal(elements(main, (node) => hasClass(node, 'docs-search') || attr(node, 'id') === 'docs-search').length, 0, route);
    assert.equal(attr(first(page, 'body'), 'data-area'), 'docs', route);
    assert.ok(hasAttr(first(page, 'html'), 'data-trail'), route);
    // Its file, to edit on GitHub, as one edits a README: from the footer, as every page (3 December 2026).
    const edit = elements(elements(page, (node) => node.tagName === 'footer' && hasClass(node, 'site-footer'))[0], (node) => hasClass(node, 'docs-edit'))[0];
    assert.equal(attr(edit, 'href'), `https://github.com/poesis-cloud/pis-corporate-site/edit/main/src/content/docs/${file}`, route);
    // Its search is its own: the page is in the index of the documentation, never in the one of Knowledge.
    assert.equal(elements(page, (node) => hasAttr(node, 'data-docs-body')).length, 1, route);
    assert.equal(elements(page, (node) => hasAttr(node, 'data-pagefind-body')).length, 0, route);
  }
  assert.ok(existsSync(here('../dist/docs/pagefind/pagefind-ui.js')));
});

builtTest('the documentation of each product is in the section "Products" of the menu of its solution', () => {
  // Clément Cazaud, 29 November 2026: the documentation of the products in a section of their own, "Products".
  for (const solution of ['saf', 'oip', 'sie', 'sis', 'gsm', 'sim']) {
    // The agentic transformation and the lifecycle of an agentic organization are folders too, their stages and their
    // phases their pages (3 December 2026).
    const products = docsFiles().filter((file) => new RegExp(`^${solution}/[^/]+/README\\.md$`).test(file) && !/^saf\/(agentic-organization-lifecycle|agentic-transformation)\//.test(file)).map(docsRoute);
    assert.ok(products.length, solution);
    const main = mainOf(built(`/docs/${solution}/`));
    const heading = elements(main, (node) => hasClass(node, 'docs-nav__heading') && clean(text(node)) === 'Products')[0];
    assert.ok(heading, solution);
    const list = elements(main, (node) => node.tagName === 'ul' && attr(node, 'aria-labelledby') === attr(heading, 'id'))[0];
    const listed = list.childNodes.filter((node) => node.tagName === 'li').map((item) => attr(elements(item, (node) => node.tagName === 'a')[0], 'href'));
    assert.deepEqual([...listed].sort(), [...products].sort(), solution);
  }
});

builtTest('the links of the documentation lead to built pages, and their sections exist', () => {
  const broken = [];
  for (const file of docsFiles()) {
    const route = docsRoute(file);
    for (const link of elements(mainOf(built(route)), (node) => node.tagName === 'a')) {
      const href = attr(link, 'href') ?? '';
      if (!/^[/#]/.test(href) || href.startsWith('//')) continue;
      const url = new URL(href, `https://poesis.cloud${route}`);
      if (!existsSync(here(distFile(url.pathname)))) { broken.push(`${route} → ${href}`); continue; }
      const id = decodeURIComponent(url.hash.slice(1));
      if (id && !elements(built(url.pathname), (node) => attr(node, 'id') === id).length) broken.push(`${route} → ${href}`);
    }
  }
  assert.deepEqual(broken, []);
});

builtTest('the former addresses of the documentation lead to the page they became; /run, never published, to none', () => {
  for (const [from, to] of Object.entries(docsRedirects)) {
    assert.ok(read(distFile(from)).includes(`<meta http-equiv="refresh" content="0;url=${to}">`), `${from} → ${to}`);
  }
  // Never published on poesis.cloud: its forward left on 3 December 2026 (Clément Cazaud: "yes, delete them").
  assert.ok(!existsSync(here('../dist/run/')));
});

builtTest('Milestones & Versions, a page of Knowledge, draws the version timeline of every product from the data of the platform', () => {
  // Clément Cazaud, 30 November 2026: "drop milestones and versions from docs, they are only in knowledge". The page
  // moved to Knowledge with its text; its former address forwards, and nothing of the documentation's menu leads to it.
  assert.equal(milestonesPath, '/knowledge/milestones/');
  assert.equal(CLAUSE_URL, milestonesPath);
  assert.equal(currentPath('/docs/milestones/'), milestonesPath);
  const stub = read('../dist/docs/milestones/index.html');
  assert.ok(stub.includes(`url=${milestonesPath}"`) && stub.includes('<meta name="robots" content="noindex">'));
  // While the site says the target of the roadmaps as done (Clément Cazaud, 4 December 2026: "act as if it were done",
  // then "yes, everywhere"; target.ts), the register forwards to the Knowledge Catalog, and no page leads to it.
  if (showsTargetAsDone) {
    const forward = read(`../dist${milestonesPath}index.html`);
    assert.ok(forward.includes('url=/knowledge/"') && forward.includes('<meta name="robots" content="noindex">'));
    for (const route of ['/docs/sie/definition-manager/features/', '/knowledge/solutions/saf/agentic-harness/', '/insights/agentic-safe/']) assert.equal(elements(mainOf(built(route)), (node) => node.tagName === 'a' && attr(node, 'href') === milestonesPath).length, 0, route);
    // The features of the SAF products are said as done, without a status or a milestone.
    for (const product of ['agentic-harness', 'safe-agentic-organization', 'agentic-organization-manager']) assert.doesNotMatch(clean(text(mainOf(built(`/docs/saf/${product}/features/`)))), /\bplanned\b|in progress|\bnot yet\b|milestone/i, product);
    return;
  }
  const page = built(`${milestonesPath}/`);
  assert.equal(attr(first(page, 'body'), 'data-area'), 'knowledge');
  assert.deepEqual(elements(elements(page, (node) => hasClass(node, 'kb-trail__crumbs'))[0], (node) => node.tagName === 'li').map((node) => clean(text(node))), ['Poesis', 'Knowledge Catalog', 'Roadmaps', 'Milestones & Versions']);
  assert.ok(clean(text(mainOf(page))).includes('The clause. Versions retain recorded release/content labels and planned milestones'));
  for (const route of ['/docs/', '/docs/saf/', '/docs/saf/agentic-harness/features/']) {
    const docs = built(route);
    assert.equal(elements(elements(docs, (node) => hasAttr(node, 'data-docs-menu'))[0], (node) => node.tagName === 'a' && /milestones/i.test(`${attr(node, 'href')} ${text(node)}`)).length, 0, route);
    assert.equal(elements(docs, (node) => node.tagName === 'a' && /^\/docs\/milestones/.test(attr(node, 'href') ?? '')).length, 0, route);
  }
  // A page of the documentation that names the register leads to it in Knowledge; so do the roadmaps and the articles.
  // The features of the SAF products are told by their status since 2 December 2026 (delivered, in progress, planned),
  // and no longer name it.
  assert.ok(elements(mainOf(built('/docs/sie/definition-manager/features/')), (node) => node.tagName === 'a' && attr(node, 'href') === milestonesPath).length >= 1);
  for (const product of ['agentic-harness', 'safe-agentic-organization', 'agentic-organization-manager']) {
    const features = clean(text(mainOf(built(`/docs/saf/${product}/features/`))));
    assert.ok(/delivered|planned/i.test(features) && !/Milestone/.test(features), product);
  }
  assert.ok(elements(mainOf(built('/knowledge/solutions/saf/agentic-harness/')), (node) => node.tagName === 'a' && attr(node, 'href') === milestonesPath).length >= 1);
  assert.ok(elements(mainOf(built('/insights/agentic-safe/')), (node) => node.tagName === 'a' && attr(node, 'href') === milestonesPath).length >= 1);
  const main = mainOf(page);
  const products = platformSolutions.flatMap((solution) => solution.products.map((product) => ({ solution, product })));
  assert.deepEqual(elements(main, (node) => hasClass(node, 'docs-timeline')).map((node) => clean(text(first(first(node, 'p'), 'strong')))), products.map(({ product }) => product.name));
  for (const { solution, product } of products) {
    for (const feature of product.features) assert.equal(elements(main, (node) => attr(node, 'id') === `feature-${solution.slug}-${product.slug}-${feature.slug}`).length, 1, feature.slug);
  }
});

// ---- the Knowledge Catalog narrowed to a solution ---------------------------------------------------------------

test('Knowledge opens on the Knowledge Catalog narrowed to SAF, as Docs opens on SAF, and every Knowledge page has its trail', () => {
  // Clément Cazaud, 29 November 2026: "as for Docs, we must land on knowledge/saf"; the same day the Knowledge page
  // became the Knowledge Catalog, and the Knowledge of a solution the catalog narrowed to it.
  assert.equal(siteNavigation.find((item) => item.label === 'Knowledge').href, '/knowledge/?solution=saf');
  assert.equal(defaultKnowledge, 'saf');
  // A text names a solution by its acronym, as a word, or by its full name: SAFe is not SAF.
  const saf = platformSolutions.find((solution) => solution.slug === 'saf');
  assert.ok(namesSolution(saf, 'It runs on SAF.'));
  assert.ok(namesSolution(saf, 'the Systemic Agentic Framework'));
  assert.ok(!namesSolution(saf, 'the SAFe method'));
  // Where a page is: the catalog, the type (the catalog narrowed to it), the resource that holds it, the page.
  assert.deepEqual(knowledgeTrail('/knowledge/', 'Knowledge Catalog'), [{ label: 'Knowledge Catalog' }]);
  assert.deepEqual(knowledgeTrail('/knowledge/solutions/saf/agentic-harness/', 'x'), [
    { label: 'Knowledge Catalog', href: '/knowledge/' },
    { label: 'Solutions', href: '/knowledge/?type=solution' },
    { label: 'SAF', href: '/knowledge/solutions/saf/' },
    { label: 'SAF Agentic Harness' },
  ]);
  assert.deepEqual(knowledgeTrail('/knowledge/actors/delivery-agent/', 'x'), [{ label: 'Knowledge Catalog', href: '/knowledge/' }, { label: 'Actors', href: '/knowledge/?type=actor' }, { label: 'Delivery agent' }]);
  // Insights, the articles, a section of their own: Insights, then the article (29 November 2026).
  assert.deepEqual(insightsTrail('/insights/', 'Insights'), [{ label: 'Insights' }]);
  assert.deepEqual(insightsTrail('/insights/the-think-bottleneck/', 'The THINK bottleneck'), [{ label: 'Insights', href: '/insights/' }, { label: 'The THINK bottleneck' }]);
  assert.deepEqual(insightsTrail('/insights/thesis/', 'x'), [{ label: 'Insights', href: '/insights/' }, { label: 'The thesis' }]);
});

builtTest('the Knowledge Catalog narrowed to a solution holds its products and its use cases', () => {
  const entries = elements(mainOf(built('/knowledge/')), (node) => hasAttr(node, 'data-kc-entry'));
  const of = (slug) => entries.filter((entry) => (attr(entry, 'data-solutions') ?? '').split(' ').includes(slug)).map((entry) => attr(first(entry, 'a'), 'href'));
  for (const solution of platformSolutions) {
    const hrefs = of(solution.slug);
    assert.ok(hrefs.includes(solutionHref(solution)), solution.slug);
    for (const product of solution.products) assert.ok(hrefs.includes(`/knowledge/solutions/${solution.slug}/${product.slug}/`), `${solution.slug} ${product.slug}`);
    // Its use cases, as the catalog relates them to its features, capabilities and affordances.
    assert.deepEqual(hrefs.filter((href) => href.startsWith('/knowledge/use-cases/')).sort(), useCasesForSolution(solution.slug).map((useCase) => `/knowledge/use-cases/${useCase.slug}/`).sort(), solution.slug);
  }
  // The case study of Poesis on SAF was under SAF until it was withdrawn (2 December 2026).
  assert.ok(!of('saf').some((href) => href.startsWith('/knowledge/case-studies/')));
  // The notes Poesis relates to a solution exist.
  for (const notes of Object.values(solutionPageInsights)) for (const note of notes) assert.ok(noteFiles().includes(`${note}.md`), note);
});

// ---- the addresses: Knowledge under /knowledge/, Insights under /insights/ ------------------------------------------

test('every former address of Knowledge has one current address, under /knowledge/ or /insights/', () => {
  // Clément Cazaud, 29 November 2026: every resource of Knowledge is under /knowledge/, and the hierarchy between them
  // is right: a product under its solution; the articles, Insights, a section of their own.
  for (const [from, to] of [
    ['/solutions/saf', '/knowledge/solutions/saf/'],
    ['/solutions/saf/products/agentic-harness/', '/knowledge/solutions/saf/agentic-harness/'],
    ['/solutions', '/knowledge/?type=solution'],
    ['/usage/read-governance-model', '/knowledge/use-cases/read-governance-model/'],
    ['/it/alternatives/leanix/', '/knowledge/comparisons/leanix/'],
    ['/partnerships/llm-vendor-value-proposal', '/knowledge/archive/llm-vendor-value-proposal/'],
    ['/knowledge/thesis', '/insights/thesis/'],
    ['/insights/research', '/insights/'],
  ]) assert.equal(currentPath(from), to, from);
  // /case-studies, never published, forwards no more (3 December 2026).
  for (const path of ['/knowledge/solutions/saf/', '/insights/agentic-safe/', '/docs/saf/', '/', '/case-studies/']) assert.equal(currentPath(path), undefined, path);
  for (const prefix of forwardedPrefixes) assert.ok(!prefix.startsWith('/knowledge/solutions'), prefix);
});

builtTest('no page links a former address, nor a page that does not exist: every link inside the site lands on a page', () => {
  // Clément Cazaud, 2 December 2026: "make sure once and for all, with a search of all the pages, that none refers to a
  // former page". A former address only forwards, for the links from outside; inside the site, a link names the page.
  const root = here('../dist/');
  const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
    return entry.isDirectory() ? (entry.name === 'pagefind' ? [] : walk(path)) : [path];
  });
  const files = walk(root).map((file) => `/${file.pathname.slice(root.pathname.length)}`);
  const forwards = new Set();
  const pages = new Map();
  for (const file of files.filter((path) => path.endsWith('.html'))) {
    const html = read(`../dist${file}`);
    const route = file.replace(/index\.html$/, '');
    if (html.includes('http-equiv="refresh"')) forwards.add(route); else pages.set(route, html);
  }
  const exists = (path) => pages.has(path) || files.includes(path) || pages.has(`${path}/`);
  const wrong = [];
  for (const [route, html] of pages) {
    for (const [, href] of html.matchAll(/href="(\/[^"/][^"]*|\/)"/g)) {
      const path = href.split(/[?#]/)[0] || '/';
      if (forwards.has(path) || forwards.has(`${path}/`)) wrong.push(`${route} links the former address ${href}`);
      else if (!exists(path)) wrong.push(`${route} links ${href}, which is no page`);
    }
  }
  assert.deepEqual([...new Set(wrong)].slice(0, 20), []);
});

builtTest('every page of Knowledge is under /knowledge/, its trail its address, and no page links a former address', () => {
  const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
    return entry.isDirectory() ? (entry.name === 'pagefind' ? [] : walk(path)) : entry.name === 'index.html' ? [path] : [];
  });
  const root = here('../dist/');
  const former = /href="(\/(?:solutions|usage|it\/alternatives|case-studies|partnerships|catalog)(?:[/?#][^"]*)?|\/knowledge\/thesis[^"]*|\/insights\/research[^"]*)"/;
  let knowledgePages = 0;
  for (const file of walk(root)) {
    const route = `/${file.pathname.slice(root.pathname.length).replace(/index\.html$/, '')}`;
    const html = readFileSync(file, 'utf8');
    if (html.includes('http-equiv="refresh"')) {
      // A former address, or the address of a type: it only forwards, keeping the query and the anchor.
      assert.ok(html.includes('<meta name="robots" content="noindex">'), route);
      continue;
    }
    const area = /data-area="([a-z]+)"/.exec(html)?.[1];
    if (area === 'knowledge') { knowledgePages++; assert.ok(route.startsWith('/knowledge/'), route); }
    if (area === 'insights') assert.ok(route.startsWith('/insights/'), route);
    if (route.startsWith('/knowledge/')) assert.equal(area, 'knowledge', route);
    assert.doesNotMatch(html, former, route);
  }
  assert.ok(knowledgePages > 200);
  // Each former address forwards to its page.
  for (const [from, to] of [['/solutions/saf/products/agentic-harness/', '/knowledge/solutions/saf/agentic-harness/'], ['/usage/read-governance-model/', '/knowledge/use-cases/read-governance-model/'], ['/it/alternatives/leanix/', '/knowledge/comparisons/leanix/'], ['/knowledge/thesis/', '/insights/thesis/'], ['/insights/research/', '/insights/']]) {
    assert.match(read(`../dist${from}index.html`), new RegExp(`url=${to.replace(/[?/]/g, (c) => `\\${c}`)}"`), from);
  }
  // The address of a type resolves to the Knowledge Catalog narrowed to it.
  for (const [segment, type] of [['solutions', 'solution'], ['use-cases', 'usage'], ['actors', 'actor'], ['pains', 'pain'], ['values', 'value'], ['comparisons', 'comparison'], ['archive', 'archive']]) {
    assert.match(read(`../dist/knowledge/${segment}/index.html`), new RegExp(`url=/knowledge/\\?type=${type}"`), segment);
  }
});

builtTest('Insights is a site of articles: an index to browse and search them, an article to read', () => {
  // Clément Cazaud, 29 November 2026: the insights out of the catalog, an item of the menu after Knowledge, a site of
  // articles coherent with the rest.
  const index = built('/insights/');
  const main = mainOf(index);
  assert.equal(clean(text(first(index, 'h1'))), 'Insights');
  const items = elements(main, (node) => hasAttr(node, 'data-ins-item'));
  const slugs = noteFiles().map((file) => file.replace(/\.md$/, ''));
  assert.equal(items.length, slugs.length);
  for (const slug of slugs) assert.ok(elements(main, (node) => attr(node, 'href') === `/insights/${slug}/`).length, slug);
  // The latest first, each with its date and its time to read; the thesis and the premises to start with.
  const dates = items.map((item) => attr(first(item, 'time'), 'datetime'));
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.ok(items.every((item) => /\d+ min read/.test(clean(text(item)))));
  assert.ok(elements(main, (node) => attr(node, 'href') === thesisPath).length);
  assert.equal(elements(main, (node) => node.tagName === 'ol' && attr(node, 'aria-label') === 'The premises')[0].childNodes.filter((node) => node.tagName === 'li').length, items.filter((item) => hasAttr(item, 'data-premise')).length);
  assert.equal(elements(main, (node) => node.tagName === 'form' && attr(node, 'role') === 'search').length, 1);
  // Followed in a feed reader.
  const feed = read('../dist/insights/feed.xml');
  assert.equal((feed.match(/<entry>/g) ?? []).length, slugs.length);
  assert.ok(elements(first(index, 'head'), (node) => attr(node, 'type') === 'application/atom+xml' && attr(node, 'href') === '/insights/feed.xml').length);
  // An article: what it is, who wrote it, when, how long it takes; its sections beside it when it has several; then
  // the premises it applies or the articles that apply it, the newer and the older, and the way back.
  const article = built('/insights/as-probabilistic-as-human-intelligence/');
  const body = mainOf(article);
  assert.match(clean(text(elements(body, (node) => hasClass(node, 'ins-byline'))[0])), /Clément Cazaud .+ \d+ min read/);
  assert.ok(elements(body, (node) => hasClass(node, 'ins-toc')).length);
  assert.ok(elements(body, (node) => hasClass(node, 'ins-related')).length);
  assert.equal(elements(body, (node) => hasClass(node, 'ins-pager__link')).length, 2);
  assert.ok(elements(body, (node) => attr(node, 'href') === '/insights/').length);
});

// ---- resources: the platform, the solutions and the products show other resources only ----------------------

builtTest('after its hero, the platform overview is made of resources only; its THINK story is a research note', () => {
  // Clément Cazaud, 29 November 2026: the pages of the platform, of the solutions and of the products carry, after their
  // hero, sections about other resources only. The words and the THINK/BUILD/RUN diagrams of the pain points and of the
  // "gene therapy", now the affordances, moved into a research note of their own.
  const platform = mainOf(built(platformOverviewPath));
  assert.equal(elements(platform, (node) => hasClass(node, 'think-story')).length, 0);
  assert.doesNotMatch(clean(text(platform)), /Gene Therapy|Drift at machine speed|THINK pathology/);
  const section = (id) => elements(platform, (node) => attr(node, 'id') === id)[0];
  assert.equal(clean(text(first(section('affordances'), 'h2'))), 'What it affords.');
  assert.ok(elements(section('pains'), (node) => hasAttr(node, 'data-usage-pain')).length > 10);
  assert.ok(elements(section('affordances'), (node) => node.tagName === 'li' && (attr(node, 'id') ?? '').startsWith('affordance-')).length >= 6);
  // The note is among the articles of Insights; the hero of the platform leads nowhere (29 November 2026).
  assert.ok(elements(mainOf(built('/insights/')), (node) => attr(node, 'href') === '/insights/the-think-bottleneck/').length);
  // The note: the words the platform overview carried, and its three figures, each entry leading to its record.
  const note = mainOf(built('/insights/the-think-bottleneck/'));
  const words = clean(text(note));
  for (const sentence of ['This is the central tension of industrial GenAI adoption.', 'The scarce resource is now more than ever the THINK', 'THINK lived in people’s heads and prose', 'Poesis resolves the historical THINK pathology']) assert.ok(words.includes(sentence), sentence);
  assert.equal(elements(note, (node) => hasClass(node, 'think-story--note')).length, 3);
  assert.ok(elements(note, (node) => (attr(node, 'href') ?? '').startsWith('/knowledge/?type=pain&source=homepage')).length >= 6);
  assert.ok(elements(note, (node) => (attr(node, 'href') ?? '').startsWith(`${platformOverviewPath}#affordance-`)).length >= 6);
  for (const component of ['ThinkBottleneckDiagram', 'ThinkTherapyDiagram']) assert.ok(!existsSync(here(`../src/components/${component}.astro`)), component);
});

builtTest('roadmaps are resources of the catalog: one per product, on the page of its product', () => {
  // Clément Cazaud, 29 November 2026: "add the roadmaps as a resource"; the same day their view folded into the
  // Knowledge Catalog, which lists each, leading to the page of its product, where its timeline is.
  const products = platformSolutions.flatMap((solution) => solution.products.map((product) => ({ solution, product })));
  const entries = elements(mainOf(built('/knowledge/')), (node) => attr(node, 'data-type') === 'roadmap');
  // While the site says the target of the roadmaps as done (Clément Cazaud, 4 December 2026: "act as if it were done",
  // then "yes, everywhere"; target.ts), no roadmap is listed or shown, and the former view leads to the products.
  if (showsTargetAsDone) {
    assert.equal(entries.length, 0);
    for (const { solution, product } of products) assert.equal(elements(mainOf(built(`/knowledge/solutions/${solution.slug}/${product.slug}/`)), (node) => hasClass(node, 'roadmap-track')).length, 0, product.slug);
    const stub = read('../dist/catalog/roadmaps/index.html');
    assert.match(stub, /url=\/knowledge\/\?type=product"/);
    assert.ok(stub.includes('"roadmap-saf-agentic-harness":"/knowledge/solutions/saf/agentic-harness/"'));
    return;
  }
  assert.deepEqual(entries.map((node) => attr(first(node, 'a'), 'href')), products.map(({ solution, product }) => `/knowledge/solutions/${solution.slug}/${product.slug}/#roadmap-${solution.slug}-${product.slug}`));
  for (const { solution, product } of products) {
    const page = mainOf(built(`/knowledge/solutions/${solution.slug}/${product.slug}/`));
    const roadmap = elements(page, (node) => node.tagName === 'li' && attr(node, 'id') === `roadmap-${solution.slug}-${product.slug}`)[0];
    assert.ok(roadmap, product.slug);
    assert.equal(elements(roadmap, (node) => hasClass(node, 'roadmap-track')).length, 1, product.slug);
    assert.equal(attr(first(first(roadmap, 'h3'), 'a'), 'href'), `/knowledge/solutions/${solution.slug}/${product.slug}/#roadmap-${solution.slug}-${product.slug}`, product.slug);
    assert.doesNotMatch(clean(text(page)), /Recorded version: v/, product.slug);
  }
  // A link to the former view of the roadmaps, and to one of them, still lands.
  const stub = read('../dist/catalog/roadmaps/index.html');
  assert.match(stub, /url=\/knowledge\/\?type=roadmap"/);
  assert.ok(stub.includes('"roadmap-saf-agentic-harness":"/knowledge/solutions/saf/agentic-harness/#roadmap-saf-agentic-harness"'));
});

builtTest('the hero of a resource page carries neither a call to action nor a link', () => {
  // Clément Cazaud, 29 November 2026: "in the heroes, no more CTA, no more links". The platform, the solutions and the
  // products: their hero says what the resource is; the sections under it are other resources.
  const routes = [platformOverviewPath, ...platformSolutions.flatMap((solution) => [solutionHref(solution), ...solution.products.map((product) => `${solutionHref(solution)}/${product.slug}`)])];
  for (const route of routes) {
    const hero = elements(mainOf(built(route)), (node) => node.tagName === 'section' && hasClass(node, 'hero'))[0];
    assert.ok(hero, route);
    assert.equal(elements(hero, (node) => node.tagName === 'a' || node.tagName === 'button' || hasClass(node, 'btn')).length, 0, route);
  }
  // The pages of the other resources as well: the use cases, and the actor types, pain points and values that have a
  // page of their own since the views folded into the Knowledge Catalog (29 November 2026). Their relations are sections.
  const others = [...useCases.map((useCase) => `/knowledge/use-cases/${useCase.slug}/`), ...poesisUsage.actorTypes.map(actorHref), ...poesisUsage.pains.map(painHref), ...usageValues.filter(valueHasPage).map(valueHref)];
  assert.equal(others.length, useCases.length + poesisUsage.actorTypes.length + poesisUsage.pains.length + 19);
  for (const route of others) {
    const hero = elements(mainOf(built(route)), (node) => node.tagName === 'section')[0];
    assert.equal(elements(hero, (node) => node.tagName === 'a' || node.tagName === 'button' || hasClass(node, 'btn')).length, 0, route);
  }
  for (const route of [...poesisUsage.actorTypes.map(actorHref), ...poesisUsage.pains.map(painHref)]) {
    const sections = elements(mainOf(built(route)), (node) => node.tagName === 'section').slice(1);
    assert.ok(sections.length >= 1, route);
    for (const section of sections) assert.ok(elements(section, (node) => node.tagName === 'a' && /^\/(usage|solutions|knowledge)\//.test(attr(node, 'href') ?? '')).length >= 1, route);
  }
});

test('the Discovery asks for a date, which the request says, and offers no calendar file', () => {
  // Clément Cazaud, the night of 2 December 2026: "a form to request an appointment, where the prospect selects a date".
  // The proposal went with a calendar file (.ics) until 4 December 2026: "forget the ICS feature": the date is only a
  // first proposal, and Poesis answers with a meeting invitation, which goes into the visitor's calendar.
  assert.deepEqual([slotTimes[0], slotTimes.at(-1), slotTimes.length], ['09:00', '17:30', 18]);
  const slot = { start: new Date('2026-12-08T09:00:00Z'), zone: 'Europe/Paris', demo: true };
  assert.equal(describeSlot(slot), 'Tuesday, 8 December 2026, 10:00 (Europe/Paris)');
  assert.deepEqual(slotLines(slot, true), ['Proposed date for the discovery call: Tuesday, 8 December 2026, 10:00 (Europe/Paris)', 'First: a demo of SAF, then the call']);
  assert.deepEqual(slotLines(undefined, false), []);
  const script = read('../src/scripts/contact-form.ts');
  assert.ok(script.includes('request.goal = `${lines.join'));
  for (const gone of ['slotIcs', 'text/calendar', 'createObjectURL', 'data-slot-ics']) assert.ok(!script.includes(gone), gone);
  for (const file of ['../src/scripts/contact-brief.ts', '../src/components/ContactForm.astro', '../src/styles/site.css']) assert.doesNotMatch(read(file), /slotIcs|VCALENDAR|data-slot-ics|brief-form__ics|\.ics"/, file);
});

test('the item of the menu the current page is in is underlined in the teal of the site', () => {
  // Clément Cazaud, 3 December 2026: "underline with the secondary colour the menu item the current page is in", the
  // first colour being for him black or white, the text and its ground: the teal (the sky blue of --accent-2 for an
  // hour, "neither the secondary colour of the light theme nor of the dark one"). A line under its word, which the flat
  // skins keep: the shadow under its box, which they remove, did not show.
  const css = read('../src/styles/site.css');
  const rule = css.match(/\n\.nav-links a\[aria-current\],\n\.nav-links a\[aria-current\]:hover \{([^}]*)\}/);
  assert.ok(rule);
  for (const declaration of ['text-decoration: underline;', 'text-decoration-color: var(--accent);', 'text-decoration-thickness: 2px;']) assert.ok(rule[1].includes(declaration), declaration);
  assert.doesNotMatch(css, /\.nav-links a\[aria-current\] \{[^}]*box-shadow/);
});

builtTest('the pages of the agentic transformation are in the menu, under Services, the one a visitor is on underlined', () => {
  // Clément Cazaud, 3 December 2026: "should we add a side menu in Services, as in Docs and Knowledge?", then "yes, build
  // it", a bar of the offers under the trail; the same day, "rather than the menu under the trail, integrate it into the
  // menu item Services ... on hover, the links to the pages open; present them well in it". The bar is gone.
  assert.ok(!existsSync(here('../src/components/OffersBar.astro')));
  assert.doesNotMatch(read('../src/styles/site.css'), /offers-bar/);
  for (const item of siteNavigation[0].children) {
    const document = built(item.href);
    assert.equal(elements(document, (node) => hasAttr(node, 'data-offers-bar')).length, 0, item.href);
    // The item of the menu the page is in is Services, underlined; in its panel, the page itself.
    const nav = first(first(document, 'header'), 'nav');
    assert.deepEqual(elements(nav, (node) => node.tagName === 'a' && attr(node, 'aria-current') && !elements(node, (child) => child.tagName === 'strong').length).map((node) => clean(text(node))), ['Services'], item.href);
    const panel = elements(nav, (node) => hasClass(node, 'nav-group__panel'))[0];
    assert.deepEqual(elements(panel, (node) => attr(node, 'aria-current') === 'page').map((node) => clean(text(first(node, 'strong')))), [item.label], item.href);
  }
  // It opens under the pointer, or from its button, and Escape closes it (WCAG 1.4.13); in the folded menu its pages are
  // always shown, under Services, indented.
  const script = read('../src/components/Nav.astro');
  for (const fragment of ["addEventListener('pointerenter'", "addEventListener('pointerleave'", "event.key !== 'Escape'", "setAttribute('aria-expanded'"]) assert.ok(script.includes(fragment), fragment);
  const css = read('../src/styles/site.css');
  assert.match(css, /\.nav-links \.nav-group__panel a\[aria-current\] strong \{\n  text-decoration: underline;\n  text-decoration-color: var\(--accent\);/);
  assert.match(css, /\.js \.nav-group__panel strong \{\n    margin-left: 1rem;/);
});
