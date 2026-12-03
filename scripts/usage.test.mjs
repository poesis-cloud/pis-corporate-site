/**
 * Usage-model tests.
 *
 * Platform items serve use cases; cases own actors, addressed pains and
 * realized values. These tests cover graph ownership, conservative coverage,
 * static catalog navigation and preservation of public identities.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { poesisPlatform, solutionHref, commitmentStatus, capabilityStatus, affordanceStatus } from '../src/data/poesis-platform.ts';
import {
  poesisUsage,
  validateUsage,
  usageCoverage,
  useCaseStatus,
  useCasesForPain,
  useCasesForValue,
  useCasesForFeature,
  useCasesForItem,
  useCasesForProduct,
  useCasesForSolution,
  usageValues,
  usageFeatures,
  usageCapabilities,
  usageAffordances,
  valueAnchor,
  valueHref,
  valueHasPage,
  valuePageSlug,
  actorHref,
  painHref,
  featureHref,
  capabilityHref,
  affordanceHref,
  valueStatus,
  valueSupports,
  valueEdges,
  platformValues,
  solutionValues,
  productValues,
  featuresForUseCase,
  capabilitiesForUseCase,
  affordancesForUseCase,
  valuesForUseCase,
  painsForUseCase,
  valueCoverage,
  painsForItem,
  valuesForItem,
} from '../src/data/usage.ts';
import { profiles } from '../src/data/profiles.ts';
import { pains, homepagePainGroups } from '../src/data/pains.ts';
import { catalogSnapshot, catalogRelations, platformRelations, relationRules } from '../src/data/catalog.ts';
import { cardTypeLabels } from '../src/data/catalog-card.ts';
import { catalogTypes, catalogPath, catalogHref, filterCatalog, knowledgeTypeOf } from '../src/data/catalog-query.ts';
import { siteNavigation } from '../src/data/site-navigation.ts';
/** The catalog type a link of the Knowledge Catalog narrows to (`?type=`), as the snapshot names it. */
const typeOfHref = (href) => Object.entries(knowledgeTypeOf).find(([, type]) => type === new URL(href, 'https://poesis.cloud').searchParams.get('type'))?.[0];
import { platformOverviewPath } from '../src/data/knowledge.ts';
test('usage is separate from platform and covers its stable identity ledger', () => {
  assert.deepEqual(Object.keys(poesisUsage).sort(), ['actorTypes', 'pains', 'useCases']);
  assert.equal(poesisPlatform.solutions.length, 6);
  assert.doesNotThrow(() => validateUsage());
  const coverage = usageCoverage();
  // 2 December 2026 (Clément Cazaud: the products of SAF aligned with its documentation): the SAF Agentic Organization
  // Manager in place of the Agentic Workspace, three features for three, under a capability of its own; a use case for
  // its run phase, Improve an organization from what its runs show, planned.
  assert.deepEqual(coverage, { features: 72, capabilities: 26, affordances: 6 });
  assert.equal(usageFeatures.length, 72);
  assert.equal(usageCapabilities.length, 26);
  assert.equal(usageAffordances.length, 6);
  assert.equal(usageValues.length, 82);
  assert.equal(poesisUsage.pains.length, 33);
  assert.equal(poesisUsage.actorTypes.length, 26);
  assert.equal(poesisUsage.useCases.length, 120);
  assert.equal(poesisUsage.useCases.filter((useCase) => useCaseStatus(useCase) === 'delivered').length, 26);
  assert.equal(poesisUsage.useCases.filter((useCase) => useCaseStatus(useCase) === 'partial').length, 32);
  assert.equal(poesisUsage.useCases.filter((useCase) => useCaseStatus(useCase) === 'planned').length, 46);
  assert.equal(poesisUsage.useCases.filter((useCase) => useCaseStatus(useCase) === undefined).length, 16);
  assert.equal(valueStatus('value:service-accountability'), undefined);
});

test('constitutive compositions retain distinct function and whole-level use cases', () => {
  // SIM LM has a single GitHub roadmap feature, so its sole capability is the one intended single-feature composition.
  const singleFeatureCapabilities = ['sim/governed-context-grounded-models'];
  for (const entry of usageCapabilities) {
    if (singleFeatureCapabilities.includes(entry.slug)) assert.deepEqual(entry.capability.relations.features, ['lm/gsm-sie-grounded-training'], entry.slug);
    else assert.ok(entry.capability.relations.features.length >= 2, entry.slug);
  }
  for (const entry of usageAffordances) assert.ok(entry.affordance.relations.capabilities.length >= 2, entry.slug);
  for (const [key, entries, member] of [
    ['features', usageFeatures, 'feature'],
    ['capabilities', usageCapabilities, 'capability'],
    ['affordances', usageAffordances, 'affordance'],
  ]) {
    for (const entry of entries) {
      const declared = poesisUsage.useCases.filter((useCase) => useCase[key]?.includes(entry.slug));
      assert.ok(declared.length, entry.slug);
      assert.deepEqual(useCasesForItem(entry[member]), declared, entry.slug);
    }
  }
  for (const [slug, key, reference] of [
    ['review-scoped-appraisal', 'features', 'oip/web-application/it-compliance-evaluation'],
    ['validate-mediated-write', 'features', 'saf/agentic-harness/artifact-validation'],
    ['propose-appraisal-remediation', 'capabilities', 'oip/continuous-it-compliance-evaluation'],
    ['reconcile-code-evidence', 'affordances', 'truth-sourcing'],
    ['deliver-reviewed-artifact', 'affordances', 'generative-delivery'],
  ]) {
    const useCase = poesisUsage.useCases.find((item) => item.slug === slug);
    assert.deepEqual(useCase[key], [reference], slug);
    assert.equal(['features', 'capabilities', 'affordances'].filter((level) => useCase[level]).length, 1, slug);
  }
});

test('every identity is a unique, stable slug', () => {
  for (const records of [poesisUsage.useCases, poesisUsage.pains, poesisUsage.actorTypes, usageValues]) {
    const slugs = records.map((record) => record.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const slug of slugs) assert.equal(typeof slug, 'string');
  }
  for (const record of [...poesisUsage.useCases, ...poesisUsage.pains, ...poesisUsage.actorTypes]) {
    assert.match(record.slug, /^[a-z0-9-]+$/);
    assert.equal('id' in record, false);
  }
  for (const value of usageValues) assert.match(value.slug, /^value:/);
});

test('use cases own exclusive support references and every inverse reference resolves', () => {
  const painSlugs = new Set(poesisUsage.pains.map((pain) => pain.slug));
  const valueSlugs = new Set(usageValues.map((value) => value.slug));
  const items = [
    ...usageFeatures.map((entry) => entry.feature),
    ...usageCapabilities.map((entry) => entry.capability),
    ...usageAffordances.map((entry) => entry.affordance),
  ];
  for (const item of items) {
    assert.equal('values' in item, false);
    assert.equal('pains' in item, false);
    assert.equal('useCases' in item, false);
    for (const value of valuesForItem(item)) assert.ok(valueSlugs.has(value.slug));
    for (const pain of painsForItem(item)) assert.ok(painSlugs.has(pain.slug));
    for (const useCase of useCasesForItem(item)) assert.ok(poesisUsage.useCases.includes(useCase), `${item.slug}: ${useCase.slug}`);
  }
  for (const value of usageValues) assert.deepEqual(Object.keys(value).sort(), ['body', 'originalTitle', 'slug', 'title']);
  for (const pain of poesisUsage.pains) assert.deepEqual(Object.keys(pain).sort(), ['cost', 'pain', 'slug', 'tags']);
  for (const useCase of poesisUsage.useCases) {
    const supportKeys = ['features', 'capabilities', 'affordances'].filter((key) => (useCase[key] ?? []).length);
    assert.ok(supportKeys.length <= 1, useCase.slug);
    assert.deepEqual(
      Object.keys(useCase).sort(),
      supportKeys.length ? ['actorTypes', 'addressedPains', supportKeys[0], 'goal', 'name', 'slug', 'values'].sort() : ['actorTypes', 'addressedPains', 'goal', 'name', 'slug', 'values'],
    );
  }
});

