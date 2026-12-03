/**
 * contact-brief.ts — the contact request as data.
 *
 * Pure functions shared by the contact form and its tests. They build what is
 * sent (a JSON payload for the receiving endpoint, or the text of an email) and
 * read what comes back. Nothing here touches the network or the page.
 */

export type FieldKey = 'name' | 'email' | 'company' | 'goal' | 'interest';
export type ContactValues = Record<FieldKey, string>;

/**
 * The one optional choice of the form: what the message is about. Anything is welcome (Clément Cazaud, 1 December
 * 2026: "prospects should feel welcome to bring us any of their concerns, for us to assist; open to any sort of
 * partnership"), and no demo or pilot is asked for here: demos are the use cases of the home page, and SAF can be tried
 * on one's own. The receiving endpoint accepts these values and no other.
 */
export const interestOptions: { value: string; label: string }[] = [
  { value: 'transformation', label: 'Your agentic transformation' },
  { value: 'saf', label: 'SAF, the open source framework' },
  { value: 'partnership', label: 'A partnership' },
  { value: 'press', label: 'Press and events' },
  { value: 'careers', label: 'Joining Poesis' },
  { value: 'investors', label: 'Investing in Poesis' },
  { value: 'other', label: 'Something else' },
];

/**
 * Order, wording and bounds of the request, the topic first (Clément Cazaud, 1 December 2026: "move the topic field
 * first in the form"). The receiving endpoint applies the same bounds.
 */
export const contactFields: { key: FieldKey; label: string; required: boolean; maxLength: number; long?: boolean; options?: { value: string; label: string }[] }[] = [
  { key: 'interest', label: 'Topic', required: false, maxLength: 40, options: interestOptions },
  { key: 'name', label: 'Name', required: true, maxLength: 120 },
  { key: 'email', label: 'Email', required: true, maxLength: 254 },
  { key: 'company', label: 'Organization', required: false, maxLength: 160 },
  { key: 'goal', label: 'Message', required: true, maxLength: 2000, long: true },
];

/**
 * The date a visitor proposes for the discovery call, on the form of the Discovery (the night of 2 December 2026: "a
 * form to request an appointment, where the prospect selects a date, the proposal attached as an ICS"): a day and a
 * time of their own time zone, and whether a demo of SAF comes first. Poesis confirms it or proposes another.
 */
export interface Slot {
  /** The start of the call, an instant. */
  start: Date;
  /** The time zone the visitor chose it in, as the browser names it (Europe/Paris). */
  zone: string;
  /** A demo of SAF first, the option of the Discovery. */
  demo: boolean;
}

/** How long the proposed call holds in a calendar. To confirm with the CRO; nothing on the page states it. */
export const SLOT_MINUTES = 30;

/** The times a visitor may choose, every half hour of a working day, in their own time zone. */
export const slotTimes: string[] = Array.from({ length: 18 }, (_, index) => `${String(9 + Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`);

