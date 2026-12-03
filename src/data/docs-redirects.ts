/**
 * docs-redirects.ts — the former addresses of documentation pages, each with the page it became.
 *
 * They come from docs.poesis.cloud (its pages' `redirect_from` and `redirect_to`), whose pages moved under /docs/ on
 * this site with the same paths (Clément Cazaud, 29 November 2026). Paths are written as they were on docs.poesis.cloud;
 * astro.config.mjs serves each one under /docs/.
 */
export const formerDocsPaths: [from: string, to: string][] = [
  // The quickstart is path A, Running workflows is under Run, and "Create your own organization" folded into paths B
  // and C, its build into Build (Clément Cazaud, 2 December 2026). The paths became situations the same night: the
  // quickstart is the pilot, from Install it, and the page of each path leads to the stage its situation enters at.
  ["/saf/quickstart/", "/saf/agentic-transformation/pilot/#install-it"],
  ["/saf/path-a-adopt-ready-made/", "/saf/agentic-transformation/pilot/"],
  ["/saf/path-b-generate-from-explicit-definition/", "/saf/agentic-transformation/design/"],
  ["/saf/path-c-generate-from-implicit-definition/", "/saf/agentic-transformation/design/"],
  ["/saf/create-your-own-organization/", "/saf/agentic-organization-lifecycle/build/"],
  // Agentic Workspace is no longer a product (Clément Cazaud, 2 December 2026): the workspace is the context tools
  // registered at Contextualize; what its features announced is the harness's and the organization manager's.
  ["/saf/agentic-workspace/", "/saf/agentic-organization-lifecycle/integrate/contextualize/"],
  ["/saf/agentic-workspace/features/", "/saf/agentic-organization-manager/features/"],
  ["/gsm/research/", "/gsm/research-lab/"],
  ["/itip/", "/oip/"],
  ["/itip/features/", "/oip/web-application/features/"],
  ["/itip/web-application/features/", "/oip/web-application/features/"],
  ["/itip/general-usage/", "/oip/web-application/general-usage/"],
  ["/itip/web-application/general-usage/", "/oip/web-application/general-usage/"],
  ["/itip/getting-started/", "/oip/web-application/getting-started/"],
  ["/itip/web-application/getting-started/", "/oip/web-application/getting-started/"],
  ["/itip/web-application/", "/oip/web-application/"],
  ["/itip/rules/", "/oip/web-application/rules/"],
  ["/itip/web-application/rules/", "/oip/web-application/rules/"],
  ["/itip/usage-scenarios/architect/", "/oip/web-application/usage-scenarios/architect/"],
  ["/itip/web-application/usage-scenarios/architect/", "/oip/web-application/usage-scenarios/architect/"],
  ["/itip/usage-scenarios/compliance-analyst/", "/oip/web-application/usage-scenarios/compliance-analyst/"],
  ["/itip/web-application/usage-scenarios/compliance-analyst/", "/oip/web-application/usage-scenarios/compliance-analyst/"],
  ["/itip/usage-scenarios/developer/", "/oip/web-application/usage-scenarios/developer/"],
  ["/itip/web-application/usage-scenarios/developer/", "/oip/web-application/usage-scenarios/developer/"],
  ["/itip/usage-scenarios/", "/oip/web-application/usage-scenarios/"],
  ["/itip/web-application/usage-scenarios/", "/oip/web-application/usage-scenarios/"],
  ["/itip/usage-scenarios/operations/", "/oip/web-application/usage-scenarios/operations/"],
  ["/itip/web-application/usage-scenarios/operations/", "/oip/web-application/usage-scenarios/operations/"],
  ["/itip/usage-scenarios/project-manager/", "/oip/web-application/usage-scenarios/project-manager/"],
  ["/itip/web-application/usage-scenarios/project-manager/", "/oip/web-application/usage-scenarios/project-manager/"],
  ["/itip/usage-scenarios/qa-engineer/", "/oip/web-application/usage-scenarios/qa-engineer/"],
  ["/itip/web-application/usage-scenarios/qa-engineer/", "/oip/web-application/usage-scenarios/qa-engineer/"],
  ["/itip/usage-scenarios/security-officer/", "/oip/web-application/usage-scenarios/security-officer/"],
  ["/itip/web-application/usage-scenarios/security-officer/", "/oip/web-application/usage-scenarios/security-officer/"],
  ["/safe-agentic-framework/safe-as-the-harness/", "/saf/agentic-harness/"],
  ["/safe-agentic-framework/", "/saf/"],
  ["/safe-agentic-framework/quickstart/", "/saf/agentic-transformation/pilot/#install-it"],
  ["/saf/quickstart/github-copilot-cli/", "/saf/agentic-transformation/pilot/#install-it"],
  ["/saf/quickstart/vscode/", "/saf/agentic-transformation/pilot/#install-it"],
  ["/safe-agentic-framework/distributed-agentic-safe/", "/saf/safe-agentic-organization/"],
  ["/sie-definition/features/", "/sie/definition-manager/features/"],
  ["/sie-definition/", "/sie/definition-manager/"],
  ["/sie-blackboard/features/", "/sis/blackboard-manager/features/"],
  ["/sie/definition-blackboard-manager/features/", "/sis/blackboard-manager/features/"],
  ["/sie-blackboard/", "/sis/blackboard-manager/"],
  ["/sie/definition-blackboard-manager/", "/sis/blackboard-manager/"],
  ["/itip-blackboard-sourcer/features/", "/sis/code-sourcer/features/"],
  ["/itip/definition-blackboard-code-sourcer/features/", "/sis/code-sourcer/features/"],
  ["/itip-blackboard-sourcer/", "/sis/code-sourcer/"],
  ["/itip/definition-blackboard-code-sourcer/", "/sis/code-sourcer/"],
];

/** The redirects of astro.config.mjs: each former path, under /docs/, to the page it became. */
export const docsRedirects = Object.fromEntries(formerDocsPaths.map(([from, to]) => [`/docs${from.replace(/\/$/, '')}`, `/docs${to}`]));