test('value ownership preserves placement while support follows constituent use cases', () => {
  assert.equal(platformValues.length, 6);
  assert.equal(usageValues.filter((value) => valueOwnerDepth(value.slug) === 2).length, 16);
  assert.equal(usageValues.filter((value) => valueOwnerDepth(value.slug) === 3).length, 41);
  assert.ok(valueSupports(platformValues[0].slug).some((support) => support.type === 'feature'));
  for (const solution of poesisPlatform.solutions) {
    for (const value of solutionValues(solution.slug)) {
      assert.ok(valueHref(value).startsWith(`/knowledge/solutions/${solution.slug}/#`));
    }
    for (const product of solution.products) {
      for (const value of productValues(solution.slug, product.slug)) {
        assert.ok(valueHref(value).startsWith(`/knowledge/solutions/${solution.slug}/${product.slug}/#`));
      }
    }
  }
  const wrong = structuredClone(usageValues);
  const wrongGraph = structuredClone(poesisUsage);
  for (const useCase of wrongGraph.useCases) useCase.values = useCase.values.map((slug) => slug === wrong[0].slug ? 'value:wrong-owner/00' : slug);
  wrong[0] = { ...wrong[0], slug: 'value:wrong-owner/00' };
  assert.throws(() => validateUsage(wrongGraph, wrong), /Invalid value identity/);
  const mixedCase = structuredClone(usageValues);
  const mixedGraph = structuredClone(poesisUsage);
  for (const useCase of mixedGraph.useCases) useCase.values = useCase.values.map((slug) => slug === mixedCase[0].slug ? 'value:Oip/01' : slug);
  mixedCase[0] = { ...mixedCase[0], slug: 'value:Oip/01' };
  assert.throws(() => validateUsage(mixedGraph, mixedCase), /Invalid value identity/);
});

function valueOwnerDepth(slug) {
  const owner = slug.slice('value:'.length).split('/');
  return owner[0] === 'platform' ? 1 : owner.length;
}

test('validation rejects dangling references but accepts independent usage records', () => {
  const duplicate = structuredClone(poesisUsage);
  duplicate.pains.push(duplicate.pains[0]);
  assert.throws(() => validateUsage(duplicate), /Duplicate/);
  const duplicateValues = structuredClone(usageValues);
  duplicateValues.push(duplicateValues[0]);
  assert.throws(() => validateUsage(poesisUsage, duplicateValues), /Duplicate/);
  const dangling = structuredClone(poesisUsage);
  dangling.useCases[0].actorTypes = ['unknown'];
  assert.throws(() => validateUsage(dangling), /Unknown/);
  const unreachable = structuredClone(poesisUsage);
  unreachable.useCases.push({ slug: 'orphan-case', name: 'Orphan case', goal: 'No platform item serves it.', actorTypes: ['it-architect'], addressedPains: [], values: [] });
  assert.doesNotThrow(() => validateUsage(unreachable));
  assert.equal(useCaseStatus(unreachable.useCases.at(-1)), undefined);
  const independentValue = { slug: 'value:unmapped-test-benefit', originalTitle: 'Service accountability', title: 'Service accountability', body: 'Clear responsibility for service commitments.' };
  assert.doesNotThrow(() => validateUsage(unreachable, [...usageValues, independentValue]));
  assert.equal(valueStatus(independentValue.slug), undefined);
  // A value of no platform, solution or product page has a page of its own (29 November 2026).
  assert.equal(valueHref(independentValue), `/knowledge/values/${valuePageSlug(independentValue)}/`);
  assert.ok(valueHasPage(independentValue));
  const danglingCase = structuredClone(poesisUsage);
  danglingCase.useCases = danglingCase.useCases.filter((useCase) => useCase.slug !== 'read-governance-model');
  assert.throws(() => validateUsage(danglingCase), /Unserved feature: gsm\/specifications\/primitives/);
});

test('derivation preserves declared coverage without fabricating support for independent needs', () => {
  for (const useCase of poesisUsage.useCases) {
    if (useCaseStatus(useCase) === undefined) {
      assert.deepEqual(featuresForUseCase(useCase.slug), []);
      assert.deepEqual(valuesForUseCase(useCase.slug).map((value) => value.slug), useCase.values);
      assert.ok(painsForUseCase(useCase.slug).length, useCase.slug);
    } else {
      assert.ok(featuresForUseCase(useCase.slug).length || capabilitiesForUseCase(useCase.slug).length || affordancesForUseCase(useCase.slug).length, useCase.slug);
    }
    for (const value of valuesForUseCase(useCase.slug)) assert.ok(usageValues.includes(value));
    for (const pain of painsForUseCase(useCase.slug)) assert.ok(poesisUsage.pains.includes(pain));
    assert.deepEqual(
      capabilitiesForUseCase(useCase.slug).map((entry) => entry.slug),
      useCase.capabilities ?? [],
    );
    assert.deepEqual(
      affordancesForUseCase(useCase.slug).map((entry) => entry.slug),
      useCase.affordances ?? [],
    );
  }
  assert.equal(valueEdges.length, new Set(valueEdges.map((edge) => edge.id)).size);
  for (const value of usageValues) {
    assert.deepEqual(useCasesForValue(value.slug).map((useCase) => useCase.slug), poesisUsage.useCases.filter((useCase) => useCase.values.includes(value.slug)).map((useCase) => useCase.slug));
    const states = valueCoverage(value.slug).map((entry) => entry.state);
    assert.equal(valueStatus(value.slug), states.some(Boolean) ? commitmentStatus(states.map((state) => state ?? 'planned')) : undefined);
    if (valueStatus(value.slug) === 'delivered') assert.ok(states.every((state) => state === 'delivered'));
  }
});

test('use case status follows each case direct support level without inferred ancestry', () => {
  for (const useCase of poesisUsage.useCases) {
    const states = (useCase.features ?? []).length
      ? featuresForUseCase(useCase.slug).map((entry) => entry.feature.delivery.state)
      : (useCase.capabilities ?? []).length
        ? capabilitiesForUseCase(useCase.slug).map((entry) => capabilityStatus(entry.solution, entry.capability))
        : (useCase.affordances ?? []).length
          ? affordancesForUseCase(useCase.slug).map((entry) => affordanceStatus(entry.affordance))
          : [];
    assert.equal(useCaseStatus(useCase), states.length ? commitmentStatus(states) : undefined);
  }
  assert.equal(useCaseStatus({ slug: 'read-governance-model' }), 'delivered');
  assert.equal(useCaseStatus({ slug: 'reconcile-code-evidence' }), 'partial');
  assert.equal(useCaseStatus({ slug: 'no-such-case' }), undefined);
  assert.deepEqual(featuresForUseCase('qualify-processor-interchange'), []);
  assert.equal(useCaseStatus({ slug: 'qualify-processor-interchange' }), 'delivered');
  assert.equal(useCaseStatus({ slug: 'agree-domain-typing-contract' }), 'delivered');
});

