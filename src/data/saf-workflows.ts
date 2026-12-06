/**
 * saf-workflows.ts — the workflows of SAF Agentic Organization that the use case replays, as the
 * organization declares them: the layer, the kind (a loop of draft, challenges and revision; a
 * transition; a gate decision), the orchestrator, the owner who drafts or records, the artifact,
 * the experts who challenge it, and the conditions of the first step. What every workflow of a
 * kind declares alike (each step's instructions and skills, the conditions of the challenges and
 * of the revision) is asserted by the script, not written.
 *
 * Generated on 6 December 2026 from saf-agentic-organization (commit c4704f2): not to be edited by
 * hand. Run `node scripts/saf-workflows.mjs` again, so that the use case never shows a step, an
 * expert, a condition or an instruction the organization does not have.
 */
export type WorkflowKind = 'loop' | 'transition' | 'gate' | 'event';

export interface SafWorkflow {
  layer: 'portfolio' | 'solution' | 'art' | 'team';
  kind: WorkflowKind;
  orchestrator: string;
  /** Who drafts (a loop) or records (a transition, a gate decision). */
  owner: string;
  artifact: string;
  /** The experts, one challenge step each, in the order of the workflow. */
  experts: string[];
  /** The postconditions of the first step, besides "owner-is-the-author" (see `authored`). */
  checks: string[];
  /** Whether the workflow re-renders the layer's Kanban, in a last step its orchestrator acts. */
  kanban: boolean;
  /** The preconditions of the first step: what must already be in the workspace before it starts. */
  starts: string[];
  /** Whether the draft and the revision must be authored by the owner ("owner-is-the-author"). */
  authored: boolean;
}

