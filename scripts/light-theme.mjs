/**
 * light-theme.mjs — derives the light theme from the dark one, at build time (Clément Cazaud,
 * 26 November 2026: a light theme beside the dark one, chosen with a switch in the menu).
 *
 * The site is drawn dark first, with colours written in many rules and components. Rather than
 * keep a second hand-written palette in step with them, this PostCSS plugin copies every
 * declaration that holds a colour into a rule scoped to `:root[data-theme="light"]`, with each
 * colour turned for a light ground:
 *   - neutrals, very dark and very light colours have their lightness inverted (the deep grounds
 *     become near-white ones, near-white text becomes near-black, white hairlines become dark ones);
 *   - saturated colours keep their hue and are darkened enough to read on a light ground (the
 *     teal of the links, the indigo of the gates, the sand of what is not final);
 *   - dark shadows stay dark, lighter.
 * A gradient painted into text keeps its clip. Keyframes are left as they are. A rule already written for a theme is left alone, so a few
 * hand-written light rules (src/styles/site.css, "light theme") can finish what this cannot.
 */
const LIGHT = ':root[data-theme="light"]';
const NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
const COLOR = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^()]*\)|\b(?:white|black)\b/g;

function parse(token) {
  if (NAMED[token]) return [...NAMED[token]];
  if (token[0] === '#') {
    let hex = token.slice(1);
    if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('');
    const n = (i) => parseInt(hex.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), hex.length === 8 ? n(6) / 255 : 1];
  }
  const parts = token.slice(token.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3 || parts.slice(0, 3).some((part) => part.includes('var'))) return null;
  const channel = (part) => (part.endsWith('%') ? (parseFloat(part) * 255) / 100 : parseFloat(part));
  const alpha = parts[3] === undefined ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
  return [channel(parts[0]), channel(parts[1]), channel(parts[2]), alpha];
}

function toHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}

function toRgb(h, s, l) {
  if (s === 0) return [l, l, l].map((v) => Math.round(v * 255));
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [hue(h + 1 / 3), hue(h), hue(h - 1 / 3)].map((v) => Math.round(v * 255));
}

const round = (value) => Math.round(value * 1000) / 1000;

/** The relative luminance of a colour (WCAG 2). */
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * The most luminous a saturated colour may be on a light ground: dark enough for text in it to read at 4.6:1 on the
 * light grounds, a ground tinted with the accent included (WCAG 1.4.3; 2 December 2026, the review of the site before
 * it is published: the teal of the links and eyebrows read at 4.2:1, under the 4.5:1 required, and at 4.3:1 on the
 * tinted grounds at a first try).
 */
const READABLE = 0.12;

/** One colour, turned for a light ground. */
export function lighten(token, { shadow = false } = {}) {
  const color = parse(token);
  if (!color) return token;
  const [r, g, b, a] = color;
  const [h, s, l] = toHsl(r, g, b);
  if (shadow && l < 0.3) return `rgba(15, 23, 42, ${round(a * 0.22)})`;
  const neutral = s < 0.25 || l < 0.2 || l > 0.9;
  // The dark grounds become near-white ones, not pale greys; other neutrals are mirrored.
  let next = neutral ? (l < 0.2 ? 1 - l * 0.4 : 1 - l) : Math.min(l, 0.3);
  // A saturated colour is darkened, its hue kept, until text in it reads on every light ground.
  if (!neutral) while (next > 0.05 && luminance(toRgb(h, s, next)) > READABLE) next -= 0.005;
  const [nr, ng, nb] = toRgb(h, neutral ? Math.min(s, 0.35) : s, next);
  return a === 1 ? `rgb(${nr}, ${ng}, ${nb})` : `rgba(${nr}, ${ng}, ${nb}, ${round(a)})`;
}

/** A declaration's value with its colours turned; `url(...)` is left as it is. */
export function lightenValue(value, property = '') {
  const shadow = /shadow/.test(property);
  return value.split(/(url\([^)]*\))/).map((part) => (part.startsWith('url(') ? part : part.replace(COLOR, (token) => lighten(token, { shadow })))).join('');
}

const scope = (selector) => {
  const trimmed = selector.trim();
  if (trimmed.startsWith(':root')) return `${LIGHT}${trimmed.slice(5)}`;
  if (/^html\b/.test(trimmed)) return `html[data-theme="light"]${trimmed.slice(4)}`;
  return `${LIGHT} ${trimmed}`;
};

export default function lightTheme() {
  return {
    postcssPlugin: 'poesis-light-theme',
    OnceExit(root) {
      root.walkRules((rule) => {
        if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
        if (rule.selector.includes('data-theme')) return;
        const colored = [];
        rule.walkDecls((decl) => {
          if (decl.parent !== rule) return;
          COLOR.lastIndex = 0;
          const value = lightenValue(decl.value, decl.prop);
          if (value !== decl.value) colored.push(decl.clone({ value }));
        });
        if (!colored.length) return;
        // A `background` shorthand resets the clip: text painted with a gradient keeps its clip.
        if (colored.some((decl) => decl.prop === 'background')) {
          rule.walkDecls(/^(-webkit-)?background-clip$/, (decl) => { if (decl.parent === rule) colored.push(decl.clone()); });
        }
        const light = rule.clone({ selectors: rule.selectors.map(scope) });
        light.removeAll();
        light.append(colored);
        rule.after(light);
      });
    },
  };
}
lightTheme.postcss = true;