test('mockup and platform tasks reuse scope with only two distinct new features', () => {
  const additions = [
    'configure-collection-boundaries', 'recover-incomplete-collection', 'review-evidence-refresh',
    'review-operation-privileges', 'restore-identity-synchronization', 'conduct-governance-session',
    'resolve-blocked-change', 'retrieve-decision-basis', 'reuse-review-lens', 'inspect-subject-perspectives',
    'reuse-governance-selection', 'resolve-competing-obligations', 'inspect-vocabulary-coverage',
    'maintain-artifact-bindings', 'preview-artifact-bindings', 'constrain-generated-narrative',
    'operate-recurring-reports', 'investigate-artifact-failure', 'propose-appraisal-remediation',
    'bind-obligations-to-scope', 'assess-invalidated-dependencies', 'agree-evidence-preservation',
    'qualify-rule-revision', 'agree-domain-typing-contract', 'qualify-processor-interchange',
    'approve-agent-mandate', 'qualify-model-routing', 'qualify-host-instructions',
    'reconcile-parallel-agent-outputs', 'assess-application-retirement',
  ];
  const served = new Set([
    'retrieve-decision-basis', 'assess-invalidated-dependencies', 'agree-evidence-preservation',
    'approve-agent-mandate', 'qualify-model-routing', 'qualify-host-instructions', 'qualify-processor-interchange',
    'agree-domain-typing-contract',
  ]);
  const partly = new Set(['review-operation-privileges', 'reconcile-parallel-agent-outputs']);
  for (const slug of additions) {
    const useCase = poesisUsage.useCases.find((item) => item.slug === slug);
    assert.ok(useCase, slug);
    assert.equal(useCaseStatus(useCase), served.has(slug) ? 'delivered' : partly.has(slug) ? 'partial' : 'planned', slug);
    const levels = [featuresForUseCase(slug), capabilitiesForUseCase(slug), affordancesForUseCase(slug)].filter((entries) => entries.length);
    assert.equal(levels.length, 1, slug);
    if ((useCase.features ?? []).length) assert.ok(featuresForUseCase(slug).length, slug);
    if ((useCase.capabilities ?? []).length) assert.ok(capabilitiesForUseCase(slug).length, slug);
    if ((useCase.affordances ?? []).length) assert.ok(affordancesForUseCase(slug).length, slug);
    assert.ok(painsForUseCase(slug).length, slug);
    assert.ok(valuesForUseCase(slug).length, slug);
  }
  for (const slug of ['identity-provider-synchronization', 'governance-review-sessions']) {
    const entry = usageFeatures.find((item) => item.slug === `oip/web-application/${slug}`);
    assert.equal(entry.feature.delivery.state, 'planned');
    assert.equal(entry.feature.milestone.version, '1.x');
    assert.equal(entry.feature.milestone.shipped, undefined);
  }
  assert.equal(usageCapabilities.length, 26);
  assert.equal(usageAffordances.length, 6);
});

test('GitHub roadmap features stay planned, unshipped and served by their own use cases', () => {
  const roadmapFeatures = {
    'oip/web-application/oidc-sso': ['1.1', 'sign-in-with-organization-identity'],
    'sie/definition-manager/graduate-data-quality-conformance': ['1.1', 'correct-nonconformant-draft'],
    'sie/definition-manager/enhanced-dna-model': ['1.2', 'govern-any-primitive-with-obligations'],
    'sie/definition-manager/otel-signals': ['1.3', 'observe-definition-manager-operations'],
    'gsm/specifications/graduate-data-quality-conformance': ['1.1', 'specify-graded-draft-conformance'],
    'sim/lm/gsm-sie-grounded-training': ['1.0', 'compare-grounded-language-models'],
  };
  for (const [slug, [version, useCase]] of Object.entries(roadmapFeatures)) {
    const entry = usageFeatures.find((item) => item.slug === slug);
    assert.ok(entry, slug);
    assert.equal(entry.feature.delivery.state, 'planned', slug);
    assert.equal(entry.feature.milestone.version, version, slug);
    assert.equal(entry.feature.milestone.shipped, undefined, slug);
    assert.deepEqual(useCasesForFeature(slug).map((item) => item.slug), [useCase], slug);
    assert.equal(useCaseStatus({ slug: useCase }), 'planned', useCase);
    assert.ok(painsForUseCase(useCase).length, useCase);
    assert.ok(valuesForUseCase(useCase).length, useCase);
  }
  assert.equal(usageFeatures.find((item) => item.slug === 'sim/lm/gsm-sie-grounded-training').feature.milestone.ga, true);
  const grounded = usageCapabilities.find((item) => item.slug === 'sim/governed-context-grounded-models');
  assert.equal(capabilityStatus(grounded.solution, grounded.capability), 'planned');
  assert.deepEqual(useCasesForItem(grounded.capability).map((item) => item.slug), ['review-grounded-model-evidence']);
  const events = usageFeatures.find((item) => item.slug === 'sie/definition-manager/lifecycle-events-mediation').feature;
  assert.deepEqual(events.milestone, usageFeatures.find((item) => item.slug === 'sie/definition-manager/otel-signals').feature.milestone);
});

test('incident response reaches business processes and owners without claiming causality or platform scope', () => {
  const incident = poesisUsage.useCases.find((useCase) => useCase.slug === 'trace-incident-business-impact');
  assert.ok(incident.actorTypes.includes('it-incident-commander'));
  assert.ok(incident.actorTypes.includes('it-business-process-owner'));
  assert.match(incident.goal, /observed software incident.*deployed components.*service dependencies.*business processes and owners/);
  assert.match(incident.goal, /confirmed disruption, possible exposure and missing evidence/);
  assert.equal(useCaseStatus(incident), undefined);
  assert.deepEqual(painsForUseCase(incident.slug).map((pain) => pain.slug), ['it-incident-business-impact-blindness']);
  assert.deepEqual(valuesForUseCase(incident.slug).map((value) => value.slug), ['value:business-informed-incident-response']);
  assert.equal(valueStatus('value:business-informed-incident-response'), undefined);
  for (const actor of poesisUsage.actorTypes) {
    assert.equal(actor.domainSlug, 'it');
    assert.ok(poesisUsage.useCases.some((useCase) => useCase.actorTypes.includes(actor.slug)), actor.slug);
  }
});

test('lookups stay consistent with the declarations that produced them', () => {
  for (const pain of poesisUsage.pains) {
    assert.deepEqual(useCasesForPain(pain.slug), poesisUsage.useCases.filter((useCase) => painsForUseCase(useCase.slug).includes(pain)));
  }
  assert.deepEqual(useCasesForPain('manual-decision-handoff').map((useCase) => useCase.slug), ['retrieve-decision-basis', 'transfer-service-ownership', 'handover-operational-evidence', 'collect-contributions-on-blackboard']);
  for (const entry of usageFeatures) {
    assert.deepEqual(useCasesForFeature(entry.slug).map((useCase) => useCase.slug), poesisUsage.useCases.filter((useCase) => (useCase.features ?? []).includes(entry.slug)).map((useCase) => useCase.slug));
    assert.deepEqual(useCasesForItem(entry.feature), useCasesForFeature(entry.slug));
  }
  assert.throws(() => useCasesForItem(structuredClone(usageFeatures[0].feature)), /Unknown platform relationship source/);
  assert.deepEqual(useCasesForFeature('no/such/feature'), []);
  for (const solution of poesisPlatform.solutions) {
    const fromProducts = new Set(solution.products.flatMap((product) => useCasesForProduct(solution.slug, product.slug).map((useCase) => useCase.slug)));
    for (const slug of fromProducts) assert.ok(useCasesForSolution(solution.slug).some((useCase) => useCase.slug === slug));
  }
});

