/**
 * agent-transcript.ts — writes the use case as HTML: the transcript of a session, the sidebar of the people, the
 * steps of a workflow and the artifact under review. One writer for both sides: the page is built with the opening
 * profile's first session in it, readable without JavaScript, and the replay writes the rest the same way. Pure strings,
 * no DOM: the tests read what it writes.
 *
 * Clément Cazaud, 4 December 2026: an agent is shown by the agent icon of the hero, beside its name, no longer by an
 * "AI" avatar; the gate is interactive (review, feedback, accept); the artifact is reviewed in a simple panel; and the
 * visitor goes on to the next workflow when they choose. The same evening: no note of what the harness checked, the
 * harness shown denying a write; and one form for every message but the person's. On 5 December 2026: at the gate,
 * reviewing first, accepting beside it, the feedback given in the input; and the steps, each played again on request.
 */
import { agentName, artifactOf, layers, linesOf, loopSteps, nextOf, profileOf, profiles, scenes, transitionSteps, workflowName, type ProfileKey, type ReviewRow, type SessionLine } from '../data/agent-sessions.ts';
import { safWorkflows } from '../data/saf-workflows.ts';

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** The icon of an agent: the one of the hero, on its node. */
const bot = '<span class="prompt__bot" aria-hidden="true"></span>';
/** The icon of the harness, a shield; of a person of the organization, the person of the hero. */
const shield = '<span class="prompt__shield" aria-hidden="true"></span>';
const person = '<span class="prompt__human" aria-hidden="true"></span>';
/** The arrow that sends a message, as in the input. */
const sendArrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>';

/** Where the visitor goes on from a session, as the words of its button. */
export function continueOf(profile: ProfileKey, index: number) {
  const next = nextOf(profile, index);
  const label = next.why === 'next-workflow' ? `Next workflow: ${workflowName(scenes[next.profile][next.scene].workflow)}` : `Continue as the ${profileOf(next.profile).name}`;
  return `<button type="button" class="prompt__continue" data-continue="${next.profile}" data-continue-scene="${next.scene}" data-why="${next.why}">${escape(label)}</button>`;
}

/** The experts at the review, each with its verdict: no finding, or what it found; in the panel of the artifact. */
function verdicts(rows: { expert: string; tag: string; tone?: string; text?: string }[]) {
  return `<ul class="prompt__verdicts">${rows.map((row) => `<li class="prompt__verdict" data-row>${bot}<span class="prompt__expert">${escape(agentName(row.expert))}</span><span class="prompt__tag${row.tone ? ` prompt__tag--${row.tone}` : ''}">${escape(row.tag)}</span>${row.text ? `<span class="prompt__finding">${escape(row.text)}</span>` : ''}</li>`).join('')}</ul>`;
}

/**
 * The expert agents of a review in the chat, as the orchestrator's subagents (Clément Cazaud, 4 December 2026: "present
 * their line as if they were subagents, the same form of output as the parent's, not in a frame; present it well,
 * harmoniously, ergonomically"): each a message in the form of the orchestrator's, its icon, its name and its part,
 * then what it returns, no finding or the one it found; one under the other, under what the orchestrator says. In one
 * card, each expert a row with its verdict in a tag, until then.
 */
function subagents(rows: ReviewRow[]) {
  return `<ul class="prompt__subagents">${rows.map((row) => `<li class="prompt__msg prompt__sub" data-row><p class="prompt__who">${bot}${escape(agentName(row.expert))} <span class="prompt__role">subagent</span></p>${row.finding ? `<p><span class="prompt__found">1 finding:</span> ${escape(row.finding)}</p>` : '<p class="prompt__clear">No finding.</p>'}</li>`).join('')}</ul>`;
}

/**
 * One line of the chat (Clément Cazaud, 26 November 2026: who writes, the person or an agent, must be plain): the
 * person's messages on the right, in their own bubble; everything else on the left, in one form (the evening of
 * 4 December 2026: "give the same style to reviews and gates: fewer formats read more simply"): an icon, a name and
 * its part, what it says, then what it carries: the experts, as its subagents, at a review; the artifact in a card and
 * the choices, at the gate. An agent writes under the agent icon of the hero, the harness under its shield, and a hand-off
 * between people under the person of the hero.
 */