export const safWorkflows: Record<string, SafWorkflow> = {
  'adr-transition': { layer: 'art', kind: 'transition', orchestrator: 'release-train-engineer', owner: 'system-architect', artifact: 'adr', experts: [], checks: ['records-a-legal-move', 'challenged-before-accepted'], kanban: false, starts: [], authored: false },
  'architecture-decision': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'system-architect', artifact: 'adr', experts: ['software-engineer', 'security-expert', 'platform-engineer', 'data-engineer', 'ai-engineer'], checks: [], kanban: false, starts: [], authored: true },
  'art-gate-decision': { layer: 'art', kind: 'gate', orchestrator: 'release-train-engineer', owner: 'release-train-engineer', artifact: 'gate-decision', experts: [], checks: ['accepted-only-if-challenged'], kanban: false, starts: [], authored: false },
  'delivery-pipeline': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'devops-engineer', artifact: 'delivery-pipeline', experts: ['platform-engineer', 'security-expert', 'quality-engineer', 'site-reliability-engineer', 'finops-engineer', 'compliance-officer'], checks: [], kanban: false, starts: [], authored: true },
  'feature-refinement': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'product-manager', artifact: 'feature', experts: ['system-architect', 'software-engineer', 'quality-engineer', 'security-expert', 'ux-designer', 'data-protection-officer'], checks: ['parent-is-approved'], kanban: false, starts: [], authored: true },
  'feature-transition': { layer: 'art', kind: 'transition', orchestrator: 'release-train-engineer', owner: 'product-manager', artifact: 'feature', experts: [], checks: ['records-a-legal-move', 'challenged-before-ready'], kanban: true, starts: [], authored: false },
  'inspect-and-adapt': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'release-train-engineer', artifact: 'event-record', experts: ['agile-coach', 'data-analyst'], checks: [], kanban: false, starts: [], authored: false },
  'nfr-refinement': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'system-architect', artifact: 'nfrs', experts: ['site-reliability-engineer', 'observability-engineer', 'security-expert', 'quality-engineer', 'accessibility-specialist', 'ai-engineer'], checks: [], kanban: false, starts: [], authored: true },
  'pi-planning': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'release-train-engineer', artifact: 'pi-objectives', experts: ['product-manager', 'system-architect', 'software-engineer', 'business-owner'], checks: [], kanban: false, starts: ['a-feature-is-ready'], authored: true },
  'product-roadmap': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'product-manager', artifact: 'product-roadmap', experts: ['system-architect', 'business-owner', 'release-manager'], checks: [], kanban: false, starts: [], authored: true },
  'release-on-demand': { layer: 'art', kind: 'loop', orchestrator: 'release-train-engineer', owner: 'release-manager', artifact: 'release', experts: ['site-reliability-engineer', 'observability-engineer', 'security-expert', 'quality-engineer', 'technical-writer', 'product-marketing-manager'], checks: [], kanban: false, starts: ['a-feature-is-built'], authored: true },
  'release-transition': { layer: 'art', kind: 'transition', orchestrator: 'release-train-engineer', owner: 'release-manager', artifact: 'release', experts: [], checks: ['records-a-legal-move', 'challenged-before-release'], kanban: false, starts: [], authored: false },
  'architecture-vision': { layer: 'portfolio', kind: 'loop', orchestrator: 'value-management-officer', owner: 'enterprise-architect', artifact: 'architecture-vision', experts: ['solution-architect', 'security-expert', 'platform-engineer', 'data-engineer', 'finops-engineer'], checks: [], kanban: false, starts: [], authored: true },
  'epic-enabler-hypothesis': { layer: 'portfolio', kind: 'loop', orchestrator: 'value-management-officer', owner: 'enterprise-architect', artifact: 'epic-enabler', experts: ['solution-architect', 'platform-engineer', 'business-owner', 'finops-engineer', 'data-analyst'], checks: [], kanban: false, starts: [], authored: true },
  'epic-enabler-transition': { layer: 'portfolio', kind: 'transition', orchestrator: 'value-management-officer', owner: 'enterprise-architect', artifact: 'epic-enabler', experts: [], checks: ['records-a-legal-move', 'challenged-before-leaving-the-funnel', 'approved-epic-has-a-go-business-case'], kanban: true, starts: [], authored: false },
  'epic-hypothesis': { layer: 'portfolio', kind: 'loop', orchestrator: 'value-management-officer', owner: 'epic-owner', artifact: 'epic', experts: ['enterprise-architect', 'business-owner', 'data-analyst'], checks: [], kanban: false, starts: [], authored: true },
  'epic-transition': { layer: 'portfolio', kind: 'transition', orchestrator: 'value-management-officer', owner: 'epic-owner', artifact: 'epic', experts: [], checks: ['records-a-legal-move', 'challenged-before-leaving-the-funnel', 'approved-epic-has-a-go-business-case'], kanban: true, starts: [], authored: false },
  'lean-business-case': { layer: 'portfolio', kind: 'loop', orchestrator: 'value-management-officer', owner: 'epic-owner', artifact: 'lean-business-case', experts: ['enterprise-architect', 'financial-controller', 'security-expert', 'data-protection-officer', 'legal-counsel'], checks: ['case-names-an-epic-under-analysis'], kanban: false, starts: ['an-epic-is-under-analysis'], authored: true },
  'portfolio-gate-decision': { layer: 'portfolio', kind: 'gate', orchestrator: 'value-management-officer', owner: 'value-management-officer', artifact: 'gate-decision', experts: [], checks: ['accepted-only-if-challenged'], kanban: false, starts: [], authored: false },
  'strategic-investment-planning': { layer: 'portfolio', kind: 'loop', orchestrator: 'value-management-officer', owner: 'portfolio-manager', artifact: 'lean-budgets', experts: ['financial-controller', 'enterprise-architect', 'business-owner', 'finops-engineer'], checks: [], kanban: false, starts: [], authored: true },
  'strategic-themes': { layer: 'portfolio', kind: 'loop', orchestrator: 'value-management-officer', owner: 'portfolio-manager', artifact: 'strategic-themes', experts: ['enterprise-architect', 'business-owner', 'financial-controller', 'data-analyst'], checks: [], kanban: false, starts: [], authored: true },
  'capability-enabler-refinement': { layer: 'solution', kind: 'loop', orchestrator: 'solution-train-engineer', owner: 'solution-architect', artifact: 'capability-enabler', experts: ['solution-manager', 'systems-engineer', 'security-expert', 'compliance-officer', 'platform-engineer'], checks: ['parent-is-approved'], kanban: false, starts: [], authored: true },
  'capability-enabler-transition': { layer: 'solution', kind: 'transition', orchestrator: 'solution-train-engineer', owner: 'solution-architect', artifact: 'capability-enabler', experts: [], checks: ['records-a-legal-move', 'challenged-before-ready'], kanban: true, starts: [], authored: false },
  'capability-refinement': { layer: 'solution', kind: 'loop', orchestrator: 'solution-train-engineer', owner: 'solution-manager', artifact: 'capability', experts: ['solution-architect', 'systems-engineer', 'security-expert', 'compliance-officer'], checks: ['parent-epic-is-approved'], kanban: false, starts: [], authored: true },
  'capability-transition': { layer: 'solution', kind: 'transition', orchestrator: 'solution-train-engineer', owner: 'solution-manager', artifact: 'capability', experts: [], checks: ['records-a-legal-move', 'challenged-before-ready'], kanban: true, starts: [], authored: false },
  'solution-gate-decision': { layer: 'solution', kind: 'gate', orchestrator: 'solution-train-engineer', owner: 'solution-train-engineer', artifact: 'gate-decision', experts: [], checks: ['accepted-only-if-challenged'], kanban: false, starts: [], authored: false },
  'solution-intent': { layer: 'solution', kind: 'loop', orchestrator: 'solution-train-engineer', owner: 'solution-architect', artifact: 'solution-intent', experts: ['systems-engineer', 'security-expert', 'compliance-officer', 'data-protection-officer', 'site-reliability-engineer'], checks: [], kanban: false, starts: [], authored: true },
  'solution-train-launch': { layer: 'solution', kind: 'loop', orchestrator: 'solution-train-engineer', owner: 'solution-train-engineer', artifact: 'solution-train-canvas', experts: ['agile-coach', 'solution-architect', 'business-analyst'], checks: [], kanban: false, starts: [], authored: true },
  'solution-train-pi-planning': { layer: 'solution', kind: 'loop', orchestrator: 'solution-train-engineer', owner: 'solution-train-engineer', artifact: 'pi-objectives', experts: ['solution-manager', 'solution-architect', 'systems-engineer', 'business-owner'], checks: [], kanban: false, starts: ['a-capability-is-ready'], authored: true },
  'solution-vision': { layer: 'solution', kind: 'loop', orchestrator: 'solution-train-engineer', owner: 'solution-manager', artifact: 'solution-vision', experts: ['solution-architect', 'business-owner', 'ux-designer', 'product-marketing-manager'], checks: [], kanban: false, starts: [], authored: true },
  'supplier-agreement-transition': { layer: 'solution', kind: 'transition', orchestrator: 'solution-train-engineer', owner: 'procurement-manager', artifact: 'supplier-agreement', experts: [], checks: ['records-a-legal-move', 'challenged-before-leaving-draft'], kanban: false, starts: [], authored: false },
  'supplier-engagement': { layer: 'solution', kind: 'loop', orchestrator: 'solution-train-engineer', owner: 'procurement-manager', artifact: 'supplier-agreement', experts: ['legal-counsel', 'security-expert', 'compliance-officer', 'financial-controller', 'solution-architect'], checks: [], kanban: false, starts: [], authored: true },
  'code-change-transition': { layer: 'team', kind: 'transition', orchestrator: 'scrum-master', owner: 'software-engineer', artifact: 'code-change', experts: [], checks: ['records-a-legal-move', 'challenged-before-approval'], kanban: false, starts: [], authored: false },
  'iteration-planning': { layer: 'team', kind: 'loop', orchestrator: 'scrum-master', owner: 'scrum-master', artifact: 'iteration-plan', experts: ['product-owner', 'software-engineer', 'quality-engineer'], checks: [], kanban: false, starts: ['a-story-is-ready'], authored: true },
  'story-implementation': { layer: 'team', kind: 'loop', orchestrator: 'scrum-master', owner: 'software-engineer', artifact: 'code-change', experts: ['quality-engineer', 'security-expert', 'observability-engineer', 'database-administrator', 'accessibility-specialist'], checks: ['change-implements-a-planned-story'], kanban: false, starts: ['a-story-is-ready'], authored: true },
  'story-refinement': { layer: 'team', kind: 'loop', orchestrator: 'scrum-master', owner: 'product-owner', artifact: 'story', experts: ['software-engineer', 'quality-engineer', 'security-expert', 'ux-designer'], checks: ['parent-feature-is-approved'], kanban: false, starts: [], authored: true },
  'story-transition': { layer: 'team', kind: 'transition', orchestrator: 'scrum-master', owner: 'product-owner', artifact: 'story', experts: [], checks: ['records-a-legal-move', 'challenged-before-ready', 'accepted-story-has-no-unmerged-change'], kanban: true, starts: [], authored: false },
  'team-formation': { layer: 'team', kind: 'loop', orchestrator: 'scrum-master', owner: 'scrum-master', artifact: 'team-charter', experts: ['agile-coach', 'product-owner', 'quality-engineer'], checks: [], kanban: false, starts: [], authored: true },
  'team-gate-decision': { layer: 'team', kind: 'gate', orchestrator: 'scrum-master', owner: 'scrum-master', artifact: 'gate-decision', experts: [], checks: ['accepted-only-if-challenged'], kanban: false, starts: [], authored: false },
};