test('legacy adapters retain canonical content and identity without an alternate ontology', () => {
  assert.equal(profiles.length, 5);
  for (const profile of profiles) assert.equal(profile, poesisUsage.actorTypes.find((actor) => actor.slug === profile.slug));
  for (const slug of ['it-cto', 'it-architect', 'it-ciso', 'it-platform', 'it-head-of-ai']) {
    assert.equal(poesisUsage.actorTypes.find((actor) => actor.slug === slug)?.kind, 'human');
  }
  assert.ok(poesisUsage.actorTypes.some((actor) => actor.kind === 'system'));
  assert.equal(poesisUsage.actorTypes.filter((actor) => actor.kind === 'system').length, 3);
  for (const actor of poesisUsage.actorTypes) assert.equal('cta' in actor, false);
  for (const pain of pains) {
    const canonical = poesisUsage.pains.find((candidate) => candidate.slug === pain.slug);
    assert.ok(canonical);
    for (const key of ['pain', 'cost']) assert.equal(pain[key], canonical[key]);
    assert.equal('phase' in pain, false);
    assert.equal('phase' in canonical, false);
    assert.deepEqual(pain.tags, canonical.tags);
    assert.equal('addressedBy' in canonical, false);
    assert.equal('remedy' in canonical, false);
    assert.equal('domainSlug' in canonical, false);
    assert.deepEqual(pain.addressedBy.map((ref) => `${ref.solution}/${ref.product}/${ref.feature}`), usageFeatures.filter((entry) => painsForItem(entry.feature).some((candidate) => candidate.slug === pain.slug)).map((entry) => entry.slug));
  }
  assert.equal(pains.length, poesisUsage.pains.length);
  assert.ok(pains.some((pain) => !pain.addressedBy.length));
});

test('use cases validate owned value and pain references while independent records own none', () => {
  for (const references of [['unknown'], [usageValues[0].slug, usageValues[0].slug]]) {
    const graph = structuredClone(poesisUsage);
    graph.useCases[0].values = references;
    assert.throws(() => validateUsage(graph), /Unknown realized value|Duplicate realized value/);
  }
  for (const references of [['unknown'], ['it-tool-silos', 'it-tool-silos']]) {
    const graph = structuredClone(poesisUsage);
    graph.useCases[0].addressedPains = references;
    assert.throws(() => validateUsage(graph), /Unknown addressed pain|Duplicate addressed pain/);
  }
  const supported = poesisUsage.useCases.find((useCase) => useCase.features?.length);
  for (const [references, expected] of [[[], /Empty features support/], [['unknown'], /Unknown features support/], [[supported.features[0], supported.features[0]], /Duplicate features support/]]) {
    const graph = structuredClone(poesisUsage);
    graph.useCases.find((useCase) => useCase.slug === supported.slug).features = references;
    assert.throws(() => validateUsage(graph), expected);
  }
  const mixed = structuredClone(poesisUsage);
  mixed.useCases.find((useCase) => useCase.slug === supported.slug).capabilities = [usageCapabilities[0].slug];
  assert.throws(() => validateUsage(mixed), /Mixed support levels/);
  // A level is constituted by synthesising the level below, so it must carry a use case of its own.
  for (const [level, key, slug] of [['feature', 'features', supported.features[0]], ['capability', 'capabilities', usageCapabilities[0].slug], ['affordance', 'affordances', usageAffordances[0].slug]]) {
    const stripped = structuredClone(poesisUsage);
    for (const useCase of stripped.useCases) if (useCase[key]?.includes(slug)) useCase[key] = useCase[key].filter((reference) => reference !== slug);
    for (const useCase of stripped.useCases) if (useCase[key] && !useCase[key].length) delete useCase[key];
    assert.throws(() => validateUsage(stripped), new RegExp(`Unserved ${level}`));
  }
  const graph = structuredClone(poesisUsage);
  graph.pains.push({ slug: 'independent-test-pain', pain: 'An independent pain', cost: 'Unaddressed cost', tags: ['Test'] });
  assert.doesNotThrow(() => validateUsage(graph));
});

test('composite status cannot hide missing constituent support behind delivered members', () => {
  const value = { slug: 'value:test-composite', originalTitle: 'Test composition', title: 'Test composition', body: 'Test coverage' };
  const delivered = poesisUsage.useCases.find((useCase) => useCase.slug === 'read-governance-model');
  const unsupported = poesisUsage.useCases.find((useCase) => useCase.slug === 'accept-service-baseline');
  usageValues.push(value);
  try {
    delivered.values.push(value.slug);
    unsupported.values.push(value.slug);
    assert.equal(useCaseStatus(delivered), 'delivered');
    assert.equal(useCaseStatus(unsupported), undefined);
    assert.equal(valueStatus(value.slug), 'partial');
    delivered.values.pop();
    assert.equal(valueStatus(value.slug), undefined);
    delivered.values.push(value.slug);
    unsupported.values.pop();
    assert.equal(valueStatus(value.slug), 'delivered');
  } finally {
    delivered.values = delivered.values.filter((slug) => slug !== value.slug);
    unsupported.values = unsupported.values.filter((slug) => slug !== value.slug);
    usageValues.pop();
  }
});