function line(item: SessionLine, you: string, end: string) {
  const part = item.part ? ` data-part="${item.part}"` : '';
  const round = item.kind === 'gate' ? ` data-round="${item.round}"` : '';
  const open = `<li class="prompt__line prompt__line--${item.kind}" data-line data-kind="${item.kind}" data-step="${item.step}"${part}${round}>`;
  const message = (icon: string, who: string, role: string, text: string, carried = '') => `${open}<div class="prompt__msg prompt__body"><p class="prompt__who">${icon}${who}${role ? ` <span class="prompt__role">${role}</span>` : ''}</p><p>${escape(text)}</p>${carried}</div></li>`;
  switch (item.kind) {
    case 'you':
      return `${open}<div class="prompt__bubble prompt__body"><p class="prompt__who" aria-hidden="true">You</p><p><span class="sr-only">You, the ${escape(you)}: </span><span class="prompt__typed">${escape(item.text)}</span></p></div></li>`;
    case 'agent':
      return message(bot, escape(item.name), item.role === 'owner' ? 'your agent' : 'orchestrator', item.text);
    case 'review':
      return message(bot, escape(item.name), 'orchestrator', item.text, subagents(item.rows));
    case 'gate': {
      // Reviewing the artifact first, then accepting beside it; the feedback is given in the input, as one answers an
      // agent (Clément Cazaud, 5 December 2026: "Make a Review primary button, an accept secondary button, and find some
      // way to integrate an action in chat input for feedback"; review, feedback and accept side by side until then).
      // Without the script, the page reads the visitor's choices as made: their feedback at the first gate, the message
      // that follows it; accepting at the second.
      const accept = `<button type="button" class="prompt__act prompt__act--accept${item.round === 2 ? ' is-picked' : ''}" data-act="accept" disabled>${escape(item.choices[0])}</button>`;
      const review = `<button type="button" class="prompt__act prompt__act--review" data-act="review" disabled>Review the ${escape(item.artifact.kind)}</button>`;
      const card = `<div class="prompt__card prompt__card--artifact"><span class="prompt__doc" aria-hidden="true"></span><p class="prompt__card-kind">${escape(item.artifact.kind)}</p><p class="prompt__card-name">${escape(item.artifact.name)}</p><ul class="prompt__facts">${item.artifact.facts.map((fact) => `<li>${escape(fact)}</li>`).join('')}</ul></div>`;
      return message(bot, escape(item.name), 'your decision', item.text, `${card}<p class="prompt__acts">${accept}${review}</p>`);
    }
    case 'harness':
      return message(shield, 'Harness', 'write denied', item.text);
    case 'from':
      return message(person, `Handed to you by the ${escape(profileOf(item.profile).name)}`, '', item.text);
    case 'to':
      return message(person, `You hand off to the ${escape(profileOf(item.profile).name)}`, '', item.text, `<p class="prompt__acts">${end}</p>`);
  }
}

/** The transcript of one session: the profile's scene at that place, ending on the way on, the visitor's to take. */
export function sessionHtml(id: string, profile: ProfileKey, index: number) {
  const person = profileOf(profile);
  const scene = scenes[profile][index];
  const end = continueOf(profile, index);
  const items = linesOf(scene);
  const lines = items.map((item) => line(item, person.name, end)).join('');
  // A session that hands off to nobody ends on the button alone.
  const last = items[items.length - 1];
  const tail = scene.to ? '' : `<li class="prompt__line prompt__line--next" data-line data-kind="next" data-step="${last.step}"${last.part ? ` data-part="${last.part}"` : ''}><p class="prompt__acts prompt__body">${end}</p></li>`;
  const label = `${person.name}: ${workflowName(scene.workflow)}`;
  return `<ol class="prompt__log" id="${id}-${profile}-${index}" aria-label="${escape(label)}" data-log="${profile}" data-scene="${index}">${lines}${tail}</ol>`;
}

/** The people of the organization by layer, each with their workflows, as an AI assistant lists its conversations. */
export function sidebarHtml(current: ProfileKey, scene: number) {
  return layers.map((layer) => `<details class="prompt__layer" data-layer="${layer.key}"${layer.key === profileOf(current).layer ? ' open' : ''}><summary class="prompt__layer-name">${escape(layer.name)}</summary><ul class="prompt__people">${profiles.filter((profile) => profile.layer === layer.key).map((profile) => `<li class="prompt__person" data-person="${profile.key}"${profile.key === current ? ' data-current' : ''}><button type="button" class="prompt__profile" data-pick="${profile.key}" data-scene="0">${escape(profile.name)}</button><ul class="prompt__workflows">${scenes[profile.key].map((entry, index) => `<li><button type="button" class="prompt__workflow" data-pick="${profile.key}" data-scene="${index}"${profile.key === current && index === scene ? ' aria-current="true"' : ''}>${escape(workflowName(entry.workflow))}</button></li>`).join('')}</ul></li>`).join('')}</ul></details>`).join('');
}

