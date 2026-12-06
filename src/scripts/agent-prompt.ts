/**
 * agent-prompt.ts — plays the sessions of AgentPrompt.astro, at the visitor's pace (Clément Cazaud, 4 December 2026:
 * "it goes too fast, the visitor can't follow; going from one workflow to the next must be their command").
 *
 * A session plays line by line while the window is in view: the person's messages typed in the input, then sent;
 * the agents' replies after the time to read the line before; the experts of a review one after the other; what the
 * harness runs, in its notification, a command after the other, each by its name then with its status. It stops
 * at the gate and waits for the visitor: Review, its main button, opens the artifact, simplified, in a panel; Accept,
 * beside it, records the decision; the feedback written for the scene waits in the input, ready to send, and once
 * sent the workflow runs again with it as its subject, up to a second gate (Clément Cazaud, 5 December 2026: "Make a
 * Review primary button, an accept secondary button, and find some way to integrate an action in chat input for
 * feedback"). At the end of a session it waits again: the visitor goes on, to the person handed to or to the next
 * workflow, with the button that ends the session, or picks any person or workflow in the sidebar. Nothing moves on
 * by itself. Over the chat, who the visitor is, the workflow running and its state, and the steps of the workflow,
 * the current one lit, as a trail: a step plays the session again from it (the same day: "Make steps (being like
 * breadcrumb somehow) clickable / playable"), up to the next decision the visitor has not taken.
 *
 * With reduced motion, nothing moves: the lines up to the next stop are shown at once. The skip control does the same
 * on request. The pause control holds the replay; a message being typed is sent whole.
 *
 * The sidebar of the window lists the people by layer, with their workflows (Clément Cazaud, 1 December 2026): the
 * person at work is lit, the workflow playing marked. When the visitor follows a hand-off, the light moves to the next
 * person with a flash, and their name over the chat changes, lit too. On a phone, that line opens the sidebar.
 *
 * The domain chosen, here or in "Find your path", lists the organizations that cover it and opens on a profile that
 * works in it. With none to cover it, the replay stops; chosen here, the domain takes the visitor to "Find your path",
 * as "Your own organization" does.
 *
 * What the visitor does is measured (src/scripts/analytics.ts): the artifact reviewed, the decision at the gate, the
 * step played again, the way on taken.
 */
import { domainOpening, profileOf, scenes, workflowName, type ProfileKey } from '../data/agent-sessions.ts';
import { locationOf, send as measure } from './analytics.ts';
import { feedbackHtml, panelHtml, sessionHtml, sidebarHtml, stepsHtml } from './agent-transcript.ts';
import { goToFinder, isFollowed } from './domain-choice.ts';

/** The wait before a line, by kind, plus the time to read the line before it. */
const pauses: { [kind: string]: number } = { from: 500, you: 800, agent: 1000, review: 900, harness: 700, gate: 1000, to: 1000, next: 800 };
const readingPerCharacter = 32;
const typingStep = 32;
/** From one expert of a review to the next, and after the last. */
const rowStep = 650;
const afterRows = 1000;
/** A command of the harness: the time it runs, the time its status shows; and after the last, the notification as it stays. */
const callRuns = 190;
const callSaid = 260;
const afterCalls = 600;
/** Right after the visitor's choice, the next line comes at once. */
const afterChoice = 250;

type Decision = 'feedback' | 'accept';