test('catalog navigation exposes only qualified direct relations in the declared order', () => {
  assert.deepEqual(relationRules, {
    affordance: [
      { qualifier: 'Addresses', targets: ['pains'] }, { qualifier: 'Supports', targets: ['values'] }, { qualifier: 'Serves', targets: ['usage'] },
      { qualifier: 'Used by', targets: ['actors'] }, { qualifier: 'Realized by', targets: ['capabilities'] },
    ],
    capability: [
      { qualifier: 'Addresses', targets: ['pains'] }, { qualifier: 'Supports', targets: ['values'] }, { qualifier: 'Serves', targets: ['usage'] },
      { qualifier: 'Used by', targets: ['actors'] }, { qualifier: 'Realized by', targets: ['features'] },
    ],
    feature: [
      { qualifier: 'Addresses', targets: ['pains'] }, { qualifier: 'Supports', targets: ['values'] },
      { qualifier: 'Serves', targets: ['usage'] }, { qualifier: 'Used by', targets: ['actors'] },
    ],
    platform: [{ qualifier: 'Offers', targets: ['affordances'] }, { qualifier: 'Characterized by', targets: ['qualities'] }, { qualifier: 'Composed of', targets: ['solutions'] }],
    solution: [{ qualifier: 'Provides', targets: ['capabilities'] }, { qualifier: 'Characterized by', targets: ['qualities'] }, { qualifier: 'Contains', targets: ['products'] }],
    product: [{ qualifier: 'Implements', targets: ['features'] }, { qualifier: 'Characterized by', targets: ['qualities'] }],
    actor: [{ qualifier: 'Supported by', targets: ['affordances', 'capabilities', 'features'] }, { qualifier: 'Experiences', targets: ['pains'] }, { qualifier: 'Pursues', targets: ['usage'] }],
    pain: [{ qualifier: 'Addressed by', targets: ['affordances', 'capabilities', 'features'] }, { qualifier: 'Experienced by', targets: ['actors'] }, { qualifier: 'Addressed through', targets: ['usage'] }],
    usage: [{ qualifier: 'Supported by', targets: ['affordances', 'capabilities', 'features'] }, { qualifier: 'Addresses', targets: ['pains'] }, { qualifier: 'Realizes', targets: ['values'] }, { qualifier: 'Performed by', targets: ['actors'] }],
    value: [{ qualifier: 'Supported by', targets: ['affordances', 'capabilities', 'features'] }, { qualifier: 'Realized through', targets: ['usage'] }],
    quality: [{ qualifier: 'Borne by', targets: ['solutions', 'products'] }],
  });
  for (const [source, record] of Object.entries(catalogSnapshot.sources).filter(([source]) => !source.startsWith('homepage:'))) {
    const type = source === 'platform' ? 'platform' : source.split(':')[0];
    const rules = relationRules[type];
    const allowed = new Set(rules.flatMap((rule) => rule.targets));
    assert.deepEqual(catalogTypes.filter((target) => record.targets[target].length && !allowed.has(target)), [], `${source}: indirect target`);
    const groups = catalogRelations(source);
    const expected = rules.flatMap((rule) => rule.targets.filter((target) => record.targets[target].length).map((target) => ({ qualifier: rule.qualifier, target })));
    assert.deepEqual(groups.map((group) => ({ qualifier: group.qualifier, target: typeOfHref(group.href) })), expected, source);
    for (const group of groups) {
      const url = new URL(group.href, 'https://poesis.cloud');
      const target = typeOfHref(group.href);
      assert.equal(url.searchParams.get('source'), source);
      assert.equal(group.href, catalogHref(target, source));
      assert.equal(group.previews.length, record.targets[target].length);
      assert.deepEqual(filterCatalog(catalogSnapshot, target, url.searchParams).slugs.slice().sort(), record.targets[target].slice().sort());
    }
  }
  // Every affordance declares its own use case, so it carries the full contract without borrowing from lower levels.
  assert.deepEqual(catalogRelations('affordance:norm-evaluation').map((group) => typeOfHref(group.href)), ['pains', 'values', 'usage', 'actors', 'capabilities']);
  const actorRelations = catalogRelations('actor:it-architect');
  for (const group of actorRelations) {
    assert.deepEqual(group.previews.map((preview) => preview.label).length, catalogSnapshot.sources['actor:it-architect'].targets[typeOfHref(group.href)].length);
    assert.ok(group.previews.every((preview) => !preview.href.includes('?source=')));
  }
  const source = 'capability:sis/automatic-it-truth-sourcing';
  assert.equal(catalogHref('values', source), '/knowledge/?type=value&source=capability%3Asis%2Fautomatic-it-truth-sourcing');
  const capability = usageCapabilities.find((entry) => `capability:${entry.slug}` === source);
  assert.deepEqual(catalogSnapshot.sources[source].targets.features, capability.capability.relations.features.map((reference) => `${capability.solution.slug}/${reference}`));
  for (const feature of catalogSnapshot.sources[source].targets.features) assert.equal(catalogSnapshot.sources[`feature:${feature}`].targets.capabilities.length, 0);
});

test('catalog filters intersect source actor and pain, reject unknowns, and restore from URLs', () => {
  const source = 'feature:oip/web-application/definitions-truth-sourcing-management';
  const query = new URLSearchParams({ source, actor: 'it-platform', pain: 'it-acquisition-blind-spots' });
  const expected = ['configure-collection-boundaries', 'recover-incomplete-collection', 'review-evidence-refresh'];
  assert.deepEqual(filterCatalog(catalogSnapshot, 'usage', query).slugs, expected);
  assert.deepEqual(filterCatalog(catalogSnapshot, 'usage', new URLSearchParams(query.toString())).slugs, expected);
  for (const type of catalogTypes) {
    for (const invalid of ['source=__proto__', 'source=constructor', 'source=feature%3Aunknown', 'source=', 'actor=unknown', 'pain=unknown', `source=${encodeURIComponent(source)}&source=unknown`]) {
      const selection = filterCatalog(catalogSnapshot, type, new URLSearchParams(invalid));
      assert.equal(selection.invalid, true, invalid);
      assert.deepEqual(selection.slugs, []);
    }
    assert.equal(filterCatalog(catalogSnapshot, type, new URLSearchParams()).slugs.length, catalogSnapshot.records[type].length);
  }
  const original = query.toString();
  query.delete('source'); query.delete('actor'); query.delete('pain');
  assert.equal(filterCatalog(catalogSnapshot, 'usage', query).active, false);
  assert.deepEqual(filterCatalog(catalogSnapshot, 'usage', new URLSearchParams(original)).slugs, expected);
});

test('homepage groups retain exactly the six editorial child sets without requiring all pains', () => {
  const expected = [
    ['it-blind-change', 'it-framework-collision', 'it-tool-silos', 'it-governance-lockin', 'it-access-assignment-drift', 'it-fragmented-review-context', 'it-assumed-governance-coverage', 'it-unjustified-evidence-retention'],
    ['it-audit-reconstruction', 'it-handcrafted-deliverables', 'it-unactionable-governance-findings'],
    ['it-ea-drift', 'it-truth-drift', 'it-acquisition-blind-spots', 'it-stale-dependent-eligibility', 'it-unexamined-rule-regressions'],
    ['it-ai-blindness'], ['it-unverified-generated-output', 'it-unqualified-agent-runtime', 'it-conflicting-agent-artifacts'], ['it-ungoverned-change', 'it-ungoverned-agents'],
  ];
  assert.deepEqual(homepagePainGroups.map((group) => group.pains), expected);
  for (const group of homepagePainGroups) assert.deepEqual(filterCatalog(catalogSnapshot, 'pains', new URLSearchParams({ source: `homepage:${group.slug}` })).slugs.sort(), [...group.pains].sort());
  assert.ok(poesisUsage.pains.some((pain) => !homepagePainGroups.some((group) => group.pains.includes(pain.slug))));
});

test('anchors and hrefs keep the published shape', () => {
  assert.equal(valueAnchor({ slug: 'value:platform/analysis-power' }), 'value-platform-analysis-power');
  assert.equal(valueAnchor({ slug: 'value:oip/01' }), 'value-oip-01');
  assert.equal(valueAnchor({ slug: 'value:oip/web-application/01' }), 'value-oip-web-application-01');
  assert.equal(platformOverviewPath, '/knowledge/platform/');
  assert.equal(valueHref({ slug: 'value:platform/analysis-power' }), '/knowledge/platform/#value-platform-analysis-power');
  assert.equal(valueHref({ slug: 'value:oip/01' }), '/knowledge/solutions/oip/#value-oip-01');
  assert.equal(valueHref({ slug: 'value:oip/web-application/01' }), '/knowledge/solutions/oip/web-application/#value-oip-web-application-01');
  for (const solution of poesisPlatform.solutions) assert.equal(solutionHref(solution), `/knowledge/solutions/${solution.slug}/`);
});

