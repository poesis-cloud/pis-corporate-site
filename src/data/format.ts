/** `2026-11-08` → `8 November 2026`. Dates are written in full so they survive being quoted out of context. */
export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * A text no longer than a search result shows (2 December 2026, the review of the site before it is published: Google
 * cuts a description at about 160 characters): whole sentences where they fit, else whole words and an ellipsis.
 */
export function clipText(text: string, max = 160): string {
  const plain = text.replace(/\s+/g, ' ').trim();
  if (plain.length <= max) return plain;
  const sentences = plain.slice(0, max + 1).match(/^.*[.!?](?=\s)/)?.[0];
  if (sentences && sentences.length >= 70) return sentences;
  return `${plain.slice(0, plain.lastIndexOf(' ', max - 1)).replace(/[\s,;:—–-]+$/, '')}…`;
}