function setUp(root: HTMLElement) {
  const id = root.id;
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector);
  const side = find<HTMLElement>('[data-prompt-side]');
  const sessions = find<HTMLElement>('[data-prompt-sessions]');
  const you = find<HTMLButtonElement>('[data-prompt-you]');
  const who = find<HTMLElement>('[data-prompt-who]');
  const what = find<HTMLElement>('[data-prompt-what]');
  const label = find<HTMLElement>('[data-prompt-state]');
  const steps = find<HTMLElement>('[data-prompt-steps]');
  const screen = find<HTMLElement>('[data-screen]');
  const frame = find<HTMLElement>('[data-prompt-frame]');
  const panel = find<HTMLElement>('[data-prompt-panel]');
  const status = find<HTMLElement>('[data-prompt-status]');
  const toggle = find<HTMLButtonElement>('[data-toggle]');
  const replay = find<HTMLButtonElement>('[data-replay]');
  const skip = find<HTMLButtonElement>('[data-skip]');
  const domain = find<HTMLSelectElement>('[data-prompt-domain]');
  const organization = find<HTMLSelectElement>('[data-prompt-organization]');
  const input = find<HTMLElement>('[data-prompt-input]');
  const draft = find<HTMLElement>('[data-prompt-draft]');
  const suggest = find<HTMLButtonElement>('[data-prompt-feedback]');
  if (!side || !sessions || !you || !who || !what || !label || !steps || !screen || !frame || !panel) return;
  const wide = matchMedia('(min-width: 760px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  let profile = (root.dataset.profile ?? 'product-manager') as ProfileKey;
  let scene = 0;
  /** The next line to show, the last one shown, and the timer of what comes next. */
  let next = 0;
  let last: HTMLElement | null = null;
  let timer = 0;
  let paused = false;
  let visible = false;
  /** Up to the next stop at once: on request, or always with reduced motion. */
  let skipping = false;
  /** What the replay waits for: the visitor's decision at a gate, or their way on at the end. */
  let waiting: 'gate' | 'end' | null = null;
  let gate: HTMLElement | null = null;
  /** The visitor gave feedback: the workflow runs again. */
  let branch = false;
  /** The visitor just chose: what follows comes at once. */
  let chose = false;
  /** The feedback was sent from the input, where its words were: it goes whole, without being typed again. */
  let whole = false;
  /** The person's message being typed, and the button that opened the panel. */
  let typing: HTMLElement | null = null;
  /** The notification of the harness whose commands are running. */
  let relaying: HTMLElement | null = null;
  let opener: HTMLElement | null = null;
  let coverage: { [domain: string]: [string, string][] } = {};
  try { coverage = JSON.parse(organization?.dataset.coverage ?? '{}'); } catch { /* the organizations stay as written */ }
  const own = organization?.querySelector<HTMLOptionElement>('option[value="own"]') ?? null;
  const covered = () => root.dataset.ready !== 'none';
  const quick = () => skipping || still.matches;
  const useCase = () => workflowName(scenes[profile][scene].workflow);
  const track = (name: string, params: { [key: string]: string }) => measure(name, { ...params, location: locationOf(root) });

  const lines = () => [...screen.querySelectorAll<HTMLElement>('[data-log] [data-line]')];
  const toBottom = () => {
    screen.scrollTop = screen.scrollHeight;
    screen.classList.toggle('is-scrolled', screen.scrollTop > 0);
  };
  const stop = () => { window.clearTimeout(timer); timer = 0; };
  const later = (run: () => void, wait: number) => { timer = window.setTimeout(() => { timer = 0; run(); }, wait); };
  /** The input empties, as once a message is sent. */
  const clear = () => { if (draft) draft.textContent = ''; input?.classList.remove('is-drafting'); };

  /** Keeps an entry of the sidebar in its view, scrolling the sidebar alone, never the page. */
  const keep = (element: HTMLElement) => {
    const box = side.getBoundingClientRect();
    const entry = element.getBoundingClientRect();
    if (entry.top < box.top) side.scrollTop -= box.top - entry.top + 8;
    else if (entry.bottom > box.bottom) side.scrollTop += entry.bottom - box.bottom + 8;
  };

  /** A line is on the visitor's way: what their feedback runs, once they gave it. */
  const onWay = (line: HTMLElement) => line.dataset.part !== 'feedback' || branch;

  /** Where a step starts on the visitor's way: in the run again with their feedback, once they gave it, if it has it. */
  const firstOf = (at: number) => {
    const all = lines();
    const of = (line: HTMLElement) => Number(line.dataset.step) === at && onWay(line);
    const again = branch ? all.findIndex((line) => of(line) && Boolean(line.dataset.part)) : -1;
    return again >= 0 ? again : all.findIndex(of);
  };

  /** How far the visitor can go: up to the first gate on their way they have not decided at, or to the end. */
  const reach = () => {
    const all = lines();
    const held = all.findIndex((line) => line.dataset.kind === 'gate' && onWay(line) && !line.dataset.decided);
    return held < 0 ? all.length - 1 : held;
  };

  /** The steps over the chat: those done, and the current one; each to play again, up to how far the visitor can go. */
  const step = (at: number) => {
    const far = reach();
    for (const item of steps.querySelectorAll<HTMLElement>('[data-step]')) {
      const index = Number(item.dataset.step);
      item.classList.toggle('is-done', index < at);
      const go = item.querySelector<HTMLButtonElement>('[data-goto]');
      if (!go) continue;
      if (index === at) go.setAttribute('aria-current', 'step');
      else go.removeAttribute('aria-current');
      const first = firstOf(index);
      go.disabled = first < 0 || first > far;
    }
  };

  /** The feedback of the session, ready in the input at its first gate; or put away. */
  const suggesting = (on: boolean) => {
    if (!suggest || !input) return;
    const words = on ? feedbackHtml(profile, scene) : '';
    suggest.innerHTML = words;
    suggest.hidden = !words;
    input.classList.toggle('is-suggesting', Boolean(words));
  };

  /** A gate as before the visitor's decision: its choices off until the replay reaches it again. */
  const undecide = (line: HTMLElement) => {
    delete line.dataset.decided;
    line.classList.remove('is-waiting');
    for (const button of line.querySelectorAll<HTMLButtonElement>('[data-act]')) { button.disabled = true; button.classList.remove('is-picked'); }
  };

  /** The state of the workflow, over the chat: running, waiting for the visitor, done; said to a screen reader. */
  const state = (value: 'running' | 'waiting' | 'done', say = '') => {
    root.dataset.state = value;
    label.textContent = value === 'waiting' ? 'Waiting for your decision' : value === 'done' ? 'Workflow done' : 'Running workflow';
    if (status) status.textContent = say;
    if (skip) skip.hidden = value !== 'running';
  };

  /** The sidebar and the line over the chat say who is at work, and on what; `arriving`, lit, after a hand-off. */
  const mark = (arriving: boolean) => {
    for (const person of sessions.querySelectorAll<HTMLElement>('[data-person]')) {
      const on = person.dataset.person === profile;
      person.toggleAttribute('data-current', on);
      person.classList.remove('is-arriving');
      if (on) {
        const layer = person.closest('details');
        if (layer && !layer.open) layer.open = true;
        if (arriving) { void person.offsetWidth; person.classList.add('is-arriving'); }
        keep(person);
      }
    }
    for (const button of sessions.querySelectorAll<HTMLButtonElement>('.prompt__workflow')) {
      if (button.dataset.pick === profile && Number(button.dataset.scene) === scene) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    who.textContent = profileOf(profile).name;
    what.textContent = useCase();
    steps.innerHTML = stepsHtml(profile, scene);
    you.classList.remove('is-changing');
    if (arriving) { void you.offsetWidth; you.classList.add('is-changing'); }
  };

  /** Shows a session: writes it, unless it is the one in the page. */
  const show = (key: ProfileKey, index: number, arriving = false) => {
    const changed = key !== profile;
    if (!screen.querySelector(`[data-log="${key}"][data-scene="${index}"]`)) screen.innerHTML = sessionHtml(id, key, index);
    profile = key;
    scene = index;
    root.dataset.profile = key;
    mark(changed && arriving);
  };

  /** On a phone, the line over the chat opens the sidebar, and a choice closes it. */
  const fold = (open: boolean) => {
    root.classList.toggle('is-menu', open);
    you.setAttribute('aria-expanded', String(open));
  };
  const fit = () => { you.disabled = wide.matches; if (wide.matches) fold(false); };
  wide.addEventListener('change', fit);
  fit();

  /** The session from its start: nothing shown, no choice made. */
  function reset() {
    stop();
    close(false, false);
    next = 0;
    last = null;
    waiting = null;
    gate = null;
    branch = false;
    chose = false;
    whole = false;
    skipping = false;
    typing = null;
    relaying = null;
    clear();
    suggesting(false);
    for (const item of screen!.querySelectorAll<HTMLElement>('[data-line], [data-row]')) item.classList.remove('is-on', 'is-waiting');
    for (const line of screen!.querySelectorAll<HTMLElement>('[data-line][data-kind="harness"]')) settle(line);
    for (const line of screen!.querySelectorAll<HTMLElement>('[data-line][data-kind="gate"]')) undecide(line);
    state('running');
    step(0);
    screen!.scrollTop = 0;
    toBottom();
  }

  /** The wait before a line: its pause, and the time to read the line before it. */
  function wait(line: HTMLElement) {
    if (chose) { chose = false; return afterChoice; }
    if (!last) return 600;
    const kind = last.dataset.kind;
    // A line the person typed was read while it was typed; the experts of a review and the commands of the harness, as
    // they came; a notification of the harness shown at once, at a glance.
    const reading = kind === 'you' || kind === 'review' || kind === 'harness' ? 0 : (last.querySelector('.prompt__body')?.textContent?.length ?? 0) * readingPerCharacter;
    return (pauses[line.dataset.kind ?? 'agent'] ?? 1000) + reading;
  }

  /** A line shows: the steps follow it. */
  function reveal(line: HTMLElement) {
    line.classList.add('is-on');
    last = line;
    step(Number(line.dataset.step));
    toBottom();
  }

  /** Plays on from the next line, up to the next stop. */
  function play() {
    if (paused || !visible || !covered() || waiting || timer || !panel!.hidden) return;
    const all = lines();
    // What the visitor's feedback runs is skipped unless they gave it.
    while (next < all.length && all[next].dataset.part === 'feedback' && !branch) next += 1;
    if (next >= all.length) return finish();
    const line = all[next];
    later(() => enter(line), quick() ? 0 : wait(line));
  }

  function advance() {
    next += 1;
    play();
  }

  function enter(line: HTMLElement) {
    const kind = line.dataset.kind;
    if (kind === 'you') return type(line);
    reveal(line);
    if (kind === 'review') return review(line);
    if (kind === 'harness') return relay(line);
    if (kind === 'gate') return hold(line);
    advance();
  }

  /** Sends the line typed: the input empties, and the message lands whole in the conversation. */
  function sent(line: HTMLElement) {
    typing = null;
    clear();
    reveal(line);
  }

  /** Types the person's message in the input, then sends it. */
  function type(line: HTMLElement) {
    const words = line.querySelector<HTMLElement>('.prompt__typed')?.textContent ?? '';
    if (quick() || !draft || !words) { whole = false; sent(line); return advance(); }
    // The feedback sent from the input: written there already, it goes at once.
    if (whole) {
      whole = false;
      typing = line;
      input?.classList.add('is-drafting');
      draft.textContent = words;
      later(() => { sent(line); advance(); }, 300);
      return;
    }
    typing = line;
    input?.classList.add('is-drafting');
    draft.textContent = '';
    let at = 0;
    const tick = () => {
      at += 1;
      draft.textContent = words.slice(0, at);
      if (at < words.length) later(tick, typingStep);
      else later(() => { sent(line); advance(); }, 350);
    };
    later(tick, typingStep);
  }

  /** The experts of a review, one after the other, each with its verdict. */
  function review(line: HTMLElement) {
    const rows = [...line.querySelectorAll<HTMLElement>('[data-row]')].filter((row) => !row.classList.contains('is-on'));
    if (quick()) { for (const row of rows) row.classList.add('is-on'); toBottom(); return advance(); }
    const each = () => {
      const row = rows.shift();
      if (!row) return later(advance, afterRows);
      row.classList.add('is-on');
      toBottom();
      later(each, rowStep);
    };
    later(each, 400);
  }

  /** A notification of the harness as it stays: the entry it shows, every command it ran under it. */
  function settle(line: HTMLElement, ran = false) {
    if (relaying === line) relaying = null;
    line.querySelector('.prompt__notice')?.classList.remove('is-ticking');
    line.querySelector('[data-tick]')?.remove();
    if (ran) for (const row of line.querySelectorAll<HTMLElement>('[data-row]')) row.classList.add('is-on');
  }

  /**
   * A notification of the harness, as the harness runs (Clément Cazaud, 6 December 2026: "Elles disent ce qu'est en
   * train de faire le harness, comme dans une telle réelle application"): each command in the line in its turn, by its
   * name while it runs, then with its status; after the last, the line as it stays, the commands folded under it. A
   * notification the visitor has seen run comes at once.
   */
  function relay(line: HTMLElement) {
    const notice = line.querySelector<HTMLElement>('.prompt__notice');
    const shown = line.querySelector<HTMLElement>('[data-shown]');
    if (quick() || 'brief' in line.dataset || !notice || !shown) { settle(line, true); toBottom(); return advance(); }
    relaying = line;
    // What it ran: its rows, those not yet run when the replay comes back to it; or the one entry it shows.
    const rows = [...line.querySelectorAll<HTMLElement>('[data-row]')];
    const entries = rows.length ? rows.filter((row) => !row.classList.contains('is-on')) : [shown];
    // The command running, in the place of the entry shown, for the eye alone: the rows say it all to a screen reader.
    const tick = line.querySelector<HTMLElement>('[data-tick]') ?? document.createElement('span');
    tick.dataset.tick = '';
    tick.setAttribute('aria-hidden', 'true');
    shown.after(tick);
    notice.classList.add('is-ticking');
    const each = () => {
      const entry = entries.shift();
      // The notification is done from here on: a pause while it is read never runs its commands again.
      if (!entry) { settle(line, true); toBottom(); next += 1; return later(play, afterCalls); }
      tick.replaceChildren(...['.prompt__cmd', '.prompt__status'].flatMap((part) => { const node = entry.querySelector(part); return node ? [node.cloneNode(true)] : []; }));
      tick.classList.add('is-running');
      later(() => {
        tick.classList.remove('is-running');
        if (entry !== shown) entry.classList.add('is-on');
        later(each, callSaid);
      }, callRuns);
    };
    each();
  }

  /** The gate: the replay waits for the visitor's decision. */
  function hold(line: HTMLElement) {
    waiting = 'gate';
    gate = line;
    skipping = false;
    line.classList.add('is-waiting');
    for (const button of line.querySelectorAll<HTMLButtonElement>('[data-act]')) { button.disabled = false; button.classList.remove('is-picked'); }
    // At the first gate, the feedback written for the session waits in the input, ready to send.
    const first = line.dataset.round === '1';
    suggesting(first);
    state('waiting', `${line.querySelector('.prompt__card-name')?.textContent ?? 'The artifact'} is at your gate: review it, then accept it${first ? ', or send the feedback ready in the input' : ''}.`);
  }

  /** The end of a session: the replay waits for the visitor to go on. */
  function finish() {
    waiting = 'end';
    skipping = false;
    step(99);
    const on = screen!.querySelector<HTMLElement>('[data-continue]');
    state('done', `Workflow done. ${on?.textContent ?? ''}`.trim());
  }

  /** The visitor's decision at the gate: feedback runs the workflow again; accepting records it. `inInput`: the feedback
   * ready in the input, sent from there. */
  function decide(act: Decision, inInput = false) {
    if (waiting !== 'gate' || !gate) return;
    const held = gate;
    close(false, false);
    held.dataset.decided = act;
    for (const button of held.querySelectorAll<HTMLButtonElement>('[data-act]')) {
      button.disabled = button.dataset.act !== 'review';
      button.classList.toggle('is-picked', button.dataset.act === act);
    }
    held.classList.remove('is-waiting');
    // The feedback sent from the input stays there, whole, until it lands in the conversation.
    const words = suggest?.querySelector('.prompt__suggest-text')?.textContent ?? '';
    suggesting(false);
    whole = act === 'feedback' && inInput && Boolean(words);
    if (whole && draft) { draft.textContent = words; input?.classList.add('is-drafting'); }
    waiting = null;
    gate = null;
    track('use_case_decision', { use_case: useCase(), cta_id: act });
    const all = lines();
    if (act === 'feedback') branch = true;
    next = all.findIndex((line) => line.dataset.part === (act === 'feedback' ? 'feedback' : 'decision'));
    if (next < 0) next = all.length;
    state('running');
    chose = true;
    stop();
    step(Number(held.dataset.step));
    play();
  }

  /**
   * Plays the session again from a step (Clément Cazaud, 5 December 2026: "Make steps (being like breadcrumb somehow)
   * clickable / playable"): what came before it shows at once, as it was; what follows plays again, the decisions taken
   * from that step on undone, and with the decision at the first gate, the run again with the visitor's feedback.
   */
  function jump(at: number) {
    const all = lines();
    const target = firstOf(at);
    if (!covered() || target < 0 || target > reach()) return;
    stop();
    close(false, false);
    typing = null;
    whole = false;
    clear();
    suggesting(false);
    for (const line of all.slice(target)) if (line.dataset.kind === 'gate') undecide(line);
    branch = all.slice(0, target).some((line) => line.dataset.decided === 'feedback');
    all.forEach((line, index) => {
      const shown = index < target && onWay(line);
      line.classList.toggle('is-on', shown);
      for (const row of line.querySelectorAll<HTMLElement>('[data-row]')) row.classList.toggle('is-on', shown);
      if (line.dataset.kind === 'harness') settle(line);
    });
    last = all.slice(0, target).reverse().find((line) => line.classList.contains('is-on')) ?? null;
    next = target;
    waiting = null;
    gate = null;
    skipping = false;
    chose = true;
    state('running');
    step(at);
    toBottom();
    const name = steps!.querySelector(`[data-goto="${at}"] .prompt__step-name`)?.textContent ?? String(at);
    track('use_case_step', { use_case: useCase(), cta_id: name.toLowerCase() });
    if (paused) setPaused(false);
    else play();
  }

  /** The artifact at a gate, in the panel over the chat; the replay holds while it is open. */
  function open(button: HTMLElement) {
    const line = button.closest<HTMLElement>('[data-line]');
    if (!line) return;
    stop();
    // A message being typed is typed again, whole, once the panel closes.
    if (typing) { clear(); typing = null; }
    const round = line.dataset.round === '2' ? 2 : 1;
    panel!.innerHTML = panelHtml(id, profile, scene, round, waiting === 'gate' && gate === line);
    panel!.hidden = false;
    frame!.classList.add('is-reviewing');
    opener = button;
    panel!.querySelector<HTMLElement>('.prompt__panel-title')?.focus({ preventScroll: true });
    track('use_case_review', { use_case: useCase() });
  }

  function close(restore = true, resume = true) {
    if (panel!.hidden) return;
    panel!.hidden = true;
    panel!.innerHTML = '';
    frame!.classList.remove('is-reviewing');
    if (restore) opener?.focus({ preventScroll: true });
    opener = null;
    if (resume) play();
  }

  function setPaused(value: boolean) {
    paused = value;
    root.classList.toggle('is-paused', value);
    toggle?.setAttribute('aria-label', value ? 'Play the replay' : 'Pause the replay');
    toggle?.setAttribute('title', value ? 'Play the replay' : 'Pause the replay');
    stop();
    // A message being typed is sent at once, so that a pause never leaves half a sentence; a notification of the
    // harness stays as once all its commands ran, so that none is left running.
    if (typing) { sent(typing); next += 1; }
    if (relaying) { settle(relaying, true); next += 1; }
    if (!value) play();
  }

  /** The visitor chooses a session: in the sidebar, or the way on at the end of one. */
  function pick(key: ProfileKey, index: number, arriving = false) {
    stop();
    show(key, index, arriving);
    reset();
    if (paused) setPaused(false);
    else play();
  }

  /** A domain chosen, here (by the visitor) or in "Find your path" (followed). */
  function place(key: string, here: boolean) {
    const found = coverage[key] ?? [];
    const was = covered();
    root.dataset.ready = found.length ? 'some' : 'none';
    if (organization) {
      organization.replaceChildren(...found.map(([value, name]) => new Option(name, value)), ...(own ? [own] : []));
      organization.selectedIndex = 0;
    }
    if (!found.length) {
      stop();
      if (here) goToFinder();
      return;
    }
    // A domain of its own opens where its work starts, unless the profile shown already works in it.
    const opening = domainOpening[key];
    if (opening && !profileOf(profile).domains.includes(key)) return pick(opening, 0);
    if (!was) { reset(); play(); }
  }

  domain?.addEventListener('change', (event) => place(domain.value, !isFollowed(event)));
  organization?.addEventListener('change', () => {
    if (organization.value !== 'own') return;
    organization.selectedIndex = 0;
    goToFinder();
  });

  // A person or one of their workflows, picked in the sidebar.
  sessions.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-pick]') : null;
    if (!button) return;
    const key = button.dataset.pick as ProfileKey;
    if (!scenes[key]) return;
    pick(key, Number(button.dataset.scene) || 0);
    if (!wide.matches) fold(false);
  });
  you.addEventListener('click', () => fold(!root.classList.contains('is-menu')));

  // In the chat: the choices at the gate, and the way on at the end of a session.
  screen.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const act = target?.closest<HTMLButtonElement>('[data-act]');
    if (act && !act.disabled) {
      if (act.dataset.act === 'review') open(act);
      else decide(act.dataset.act as Decision);
      return;
    }
    const on = target?.closest<HTMLButtonElement>('[data-continue]');
    if (!on) return;
    const key = on.dataset.continue as ProfileKey;
    const index = Number(on.dataset.continueScene) || 0;
    if (!scenes[key]?.[index]) return;
    track('use_case_continue', { use_case: workflowName(scenes[key][index].workflow), cta_id: on.dataset.why ?? 'next' });
    pick(key, index, on.dataset.why === 'hand-off');
    root.querySelector('.prompt__window')?.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
    screen.setAttribute('tabindex', '-1');
    screen.focus({ preventScroll: true });
  });

  // The panel: closed by its button, by Escape or outside it; the decision can be taken from it.
  panel.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('[data-close]')) return close();
    const act = target?.closest<HTMLButtonElement>('[data-act]');
    if (!act || !gate) return;
    const held = gate;
    decide(act.dataset.act as Decision);
    // The focus goes back to the gate, on the review, the one of its buttons left to use.
    held.querySelector<HTMLButtonElement>('[data-act="review"]')?.focus({ preventScroll: true });
  });

  // The feedback ready in the input, sent; the focus goes to the gate, on its review.
  suggest?.addEventListener('click', () => {
    const held = gate;
    decide('feedback', true);
    held?.querySelector<HTMLButtonElement>('[data-act="review"]')?.focus({ preventScroll: true });
  });

  // A step of the workflow, played again from its start.
  steps.addEventListener('click', (event) => {
    const go = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-goto]') : null;
    if (go && !go.disabled) jump(Number(go.dataset.goto));
  });
  frame.addEventListener('click', (event) => { if (event.target === frame) close(); });
  root.addEventListener('keydown', (event) => {
    if (panel.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    // The focus stays in the panel while it is open.
    const buttons = [...panel.querySelectorAll<HTMLElement>('button')];
    const [first, end] = [buttons[0], buttons[buttons.length - 1]];
    if (!first) return;
    if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { event.preventDefault(); end.focus(); }
    else if (!event.shiftKey && (document.activeElement === end || !panel.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  });

  toggle?.addEventListener('click', () => setPaused(!paused));
  replay?.addEventListener('click', () => { reset(); if (paused) setPaused(false); else play(); });
  skip?.addEventListener('click', () => {
    skipping = true;
    stop();
    if (typing) { sent(typing); next += 1; }
    if (paused) setPaused(false);
    else play();
  });

  // A notification of the harness the visitor unfolds stays in view: the chat scrolls to what it holds, never the page.
  screen.addEventListener('toggle', (event) => {
    const notice = event.target;
    if (!(notice instanceof HTMLDetailsElement) || !notice.open) return;
    const [box, own] = [screen.getBoundingClientRect(), notice.getBoundingClientRect()];
    if (own.bottom > box.bottom) screen.scrollTop += Math.min(own.bottom - box.bottom + 8, own.top - box.top - 8);
  }, true);

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) play();
    else if (!typing && !relaying) stop();
  }, { threshold: .35 }).observe(root);

  // The replay takes over the page's transcript: the sidebar, the controls, and the session from its start.
  sessions.innerHTML = sidebarHtml(profile, 0);
  for (const control of [toggle, replay, skip]) if (control) control.hidden = false;
  root.classList.add('is-live');
  show(profile, 0);
  reset();
}

document.querySelectorAll<HTMLElement>('[data-prompt]').forEach(setUp);
