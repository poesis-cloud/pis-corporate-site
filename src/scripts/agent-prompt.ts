/**
 * agent-prompt.ts — replays the sessions of AgentPrompt.astro line by line.
 *
 * The opening profile's sessions are in the page; the sessions of any other profile are written
 * with the same writer when it is chosen. With reduced motion a session is shown whole and nothing
 * moves. The replay plays only while the prompt is in view, and pauses on request.
 *
 * Until the visitor chooses, the replay follows the work: once a session is over, it goes to the
 * session its hand-off leads to; else to the profile's next workflow; else back to the first
 * profile. Once the visitor has chosen a profile, a workflow or a hand-off, the replay plays that
 * profile's workflows one after the other, then stops; each hand-off offers the next person's
 * session.
 *
 * The sidebar of the window lists the people by layer, with their workflows (Clément Cazaud,
 * 1 December 2026): the person at work is lit, the workflow playing marked, and the line over the
 * chat says "You are the ...". When the replay follows a hand-off, the light moves to the next person
 * with a flash, and the line changes, lit too, so that the reader sees who "You" is now. On a phone,
 * that line opens the sidebar.
 *
 * The person's messages are typed in the input at the bottom, then land whole in the conversation,
 * as a sent message (Clément Cazaud, 27 November 2026); nothing is typed inside the conversation.
 *
 * The domain chosen, here or in "Find your path", lists the organizations that cover it and opens
 * on a profile that works in it. With none to cover it, the replay stops; chosen here, the domain
 * takes the visitor to "Find your path", as "Your own organization" does.
 */
import { domainOpening, followOf, profileOf, profiles, scenes, workflowName, type ProfileKey } from '../data/agent-sessions.ts';
import { sessionHtml } from './agent-transcript.ts';
import { goToFinder, isFollowed } from './domain-choice.ts';

/** The wait before a line, by kind, plus the time to read the line before it. */
const pauses: { [kind: string]: number } = { you: 900, agent: 1400, harness: 800, ok: 1200, no: 1400, gate: 1600, from: 600, to: 1400 };
const readingPerCharacter = 15;
const typingStep = 30;
const afterSession = 5000;