test('every catalog entity type is browsable as the Knowledge Catalog narrowed to it', () => {
  // The views of each type folded into the Knowledge Catalog (Clément Cazaud, 29 November 2026): the list of a type is
  // the catalog narrowed to it, and the resources a resource relates to, the catalog narrowed to them.
  for (const type of catalogTypes) {
    assert.equal(catalogPath(type), `/knowledge/?type=${knowledgeTypeOf[type]}`);
    const url = new URL(catalogHref(type, 'test:source'), 'https://poesis.cloud');
    assert.deepEqual([url.pathname, url.searchParams.get('type'), url.searchParams.get('source')], ['/knowledge/', knowledgeTypeOf[type], 'test:source']);
  }
  assert.equal(new Set(Object.values(knowledgeTypeOf)).size, catalogTypes.length);
  // The conversion menu carries no catalog or solution shortcut: Knowledge, the Knowledge Catalog narrowed to SAF, is
  // their single entry (Clément Cazaud, 29 November 2026).
  assert.ok(siteNavigation.some((item) => item.href === '/knowledge/?solution=saf'));
  assert.ok(siteNavigation.every((item) => !item.href.startsWith('/catalog') && !item.href.startsWith('/knowledge/solutions')));
});

test('built Knowledge Catalog lists every resource of the catalog, each once, leading to its page', { skip: process.env.CHECK_BUILT_USAGE !== '1' }, () => {
  const catalog = built('/knowledge');
  const entries = elements(catalog, (node) => attr(node, 'data-kc-entry') !== undefined);
  const hrefs = entries.map((entry) => attr(elements(entry, (node) => node.tagName === 'a')[0], 'href'));
  const count = (type) => entries.filter((entry) => attr(entry, 'data-type') === type).length;
  assert.equal(count('platform'), 1);
  assert.ok(hrefs.includes(platformOverviewPath));
  assert.equal(count('usage'), poesisUsage.useCases.length);
  assert.equal(count('actor'), poesisUsage.actorTypes.length);
  assert.equal(count('pain'), poesisUsage.pains.length);
  assert.equal(count('value'), usageValues.length);
  assert.equal(count('feature'), usageFeatures.length);
  assert.equal(count('capability'), usageCapabilities.length);
  assert.equal(count('affordance'), usageAffordances.length);
  assert.equal(count('solution'), poesisPlatform.solutions.length);
  for (const solution of poesisPlatform.solutions) {
    assert.equal(hrefs.filter((href) => href === solutionHref(solution)).length, 1, solution.slug);
    for (const product of solution.products) assert.equal(hrefs.filter((href) => href === `${solutionHref(solution)}/${product.slug}`).length, 1, product.slug);
  }
  // Every entry leads to a page of the site, or to a place on one.
  for (const href of new Set(hrefs)) {
    const target = new URL(href, 'https://poesis.cloud');
    const destination = built(target.pathname);
    if (target.hash) assert.ok(elements(destination, (node) => attr(node, 'id') === decodeURIComponent(target.hash.slice(1))).length, href);
  }
});

