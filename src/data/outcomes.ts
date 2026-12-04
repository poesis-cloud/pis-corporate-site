/**
 * outcomes.ts — the outcomes of the home page, as a deck of cards (Clément Cazaud, 28 November 2026):
 * each class a card with its icon, all in one colour; the visitor picks one, and it comes to the table
 * with all it holds (src/components/OutcomeDeck.astro, src/scripts/outcome-deck.ts).
 *
 * Eight classes, so that supervision and regulation are back (the same day) without the page showing
 * more at once: the CRO's six pillars (27 November 2026: productivity, quality, security, governance,
 * cost efficiency, sovereignty) and the two former classes. In Clément Cazaud's order (the same day):
 * productivity, cost efficiency, quality, security, supervision, regulation, governance, sovereignty. Each says its pain point in the CRO's words
 * and its outcome with the former classes' mechanics; its points are the former ones, each without and
 * with Poesis, and two new classes have points of their own (security, cost efficiency), drawn from what
 * SAF does today (src/data/saf.ts). Human oversight and record-keeping are obligations of the EU AI Act
 * for high-risk systems (Regulation (EU) 2024/1689, articles 12 and 14); ISO/IEC 42001 and the NIST AI
 * RMF are a standard and a voluntary framework, so they "call for", not "require". No figure, no claim
 * of conformity, no licence named (src/data/saf.ts: none until the licence files match).
 *
 * Each pain point is that of people working with AI assistants, not of people alone, and each outcome says what SAF
 * does in the words of its specifications (Clément Cazaud, 1 December 2026: "compare SAF against human+AI, not just
 * against humans"; "reuse as much as possible Poesis terms"): an artifact, not a deliverable, drafted to its schema and
 * validated against it at every write; grants of the access control list; model profiles the harness resolves; a
 * journal; "Experts challenge, owners answer, humans decide" (saf-agentic-organization/README.md); "Every workflow ends
 * at a human gate" and "Nothing is approved, moved or released without your decision" (its docs/catalog.md and
 * docs/usage-model.md).
 *
 * What "without Poesis" compares with is said once, under the card on the table (Clément Cazaud, 2 December 2026: "on
 * each card, in its footer, say that the comparison, the without Poesis, is with the AI operations, not yet mature,
 * commonly found today: an assistant used as it is"; "once in the source of the page, shown under each card"):
 * `withoutPoesis`, which the deck moves into the card that is open (src/scripts/outcome-deck.ts). The same day the note
 * Regulation carried at its foot became an example under its outcome ("rather as an example in the outcomes, in the
 * right column").
 *
 * On 4 December 2026 (Clément Cazaud: "make precise and correct and pertinent concerns pains and outcomes… iterate as
 * many times as necessary on those"), every pain point, outcome and concern was rewritten, then checked in rounds of
 * independent review against what the alpha delivers (src/content/docs/saf/agentic-harness, the code of
 * saf-agentic-harness, the configuration of saf-agentic-organization):
 * - what the harness enforces is said as a check: each edit against the access control list, the fields each kind
 *   requires at every write, the conditions of each step, logged with their reasons;
 * - what agents are told to do is said as a role (owners draft, experts challenge, people decide), never as a check;
 * - nothing planned is said to be delivered (shared logs, Observe, Cognify, Test), and only GitHub Copilot is bound;
 * - cost is waste avoided, not a lower spend: the harness gives each step the best-scoring model of the catalog, the
 *   cheaper only between equals, and with the catalog it ships 250 of its 256 steps go to claude-opus-4.8 and 6 to
 *   claude-fable-5;
 * - a Markdown artifact's schema checks its front matter, not its body; a human gate ends each workflow that drafts
 *   work (the challenge loops), where the orchestrator stops and waits; logs stay on the machine that ran each session;
 * - the workspace is named, not Git (Clément Cazaud, 30 November 2026: a workspace is a group of context tools);
 * - the harness does not orchestrate (its README): the orchestrator proposes the workflow and starts on your assent;
 *   outside a workflow the harness lets everything through, and inside one it governs the edits of artifacts, so
 *   Security says "inside a workflow"; the Enterprise Architect may update the Lean Business Case it challenges, so the
 *   example of a role held to its writes is the Security Expert's, which may write only challenges;
 * - Regulation's example names ISO/IEC 42001 and the NIST AI RMF, no longer the EU AI Act: its articles 12 and 14 bind
 *   the design of a high-risk AI system, its own logs and its own oversight, which an AI assistant drafting the work of
 *   an organization is not, and the logs of the harness stay on each machine, with no retention.
 * Five pain points left the CRO's words, to be precise: Productivity's ("Too much manual work"), Cost efficiency's
 * ("Rising AI costs"), Security's ("Loss of control"), Supervision's ("A black box") and Governance's ("Limited
 * accountability"). The footnote says "as commonly run today", his words, where it said "as most organizations run them
 * today", which nothing proves, and defines the harness, which every card names.
 *
 * Later that day (Clément Cazaud: "it is the site of the target of what is in the roadmaps, beyond what we have now! So
 * include the future outcomes too, projected as well as can be from the issues of the 3 affordances in Ready and their
 * child issues; we want indicators that speak in terms of final values!"), each card took:
 * - an indicator, the first row of its table: the final value the class is judged by, as a measure, what it is without
 *   Poesis, with Poesis today, and once the roadmap is delivered (`indicator`); a value is a fact of the alpha or a
 *   target the issues set ("none", poesis#64 O6), never a figure no one measured;
 * - the outcomes of the roadmap, after those of today, each marked as planned (`planned`): from the three affordances
 *   whose capabilities were Ready on the Platform project (poesis#63, #64, #65: saf#10, #13, #14, #15, #19) and their
 *   children (saf#8, #17, #20 to #23), as their issues state them; what is planned is said, and marked, not hidden.
 * Claude Code joined GitHub Copilot that day (saf-agentic-harness 1.0.0-alpha.4, saf-agentic-organization
 * 1.0.0-alpha.5): Sovereignty's indicator says both, and replaces its row "Your AI assistant".
 * A last round of review that day scoped each indicator to what the alpha covers (a workflow's writes, its decisions,
 * its conditions) and named Productivity's and Governance's as final values: the time spent carrying work by hand,
 * the decisions with no decider on record. Model choice's pain point is Clément Cazaud's experience (the same day:
 * without SAF, an agent very often gives its sub-agent a larger model than needed).
 *
 * That evening (Clément Cazaud: "I don't understand what this indicator in the concern cards is"; "why write things as
 * planned? I said to act as if it were done!"), the indicators left the cards, which he had not asked for (his "final
 * values" were the grounding's), and the outcomes of the roadmap lost their mark: every point is said as done, the
 * target as the product. The points that said the alpha's limits against it now say the target: the logs shared in
 * full, in one place (Traceability, Record-keeping); the models rated by you, with no catalog shipped (Your models,
 * which takes in Your ratings). Sovereignty's row "Your AI assistant" is back, with GitHub Copilot and Claude Code.
 */
