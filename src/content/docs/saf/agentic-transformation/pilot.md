---
title: "Pilot"
nav_order: 3
---

# Pilot one scope

The third stage of [the agentic transformation](README.md): one team, function or process takes its agentic organization through its lifecycle, build, integrate and run. Then the evidence is read against the success criteria written at its [discovery](discovery.md#write-the-success-criteria), what would make it worth extending to the next scopes, and you decide: extend, adjust or stop.

Where you start depends on your situation:

- **Situations B and C, transformation from your documentation or from how your people work.** Start at [Build it](#build-it), from the definition written down at the [design](design.md).
- **Situation A, transformation from a ready-made organization.** Nothing to design or build: after the discovery, start at [Install it](#install-it). It is also the quickstart of SAF: a first workflow runs the day you install it.

## With the community, or by Poesis

- **With the community:** the steps below. Install, integrate and run say what to do with SAF, which runs inside your AI assistant, on your own machine; build follows the organization manager, the one tool that builds, integrates and runs an organization as one plugin. Users and maintainers answer in the open, with no response-time commitment: [community support](https://poesis.cloud/#open-source).
- **By Poesis:** the [Pilot](https://poesis.cloud/agentic-transformation/pilot/), the scope of the proposal you accepted at its [Discovery](https://poesis.cloud/agentic-transformation/discovery/), judged against the success criteria of that proposal ([how a pilot is judged](https://poesis.cloud/agentic-transformation/pilot/#faq)). [Start a pilot](https://poesis.cloud/agentic-transformation/pilot/#contact)

## Build it

Build the organization from the written definition with the organization manager: your own coding agent drafts it from your documents, then it is validated, tested, packaged as one plugin and published. [Build an organization](../agentic-organization-lifecycle/build/README.md) says how, and what an organization is made of.

## Install it

It runs in your AI assistant, each through its adapter. The steps below install it in GitHub Copilot, through the Copilot CLI, the GitHub Copilot app and VS Code with the Copilot session target, and in Claude Code.

You need Python 3.10 or later and Git 2.38 or later, with a Git identity; and your AI assistant, signed in: the Copilot CLI (`copilot`), which the GitHub Copilot app embeds, or Claude Code (`claude`).

SAF installs from the marketplace [`poesis-cloud/saf-marketplace`](https://github.com/poesis-cloud/saf-marketplace) as two plugins: the harness, and the organization, which carries the rest of SAF. In GitHub Copilot, on the preview channel:

```bash
copilot plugin marketplace add poesis-cloud/saf-marketplace#preview
copilot plugin install poesis-saf-agentic-harness@poesis-saf-preview
copilot plugin install poesis-saf-agentic-organization@poesis-saf-preview
```

Or with the one-line installer, which adds the marketplace if it is missing and installs both plugins (`install.ps1` on Windows; `--dry-run` prints the commands without running them):

```bash
curl -fsSL https://raw.githubusercontent.com/poesis-cloud/saf-agentic-organization/main/install.sh | sh -s -- --preview
```

In the GitHub Copilot app, add the marketplace in Customize, then install both plugins. In VS Code, enable `chat.plugins.enabled`, add the marketplace to `chat.plugins.marketplaces`, install both plugins, and select **Session Target: Copilot**: VS Code Local is not supported, the hooks of the plugins do not run there. In Claude Code, declare the preview channel in the `.claude/settings.json` of the repository, then install both plugins from it:

```json
{
  "extraKnownMarketplaces": {
    "poesis-saf-preview": {
      "source": { "source": "github", "repo": "poesis-cloud/saf-marketplace", "ref": "preview" }
    }
  }
}
```

```bash
claude plugin install poesis-saf-agentic-harness@poesis-saf-preview
claude plugin install poesis-saf-agentic-organization@poesis-saf-preview
```

The stable channel, `poesis-saf`, receives the final releases.

The plugin of an organization you built installs the same way.

## Integrate it

Open a Git repository in a trusted folder, start a session of your AI assistant there, and ask to initialise it as a SAF workspace: the `init` skill of the organization (in Claude Code, `poesis-saf-agentic-organization:init`, since Claude Code has an `init` of its own) checks Git, then writes and commits the marker of the workspace, `.saf/workspace.yaml`, and the settings that propose the marketplace and both plugins to whoever opens the repository. To fit the organization to your own tools and models: [Integrate an organization](../agentic-organization-lifecycle/integrate/README.md).

## Run it

Start a new session in the workspace and select the orchestrator of your layer: `value-management-officer` (Portfolio), `solution-train-engineer` (Large Solution), `release-train-engineer` (ART) or `scrum-master` (Team). On the Copilot CLI, or in Claude Code:

```bash
copilot --agent poesis-saf-agentic-organization:value-management-officer
claude --agent poesis-saf-agentic-organization:value-management-officer
```

State a real need in your own words: agents take the steps, the harness checks each write before it is made, experts challenge, and a person decides at the human gate. [Running workflows](../usage.md) follows one run, step by step; [Run an organization](../agentic-organization-lifecycle/run/README.md) covers what comes after.

> SAF, the open source Systemic Agentic Framework, ends every workflow at a person's decision: nothing is accepted until a person decides. [Its limits](../agentic-harness/limitations.md).
