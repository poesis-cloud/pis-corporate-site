/**
 * contact-form.ts — behaviour of the contact form.
 *
 * Two transports, chosen at build time by the `data-endpoint` attribute:
 *   with an endpoint   the request is posted as JSON; the visitor is told it was
 *                      sent only when the endpoint confirms it
 *   without            the request becomes an email draft in the visitor's own
 *                      mail app, and the button says so
 * Without JavaScript the form's own `mailto:` action applies.
 */
import { briefMailto, buildPayload, contactFields, interpretResponse, slotIcs, slotLines, type ContactValues, type FieldKey, type Outcome, type Slot } from './contact-brief.ts';
import { locationOf, send as sendEvent, type Params } from './analytics.ts';

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const SEND_TIMEOUT_MS = 20_000;

/** A step of the form, sent once analytics are accepted (src/scripts/analytics.ts): its placement, and what the form
 * says of itself (its offer, the topic chosen, a demo first, a date proposed or not), never what was typed. */
function track(name: string, placement: string, context: Params = {}): void {
  sendEvent(name, { cta_id: placement, ...context });
}

function addTrap(form: HTMLFormElement): HTMLInputElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'brief-form__trap';
  wrapper.setAttribute('aria-hidden', 'true');
  const input = document.createElement('input');
  input.type = 'text';
  input.name = '_gotcha';
  input.tabIndex = -1;
  input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Leave this field empty');
  input.dataset.trap = '';
  wrapper.append(input);
  form.append(wrapper);
  return input;
}

/**
 * Arriving from an offer of the agentic transformation of Poesis (?offer=…, 2 December 2026), or on the page of one, the
 * request starts with the offer, in words they can read and change. Every offer is the agentic transformation, the first
 * topic. Nothing is stored: it is the address of the page that carries it. The path of the visitor (?path=…) is no
 * longer passed: the paths became situations, and the page of a stage is every situation's (the night of 2 December 2026).
 */
function prefill(form: HTMLFormElement): void {
  const params = new URLSearchParams(location.search);
  // A link may choose the first topic, as the help to get started does (?interest=partnership).
  const topic = form.querySelector<HTMLSelectElement>('[data-key="interest"]');
  const asked = params.get('interest') ?? '';
  if (topic && asked && [...topic.options].some((option) => option.value === asked)) topic.value = asked;
  let names: { offers?: Record<string, string> } = {};
  try { names = JSON.parse(form.dataset.context ?? '{}'); } catch { return; }
  const goal = form.querySelector<HTMLTextAreaElement>('[data-key="goal"]');
  const interest = form.querySelector<HTMLSelectElement>('[data-key="interest"]');
  const choose = (value: string) => { if (interest && [...interest.options].some((option) => option.value === value)) interest.value = value; };
  // Only a name the form carries becomes words, never a key of the prototype of an object (?offer=constructor).
  const named = (list: Record<string, string> | undefined, key: string) => (list && Object.hasOwn(list, key) ? list[key] : undefined);
  // The offer a link names, or else the one the page sells (2 December 2026: a page for each offer, its form at its end).
  const offer = named(names.offers, params.get('offer') ?? form.dataset.offer ?? '');
  if (!offer) return;
  if (goal && !goal.value.trim()) goal.value = `With Poesis, ${offer}.\n\n`;
  choose('transformation');
}

/**
 * The date the visitor proposes for the discovery call, on the form of the Discovery (the night of 2 December 2026): read
 * in their own time zone, checked (a weekday, from tomorrow on, a time with a date), written into the request, and given
 * back as a calendar file once the request is made.
 */
