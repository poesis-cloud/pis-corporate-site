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
export const withoutPoesis = 'Without Poesis means AI operations as most organizations run them today, not yet industrial-grade: an AI assistant prompted task by task, outside any defined workflow.';

export const outcomeSuits: OutcomeSuit[] = [
  {
    key: 'productivity', name: 'Productivity', icon: 'trending-up',
    pain: 'Too much manual work:', painText: 'people prompt an AI assistant artifact by artifact, then check, fix and hand over each one themselves.',
    gain: 'Owner agents draft and answer, expert agents challenge, and people decide.',
    points: [
      { name: 'Throughput', without: 'Each person prompts an AI assistant for one artifact at a time, then reworks what it got wrong.', with: 'Owner agents draft each artifact to its schema, from its input artifacts, while people state the intent and decide.' },
      { name: 'Capacity', without: 'One assistant drafts alone; experts see the result at the end, when changing it is expensive.', with: 'Expert agents challenge each artifact as it is drafted and its owner answers, so people receive work already challenged.' },
      { name: 'Hand-offs', without: 'Each AI session starts from scratch: the work waits, and its context is pasted from chat to chat.', with: 'The next person’s agent reads it as an input artifact from the workspace.' },
    ],
  },
  {
    key: 'cost', name: 'Cost efficiency', icon: 'coins',
    pain: 'Rising AI costs:', painText: 'oversized contexts, repeated reasoning, the largest model for every task.',
    gain: 'Small steps, each with a focused context, and a model profile resolved for each step by its capability and cost.',
    points: [
      { name: 'Focused contexts', without: 'One chat drags its whole history through every task.', with: 'Each step receives only its instructions, its skills and its input artifacts.' },
      { name: 'Model profiles', without: 'The largest model answers every task.', with: 'Your organization declares its model profiles; the harness resolves one for each step, by capability and cost ranking.' },
    ],
  },
  {
    key: 'quality', name: 'Quality', icon: 'rosette',
    pain: 'Unpredictable AI outputs:', painText: 'every session improvises its format, and fills the gaps with confidence.',
    gain: 'Each artifact validated against its schema at every write, and challenged by expert agents before a person decides.',
    points: [
      { name: 'Consistency', without: 'Every session, a different format.', with: 'Each artifact is validated against its schema at every write: the same structure on every project.' },
      { name: 'Practices', without: 'Good practice lives in pages the assistant never read, unless someone pastes them in.', with: 'Each step receives its instructions and skills, and the harness checks its conditions before and after it.' },
      { name: 'Fewer unchecked answers', without: 'One assistant, one long chat, gaps filled with confidence.', with: 'Small steps with small contexts, and expert agents who challenge the result before a person decides.' },
    ],
  },
  {
    key: 'security', name: 'Security', icon: 'shield-lock',
    pain: 'Loss of control:', painText: 'an AI assistant acts on any prompt, with all the access of its user.',
    gain: 'Each agent writes only what its roles grant in the access control list, enforced by the harness rather than by prompts.',
    points: [
      { name: 'Access control', without: 'An AI assistant writes whatever it is prompted to, wherever its user can.', with: 'The harness checks each write against the agent’s grants before it is committed.' },
      { name: 'Separation of roles', without: 'The same assistant drafts the work and reviews it.', with: 'Each artifact kind has its owner agent; an expert agent writes only its challenge, and the harness refuses any other write.' },
    ],
  },
  {
    key: 'supervision', name: 'Supervision', icon: 'eye',
    pain: 'A black box:', painText: 'what the AI did is lost in chat histories.',
    gain: 'Every artifact is committed and every harness call journaled, so the work can be traced and measured.',
    points: [
      { name: 'Traceability', without: 'The proof is a chat history.', with: 'Each step commits its artifact to the workspace, and each gate decision is recorded with it.' },
      { name: 'Observability', without: 'A black box: how long it took, where it stalled.', with: 'Every harness call is journaled by agent, workflow and step, so lead time and cost can be measured.' },
    ],
  },
  {
    key: 'regulation', name: 'Regulation', icon: 'scale',
    pain: 'Compliance on paper:', painText: 'records, oversight and AI policies are kept by hand, or nothing applies them.',
    gain: 'Oversight, records and policies are built in, and enforced by the harness.',
    gainExample: 'For example, the human oversight and the records the EU AI Act requires of high-risk AI systems, and ISO/IEC 42001 and the NIST AI RMF call for.',
    points: [
      { name: 'Record-keeping', without: 'Chat histories, partial, kept in each vendor’s product.', with: 'Every harness call is journaled, session by session, in files you keep.' },
      { name: 'Human oversight', without: 'People cannot see what the assistant does, nor stop it in time.', with: 'Every workflow ends at a human gate, and no write lands without its grant.' },
      { name: 'Documentation', without: 'How the work is done lives in people’s heads and in their prompts.', with: 'Agents, skills, instructions, workflows, artifact schemas and the access control list are versioned files: the organization documents itself.' },
      { name: 'Management system', without: 'AI policies on paper that nothing applies.', with: 'The access control list, the artifact schemas and the conditions are configuration the harness enforces: the policy is what runs.' },
      { name: 'Risk management', without: 'The flaws of AI output are found in production.', with: 'Expert agents challenge each main artifact, and the harness validates it against its schema before it is committed.' },
    ],
  },
  {
    key: 'governance', name: 'Governance', icon: 'landmark',
    pain: 'Limited accountability:', painText: 'an AI assistant acts on a prompt, and people find out afterwards.',
    gain: 'Every workflow ends at a human gate: people decide, and each decision is recorded with the work it decided.',
    points: [
      { name: 'Human gates', without: 'An assistant acts on a prompt; nothing waits for a person’s decision.', with: 'People state the intent; nothing is approved, moved or released without their decision.' },
      { name: 'Decision records', without: 'Who decided what, and why, is lost in meetings and chats.', with: 'Each gate decision is committed to the workspace, with the work it decided.' },
    ],
  },
  {
    key: 'sovereignty', name: 'Sovereignty', icon: 'flag',
    pain: 'Locked in:', painText: 'your data, your models and your know-how live in a vendor’s product.',
    gain: 'Your files, your AI assistant and your models, on open source you can run without us.',
    points: [
      { name: 'Your data', without: 'Your work in a vendor’s cloud, or in a chat.', with: 'It stays in your repository, as plain files you can read, move and back up.' },
      { name: 'Open source', without: 'A closed platform decides how you work, and what leaving costs.', with: 'SAF is open source: read it, fork it, run it without us.' },
      { name: 'Your AI assistant', without: 'Your agents are written for one vendor’s assistant.', with: 'The harness core knows no host; an adapter binds it to each assistant.' },
      { name: 'Your models', without: 'The vendor picks the model.', with: 'Your organization declares its model profiles, and the harness resolves one for each step.' },
      { name: 'Your know-how', without: 'Your way of working lives in prompts, inside a vendor’s product.', with: 'Your agents, workflows and instructions are your own files, versioned in your repository.' },
    ],
  },
];