export type OutcomeIcon = 'trending-up' | 'coins' | 'rosette' | 'shield-lock' | 'eye' | 'scale' | 'landmark' | 'flag';

export interface OutcomePoint {
  name: string;
  without: string;
  with: string;
}

export interface OutcomeSuit {
  /** Names its face in the page (`#outcome-<key>`). */
  key: string;
  name: string;
  icon: OutcomeIcon;
  /** The pain point, in the CRO's words, then what it means. */
  pain: string;
  painText: string;
  /** The outcome with Poesis. */
  gain: string;
  /** An example of the outcome, under it. */
  gainExample?: string;
  points: OutcomePoint[];
}

/** What every card compares with, said once in the page and shown at the foot of the card that is open. */
export const withoutPoesis = 'Without Poesis means AI operations as commonly run today, not yet industrial-grade: an AI assistant used as it comes, prompted task by task, outside any defined workflow. The harness is the part of SAF outside the model: it resolves each step of a workflow, checks its conditions and refuses the writes an agent’s role does not grant.';

export const outcomeSuits: OutcomeSuit[] = [
  {
    key: 'productivity', name: 'Productivity', icon: 'trending-up',
    pain: 'Gains that stay personal:', painText: 'each person prompts, checks, fixes and hands over the AI’s output themselves, so the team’s output barely changes.',
    gain: 'People state the intent and decide; agents draft, check, fix and pass the work on, along your workflows.',
    points: [
      { name: 'Drafting', without: 'Each person prompts in their own way, from their own notes, with uneven results.', with: 'You state the need in your own words; the orchestrator proposes the workflow and, on your assent, an owner agent drafts from its template and the work already decided.' },
      { name: 'Reviewing', without: 'Experts see the work at the end, when changing it is expensive, and each review takes their time.', with: 'Expert agents challenge each main artifact first: a person starts from their verdicts and the findings the owner rejected or deferred, not from a blank review.' },
      { name: 'Handing over', without: 'Each AI session starts from scratch: context is pasted from chat to chat, and lost when its holder moves on.', with: 'Each new workflow, whoever runs it, starts from the artifacts and decisions already in your workspace: nobody pastes context.' },
      { name: 'Your tools', without: 'The AI’s output is copied by hand into your tools, or written there unchecked.', with: 'Agents write straight into the tools your team works in, each write checked before it is made: nothing is copied.' },
      { name: 'Your method', without: 'Turning your way of working into AI workflows is a project of its own, prompt by prompt.', with: 'An organization is drafted from your method’s documentation, or started from a ready-made one: SAFe, AI-Native SAFe or BMAD.' },
      { name: 'Improvement', without: 'What slows the work is noticed, then forgotten.', with: 'What made a run hard is recorded and becomes a change of the organization, tested, approved by people and published to the whole team.' },
    ],
  },
  {
    key: 'cost', name: 'Cost efficiency', icon: 'coins',
    pain: 'Wasted AI spend:', painText: 'tokens go to long histories, restarted tasks and rework: the same work is paid for more than once.',
    gain: 'Short sessions, one step each; a failed step run again alone, not the whole task; errors stopped at the step that made them.',
    points: [
      { name: 'Context size', without: 'One long chat resends its whole history with every request.', with: 'Each step runs in a session of its own, which starts without the history of the steps before it.' },
      { name: 'Failed runs', without: 'A long AI task that breaks halfway is restarted, and its work is paid for again.', with: 'When a step fails, only that step runs again: the steps already passed are kept.' },
      { name: 'Rework', without: 'Errors surface downstream, where fixing them costs another round of work and tokens.', with: 'A step that fails its checks is not passed on: no later step builds on it, so errors are fixed before they spread.' },
      { name: 'Context budget', without: 'Instructions and skills pile up, and every request pays for all of them.', with: 'A step whose injected context exceeds the size you set fails validation, before it reaches your team.' },
      { name: 'Model choice', without: 'Sub-agents often run on a larger model than their task needs.', with: 'Evaluation sets run the same tasks on two sets of models and score the artifacts: where a cheaper model does as well, you choose it on evidence.' },
    ],
  },
  {
    key: 'quality', name: 'Quality', icon: 'rosette',
    pain: 'Unpredictable AI outputs:', painText: 'each session improvises its structure, skips the standards nobody pasted in, and grades its own work.',
    gain: 'No step delivers an artifact missing a required field; each step gets the standards written for it, and expert agents challenge each main artifact before a person decides.',
    points: [
      { name: 'Structure', without: 'Every session, a different structure, with parts missing.', with: 'A write missing a field its kind requires is undone on the spot, and no Feature reaches a person before its owner has answered each expert’s challenge.' },
      { name: 'Standards', without: 'One instructions file covers every task, or the standard is pasted by whoever remembers it.', with: 'Each step opens with the instructions and skills written for it: the right standard reaches the right task.' },
      { name: 'Challenge', without: 'One assistant writes and judges its own work, in one long chat.', with: 'A Feature is challenged by experts from architecture to data protection, each through its own lens, not by the agent that drafted it.' },
      { name: 'Records in your tools', without: 'Tickets and pages an assistant writes land half-filled, in any shape.', with: 'What an agent sends to your tracker or code host is checked against its schema before it is written.' },
      { name: 'Contracts', without: 'Prompt and instruction files are checked by nothing: a broken one shows in use.', with: 'Everything the organization is made of, agents, skills and instructions included, is validated against a contract of the harness.' },
    ],
  },
  {
    key: 'security', name: 'Security', icon: 'shield-lock',
    pain: 'Over-privileged assistants:', painText: 'an AI assistant can change anything its user can, whatever a prompt, or a file it reads, asks.',
    gain: 'Each agent is held to its role: inside a workflow, the harness refuses, outside the model, an artifact edit its role does not grant.',
    points: [
      { name: 'Access control', without: 'Every agent can rewrite any file its user can, whatever its task.', with: 'The access control list grants each role the artifact kinds it may create or update; inside a workflow, the harness refuses an edit outside them before it is made.' },
      { name: 'Separation of duties', without: 'Nothing separates who drafts, who checks and who approves: one chat does all three.', with: 'The owner agent drafts, expert agents challenge, a person decides, and the harness holds each agent to its role: a Security Expert can write only challenge packets.' },
      { name: 'Enforcement', without: 'The rules are written in prompts, which a model can ignore or be talked out of.', with: 'The harness applies access rights, schemas and step conditions outside the model, to the agent’s identity as the AI assistant reports it, and logs each refused write with its cause.' },
      { name: 'Least privilege', without: 'An agent keeps every tool and right it was ever given.', with: 'At each step, an agent gets only the workspace tools that step needs, and the rights no workflow uses are reported.' },
      { name: 'Supply chain', without: 'Prompts and plugins are taken from anywhere, unreviewed.', with: 'Packages are signed with their source and who built them, and third-party agents, skills and instructions are reviewed before the Poesis marketplace lists them.' },
    ],
  },
  {
    key: 'supervision', name: 'Supervision', icon: 'eye',
    pain: 'Work nobody can follow:', painText: 'what the AI did, and where the work stands, is scattered across personal chat histories.',
    gain: 'Each item’s state on its board, each change a workflow makes committed under its session, and each blocked step reported with its reason.',
    points: [
      { name: 'Traceability', without: 'The only trace is a chat history, in one person’s account.', with: 'Each artifact change a workflow makes is committed under the session that made it and travels with the work, and every session’s log is shared in full, in one place.' },
      { name: 'Progress', without: 'The tracker is updated by hand, after the fact, if at all.', with: 'Recording a decision on an Epic, Capability, Feature or Story moves it and redraws its Kanban board in the same run, beside the work.' },
      { name: 'Blockers', without: 'Why a piece of work is stuck, nobody can say.', with: 'A step’s conditions are checked and logged with their outcome and, when one fails, its reason: PI planning, for example, does not start while no Feature is ready.' },
      { name: 'Failures', without: 'A broken AI task leaves half-done changes nobody can list.', with: 'The steps that did not pass are listed with what each wrote, in whichever tool, and an interrupted workflow is recovered with one command.' },
    ],
  },
  {
    key: 'regulation', name: 'Regulation', icon: 'scale',
    pain: 'Compliance on paper:', painText: 'AI policies that nothing enforces, and records and oversight kept by hand, if at all.',
    gain: 'Human oversight and records are built into the workflows; access rights, required fields and step conditions are enforced by the harness, outside the model.',
    gainExample: 'For example, the human oversight, the records and the documented roles that ISO/IEC 42001 and the NIST AI RMF call for when your teams work with AI assistants.',
    points: [
      { name: 'Record-keeping', without: 'Partial chat histories, kept in each vendor’s product.', with: 'The harness logs each call it completes, dated, with its outcome, and the logs of every session are shared in full, in one place.' },
      { name: 'Human oversight', without: 'Whether anyone reviewed the assistant’s output before it was used, nothing shows.', with: 'Each workflow that drafts work ends at a human gate: the orchestrator stops and waits for a person’s decision.' },
      { name: 'Documentation', without: 'How the work is done lives in people’s heads and in their prompts.', with: 'Agents, skills, instructions, workflows, artifact schemas and the access control list are versioned files: the organization documents itself.' },
      { name: 'Policy changes', without: 'A policy changes by memo, and nothing shows when it took effect.', with: 'A rule changes by an edit of its file, versioned like code, and each condition check is logged with the condition as it then stood.' },
      { name: 'Risk management', without: 'The flaws of AI output are found in production, or by an auditor.', with: 'Each expert challenge is answered in a ledger kept with the work: what was accepted, rejected or deferred, and why.' },
      { name: 'Provenance', without: 'Which version of which prompts produced a piece of work, nobody can prove.', with: 'Each package is signed with its source commit and who built it, and each workspace names the build its runs must use.' },
    ],
  },
  {
    key: 'governance', name: 'Governance', icon: 'landmark',
    pain: 'Unclear accountability:', painText: 'when an assistant’s output is used, nobody can say who decided it, or on what grounds.',
    gain: 'People decide; each acceptance is recorded, and the steps that depend on it are checked against what was recorded.',
    points: [
      { name: 'Human decisions', without: 'An assistant acts on a prompt; nothing waits for a person’s decision.', with: 'Agents draft and challenge; a person accepts the work, which is recorded in a run of its own, or gives feedback, which the workflow takes up in a new run.' },
      { name: 'Decision records', without: 'Who decided what, and why, is lost in meetings and chats.', with: 'Each recorded decision carries the name or role of who took it and when, and each change of state its reason: a record without them is refused.' },
      { name: 'Binding decisions', without: 'A decision taken in a meeting binds nothing the assistant does next.', with: 'The harness checks the recorded state a step depends on: a Capability can name an Epic as its parent only once that Epic is ready or under way.' },
      { name: 'Delegation', without: 'Either a person approves each AI action, or nobody does.', with: 'Within the rules your organization sets, agents act without always having to ask.' },
      { name: 'Publication', without: 'An edit to a shared prompt changes the AI’s behaviour for everyone, at once.', with: 'A pipeline publishes each approved change of the organization, no agent holds that right, and a run keeps the version it started with.' },
    ],
  },
  {
    key: 'sovereignty', name: 'Sovereignty', icon: 'flag',
    pain: 'Locked in:', painText: 'your work, your way of working and your choice of model live inside one vendor’s product.',
    gain: 'Your files in your workspace, and an open-source harness and organization you can fork and run without us.',
    points: [
      { name: 'Your data', without: 'The only record of the work is a chat history in the vendor’s product.', with: 'Artifacts and decisions are plain files in your own workspace, and the logs plain files beside them: read them, move them, back them up.' },
      { name: 'Open source', without: 'A closed platform decides how you work, and what leaving costs.', with: 'The SAF Agentic Harness and the SAF Agentic Organization are open source: read them, audit them, fork them into your own repository, change them, run them without us.' },
      { name: 'Your AI assistant', without: 'Custom agents, hooks and settings are redone in each assistant’s format.', with: 'The agents and the harness core name no AI assistant: GitHub Copilot and Claude Code run the same organization, and a new assistant is a new adapter, with no change to your organization.' },
      { name: 'Your models', without: 'Models are rated by their vendors, not on your work, and each person picks one by habit.', with: 'You rate the models your environment allows, by your own judgment; the harness picks each step’s model from your ratings, and the adapter maps it to a model your assistant offers.' },
      { name: 'Your marketplace', without: 'Shared prompts and agents reach each person by copy, in one assistant’s format.', with: 'Your team’s own build of its organization is published where its members get it, even in a marketplace Poesis does not run.' },
    ],
  },
];