function slotOf(form: HTMLFormElement) {
  const fieldset = form.querySelector<HTMLFieldSetElement>('[data-slot]');
  if (!fieldset) return null;
  const date = fieldset.querySelector<HTMLInputElement>('[data-slot-key="date"]')!;
  const time = fieldset.querySelector<HTMLSelectElement>('[data-slot-key="time"]')!;
  const first = fieldset.querySelector<HTMLSelectElement>('[data-slot-key="first"]')!;
  // The demo asked for from the home page (?first=demo; Clément Cazaud, 3 December 2026: "beside your domain, a CTA book a
  // demo"): its option chosen, for the visitor to see and change.
  if (new URLSearchParams(location.search).get('first') === 'demo') first.value = 'demo';
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'your time zone';
  const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  date.min = day(1);
  const said = fieldset.querySelector<HTMLElement>('[data-slot-zone]');
  if (said) said.textContent = `In your time zone: ${zone}.`;
  const mark = (element: HTMLInputElement | HTMLSelectElement, valid: boolean) => {
    element.setAttribute('aria-invalid', String(!valid));
    const error = document.getElementById(`${element.id}-error`);
    if (error) error.hidden = valid;
  };
  for (const element of [date, time]) element.addEventListener('change', () => { if (element.getAttribute('aria-invalid') === 'true') mark(element, true); });
  return {
    /** The fields that are wrong, marked; none when the date and the time are both chosen, or both left empty. */
    check(): (HTMLInputElement | HTMLSelectElement)[] {
      const wrong: (HTMLInputElement | HTMLSelectElement)[] = [];
      const weekday = date.value ? new Date(`${date.value}T12:00:00`).getDay() : 1;
      const dateOk = !date.value || (date.value >= date.min && weekday !== 0 && weekday !== 6);
      const timeOk = !date.value || time.value !== '';
      mark(date, dateOk && (date.value !== '' || time.value === ''));
      mark(time, timeOk);
      if (!dateOk || (!date.value && time.value)) wrong.push(date);
      if (!timeOk) wrong.push(time);
      return wrong;
    },
    /** The proposed date, if one is. */
    slot(): Slot | undefined {
      if (!date.value || !time.value) return undefined;
      return { start: new Date(`${date.value}T${time.value}:00`), zone, demo: first.value === 'demo' };
    },
    demo: () => first.value === 'demo',
  };
}

