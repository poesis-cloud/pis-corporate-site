/**
 * /icons.svg — the marks of the channels where Poesis publishes (src/data/brand-icons.ts), and those of a delivery
 * status (src/data/status-icons.ts), one symbol each, for every page to point at and the browser to keep. A status is
 * an outline: the icon that points at it gives its stroke (.btn-icon).
 */
import { brandIcons } from '../data/brand-icons.ts';
import { statusIcons } from '../data/status-icons.ts';

const brands = Object.entries(brandIcons).map(([id, d]) => `<symbol id="${id}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`);
const statuses = Object.entries(statusIcons).map(([state, paths]) => `<symbol id="status-${state}" viewBox="0 0 24 24">${paths.map((d) => `<path d="${d}"/>`).join('')}</symbol>`);

export const GET = () => new Response(
  `<svg xmlns="http://www.w3.org/2000/svg">${[...brands, ...statuses].join('')}</svg>\n`,
  { headers: { 'Content-Type': 'image/svg+xml' } },
);