/**
 * The steps of a session's workflow, each with who acts at it: the person, or agents; as a trail, each a button that
 * plays the session again from it (Clément Cazaud, 5 December 2026: "Make steps (being like breadcrumb somehow)
 * clickable / playable"), the replay's to enable up to the next decision the visitor has not taken.
 */
export function stepsHtml(profile: ProfileKey, index: number) {
  const steps = safWorkflows[scenes[profile][index].workflow].kind === 'loop' ? loopSteps : transitionSteps;
  return steps.map((step, at) => `<li class="prompt__step" data-actor="${step.actor}" data-step="${at + 1}"><button type="button" class="prompt__step-go" data-goto="${at + 1}" title="Play from ${escape(step.name)}" disabled><span class="prompt__step-icon" aria-hidden="true"></span><span class="prompt__step-name">${escape(step.name)}</span></button></li>`).join('');
}

/**
 * The feedback written for a session, ready in the input at its first gate (Clément Cazaud, 5 December 2026: "find some
 * way to integrate an action in chat input for feedback"): its name as the session gives it, its words, and the arrow
 * that sends it. Nothing for a workflow without a gate.
 */
export function feedbackHtml(profile: ProfileKey, index: number) {
  const scene = scenes[profile][index];
  if (safWorkflows[scene.workflow].kind !== 'loop' || !scene.feedback) return '';
  const [, label] = scene.choices ?? ['Accept', 'Feedback'];
  return `<span class="prompt__suggest-tag">${escape(label)}</span><span class="sr-only">: </span><span class="prompt__suggest-text">${escape(scene.feedback.text)}</span><span class="prompt__suggest-send" aria-hidden="true">${sendArrow}</span>`;
}

/**
 * The main artifact at a gate, simplified (Clément Cazaud, 4 December 2026: "let the visitor consult the artifact,
 * very simply; real ones can be heavy"): what it is, its fields, what the visitor's feedback added, marked new, and the
 * verdict of each expert. `waiting`: the gate waits for the visitor, who can decide from here too.
 */
export function panelHtml(id: string, profile: ProfileKey, index: number, round: 1 | 2, waiting: boolean) {
  const scene = scenes[profile][index];
  const workflow = safWorkflows[scene.workflow];
  const artifact = artifactOf(scene, round);
  const [accept, feedback] = scene.choices ?? ['Accept', 'Feedback'];
  const fields = artifact.fields.map((field) => {
    const entry = (item: { text: string; added: boolean }) => (item.added ? `<span class="prompt__new">New</span> ${escape(item.text)}` : escape(item.text));
    const value = field.list ? `<ul>${field.entries.map((item) => `<li${item.added ? ' class="is-added"' : ''}>${entry(item)}</li>`).join('')}</ul>` : entry(field.entries[0]);
    return `<dt>${escape(field.label)}</dt><dd${!field.list && field.entries[0].added ? ' class="is-added"' : ''}>${value}</dd>`;
  }).join('');
  const rows = workflow.experts.map((expert) => {
    const finding = scene.findings?.find((entry) => entry.by === expert);
    if (!finding) return { expert, tag: 'No finding' };
    return finding.deferred
      ? { expert, tag: 'Deferred', tone: 'finding', text: `${finding.text} Deferred: ${finding.answer}.` }
      : { expert, tag: 'Answered', tone: 'answered', text: `${finding.text} Your agent ${finding.answer}.` };
  });
  const again = round === 2 ? `<p class="prompt__panel-note">Run again with your feedback: no new finding.</p>` : '';
  const state = waiting ? 'At your gate' : round === 2 ? 'Revised with your feedback' : 'Decided';
  const foot = waiting
    ? `<div class="prompt__panel-foot">${round === 1 ? `<button type="button" class="prompt__act prompt__act--feedback" data-act="feedback">${escape(feedback)}</button>` : ''}<button type="button" class="prompt__act prompt__act--accept" data-act="accept">${escape(accept)}</button></div>`
    : '';
  return `<div class="prompt__panel-head"><span class="prompt__doc" aria-hidden="true"></span><div><p class="prompt__card-kind">${escape(artifact.kind)}</p><h3 class="prompt__panel-title" id="${id}-panel-title" tabindex="-1">${escape(artifact.name)}</h3><p class="prompt__panel-state">${state}</p></div><button type="button" class="prompt__close" data-close aria-label="Close the review"></button></div><div class="prompt__panel-body"><dl class="prompt__fields">${fields}</dl><h4 class="prompt__panel-sub">The experts’ verdicts</h4>${verdicts(rows)}${again}</div>${foot}`;
}
