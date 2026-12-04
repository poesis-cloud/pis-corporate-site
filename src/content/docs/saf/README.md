---
title: "SAF — the Systemic Agentic Framework"
nav_order: 5
---

# SAF — the Systemic Agentic Framework

AI adoption is easy; scaling it responsibly is hard. More agents do not make better operations: isolated agents and disconnected tools add complexity, risk and cost. What scales is an organization the agents work in, under controls that do not depend on their reasoning.

The **Systemic Agentic Framework (SAF)** puts teams and AI on rails to objectives. It is a framework for building self-evolving agentic organizations: a deterministic **harness** orchestrates workflows, resolves steps, models, skills and instructions, and authorizes what each agent may write, while an **organization** defines the roles, workflows and artifacts that do the work. Everything runs locally in your AI assistant — GitHub Copilot (the CLI, the app or VS Code with Session Target: Copilot), Claude Code or another — and produces schema-validated artifacts in a Git repository you own. Workflows end at human gates: agents draft, challenge and rewrite; the decision stays with you.

SAF ships with a ready-made **SAFe-shaped organization**, which is one organization among others you can build on the harness.

The [SAF Agentic Harness](agentic-harness/README.md) and the [SAF Agentic Organization](safe-agentic-organization/README.md) are two plugins of your AI assistant, GitHub Copilot, Claude Code or another, on the preview channel of the Poesis marketplace, `poesis-saf-preview`; in GitHub Copilot, a one-line installer also installs them. The organization's plugin carries the [SAF Agentic Organization Manager](agentic-organization-manager/README.md), which builds, integrates and runs the organization.

SAF complements **[OIP](../oip/README.md)** and is designed to integrate with **[SIE](../sie/README.md)**: its artifact templates can be sourced as GSM Archetypes.

## The framework's architecture

Four properties make it work:

1. **Local-first** — the agent loop runs on your machine, in your agent host, against a real Git working tree. Work state stays in your files; only what you push leaves through your Git host. (Model calls go to your agent host's model provider.)
2. **Governed** — four layer orchestrators, SAFe role authors and an expert bench that challenges every main artifact, with a human gate at the end of every workflow. The harness resolves every step, authorizes and validates every write, and only accepts a step that delivered its artifact.
3. **Sovereign** — work state lives in your own files and Git history, not in a vendor's cloud. Nothing is trapped in an unmanaged chat.
4. **Portable** — the harness is methodology- and host-agnostic: plain files, a fixed set of twelve functions, and host specifics isolated in thin adapters, one per host. The same workflows run on every host.

You talk to the orchestrator of the layer your concern belongs to. A concern of another layer's grain is a handoff: the orchestrator tells you which orchestrator to invoke.

```mermaid
flowchart LR
    U["You<br/>value authority, own every gate"]
    subgraph HOST["Your agent host: GitHub Copilot app / CLI, VS Code, Claude Code or another"]
      direction TB
      VMO["value-management-officer<br/>Portfolio: Epics"]
      STE["solution-train-engineer<br/>Large Solution: Capabilities"]
      RTE["release-train-engineer<br/>ART: Features"]
      SM["scrum-master<br/>Team: Stories"]
      BENCH["Authors and experts<br/>one worker per step"]
      H["Agentic Harness<br/>resolves, checks, records"]
    end
    WS["Workspace<br/>your Git repository"]
    GH["Your Git host"]
    U -->|"concern, assent, gate decision"| VMO
    U --> STE
    U --> RTE
    U --> SM
    VMO -->|"dispatch steps"| BENCH
    STE --> BENCH
    RTE --> BENCH
    SM --> BENCH
    H -.->|"governs each step and write"| BENCH
    BENCH -->|"governed writes"| WS
    WS -->|"push and pull"| GH

    classDef orch fill:#10b981,stroke:#065f46,color:#ffffff;
    classDef fs fill:#e0e7ff,stroke:#6366f1,color:#1e1b4b;
    class VMO,STE,RTE,SM orch
    class WS fs
```

*Each orchestrator drives one workflow at a time and returns its main artifacts to you at the gate. The full model is on the **[SAF Agentic Organization](safe-agentic-organization/README.md)** page.*

---

## Get started

- **[Quickstart](agentic-transformation/pilot.md#install-it)** — install the ready-made organization, initialise a workspace, run a first workflow: the pilot of situation A.
- **[Agentic transformation](agentic-transformation/README.md)** — the three stages of a transformation, design, pilot and scale, entered where its situation starts it: a ready-made organization to adopt, or one to generate from what is written down or from how your people work.
- **[Running workflows](usage.md)** — how a run executes: a first workflow, continuing it, recovering an interrupted workflow instance.
- **[The lifecycle of an agentic organization](agentic-organization-lifecycle/build/README.md)** — build, integrate and run it with the organization manager, at each scope of its transformation: its pilot, then each scope of its scaling.

## Products

- **[SAF Agentic Organization](safe-agentic-organization/README.md)**: the ready-made SAFe organization, built with SAF: four layer orchestrators, SAFe role authors, an expert bench that challenges every main artifact, skills, workflows, instructions and artifact schemas.
  - [Features](safe-agentic-organization/features.md): what it holds, feature by feature
- **[SAF Agentic Harness](agentic-harness/README.md)**: the engine: it resolves workflow steps, models and the context of each session, checks every condition and every write, and journals every step.
  - [Features](agentic-harness/features.md): what it does, feature by feature
- **[SAF Agentic Organization Manager](agentic-organization-manager/README.md)**: the tool that builds, integrates and runs an organization.
  - [Features](agentic-organization-manager/features.md): step by step

**Next: [Quickstart →](agentic-transformation/pilot.md#install-it)**