test('workspace SEO retains registered platform-linked tasks and all usage titles stay distinct', { skip: process.env.CHECK_WORKSPACE_PORTFOLIO !== '1' }, () => {
  const seo = readFileSync(new URL('../../strategy/seo.md', import.meta.url), 'utf8');
  const section = seo.split('## Usage Page Keyword Ownership (2026-09-15)')[1].split('\n## ')[0];
  const coveredCases = poesisUsage.useCases.filter((useCase) => useCaseStatus(useCase) !== undefined);
  for (const useCase of coveredCases) assert.ok(section.includes(`| \`/knowledge/use-cases/${useCase.slug}\` | ${useCase.name} |`), useCase.slug);
  assert.equal((section.match(/\| `\/usage/g) ?? []).length, coveredCases.length + 1);
  assert.equal(new Set(poesisUsage.useCases.map((useCase) => useCase.name.toLowerCase())).size, poesisUsage.useCases.length);
});

const attr = (node, name) => node?.attrs?.find((attribute) => attribute.name === name)?.value;
const elements = (node, predicate) => [...(predicate(node) ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => elements(child, predicate))];
const text = (node) => (node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join(''));
const documents = new Map();
const built = (pathname) => {
  const path = pathname.replace(/\/$/, '') || '';
  if (!documents.has(path)) documents.set(path, parse(readFileSync(new URL(`../dist${path}/index.html`, import.meta.url), 'utf8')));
  return documents.get(path);
};

test('built relations of the catalog match the snapshot, and compact platform footers lead to them', { skip: process.env.CHECK_BUILT_USAGE !== '1' }, () => {
  // The relations the Knowledge Catalog reads for a query with a source (29 November 2026: the views, which embedded
  // the snapshot, folded into the catalog).
  const relations = JSON.parse(readFileSync(new URL('../dist/knowledge/relations.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(relations.sources).sort(), Object.keys(catalogSnapshot.sources).sort());
  for (const [key, source] of Object.entries(catalogSnapshot.sources)) {
    assert.equal(relations.sources[key].label, source.label, key);
    assert.deepEqual(relations.sources[key].ids, catalogTypes.flatMap((type) => source.targets[type].map((slug) => `${knowledgeTypeOf[type]}:${slug}`)), key);
  }
  // Every id a relation reaches is an entry of the catalog.
  const ids = new Set(elements(built('/knowledge'), (node) => attr(node, 'data-kc-entry') !== undefined).map((node) => attr(node, 'data-id')));
  for (const source of Object.values(relations.sources)) for (const id of source.ids) assert.ok(ids.has(id), id);
  for (const [entries, itemKey] of [[usageFeatures, 'feature'], [usageCapabilities, 'capability'], [usageAffordances, 'affordance']]) {
    for (const entry of entries) {
      const source = `${itemKey}:${entry.slug}`;
      const expected = platformRelations(entry[itemKey]);
      const ownerPath = itemKey === 'affordance' ? platformOverviewPath : itemKey === 'feature' ? `${solutionHref(entry.solution)}/${entry.product.slug}` : solutionHref(entry.solution);
      const ownerAnchor = itemKey === 'affordance' ? `affordance-${entry.slug}` : entry[itemKey].slug;
      const card = elements(built(ownerPath), (node) => attr(node, 'id') === ownerAnchor)[0];
      assert.ok(card, source);
      const footer = elements(card, (node) => attr(node, 'class')?.split(' ').includes('relation-previews'))[0];
      assert.ok(footer, source);
      const disclosures = elements(footer, (node) => node.tagName === 'details');
      assert.equal(disclosures.length, expected.length, `${source}: one disclosure per relation type`);
      assert.ok(disclosures.every((details) => attr(details, 'open') === undefined), `${source}: closed by default`);
      for (const [index, details] of disclosures.entries()) {
        const summaries = elements(details, (node) => node.tagName === 'summary');
        assert.equal(summaries.length, 1, `${source}: native summary`);
        assert.equal(elements(summaries[0], (node) => node.tagName === 'a' || node.tagName === 'button').length, 0, `${source}: summary has no controls`);
        assert.match(text(summaries[0]), new RegExp(`${expected[index].qualifier} ${expected[index].label}\\(${expected[index].previews.length}\\)`));
        const itemLinks = elements(details, (node) => node.tagName === 'a' && attr(node, 'class') !== 'relation-preview__all');
        assert.deepEqual(itemLinks.map((node) => attr(node, 'href')), expected[index].previews.map((preview) => preview.href), `${source}: canonical preview links`);
        assert.ok(itemLinks.every((node) => attr(node, 'class')?.includes('is-planned') || attr(node, 'class') === undefined), `${source}: status classes remain optional`);
        const all = elements(details, (node) => node.tagName === 'a' && attr(node, 'class') === 'relation-preview__all');
        assert.deepEqual(all.map((node) => attr(node, 'href')), [expected[index].href], `${source}: the Knowledge Catalog narrowed to them`);
        assert.ok(attr(elements(details, (node) => attr(node, 'class') === 'relation-preview__items')[0], 'class'), `${source}: wrapping hook`);
      }
    }
  }
});

test('built catalog cards keep only type and status in their heads and expose thematic tags', { skip: process.env.CHECK_BUILT_USAGE !== '1' }, () => {
  // The cards are on the pages of the resources that hold them since the views folded into the Knowledge Catalog
  // (29 November 2026): the platform, the solutions, the products and the use cases.
  const routes = [
    platformOverviewPath,
    ...poesisPlatform.solutions.flatMap((solution) => [solutionHref(solution), ...solution.products.map((product) => `${solutionHref(solution)}/${product.slug}`)]),
    ...poesisUsage.useCases.map((useCase) => `/knowledge/use-cases/${useCase.slug}/`),
  ];
  const tagged = new Set(['actor', 'pain', 'usage', 'value', 'feature', 'capability', 'affordance', 'quality']);
  const labels = new Map(Object.entries(cardTypeLabels).map(([type, label]) => [label, type]));
  const tagsOf = new Map();
  for (const route of routes) {
    for (const card of elements(built(route), (node) => attr(node, 'data-catalog-slug'))) {
      const head = elements(card, (node) => attr(node, 'class')?.endsWith('__head'))[0];
      const step = text(elements(head, (node) => attr(node, 'class')?.endsWith('__step'))[0]).trim();
      const type = labels.get(step);
      assert.ok(type, `${route}: head contains the type only (${step})`);
      assert.equal(elements(head, (node) => attr(node, 'class')?.split(' ').includes('delivery-status')).length, 1, `${route}: one status`);
      if (!tagged.has(type)) continue;
      const tags = elements(card, (node) => attr(node, 'class') === 'catalog-tags')[0];
      if (!tags) continue;
      const tagLabels = elements(tags, (node) => node.tagName === 'li').map(text).map((label) => label.trim());
      assert.ok(tagLabels.length, `${route}: nonempty metadata tags`);
      assert.ok(tagLabels.every((label) => !/^\d+(?:\/\d+)?\s+(?:actor types?|pains?|values?|constituent use cases?|features?|capabilities|products|qualities|with platform support)/i.test(label)), `${route}: no relationship counts in tags`);
      assert.ok(tagLabels.every((label) => !/^(?:Current v|Cross-solution|Feature-level support|Capability-level support|Affordance-level support|Support unregistered|By agreement|Planned$|implementation$|specification$|content$)/i.test(label)), `${route}: tags are thematic`);
      // Every catalog item is IT, so the domain name is a filler rather than a theme.
      assert.ok(tagLabels.every((label) => !/^(?:IT|Poesis|General|Other)$/i.test(label)), `${route}: tags discriminate beyond the domain`);
      const directTags = card.childNodes.indexOf(tags);
      const footer = card.childNodes.find((node) => attr(node, 'class')?.split(' ').includes('relation-previews'));
      if (footer) assert.ok(directTags < card.childNodes.indexOf(footer), `${route}: tags precede relation footer`);
      tagsOf.set(type, [...(tagsOf.get(type) ?? []), ...tagLabels]);
    }
  }
  // Every type of card shows, and no type shares one theme across all its cards.
  for (const type of tagged) {
    assert.ok(tagsOf.has(type), `${type}: cards on the pages of the resources`);
    assert.ok(new Set(tagsOf.get(type)).size > 1, `${type}: a whole type cannot share one theme`);
  }
});

test('built pilot page describes a first pilot, and the former builder address leads to it', { skip: process.env.CHECK_BUILT_USAGE !== '1' }, () => {
  // The brief builder was deleted with the services (Clément Cazaud, 29 November 2026).
  const orientation = built('/agentic-transformation/pilot');
  assert.equal(elements(orientation, (node) => node.tagName === 'h1').length, 1);
  assert.equal(elements(orientation, (node) => attr(node, 'id') === 'pilot-builder').length, 0);
  // No former address of a service (/services/ and the like): the page leads to the agentic transformation, its stages
  // and the offers of Poesis at each (2 December 2026).
  assert.equal(elements(orientation, (node) => /^\/services(\/|$)/.test(attr(node, 'href') ?? '')).length, 0);
  assert.ok(elements(orientation, (node) => attr(node, 'href') === '/agentic-transformation/').length);
  assert.ok(elements(orientation, (node) => attr(node, 'href') === '/contact/').length);
  // /services/pilot, never published, forwards no more (3 December 2026).
  assert.ok(!existsSync(new URL('../dist/services/pilot/index.html', import.meta.url)));
  // The former page of the pilot is out of the sitemap: it only forwards (2 December 2026).
  assert.ok(!readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8').includes('<loc>https://poesis.cloud/pilot/</loc>'));
  const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
  assert.ok(sitemap.includes('/agentic-transformation/pilot/</loc>'));
  assert.deepEqual([...sitemap.matchAll(/<loc>https:\/\/poesis\.cloud(\/services[^<]*)<\/loc>/g)].map((match) => match[1]), []);
  assert.ok(sitemap.includes('<loc>https://poesis.cloud/agentic-transformation/</loc>'));
});

test('built usage pages retain identity, derived badges, contextual links and SEO title identity', { skip: process.env.CHECK_BUILT_USAGE !== '1' }, () => {
  // The use cases, in the Knowledge Catalog: each its entry, its status, leading to its page (29 November 2026: the view
  // of the use cases folded into the catalog).
  const catalog = built('/knowledge');
  const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
  const entry = (id) => elements(catalog, (node) => attr(node, 'data-id') === id)[0];
  assert.equal(elements(catalog, (node) => attr(node, 'data-type') === 'usage').length, poesisUsage.useCases.length);
  for (const useCase of poesisUsage.useCases) {
    const item = entry(`usage:${useCase.slug}`);
    assert.ok(elements(item, (node) => attr(node, 'href') === `/knowledge/use-cases/${useCase.slug}/`).length, useCase.slug);
    assert.equal(attr(item, 'data-status'), useCaseStatus(useCase) ?? 'planned');
    assert.ok(sitemap.includes(`/knowledge/use-cases/${useCase.slug}/</loc>`), `sitemap ${useCase.slug}`);
  }
  // The actor types and the pain points have a page of their own, offered to search engines.
  for (const actor of poesisUsage.actorTypes) {
    assert.equal(text(elements(built(actorHref(actor)), (node) => node.tagName === 'h1')[0]), actor.name, actor.slug);
    assert.ok(sitemap.includes(`${actorHref(actor)}/</loc>`), `sitemap ${actor.slug}`);
  }
  for (const pain of poesisUsage.pains) assert.equal(text(elements(built(painHref(pain)), (node) => node.tagName === 'h1')[0]), pain.pain, pain.slug);
  // A value is on the page that bears it, or on a page of its own; its status is said where it is.
  for (const value of usageValues) {
    assert.equal(attr(entry(`value:${value.slug}`), 'data-status'), valueStatus(value.slug) ?? 'planned', value.slug);
    if (!valueHasPage(value)) continue;
    const page = built(valueHref(value));
    assert.equal(text(elements(page, (node) => node.tagName === 'h1')[0]), value.title, value.slug);
    assert.equal(attr(elements(page, (node) => attr(node, 'data-delivery-status'))[0], 'data-delivery-status'), valueStatus(value.slug) ?? 'planned', value.slug);
    // Old links to its card in the view of the values land on it.
    assert.equal(elements(page, (node) => attr(node, 'id') === valueAnchor(value)).length, 1, value.slug);
  }
  for (const useCase of poesisUsage.useCases) {
    const document = built(`/knowledge/use-cases/${useCase.slug}/`);
    const heading = elements(document, (node) => node.tagName === 'h1');
    assert.equal(heading.length, 1);
    assert.equal(text(heading[0]), useCase.name);
    if (useCaseStatus(useCase) === undefined) {
      assert.match(text(document), /No platform coverage declared/);
      assert.equal(elements(document, (node) => attr(node, 'data-usage-value')).length, valuesForUseCase(useCase.slug).length);
    }
    assert.ok(text(elements(document, (node) => node.tagName === 'title')[0]).startsWith(useCase.name));
    assert.ok(elements(document, (node) => node.tagName === 'h2' && text(node) === 'Pain points').length);
    for (const entry of featuresForUseCase(useCase.slug)) assert.ok(elements(document, (node) => attr(node, 'data-usage-feature') === entry.slug).length, `${useCase.slug}: ${entry.slug}`);
    for (const entry of capabilitiesForUseCase(useCase.slug)) assert.ok(elements(document, (node) => attr(node, 'data-usage-capability') === entry.slug).length, `${useCase.slug}: ${entry.slug}`);
    for (const entry of affordancesForUseCase(useCase.slug)) assert.ok(elements(document, (node) => attr(node, 'data-usage-affordance') === entry.slug).length, `${useCase.slug}: ${entry.slug}`);
    for (const value of valuesForUseCase(useCase.slug)) {
      const item = elements(document, (node) => attr(node, 'data-usage-value') === value.slug)[0];
      assert.ok(item, `${useCase.slug}: ${value.slug}`);
      assert.equal(attr(elements(item, (node) => attr(node, 'data-delivery-status'))[0], 'data-delivery-status'), valueStatus(value.slug) ?? 'planned');
    }
    for (const pain of painsForUseCase(useCase.slug)) assert.ok(elements(document, (node) => attr(node, 'data-usage-pain') === pain.slug).length, `${useCase.slug}: ${pain.slug}`);
    for (const link of elements(document, (node) => node.tagName === 'a')) {
      const href = attr(link, 'href');
      if (!href || (!href.startsWith('/') && !href.startsWith('#'))) continue;
      const target = new URL(href, `https://poesis.cloud/knowledge/use-cases/${useCase.slug}`);
      if (!(target.pathname === '/' || target.pathname === platformOverviewPath || target.pathname.startsWith('/knowledge/') || target.pathname.startsWith('/usage') || target.pathname.startsWith('/knowledge/solutions'))) continue;
      const destination = built(target.pathname);
      if (target.hash) assert.ok(elements(destination, (node) => attr(node, 'id') === decodeURIComponent(target.hash.slice(1))).length, `${useCase.slug}: ${href}`);
    }
  }
  // Features, capabilities and affordances, on the pages that hold them.
  for (const [items, href, state] of [
    [usageFeatures, featureHref, (item) => item.feature.delivery.state],
    [usageCapabilities, capabilityHref, (item) => capabilityStatus(item.solution, item.capability)],
    [usageAffordances, affordanceHref, (item) => affordanceStatus(item.affordance)],
  ]) {
    for (const item of items) {
      const target = new URL(href(item), 'https://poesis.cloud');
      const found = elements(built(target.pathname), (node) => attr(node, 'id') === decodeURIComponent(target.hash.slice(1)));
      assert.equal(found.length, 1, href(item));
      // The published badge is derived from what proves the item, so it can never claim more than its parts.
      assert.equal(attr(elements(found[0], (node) => attr(node, 'data-delivery-status'))[0], 'data-delivery-status'), commitmentStatus([state(item)]), href(item));
    }
  }
  const homepage = built(platformOverviewPath);
  // The groups of pain points, and their THINK/BUILD/RUN diagrams, moved from the platform overview into a research
  // note of their own, "The THINK bottleneck" (Clément Cazaud, 29 November 2026); each still leads to its pain points.
  const thinkNote = built('/insights/the-think-bottleneck/');
  assert.equal(elements(thinkNote, (node) => attr(node, 'class')?.includes('think-phase__subpains')).length, 0);
  for (const group of homepagePainGroups) {
    const links = elements(thinkNote, (node) => attr(node, 'href') === catalogHref('pains', `homepage:${group.slug}`));
    assert.equal(links.length, 1);
    assert.equal(text(links[0]), group.lead);
  }
  for (const profile of profiles) assert.equal(elements(built(actorHref(profile)), (node) => node.tagName === 'h1').length, 1, `actor ${profile.slug}`);
  // The platform overview keeps actor types as the usage filter rather than a separate section.
  const usageHeading = elements(homepage, (node) => node.tagName === 'h3' && attr(node, 'id') === 'usage-actor-heading')[0];
  assert.equal(text(usageHeading), 'Who is it for');
  const usageSelect = elements(homepage, (node) => node.tagName === 'select' && attr(node, 'id') === 'usage-actor')[0];
  assert.equal(attr(usageSelect, 'aria-labelledby'), 'usage-actor-heading');
  assert.equal(elements(homepage, (node) => node.tagName === 'label' && attr(node, 'for') === 'usage-actor').length, 0);
  const styles = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(styles, /@media \(max-width: 960px\)[\s\S]*?\.home-hero \.hero-promise\s*\{\s*grid-row: 5;[\s\S]*?\.home-hero \.hero-cta\s*\{\s*grid-row: 6;/);
  // The options of that filter, not of the page: the control that chooses a design on the preview is a select too.
  const options = elements(usageSelect, (node) => node.tagName === 'option' && attr(node, 'value') !== undefined);
  assert.equal(options.length, poesisUsage.actorTypes.length + 1);
  for (const option of options) assert.ok(attr(option, 'value') === '' || poesisUsage.actorTypes.some((actor) => actor.slug === attr(option, 'value')));
  for (const solution of poesisPlatform.solutions) {
    // A solution without use cases would have no usage section to render.
    if (useCasesForSolution(solution.slug).length) assert.ok(elements(built(solutionHref(solution)), (node) => attr(node, 'data-usage-case')).length, solution.slug);
    for (const product of solution.products) {
      const document = built(`${solutionHref(solution)}/${product.slug}`);
      for (const feature of product.features) {
        const section = elements(document, (node) => attr(node, 'id') === feature.slug)[0];
        assert.ok(elements(section, (node) => node.tagName === 'a' && attr(node, 'href') === catalogHref('usage', `feature:${solution.slug}/${product.slug}/${feature.slug}`)).length, `${product.slug}/${feature.slug}`);
      }
    }
  }
});
