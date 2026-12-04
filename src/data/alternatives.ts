/**
 * Poesis alternative/comparison pages — one entry per named competitor, rendered at
 * /it/alternatives/{slug}/. Claims are category-level (how the tool class approaches the
 * problem), never feature-by-feature assertions about the competitor's product. Each page
 * claims one "X alternative" keyword in strategy/seo.md — update the register in the same change.
 *
 * The Poesis side says the target of the roadmaps as done (Clément Cazaud, 4 December 2026: "act as if it were done",
 * then "yes, everywhere"; see target.ts). What stays true in the target stays said: no legal conclusion or legal
 * coverage, no causal simulation, no automatic compliance, no affiliation with the vendors.
 */

export interface CompareRow {
    dimension: string;
    them: string;
    poesis: string;
}

export interface Alternative {
    slug: string;
    name: string;
    trademarkNote: string;
    category: string;
    keyword: string;
    title: string;
    description: string;
    h1: string;
    lead: string;
    strengths: string;
    differenceIntro: string;
    themLabel: string;
    rows: CompareRow[];
    whenThem: string;
    whenPoesis: string;
    /** When set, the page closes on an integrate-rather-than-compete callout. */
    integrationNote?: string;
}

export const alternatives: Alternative[] = [
    {
        slug: 'leanix',
        name: 'LeanIX',
        trademarkNote:
            'LeanIX is a trademark of LeanIX GmbH (an SAP company). Poesis is not affiliated with, endorsed by, or sponsored by LeanIX or SAP.',
        category: 'enterprise architecture management',
        keyword: 'LeanIX alternative',
        title: 'LeanIX Alternative — IT Governance Platform',
        description:
            'Considering a LeanIX alternative? Compare your EA requirements with Poesis: governed definitions, with sourcing, appraisal and analysis.',
        h1: 'LeanIX Alternative — IT Governance Platform',
        lead:
            'Evaluate an established EA offering against your requirements and against Poesis. OIP inventories, sources, appraises and simulates your estate from inspectable, governed definitions.',
        strengths:
            'The EA-repository category — of which LeanIX is a leading example — excels at giving architects a curated inventory, portfolio reports, and a shared vocabulary for application landscapes. If your need is an architect-maintained catalog with strong reporting, the category serves it well.',
        differenceIntro:
            'Poesis works from explicit typed intent and evidence-linked definitions. The comparison dimensions below are evaluation questions, not verified limitations of any current vendor edition.',
        themLabel: 'EA repository approach',
        rows: [
            {
                dimension: 'Source of truth',
                them: 'Inventory recorded and maintained by architects (surveys, imports, curation)',
                poesis: 'Direct authoring or reviewed repository sourcing; code and configuration are kept apart from deployed observations',
            },
            {
                dimension: 'Drift',
                them: 'Verify discovery, freshness and reconciliation coverage for the selected edition and integrations',
                poesis: 'Correspondence checks with deployment identity, freshness, observation coverage and unknown states made explicit',
            },
            {
                dimension: 'Obligations',
                them: 'Standards and policies referenced as documents alongside the model',
                poesis: 'Typed Directives and Norms bound to the definitions they govern, with complete Norm verdicts on supplied instances',
            },
            {
                dimension: 'Impact of change',
                them: 'Read from diagrams and dependency views',
                poesis: 'Bounded impact analysis; reachability is not causal simulation',
            },
            {
                dimension: 'AI-readiness',
                them: 'Verify current APIs, context interfaces and authorization contracts',
                poesis: 'Typed definitions, served to copilots and agents as authorized, read-only context',
            },
        ],
        whenThem:
            'If you want a curated, architect-owned application portfolio with mature reporting and a large ecosystem, the established EA category is a safe choice.',
        whenPoesis:
            'Consider a bounded pilot when explicit intent, provenance and typed context are what you need, with capacity to integrate the workflows and measure results.',
        integrationNote:
            'An EA repository can be a curated input, through a connector with identity mapping, authorization and a review contract.',
    },
    {
        slug: 'vanta',
        name: 'Vanta',
        trademarkNote:
            'Vanta is a trademark of Vanta Inc. Poesis is not affiliated with, endorsed by, or sponsored by Vanta.',
        category: 'compliance automation',
        keyword: 'Vanta alternative',
        title: 'Vanta Alternative — Continuous Compliance From the Model',
        description:
            'Considering a Vanta alternative? Evaluate compliance requirements against Poesis obligation content and evidence-linked appraisal.',
        h1: 'Vanta Alternative — Continuous Compliance From the Model',
        lead:
            'Poesis appraises compliance continuously, from obligations defined in the model and the evidence linked to them. It is not a legal assurance: applicability and acceptance stay with your people.',
        strengths:
            'The compliance-automation category — of which Vanta is a leading example — excels at streamlining certification audits: integrations that collect evidence, prebuilt control frameworks, and auditor workflows. For getting to a SOC 2 or ISO 27001 attestation fast, the category serves that intent well.',
        differenceIntro:
            'Compare obligation applicability, evidence lineage and unknown-state handling. Vendor capabilities require current, edition-specific verification.',
        themLabel: 'Compliance-automation approach',
        rows: [
            {
                dimension: 'Unit of compliance',
                them: 'A control on a checklist, with evidence attached',
                poesis: 'Norm evaluation of identified inputs; no legal conclusion beyond the evaluated contract',
            },
            {
                dimension: 'Coverage model',
                them: 'Prebuilt certification frameworks (SOC 2, ISO 27001, …)',
                poesis: 'GDPR, NIS2 and DORA templates and ISO quality vocabulary, with integrated appraisal',
            },
            {
                dimension: 'Relation to the estate',
                them: 'Integrations sample evidence from tools',
                poesis: 'Provenance-linked findings; observed state is joined to definitions explicitly',
            },
            {
                dimension: 'Between audits',
                them: 'Monitors control status for the next attestation',
                poesis: 'Continuous appraisal with coverage, delay and unavailable evidence visible',
            },
            {
                dimension: 'Beyond compliance',
                them: 'Purpose-built for certification',
                poesis: 'The same definitions serve architecture, analysis, generation and AI context',
            },
        ],
        whenThem:
            'If your goal is a fast, well-supported path to a specific attestation, the compliance-automation category is purpose-built for it.',
        whenPoesis:
            'Consider a scoped pilot when evidence-linked definitions are the target: Poesis appraises continuously, and the attestation stays with your auditors.',
    },
    {
        slug: 'backstage',
        name: 'Backstage',
        trademarkNote:
            'Backstage is an open-source project created by Spotify and hosted by the CNCF. Poesis is not affiliated with, endorsed by, or sponsored by Spotify or the CNCF.',
        category: 'internal developer portal',
        keyword: 'Backstage alternative',
        title: 'Backstage Alternative — Governed Definitions, Not Just a Catalog',
        description:
            'Considering a Backstage alternative — or a governance layer above it? Compare the developer-portal catalog with Poesis: typed, governed definitions with lifecycle, obligations, and verdicts.',
        h1: 'Backstage Alternative — Governed Definitions, Not Just a Catalog',
        lead:
            'Poesis brings explicit definitions and obligation contracts alongside developer portals, with lifecycle controls, sourcing, complete verdicts and portal integrations.',
        strengths:
            'The developer-portal category — of which Backstage is the reference open-source example — excels at developer experience: a searchable service catalog, scaffolding templates, and plugin-based tooling integration. As a developer home page, the category serves that intent well.',
        differenceIntro:
            'Compare the contracts required by your portal and governance tasks. Plugins and local extensions vary; this is not evidence that Backstage cannot support a particular governance requirement.',
        themLabel: 'Developer-portal approach',
        rows: [
            {
                dimension: 'Catalog entry',
                them: 'Metadata registered per service, maintained by teams',
                poesis: 'Typed authoring and reviewed sourcing with scoped evidence and uncertainty',
            },
            {
                dimension: 'Governance',
                them: 'Conventions and scorecards layered on top',
                poesis: 'Directive/Norm vocabulary, lifecycle controls, complete verdicts and authority integration',
            },
            {
                dimension: 'Audience',
                them: 'Developers navigating the platform',
                poesis: 'Shared context for IT and AI tasks, with end-to-end workflows',
            },
            {
                dimension: 'Compliance',
                them: 'Verify installed plugins, integrations and evidence contracts',
                poesis: 'Appraisal against the applicable obligations, not automatic regulatory compliance',
            },
            {
                dimension: 'Coexistence',
                them: '—',
                poesis: 'A portal catalog can serve as a knowledge source feeding the governed model',
            },
        ],
        whenThem:
            'If you need a developer home page — catalog, templates, docs — the developer-portal category is the right tool, and it can feed Poesis.',
        whenPoesis:
            'Consider Poesis for a bounded definition-governance pilot, with continuous appraisal and authorized AI context.',
        integrationNote:
            'A portal catalogue can supply candidate context, and templates can consume accepted definitions, through connectors with pinning and authority boundaries.',
    },
    {
        slug: 'servicenow',
        name: 'ServiceNow',
        trademarkNote:
            'ServiceNow is a trademark of ServiceNow, Inc. Poesis is not affiliated with, endorsed by, or sponsored by ServiceNow.',
        category: 'ITSM / CMDB platform',
        keyword: 'ServiceNow CMDB alternative',
        title: 'ServiceNow CMDB Alternative — Governed Definitions, Not Configuration Items',
        description:
            'Looking at ServiceNow CMDB alternatives? Compare your record and evidence requirements with Poesis governed definitions and its integration routes.',
        h1: 'ServiceNow CMDB Alternative — Governed Definitions, Not Configuration Items',
        lead:
            'Poesis brings typed definitions and explicit obligations beside ITSM workflows, with integrations and complete verdicts. It does not replace incident, change or configuration management.',
        strengths:
            'The ITSM category — of which ServiceNow is the leading example — excels at operational workflow at enterprise scale: incident, change, and request management with a CMDB at the center and a vast integration ecosystem. For running IT operations processes, the category is the established choice.',
        differenceIntro:
            'Evaluate record identity, provenance, obligation binding and workflow authority. Current ServiceNow editions and integrations require independent verification; no categorical limitation is inferred from a product label.',
        themLabel: 'ITSM / CMDB approach',
        rows: [
            {
                dimension: 'Unit of record',
                them: 'A configuration item — discovered or registered, described for workflow routing',
                poesis: 'A typed, governed definition with identity, lifecycle, and ownership',
            },
            {
                dimension: 'How truth arrives',
                them: 'Verify discovery and registration freshness for your configured sources',
                poesis: 'Reviewed sourcing; source state and deployed observations stay distinct',
            },
            {
                dimension: 'Obligations',
                them: 'Policies encoded in workflow rules and approval chains',
                poesis: 'Obligation vocabulary bound to definitions, with complete verdicts',
            },
            {
                dimension: 'Change',
                them: 'CAB workflows and approval gates',
                poesis: 'Bounded impact analysis with explicit assumptions and validation',
            },
            {
                dimension: 'Compliance',
                them: 'GRC modules reporting on declared controls',
                poesis: 'Evidence-linked appraisal; vocabulary availability does not establish legal coverage',
            },
            {
                dimension: 'Coexistence',
                them: '—',
                poesis: 'An integration route with tested identity, authority and synchronization contracts',
            },
        ],
        whenThem:
            'If you need enterprise-scale operational workflows — incidents, changes, requests — the ITSM category is purpose-built for it.',
        whenPoesis:
            'Consider a bounded pilot for explicit intent and evidence-linked context beside existing ITSM, with the integration effort included in the decision.',
        integrationNote:
            'A CMDB can be a curated source, and its workflows can consume accepted definitions.',
    },
];