/** The proposed date as a reader sees it: "Tuesday 8 December 2026, 10:00 (Europe/Paris)". */
export function describeSlot(slot: Slot): string {
  const day = slot.start.toLocaleDateString('en-GB', { timeZone: slot.zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = slot.start.toLocaleTimeString('en-GB', { timeZone: slot.zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return `${day}, ${time} (${slot.zone})`;
}

/** The lines the request carries about the call, before the message. */
export function slotLines(slot: Slot | undefined, demo: boolean): string[] {
  const lines: string[] = [];
  if (slot) lines.push(`Proposed date for the discovery call: ${describeSlot(slot)}`);
  if (demo) lines.push('First: a demo of SAF, then the call');
  return lines;
}

/** A date of a calendar file, in UTC: 20261208T090000Z. */
const icsDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
/** Text in a calendar file: its commas, semicolons, backslashes and line breaks escaped (RFC 5545). */
const icsText = (text: string) => text.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
/** A line of a calendar file, folded at 75 octets as RFC 5545 asks. */
const fold = (line: string) => { const parts: string[] = []; let rest = line; while (rest.length > 74) { parts.push(rest.slice(0, 74)); rest = ` ${rest.slice(74)}`; } parts.push(rest); return parts.join('\r\n'); };

/**
 * The proposed date as a calendar file (.ics), for the visitor's calendar and their email: a tentative event, Poesis
 * its organizer, until Poesis confirms it.
 */
export function slotIcs(slot: Slot, meta: { email: string; now: Date; uid: string }): string {
  const end = new Date(slot.start.getTime() + SLOT_MINUTES * 60_000);
  const description = ['Proposed date, to be confirmed by Poesis.', ...(slot.demo ? ['A demo of SAF first, then the call.'] : []), 'Discovery: https://poesis.cloud/agentic-transformation/discovery/'].join('\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Poesis//Discovery call//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${meta.uid}@poesis.cloud`,
    `DTSTAMP:${icsDate(meta.now)}`,
    `DTSTART:${icsDate(slot.start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsText('Discovery call with Poesis (proposed)')}`,
    `DESCRIPTION:${icsText(description)}`,
    'STATUS:TENTATIVE',
    `ORGANIZER;CN=Poesis:mailto:${meta.email}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n';
}

/** A field as a reader sees it: the label of a choice, not its code. */
const shown = (field: (typeof contactFields)[number], value: string): string => field.options?.find((option) => option.value === value)?.label ?? value;

/** Longest `mailto:` link the page will hand to a mail app; longer links are cut by some clients. */
export const MAILTO_LIMIT = 1800;

/** The request as plain text. Empty optional fields are left out. */
export function composeBrief(values: ContactValues): string {
  const lines = ['Message to Poesis', ''];
  for (const field of contactFields) if (!field.long && values[field.key]) lines.push(`${field.label}: ${shown(field, values[field.key])}`);
  for (const field of contactFields) if (field.long && values[field.key]) lines.push('', `${field.label}:`, values[field.key]);
  lines.push('', 'Prepared on poesis.cloud');
  return lines.join('\n');
}

/** A `mailto:` link carrying the request, shortened when the full text would not fit. */
export function briefMailto(email: string, values: ContactValues): { href: string; shortened: boolean } {
  const who = values.company || values.name;
  const link = (subject: string, body: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const subject = who ? `Message to Poesis: ${who}` : 'Message to Poesis';
  const full = link(subject, composeBrief(values));
  if (full.length <= MAILTO_LIMIT) return { href: full, shortened: false };
  const short = { ...values };
  for (const field of contactFields) if (field.long && short[field.key]) short[field.key] = '(paste your message here)';
  const shortened = link(subject, composeBrief(short));
  if (shortened.length <= MAILTO_LIMIT) return { href: shortened, shortened: true };
  // Even the short fields are oversized: hand over an empty draft rather than a link a mail app would cut.
  return { href: link('Message to Poesis', '(paste your message here)'), shortened: true };
}

/**
 * The JSON body posted to the receiving endpoint.
 * `_gotcha` is the hidden field a person never fills; `elapsedMs` is the time
 * between the form appearing and its submission. Both let the endpoint refuse
 * automated posts. `source` names the page the form sits on, never the visitor.
 */
export function buildPayload(values: ContactValues, meta: { source: string; elapsedMs: number; trap: string }): Record<string, string | number> {
  return { ...values, source: meta.source, elapsedMs: Math.max(0, Math.round(meta.elapsedMs)), _gotcha: meta.trap };
}

export type Outcome =
  | { state: 'sent' }
  | { state: 'invalid'; fields: FieldKey[] }
  | { state: 'throttled' }
  | { state: 'failed' };

/**
 * What a reply of the endpoint means. A request is "sent" only when the
 * endpoint answers 2xx with `{ "ok": true }`: anything else, including a 2xx
 * page that is not that JSON, is a failure the visitor is told about.
 */
export function interpretResponse(status: number, body: unknown): Outcome {
  const reply = (typeof body === 'object' && body !== null ? body : {}) as { ok?: unknown; errors?: unknown };
  if (status >= 200 && status < 300 && reply.ok === true) return { state: 'sent' };
  if (status === 429) return { state: 'throttled' };
  if (status === 422 && typeof reply.errors === 'object' && reply.errors !== null) {
    const known = new Set<string>(contactFields.map((field) => field.key));
    const fields = Object.keys(reply.errors).filter((key): key is FieldKey => known.has(key));
    if (fields.length) return { state: 'invalid', fields };
  }
  return { state: 'failed' };
}
