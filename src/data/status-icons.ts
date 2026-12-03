/**
 * status-icons.ts — the marks of a delivery status (src/components/DeliveryStatus.astro): a clock for what is planned,
 * a spark for what is in progress, a shield and its tick for what is delivered.
 *
 * Symbols of /icons.svg since 2 December 2026 (the review of the site before it is published): a page of Knowledge
 * shows hundreds of them, each drawn in full in the page until then (2,000 elements and 70 kB on the Knowledge
 * Catalog); every page points at the one sprite its header already loads, which the browser keeps.
 */
import type { DeliveryState } from './poesis-platform.ts';

export const statusIcons: Record<DeliveryState, string[]> = {
  planned: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 6v6l4 2'],
  partial: ['M12 3v4', 'M12 17v4', 'M3 12h4', 'M17 12h4', 'm5.6 5.6 2.8 2.8', 'm15.6 15.6 2.8 2.8', 'm18.4 5.6-2.8 2.8', 'm8.4 15.6-2.8 2.8'],
  delivered: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'm9 12 2 2 4-4'],
};

/** The symbol of a status in /icons.svg. */
export const statusIconHref = (state: DeliveryState) => `/icons.svg#status-${state}`;
