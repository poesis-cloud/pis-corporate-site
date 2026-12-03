/**
 * agent-transcript.ts — writes the transcript of one session of the use case as HTML. One writer for
 * both sides: the page is built with the opening profile's sessions in it, readable without
 * JavaScript, and the replay writes the session of any profile the visitor picks, the same way. The
 * sessions are listed in the sidebar of the window (src/components/AgentPrompt.astro), no longer as
 * tabs (Clément Cazaud, 1 December 2026).
 */
import { followOf, linesOf, profileOf, scenes, workflowName, type ProfileKey, type SessionLine } from '../data/agent-sessions.ts';

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * One line of the chat (Clément Cazaud, 26 November 2026: who writes, the person or an agent,
 * must be plain): the person's messages on the right, in their own bubble, signed "You"; an
 * agent's on the left, beside its avatar, signed with its role; what the harness checked, what
 * was recorded and the hand-offs between people, as notes in the middle.
 */
function line(item: SessionLine, you: string, follow: string) {
  const open = `<li class="prompt__line prompt__line--${item.kind}" data-line data-kind="${item.kind}">`;
  switch (item.kind) {
    case 'you':
      return `${open}<div class="prompt__bubble prompt__body"><p class="prompt__who">You</p><p><span class="sr-only">You, the ${escape(you)}: ${escape(item.text)}</span><span class="prompt__typed" aria-hidden="true">${escape(item.text)}</span></p></div></li>`;
    case 'agent':
    case 'gate': {
      const choices = item.kind === 'gate'
        ? `<p class="prompt__choices"><span class="sr-only">Your choices: </span>${item.choices.map((choice, at) => `<span class="prompt__choice${at === 0 ? ' is-picked' : ''}">${escape(choice)}</span>`).join('')}</p>`
        : '';
      const who = item.kind === 'gate' ? `${escape(item.name)} <span>· your decision</span>` : escape(item.name);
      return `${open}<span class="prompt__avatar" aria-hidden="true">AI</span><div class="prompt__bubble prompt__body"><p class="prompt__who">${who}</p><p>${escape(item.text)}</p>${choices}</div></li>`;
    }
    case 'harness':
    case 'ok':
    case 'no':
      return `${open}<p class="prompt__note prompt__body"><span aria-hidden="true">${item.kind === 'no' ? '✗' : '✓'}</span> ${escape(item.text)}</p></li>`;
    case 'from':
      return `${open}<div class="prompt__handoff-card prompt__body"><p class="prompt__handoff">Handed to you by the ${escape(profileOf(item.profile).name)}</p><p>${escape(item.text)}</p></div></li>`;
    case 'to':
      return `${open}<div class="prompt__handoff-card prompt__body"><p class="prompt__handoff">You hand off to the ${escape(profileOf(item.profile).name)}</p><p>${escape(item.text)}</p>${follow}</div></li>`;
  }
}

/** The transcript of one session: the profile's scene at that place. */
export function sessionHtml(id: string, profile: ProfileKey, index: number, current = true) {
  const person = profileOf(profile);
  const scene = scenes[profile][index];
  const next = followOf(profile, scene);
  const follow = next
    ? `<p><a class="prompt__follow" href="#${id}" data-follow="${next.profile}" data-follow-scene="${next.scene}">See the ${escape(profileOf(next.profile).name)}’s session <span aria-hidden="true">→</span></a></p>`
    : '';
  const lines = linesOf(scene).map((item) => line(item, person.name, follow)).join('');
  const label = `${person.name}: ${workflowName(scene.workflow)}`;
  return `<ol class="prompt__log${current ? ' is-current' : ''}" id="${id}-${profile}-${index}" aria-label="${escape(label)}" data-log="${profile}" data-scene="${index}">${lines}</ol>`;
}