function mount(form: HTMLFormElement): void {
  prefill(form);
  const slotting = slotOf(form);
  const ics = (form.parentElement ?? form).querySelector<HTMLElement>('[data-slot-ics]');
  const scope = form.parentElement ?? form;
  const status = scope.querySelector<HTMLElement>('[data-contact-status]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!status || !submit) return;

  const endpoint = form.dataset.endpoint ?? '';
  const email = form.dataset.email ?? '';
  const placement = form.dataset.source ?? 'contact';
  const context = (extra: Params = {}): Params => ({
    offer: form.dataset.offer,
    location: locationOf(form),
    topic: form.querySelector<HTMLSelectElement>('[data-key="interest"]')?.value,
    first: slotting ? (slotting.demo() ? 'demo' : 'call') : undefined,
    date_proposed: slotting ? Boolean(slotting.slot()) : undefined,
    ...extra,
  });
  const done = scope.querySelector<HTMLElement>('[data-contact-done]');
  const fallback = scope.querySelector<HTMLAnchorElement>('[data-contact-fallback]');
  // The field a person never sees: added here, so a visitor without scripts, whose form
  // falls back to an email draft, does not find it in that draft.
  const trap = endpoint ? addTrap(form) : null;
  const field = (key: FieldKey) => form.querySelector<Field>(`[data-key="${key}"]`);
  /** The fields of these keys that exist in the form, in the same order. */
  const fieldsOf = (keys: FieldKey[]): Field[] => keys.map(field).filter((element): element is Field => element !== null);
  const fieldKeys = contactFields.map(({ key }) => key);
  const idleLabel = submit.innerHTML;
  const shownAt = Date.now();
  let started = false;

  // With JavaScript the page shows its own messages; without it, the browser's native validation applies.
  form.noValidate = true;

  const values = (): ContactValues => Object.fromEntries(fieldKeys.map((key) => [key, (field(key)?.value ?? '').trim()])) as ContactValues;

  const mark = (element: Field, valid: boolean): void => {
    element.setAttribute('aria-invalid', String(!valid));
    const error = document.getElementById(`${element.id}-error`);
    if (error) error.hidden = valid;
  };
  // Spaces alone are not an answer: the request is built from trimmed values.
  const check = (element: Field): boolean => {
    const valid = (!element.required || element.value.trim() !== '') && element.checkValidity();
    mark(element, valid);
    return valid;
  };
  const validate = (): boolean => {
    // Every field is checked, not only those before the first error, so all of them are marked at once.
    const invalid: (Field)[] = [...(slotting?.check() ?? []), ...fieldsOf(fieldKeys).filter((element) => !check(element))];
    invalid[0]?.focus();
    if (invalid.length) track('form_error', placement, context({ error: 'validation', fields: invalid.length }));
    if (invalid.length) status.textContent = invalid.length === 1 ? 'One field needs your attention.' : `${invalid.length} fields need your attention.`;
    return invalid.length === 0;
  };

  form.addEventListener('focusin', () => {
    if (started) return;
    started = true;
    track('business_contact_form_start', placement, context());
  });
  // A marked field is cleared while it is being corrected, not when the visitor leaves it: leaving it is
  // often the press on the submit button, and a message vanishing at that instant moves the button from
  // under the pointer, so the press is lost.
  for (const element of fieldsOf(fieldKeys)) {
    const recheck = () => { if (element.getAttribute('aria-invalid') === 'true' && (!element.required || element.value.trim() !== '') && element.checkValidity()) mark(element, true); };
    element.addEventListener('input', recheck);
    element.addEventListener('change', recheck);
  }

  const offerEmail = (request: ContactValues): void => {
    if (!fallback) return;
    fallback.href = briefMailto(email, request).href;
    fallback.hidden = false;
  };
  const withdrawEmail = (): void => { if (fallback) fallback.hidden = true; };
  // Measured by placement only: the link itself holds the request and must never be sent as an event value.
  fallback?.addEventListener('click', () => track('business_contact_intent', `${placement}-email-fallback`, context({ transport: 'email' })));

  const report = (outcome: Outcome, request: ContactValues): void => {
    if (outcome.state === 'sent') {
      track('business_contact_sent', placement, context({ transport: 'endpoint' }));
      withdrawEmail();
      form.hidden = true;
      status.textContent = '';
      if (done) { done.hidden = false; done.focus(); }
      return;
    }
    track('form_error', placement, context({ error: outcome.state }));
    if (outcome.state === 'invalid') {
      const rejected = fieldsOf(outcome.fields);
      for (const element of rejected) mark(element, false);
      rejected[0]?.focus();
      status.textContent = `Your message was not sent: some details were not accepted. Check the marked fields and send again, or send it by email to ${email}.`;
      offerEmail(request);
      return;
    }
    status.textContent = outcome.state === 'throttled'
      ? `Your message was not sent: too many requests came from your network. Wait a few minutes and try again, or write to ${email}.`
      : `Your message was not sent. Try again in a moment, or send it by email to ${email}.`;
    offerEmail(request);
  };

  const send = async (request: ContactValues): Promise<void> => {
    withdrawEmail();
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    submit.textContent = 'Sending…';
    status.textContent = 'Sending your message…';
    let outcome: Outcome = { state: 'failed' };
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(buildPayload(request, { source: placement, elapsedMs: Date.now() - shownAt, trap: trap?.value ?? '' })),
        signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(SEND_TIMEOUT_MS) : undefined,
      });
      outcome = interpretResponse(response.status, await response.json().catch(() => null));
    } catch {
      // Offline, blocked, timed out: the request did not arrive.
    }
    submit.disabled = false;
    form.removeAttribute('aria-busy');
    submit.innerHTML = idleLabel;
    report(outcome, request);
  };

  /** The request, the proposed date and the demo written before the message. */
  const requestOf = (): ContactValues => {
    const request = values();
    const lines = slotting ? slotLines(slotting.slot(), slotting.demo()) : [];
    if (lines.length) request.goal = `${lines.join('\n')}\n\n${request.goal}`;
    return request;
  };
  /** The proposed date as a calendar file, offered once the request is made. */
  const offerCalendar = (): void => {
    const slot = slotting?.slot();
    const link = ics?.querySelector<HTMLAnchorElement>('a');
    if (!slot || !ics || !link) return;
    if (link.href.startsWith('blob:')) URL.revokeObjectURL(link.href);
    const file = slotIcs(slot, { email, now: new Date(), uid: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}` });
    link.href = URL.createObjectURL(new Blob([file], { type: 'text/calendar;charset=utf-8' }));
    ics.hidden = false;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submit.disabled || !validate()) return;
    const request = requestOf();
    track('form_submit', placement, context({ transport: endpoint ? 'endpoint' : 'email' }));
    offerCalendar();
    if (endpoint) { void send(request); return; }
    const { href, shortened } = briefMailto(email, request);
    track('business_contact_intent', placement, context({ transport: 'email' }));
    window.location.href = href;
    // The button said what happens (Clément Cazaud, 1 December 2026: "remove blabla"); a word only when the draft could
    // not carry the whole message.
    status.textContent = shortened ? 'Your message is too long for a mail link: copy it from the form and paste it into the email.' : '';
  });
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-contact-form]')) mount(form);