function setUp(root: HTMLElement) {
  const id = root.id;
  const side = root.querySelector<HTMLElement>('[data-prompt-side]');
  const sessions = root.querySelector<HTMLElement>('[data-prompt-sessions]');
  const you = root.querySelector<HTMLButtonElement>('[data-prompt-you]');
  const who = root.querySelector<HTMLElement>('[data-prompt-who]');
  const what = root.querySelector<HTMLElement>('[data-prompt-what]');
  const screen = root.querySelector<HTMLElement>('[data-screen]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-toggle]');
  const replay = root.querySelector<HTMLButtonElement>('[data-replay]');
  const domain = root.querySelector<HTMLSelectElement>('[data-prompt-domain]');
  const organization = root.querySelector<HTMLSelectElement>('[data-prompt-organization]');
  const input = root.querySelector<HTMLElement>('[data-prompt-input]');
  const draft = root.querySelector<HTMLElement>('[data-prompt-draft]');
  /** The input empties, as once a message is sent. */
  const clear = () => { if (draft) draft.textContent = ''; input?.classList.remove('is-drafting'); };
  /** The line being typed in the input, if any. */
  let drafting: HTMLElement | null = null;
  if (!side || !sessions || !you || !who || !what || !screen) return;
  const wide = matchMedia('(min-width: 760px)');

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let profile = (root.dataset.profile ?? profiles[0].key) as ProfileKey;
  let scene = 0;
  let next = 0;
  let timer = 0;
  let paused = false;
  let visible = false;
  /** The visitor chose: the replay stays on the profile chosen. */
  let chosen = false;
  let coverage: { [domain: string]: [string, string][] } = {};
  try { coverage = JSON.parse(organization?.dataset.coverage ?? '{}'); } catch { /* the organizations stay as written */ }
  const own = organization?.querySelector<HTMLOptionElement>('option[value="own"]') ?? null;
  const covered = () => root.dataset.ready !== 'none';

  const people = [...sessions.querySelectorAll<HTMLElement>('[data-person]')];
  const workflows = [...sessions.querySelectorAll<HTMLButtonElement>('.prompt__workflow')];
  const currentWorkflow = () => workflows.find((button) => button.getAttribute('aria-current') === 'true');
  const log = () => screen.querySelector<HTMLElement>(`[data-log][data-scene="${scene}"]`);
  const lines = () => [...(log()?.querySelectorAll<HTMLElement>('[data-line]') ?? [])];
  const toBottom = () => {
    screen.scrollTop = screen.scrollHeight;
    screen.classList.toggle('is-scrolled', screen.scrollTop > 0);
  };
  const wait = (index: number, kind: string) => {
    if (index === 0) return 500;
    const before = lines()[index - 1].querySelector('.prompt__body')?.textContent?.length ?? 0;
    // A line the person typed was read while it was typed.
    const reading = lines()[index - 1].dataset.kind === 'you' ? 0 : before * readingPerCharacter;
    return (pauses[kind] ?? 1000) + reading;
  };
  const stop = () => { window.clearTimeout(timer); timer = 0; };

  /** Keeps an entry of the sidebar in its view, scrolling the sidebar alone, never the page. */
  const keep = (element: HTMLElement) => {
    const frame = side.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    if (box.top < frame.top) side.scrollTop -= frame.top - box.top + 8;
    else if (box.bottom > frame.bottom) side.scrollTop += box.bottom - frame.bottom + 8;
  };

  /** The sidebar and the line over the chat say who is at work, and on what; `arriving`, lit, after a hand-off. */
  const mark = (arriving: boolean) => {
    for (const person of people) {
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
    for (const button of workflows) {
      if (button.dataset.pick === profile && Number(button.dataset.scene) === scene) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    who.textContent = profileOf(profile).name;
    what.textContent = workflowName(scenes[profile][scene].workflow);
    you.classList.remove('is-changing');
    if (arriving) { void you.offsetWidth; you.classList.add('is-changing'); }
  };

  /** Shows a profile's session: writes the profile's sessions when the profile changes. */
  const show = (key: ProfileKey, index: number, arriving = false) => {
    const changed = key !== profile;
    if (changed) {
      profile = key;
      root.dataset.profile = key;
      screen.innerHTML = scenes[key].map((_, at) => sessionHtml(id, key, at, at === index)).join('');
    }
    scene = index;
    screen.querySelectorAll<HTMLElement>('[data-log]').forEach((entry) => entry.classList.toggle('is-current', Number(entry.dataset.scene) === index));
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

  function reset() {
    stop();
    next = 0;
    drafting = null;
    clear();
    for (const line of lines()) line.classList.remove('is-on');
    screen.scrollTop = 0;
    toBottom();
  }

  /** Sends the line typed: the input empties, and the message lands whole in the conversation. */
  function send(line: HTMLElement) {
    drafting = null;
    clear();
    line.classList.add('is-on');
    toBottom();
  }

  /** Types the person's message in the input, then sends it. */
  function type(line: HTMLElement, done: () => void) {
    const words = line.querySelector<HTMLElement>('.prompt__typed')?.textContent ?? '';
    if (!draft || !words) { send(line); return done(); }
    drafting = line;
    input?.classList.add('is-drafting');
    draft.textContent = '';
    let at = 0;
    const tick = () => {
      at += 1;
      draft.textContent = words.slice(0, at);
      if (at < words.length) timer = window.setTimeout(tick, typingStep);
      else timer = window.setTimeout(() => { send(line); done(); }, 350);
    };
    timer = window.setTimeout(tick, typingStep);
  }

  /** Once a session is over: the next one, as said at the top of this file. */
  function after() {
    const count = scenes[profile].length;
    const nextOfProfile = scene + 1 < count ? { profile, scene: scene + 1 } : null;
    const target = chosen ? nextOfProfile : followOf(profile, scenes[profile][scene]) ?? nextOfProfile ?? { profile: profiles[0].key, scene: 0 };
    if (!target) return;
    timer = window.setTimeout(() => { show(target.profile, target.scene, !chosen); reset(); step(); }, afterSession);
  }

  function step() {
    if (paused || !visible || !covered()) return;
    const all = lines();
    if (next >= all.length) return after();
    const line = all[next];
    timer = window.setTimeout(() => {
      const advance = () => { next += 1; step(); };
      if (line.dataset.kind === 'you') return type(line, advance);
      line.classList.add('is-on');
      toBottom();
      advance();
    }, wait(next, line.dataset.kind ?? 'agent'));
  }

  function setPaused(value: boolean) {
    paused = value;
    root.classList.toggle('is-paused', value);
    toggle?.setAttribute('aria-label', value ? 'Play the replay' : 'Pause the replay');
    stop();
    // A message being typed is sent at once, so that a pause never leaves half a sentence.
    if (drafting) { send(drafting); next += 1; }
    if (!value) step();
  }

  function live(on: boolean) {
    root.classList.toggle('is-live', on);
    if (toggle) toggle.hidden = !on;
    if (replay) replay.hidden = !on;
    stop();
    if (on) { reset(); step(); } else toBottom();
  }

  /** The visitor chooses a profile and one of its sessions. */
  function pick(key: ProfileKey, index: number) {
    chosen = true;
    stop();
    show(key, index);
    if (!root.classList.contains('is-live')) { screen.scrollTop = 0; return; }
    if (paused) setPaused(false);
    reset();
    step();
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
    if (!was && root.classList.contains('is-live')) { reset(); step(); }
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
    if (!profileOf(key)) return;
    pick(key, Number(button.dataset.scene) || 0);
    if (!wide.matches) fold(false);
  });
  you.addEventListener('click', () => fold(!root.classList.contains('is-menu')));

  // A hand-off leads to the next person's session: the window comes into view, the light on that person.
  screen.addEventListener('click', (event) => {
    const follow = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('[data-follow]') : null;
    if (!follow) return;
    const key = follow.dataset.follow as ProfileKey;
    if (!profileOf(key)) return;
    event.preventDefault();
    pick(key, Number(follow.dataset.followScene) || 0);
    root.querySelector('.prompt__window')?.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
    currentWorkflow()?.focus({ preventScroll: true });
  });

  toggle?.addEventListener('click', () => setPaused(!paused));
  replay?.addEventListener('click', () => { if (paused) setPaused(false); reset(); step(); });

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (!root.classList.contains('is-live')) return;
    if (visible && !timer) step();
    if (!visible) stop();
  }, { threshold: .35 }).observe(root);

  still.addEventListener('change', () => live(!still.matches));
  show(profile, 0);
  live(!still.matches);
}

document.querySelectorAll<HTMLElement>('[data-prompt]').forEach(setUp);
