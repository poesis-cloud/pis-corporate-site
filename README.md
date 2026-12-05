# Poesis — corporate site (`poesis.cloud`)

The Poesis conversion site. Its first job is to bring Poesis qualified conversations with
decision-makers about one service, **Agentic Transformation**. Its second is to
grow the community around **SAF**, the open-source Systemic Agentic Framework that is the
method and the engine of that service. OAP is out of scope: the site offers no SaaS, no
subscription and no price.

Everything else Poesis has published (research notes, the platform overview, the catalog,
solution and product pages, comparisons) is kept as the **Knowledge** corpus and reached
through the **Knowledge Catalog**, `/knowledge/`.

The product and specification documentation is part of the site, under **`/docs/`** (Clément Cazaud,
29 November 2026: the documentation site, `docs.poesis.cloud`, joins this one); see [Documentation](#documentation).
The code is on the GitHub organization. It is not the OAP application.

## Two funnels

| Audience | Path | Conversion |
| --- | --- | --- |
| Decision-makers | `/` → `/transformation/` → `/contact/` (the form, and the address `contact@poesis.cloud`) | A request reaching Poesis |
| Developers and architects | `/` → `/developers/` → GitHub, Quickstart, Contributing | Repository visit, install, issue, contribution |

Menu (Clément Cazaud, 29 November 2026): **Docs** (the documentation, `/docs/`, opening on the SAF documentation,
`/docs/saf/`), **Knowledge** (the Knowledge Catalog narrowed to SAF, `/knowledge/?solution=saf`; the case studies
included), **Insights** (the articles, `/insights/`, right after Knowledge since the same day), the channels of Poesis,
**Contribute**, then the main button, **Get started**. The parent **Agentic
transformations** (the three paths and Poesis services, `/agentic-transformation/`, the former path D page, which
forwards there) left the menu that day: the paths are reached from "Get started". There is no Run page: how an
organization runs is in the SAF documentation (Running workflows), and `/run/` forwards there. Below 860 px the menu
folds into a button.

Footer (the same day): the name and the slogan of Poesis (`src/data/slogan.ts`, 1 December 2026), then four columns, from left to right: **SAF**, each section
of the home page by its eyebrow, the hero included (`homeSections` in `src/data/site-navigation.ts`, which the home page
shows too); **Legal**, the legal notice and its intellectual property, where the notice of the trademarks is;
**Privacy**, the policies and the choice of cookies; **Company**, About and Contact. Then the copyright. No channels
(they are in the menu), no address as a link, no "Founded by".

On the home page, the actions of every section but the hero sit on its left, the main action on the right of the
other: "See" the next section, then "Get started"; "Follow the guide" on the left of each path card (the same day).

## The paths

Three paths, the edges of a decision tree of two layers (Clément Cazaud, 28 November 2026; `src/data/paths.ts`):
what you do (adopt a ready-made agentic organization, or generate a new one) and how your human organization is
defined (explicit, written down; or implicit, in people's heads). Adapting a ready-made organization (paths B and D
for a few hours) was dropped the same day, and the paths lettered again; the former addresses forward.

| Path | Name | Page | Time to build |
| --- | --- | --- | --- |
| A | Adopt ready-made | `/docs/saf/path-a-adopt-ready-made/` | None: ready-made |
| B | Generate new agentic organization from explicit definition | `/docs/saf/path-b-generate-from-explicit-definition/` | 15 to 30 days |
| C | Generate new agentic organization from implicit definition | `/docs/saf/path-c-generate-from-implicit-definition/` | 30 to 60 days |

The pages of the paths are in the SAF documentation since 29 November 2026 (see [Documentation](#documentation)).

A path says what it does, never the situation it would fit: that "should not always be the case to take that path"
(Clément Cazaud, 28 November 2026, who named them). Every path can be taken "with the free and open source Poesis
agentic framework and community"; Poesis paid services take B and C with you (their page, and a pilot carrying the
path: `/pilot/?path=B#contact`). In "Get started" no domain is chosen beforehand, and path A, which starts from a
ready-made organization, is greyed out, still shown, until a domain one covers is chosen (`src/scripts/path-tree.ts`).

Each path's page is short (`src/components/PathPage.astro`, the same day: "way too verbose"): its name and what it
does, its facts (time to build, who can take it, what you get), three steps of one sentence each with the command to
copy where a step is one and a link to where its detail is, then how it runs. The detail of installing, declaring,
checking and running an organization is in the SAF documentation, not on the site.

## Home page

Merged on 27 November 2026, at Clément Cazaud's request, with the CRO's notes (*POESIS: Website
Redesign & Conversion Strategy*, kept in `strategy/website-redesign-conversion-strategy.md` in the
`poesis` repository), then reviewed by Clément on 28 November 2026, who kept part of the merge and
undid the rest (the record is at the end of that file). In order:

| Section | What it does |
| --- | --- |
| Hero | "Become an agentic organization." under the CRO's eyebrow, with no line under it (the slogan, "Your expertise, encoded and executed under deterministic control.", was there on 1 December 2026, then dropped from the hero the same day: it follows the name in the footer; the FAQ's definition of an agentic organization opens on the operational twin), over the animated story and its three sentences; "See the outcomes" and "See the use cases", then **Get started** on their right, set a little lower; no trust indicators (taken off on 29 November 2026) |
| `#concerns` | "The concerns" (named "The outcomes" until 1 December 2026, at `#outcomes`, where a link still lands; its measures keep the name), "Industrial-grade AI operations. No AI pain points." (the second sentence since 1 December 2026, broken between the two where a line does not hold them) and a deck of eight cards, filling their row at every width (on a wide screen since 1 December 2026, as tall as the community's, wider) (`OutcomeDeck.astro`, `src/data/outcomes.ts`): the CRO's six pillars with supervision and regulation back, each with its icon, in a straight row and one colour (sober, not a game); the card picked moves from the row to the table and opens there on its pain point, its outcome and its points, each without and with Poesis (`src/scripts/outcome-deck.ts`); the table of points writes its roles out, since its grid layout made Chromium read its headers as plain cells (1 December 2026), so a screen reader hears each point with its sub-concern and its column. The first card is dealt when the table comes into view; with reduced motion it is simply there; without scripts every face shows. A card's name never breaks inside a word: it is sized to its card, and the eight cards are two rows of four under 960px. A face is one table of three columns (30 November 2026): the title of the card over the names of its points, the pain point over what each point is without Poesis, the outcome over what it is with Poesis; the three columns side by side, edge to edge of the card, each under a heading in a band ("Outcome", "Without Poesis", "With Poesis"), the last two in their tint down to the last row; one hairline rules each row from left to right; the first row is the synthesis, in the size of a sentence, beside the name of the card (no icon); the properties under it are indented behind a chevron, smaller; one column on a phone. Its columns are headed "Concern", "Pain points without Poesis" and "Outcomes with Poesis" (1 December 2026); the section is as tall as the card open, the table easing from one height to the next (the same day) |
| `#use-case`, `#solution` | The demonstration of a SAF agentic organization at work ("The use cases"), its sessions in a sidebar of the window, as an AI assistant lists its conversations (1 December 2026; three selects above the window and the workflows as tabs until then): the domain and the organization model on top, then the people by layer, the layer of the person at work open, the person lit, their workflows under them, the one playing marked; "You are the ..." over the chat; a hand-off moves the light to the next person with a flash, and the line over the chat changes, lit; on a phone the line over the chat opens the sidebar, and a choice closes it. Then the SAF agentic framework at runtime: one plugin in the AI assistant, "SAF as plugin" (29 November 2026, from the SAF work items poesis#64, saf#13, saf#16, saf#17, saf#18, saf#8; named "Agentic Org Plugin" on 30 November, "SAF as plugin" on 1 December), embedding the organization and the harness (the constituents of the organization declared to the harness), beside the agent runtime and its harness; then the SAF Agentic Workspace, the context tools of the agentic and the human organization, in this order: a backlog and the reference framework reached through MCP servers, code and documents in files under Git (30 November 2026; pull requests and a wiki were drawn until then), each with its last three artifacts under it, named by URIs with their schemes (`jira://`, `confluence://`, `file:///`), which the agent runtime reads and writes into, each write checked by the SAF harness at the hook (30 November 2026, after saf#19; until then a managed Git repository on a Git server, then for a day a list of checked writes). On a wide screen the workspace stands level with the two other boxes of SAF, outside the window (the same day: "put the workspace at the height of the two other SAF products"): the rows of the window are the rows of the section (a subgrid), and the workspace starts on the plugin's row. The four boxes read alike (the same day): a name, a heading in a band, rows from edge to edge: the constituents of the organization, the features of the harness, the context tools of the workspace behind chevrons, the hooks of the agent runtime's harness, each with the moment it fires, no sequence but three pairs (30 November 2026): userPromptSubmitted and agentStop, subagentStart and subagentStop, preToolUse and postToolUse, each pair a column on two rows on a desktop, a row on a narrower screen, one under the other on a phone, its name and the heading of its hooks set upright along its side; the harness of the agent runtime, though not SAF's, has their frame and no icon (1 December 2026); the organization's icon is a chart of agents, the harness's a shield and its tick. The flows are an SVG drawing over the boxes (`src/scripts/solution-flow.ts`), as the hero draws its own (`PeerMirror.astro`): curves computed from where the boxes are, leaving and arriving straight; plain thin lines shading from the sky to the teal (one link from the middle of the agent runtime up to the middle of the plugin for the hooks' commands, their name just below the plugin beside its end), and curves branching from the middle of the agent runtime's edge up to each tool of the workspace ("artifact reads / writes"); the constituents of the organization declared to the harness are no flow: close round dots with a tip at the harness ("constituent declarations"); the prompts and tool calls were drawn as a link down to the agent runtime until 30 November 2026; while something passes, the line is fatter and lit, a capsule of light along it, the port at its end swelling as it arrives; teal for a write, sky for a read coming back from a tool, red or green for the verdict on a write, whose cross or tick is drawn as the hero draws a decision (a disc, the mark in the dark of the page). Redrawn when the page is resized; without scripts, the plain lines of the styles stand in for them. The AI assistant is the window of the use cases seen from behind (30 November 2026): the same frame, bar and title, the bar mirrored by the styles (`.app-window--behind`, `transform: scaleX(-1)`), its dots on the right and its letters reversed, which the page keeps in their order. The organization and workspace managers and the host adapter were drawn in the plugin for a day, then taken off (30 November 2026). Drawn in the design of the site (the same day; `src/styles/designs/instrument.css`, "The solution"): a frame for what is not SAF's, one solid hairline with its name in a band; the plugin's frame and the agent runtime's drawn alike, in small close teal dashes (three pixels on, two off), each with its name in a pill on the left of its top edge; one room between a box and the box it is nested in (`--frame-pad`): the window and the plugin, the plugin and its boxes, the window and the agent runtime, the agent runtime and its harness; a panel for what is SAF's, holding the table of an outcome, a heading in a band then rows behind a chevron, the feature a command invokes lit as a row; a link as a hairline. The band and the chevron are tokens of the site (`--band`, `--chevron`, `src/styles/site.css`) |
| `#open-source` | "The open source DNA" (named "Your open source community" for a few hours on 1 December 2026): the community, as a deck of cards like the outcomes: what it gives you and how you give back, side by side in one row of cards (one under the other under 1200px); no case studies section (28 November 2026: they are in Knowledge). A card is the same size in the two decks (30 November 2026): one of the ten columns of a wide screen (the community fills them; the concerns' eight fill their row too since 1 December 2026, as tall, wider), of eight under 1200px, of four under 960px; as tall as the card open, as the concerns are |
| `#get-started` | "The paths" (since 30 November 2026, but for a few hours on 1 December, "Your paths"; "Get started" until then, which the buttons leading to it still say, at the same address). The former "Find your path" and the CRO's closing in one: the visitor's domain, then three simple cards, A to C, each with its name, who can take it right under it, its time to build and its guide; no pilot or demo on the cards, and no path guide (dropped on 28 November 2026). Links to `/#find-your-path` land here |
| `#grounding` | "The grounding" (Clément Cazaud, 1 December 2026: "The grounding, or landing, double semantic: target of the path, and grounded, proved by real industrial usage"): "SAF builds and runs Poesis.", where the paths land, on the ready-made organization path A installs. Two boxes of SAF, drawn as those of the solution: the organization SAF runs (its agents, its workflows by level, its artifact kinds) and the platform it builds (its solutions, products and features from the platform map, its repositories and how many are open source, the tests of the harness), each figure with what it covers; the day they were counted, and the case study. The figures are in `src/data/grounding.ts`; with the repositories beside this one, `CHECK_WORKSPACE_GROUNDING=1` counts them again. A diagram of three orchestrators and their controls, the case's limits and links to its repositories were shown for a few hours that day, then taken off ("wrong, and of no use"; "we don't want to justify defensively") |
| `#stay-informed`, `#questions` | The channels and the news, then the FAQ, last ("The FAQ"; the sections were named "Your ..." for a few hours on 1 December 2026, then "The ..." again) |

Every section from the outcomes to the solution ends with "Get started" and "See" the next one;
the community, just above it, and the sections under it, with "Get started" alone. The proof section,
SAF in action and the CRO's closing were tried on 27 November and removed on 28 November, as was the
case studies section. A test
holds all of it (`scripts/site-structure.test.mjs`).

## Stack

- [Astro](https://astro.build), static output. Plain `.astro` components and CSS, no UI framework.
- `@astrojs/sitemap` for the sitemap, [Pagefind](https://pagefind.app) for the Knowledge search and the search of
  the documentation (two indexes, `dist/pagefind/` and `dist/docs/pagefind/`).
- [Mermaid](https://mermaid.js.org), served from this site and loaded only by the documentation pages that hold a
  diagram.
- No web font, no third-party script except Google Analytics after consent.

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # static build and search index -> dist/
npm run preview
```

Node 22 or later (the tests use `--experimental-strip-types`).

## Structure

```text
src/
  layouts/BaseLayout.astro     head, SEO, structured data, menu, Knowledge envelope, footer
  components/                  Nav, Footer, KnowledgeTrail, ProductPanel, CommandBlock, Faq,
                               ContactForm, ContactSection
                               (the other components belong to Knowledge pages)
  pages/
    index.astro                home
    transformation.astro       the service
    how-it-works.astro         the five steps of a transformation
    developers.astro           SAF for developers
    case-studies/              evidence register, one page per published case
    pilot.astro                what a first pilot is
    about.astro  contact.astro
    llms.txt.ts                /llms.txt, generated from data/saf.ts
    knowledge/                 the Knowledge Catalog and every resource of Knowledge: platform/, solutions/<s>/<p>,
                               use-cases/, actors/ pains/ values/ ([kind]), comparisons/, case-studies/, archive/
    insights/                  Insights, the articles: index, [slug], thesis, feed.xml
    solutions/ usage/ it/ case-studies/ partnerships/ catalog/   former addresses, forwarding (Forward.astro)
  data/
    site-navigation.ts         menu, footer, the sections of the home page
    saf.ts                     every SAF fact the conversion pages state, with its check date
    method.ts                  the five steps, used by every page that tells the journey
    faq.ts  case-studies.ts  site.ts  knowledge.ts  format.ts
    knowledge-catalog.ts       the resources of the Knowledge Catalog, and the trail of every Knowledge page
    hero-diagram.json          geometry of the former hero film (kept with its source, no longer used by a page)
    catalog/*.json and the other modules: the Knowledge corpus data
  content/docs/                the documentation, as Markdown (see Documentation)
  layouts/DocsLayout.astro     a page of the documentation; pages/docs/[...slug].astro, data/docs.ts
  styles/
    global.css                 Deep Field tokens and the Knowledge components
    site.css                   conversion system: roles of colour, type, components
    docs.css                   the documentation
    knowledge.css              the Knowledge Catalog
contact-endpoint/              reference receiver of the contact form, and its contract
scripts/
  *.test.mjs  fixtures/        tests
  hero-film/                   source of the former hero film, no longer shipped (see its README)
```

## Design system

One system for every page (Clément Cazaud, 29 November 2026: coherent, adapted, best practice; the colours and the
ergonomic principles kept). The colours are the Deep Field palette (`global.css`) and its roles (`site.css`: flow,
governance, alpha, surfaces); the light theme is derived from them at build time (`scripts/light-theme.mjs`). Every
other value is one step of a scale, in `site.css` (`:root`); a value outside them is a drawing's own (a diagram, an
animation) and says so.

| Scale | Tokens | Use |
| --- | --- | --- |
| Type | `--text-2xs` .72rem, `--text-xs` .78, `--text-sm` .85, `--text-md` .92, `--text-base` 1, `--text-lg` 1.1, `--text-xl` 1.25, `--text-2xl` 1.45 | Labels in capitals, meta, secondary text, dense body, body, leads, card titles; headings keep their fluid sizes |
| Space | `--space-1` .25rem to `--space-8` 4rem; `--space-band`, `--gutter`, `--measure` | Gaps and paddings; the rhythm of the bands, the side margins, the length of a line |
| Corners | `--radius-xs` 6px, `--radius-sm` 8, `--radius-md` 12, `--radius` 16, `--radius-lg` 22, `--radius-pill` | A tag, a control, a field, a card, a large card, a framed block, a pill |
| Depth | `--shadow-sm`, `--shadow-md`, `--shadow`, `--shadow-glow` | A raised control, a card lifted on hover, a panel over the page, the main action |
| Focus | `--focus-ring`, `--focus-offset`, `--focus-halo` | One ring for every control (keyboard only); a halo for a field |
| Motion | `--ease`, `--duration-fast` .12s, `--duration` .2s, `--duration-slow` .4s | What follows the pointer, what moves a block |
| Touch | `--target` 44px | The least a control measures where the pointer is a finger |
| Cards | `--card-radius`, `--card-radius-lg`, `--card-bg`, `--card-border` and their hover | One family: a card in a grid of cards, a framed block |

The rules that hold everywhere:

- **Focus**: the ring is global (`:focus-visible`, `global.css`) and follows the corner of the control; a field draws
  its border at the contrast a control needs (`--field-line`, 4.1:1) and, focused, a halo.
- **Touch**: where the pointer is coarse, every small control (chips of the catalog, links of the menus, crumbs)
  reaches `--target`; with a mouse they stay compact. Buttons are 44px everywhere in Deep Field; in the compact
  designs they are 40px with a mouse (see the designs below).
- **Motion**: under `prefers-reduced-motion: reduce`, nothing moves or fades for long, whatever a component forgot; the
  drawings of the home page have their still version.
- **Components**: the button (`.btn`, primary, ghost; `--radius-md`), the field (`.field`, the searches, the selects;
  `--radius-md`, `--field-line`), the card (the catalog cards, the entries of the Knowledge Catalog, the path cards,
  the components of SAF; the card tokens), the chip and the tag (`--radius-pill`, `--text-xs`), the eyebrow and the
  trail.
- **Dead styles go with their component**: on 29 November 2026, about 1,600 lines of rules no page used (the outcome
  tabs, the platform and usage maps, the services) left the stylesheets. A class no source names (`git grep`) is
  removed with its rules.

### Designs: Instrument, and the skins kept aside

The pages are drawn in **Instrument** (Clément Cazaud, 29 November 2026, after several designs were compared on the
preview: "keep Instrument, but keep on side other skins too to switch later; remove the switcher, we'll publish soon
the site"). A design is a skin over the system: a stylesheet of `src/styles/designs/`, whose rules are scoped to
`:root[data-design="<name>"]`, and that name on the root of the page. A skin restates the scales above (corners,
depth, lines, surfaces, typefaces) and redraws the few components that carry a personality (the ground, the headings,
the labels, the buttons, the panels). None changes a colour of the palette, the markup, or what a deck or the demo
does.

| Design | Status | In a sentence | Typefaces |
| --- | --- | --- | --- |
| Instrument (`instrument.css`) | The design of the site | Hairlines, square corners with crop marks, labels in the mono, nothing floats, a page one flat sheet; the logo, the titles (h1 to h3) and the main button glow in the teal of the site, lighter in the light theme (30 November 2026) | IBM Plex Sans, narrower for titles; IBM Plex Mono |
| Console (`console.css`) | Kept aside | Titles and labels in the mono, a prompt before the name of a section, what is current marked at its left edge, no corner rounded | JetBrains Mono for titles and labels; Inter |
| Graphite (`graphite.css`) | Kept aside | Filled cards with soft corners and a lit top edge, labels as grey tags, the teal kept for what acts | Geist; Geist Mono |
| Deep Field (no stylesheet) | The former design, kept as it was | A deep ground, soft light, rounded panels, more air, one section in two on a raised tone | Sora for titles; Inter; JetBrains Mono |

- **One design is built**: `BaseLayout.astro` imports the stylesheet of Instrument and writes its name on the root,
  in two lines side by side. Under them, it asks for the face of the buttons with the page (a preload of IBM Plex
  Mono 500, latin), so that a button is never first drawn in a fallback face then redrawn, as it was on a slow network
  (2 December 2026). A skin kept aside is in no page, and neither are its typefaces; nothing on a page chooses a
  design.
- **To draw the site in another**: change those two lines (`import '../styles/designs/graphite.css'` and
  `const design = 'graphite'`), and the face of the buttons under them (Geist Mono for Graphite; for Deep Field,
  JetBrains Mono). A skin brings its typefaces (`@import` of `@fontsource`, which stay installed for
  the skins kept aside) and what the compact skins share (`compact.css`). Deep Field is the system alone
  (`global.css`, `site.css`): for it, remove the import and the name.
- **The skins are compact** (`compact.css`): a band, its head, the header and the type take less room than in Deep
  Field (a band 4rem instead of 6, the header 56px instead of 68, the text 16px instead of 17, a section title 2rem
  instead of 2.5), and the page is a little wider (1240px). With a mouse a button is 40px tall and a link of the
  footer 32px; where the pointer is a finger they keep the 44px of the system. The hero of the home page keeps its
  one screen.
- **The grid is discreet**: drawn edge to edge at a faint line (`--grid-line`, at most 3% of white), with no light on
  the ground.
- **In Instrument a page is one flat sheet** (Clément Cazaud, 29 November 2026: two section delimiters looked wrong;
  all flat, with the delimiter of Instrument). The grid is drawn on the page and moves with it. One thing separates
  two sections, the same for the bands of the pages that present the offer, the sections of a resource of Knowledge
  and the closing call: a hairline as wide as the text, at the top of the section it opens, its label sitting on it.
  No tone under one section in two, no line across the screen; the header and the footer keep theirs. The section has
  no room above its hairline: the room is under the section before.
  A link to a section lands on it exactly (30 November 2026): the top of the section at the bottom edge of the header,
  its hairline on the line of the header; under the strip of the transformation page on a narrow screen, on the line
  of the strip. Other links keep the 1rem the page leaves under the header.
- **Light theme**: derived from these rules as from every other.
- **When the skins kept aside are no longer wanted**: the values of Instrument move to `site.css`, and
  `src/styles/designs/`, the typefaces of the others and this section leave.

## Knowledge is preserved, not rewritten

The corpus was not edited but by recorded revisions: the research notes and the catalog data are byte-identical to
commit `10a34c5`, or to a revision recorded with its date and reason, which `npm run test:site` proves by hash
(`scripts/fixtures/knowledge-manifest.json`): on 27 November 2026, a SAF product dropped; on 29 November 2026, the
roadmap of each product became a resource of the catalog (on the page of its product), and a
research note was added, "The THINK bottleneck" (`/insights/the-think-bottleneck`), made of the words and the
THINK/BUILD/RUN diagrams the platform overview carried (`scripts/insight-figures.mjs` draws its figures from the
data). The pages of the platform, of the solutions and of the products carry, after their hero, sections about other
resources only (Clément Cazaud, 29 November 2026). The same day the services were deleted, their records, their pages
and the pilot brief builder (Clément Cazaud): the manifest records the files that left the corpus; and the views of
the catalog folded into the Knowledge Catalog, so the catalog modules (`catalog.ts`, `catalog-query.ts`,
`catalog-card.ts`) changed their links, and only their links, recorded in the same revision.
Every address the previous site served still resolves (`scripts/fixtures/legacy-routes.txt`, 213 routes).

What changed around the corpus:

| Before | Now | How |
| --- | --- | --- |
| `/` was the platform overview | `/knowledge/platform/` holds it, sections and anchors intact | Page moved. An old deep link such as `/#affordance-…` or `/#portfolio` is followed to the overview by a script on the home page whenever that anchor exists there; a URL fragment never reaches a server, so no redirect could do it |
| `/pilot/` was the OIP and SIE pilot brief builder | `/pilot/` describes a transformation pilot; the builder, moved to `/services/pilot/`, was deleted with the services (29 November 2026) | Address kept, content replaced; `/services/pilot/` leads to `/pilot/` |
| `/about/` carried the research argument | `/insights/thesis/` holds it, text unchanged; `/about/` is short | Sections moved (to `/knowledge/thesis/` first, which forwards) |
| `/services/*` were offers in the menu, then archived | Deleted, records and pages (Clément Cazaud, 29 November 2026) | Each former address, `/catalog/services` included, leads to `/agentic-transformation/` |
| `/partnerships/*` were offers in the menu | Same addresses, shown with an "Archived offer" notice, a resource of the Knowledge Catalog under Archive | Notice added by the layout, pages untouched. They carry `noindex, follow` and are out of the sitemap: they must not compete with the one service sold today. Nothing in `robots.txt` hides them, so a crawler can read the directive |
| `/catalog` was the catalog index: the platform map, the usage map, the services | `/knowledge/`, the Knowledge Catalog (29 November 2026) | Redirect |
| `/catalog/<type>`, the views of each type | The Knowledge Catalog narrowed to the type, or to the relations of a resource (29 November 2026) | Each address forwards (`src/pages/catalog/[view].astro`): a link to one card to the place of its resource, `?source=` (and `?actor=`, `?pain=` of the use cases) to the catalog narrowed to the relations |
| `/solutions/<s>`, `/solutions/<s>/products/<p>`, `/usage/*`, `/it/alternatives/*`, `/case-studies/*`, `/partnerships/*` | Under `/knowledge/`: `/knowledge/solutions/<s>`, `/knowledge/solutions/<s>/<p>`, `/knowledge/use-cases/*`, `/knowledge/comparisons/*`, `/knowledge/case-studies/*`, `/knowledge/archive/*` (29 November 2026) | Each former address forwards, its query and anchor kept (`src/data/addresses.ts`, `Forward.astro`); the documentation and the notes are relinked when built, their files unchanged |
| `/insights/*` | Insights, a section of its own: `/insights/` lists the articles, `/insights/research` forwards there | Index, article layout and feed added; the notes byte-identical |
| Search in the header, indexing every page | The query of the Knowledge Catalog (`/knowledge/?q=`), which finds words in the entries and, through Pagefind, in the pages of the resources; the trail of every Knowledge page searches it too | `data-pagefind-body` on the pages of resources only |
| Links to `docs.poesis.cloud` (solution and product pages, Milestones & Versions, the Knowledge hub) | The same pages under `/docs/` on this site (29 November 2026); Milestones & Versions under `/knowledge/milestones` (30 November 2026) | Link targets only. The 17 research notes keep theirs, to stay byte-identical: they reach the documentation once `docs.poesis.cloud` forwards to `/docs/` |

The Knowledge Catalog (Clément Cazaud, 29 November 2026: the Knowledge page becomes the catalog index, titled
Knowledge Catalog; the platform is a resource of it; the platform map and the other sections are gone; what it shows
is the result of the reader's query, one section per type of resource). `/knowledge/` lists every resource: the
platform; the solutions, products and roadmaps; the affordances, capabilities, features and qualities; the use cases,
actors, pain points and values; the case studies, the comparisons, and the archived partnership proposal. The
articles, its resources for a day, are Insights since (below). Each entry is the resource as its own page has it, with its delivery status
and the solutions it belongs to or names, and leads to that page (`src/data/knowledge-catalog.ts`). On the left, the
query: words, a solution, the types by family with the number of resources each would have, a status. On the right,
the result, the closest first, six entries per section until the reader asks for all or names the type
(`src/scripts/knowledge-catalog.ts`, `src/styles/knowledge.css`). Words are found in the entries and, through the
Pagefind index of the pages of the resources, in those pages; an entry found that way says so. The query is kept in
the address (`?q=`, `?type=`, `?solution=`, `?status=`). Without scripts every resource is listed, by type.

As Docs, Knowledge opens on SAF: the menu leads to `/knowledge/?solution=saf`, and the former Knowledge of each
solution, `/knowledge/<solution>/`, to the catalog narrowed to it. Every Knowledge page carries a trail
(`KnowledgeTrail.astro`, in place of the sub-menu of sections): Poesis, the Knowledge Catalog, the type of its
resource (the catalog narrowed to it), the resource that holds it, the page, and the search of the catalog; the same
trail is its BreadcrumbList.

The bar of the trail is the same on a page of Knowledge, of Insights and of the documentation, and stays under the
header as the page scrolls (Clément Cazaud, 30 November 2026). It is one line of a fixed height (`--trail-h`,
`site.css`; a trail longer than the screen scrolls sideways and shows its end first), so that what stays in place
under it (the menu of the documentation, the query of the catalog, the sections of an article) starts under it, and a
link to a place in a page stops 1rem under the header and the bar. That distance is said in one place
(`scroll-padding-top`): no heading, section or card adds one of its own. What is said of an archived page is under the
bar and scrolls away.

The search of a section is that bar itself, from the end of the trail to the end of the bar, on every page of the
section (the same day): a field with no box of its own; at rest its label is set to the right against a glass at the end of the bar;
clicked, the field is the bar from the end of the trail on, tinted, and what is typed starts there. In Knowledge and Insights it opens the index of the section with the words (`?q=`); on the index
itself it is the field of the page's own query, which narrows the page as one types (the field belongs to the form of
that query). In the documentation it is the search of its own index, whose results open under the field.

Knowledge holds that catalog and the page of each of its resources (the same day: the views of each type, folded into
the catalog). A resource is on its own page (a solution, a product, a use case, a research note, a comparison, a case
study), or on the page that holds it (a feature on its product's, a capability on its solution's, an affordance on the
platform overview, a quality or a value on the page that bears it, a roadmap on its product's). The actor types, the
pain points and the values no page holds have pages of their own, `/knowledge/actors/<slug>`,
`/knowledge/pains/<slug>` and `/knowledge/values/<slug>` (`src/pages/knowledge/[kind]/[slug].astro`): a hero without
a link, then a section per kind of resource they relate to. The "view all" of a relation leads to the catalog narrowed
to the related resources (`?source=`), which reads them from `/knowledge/relations.json`, the same relation contract
as the cards (`src/data/catalog.ts`).

Every resource of Knowledge is under `/knowledge/`, and the segments of its address follow the hierarchy of the
resources, as its trail does (the same day, `src/data/addresses.ts`): `/knowledge/solutions/saf/` for a solution and
`/knowledge/solutions/saf/agentic-harness/` for a product, under the solution that holds it; `/knowledge/use-cases/`,
`/knowledge/actors/`, `/knowledge/pains/`, `/knowledge/values/`, `/knowledge/comparisons/`, `/knowledge/archive/`; the
case studies under `/knowledge/case-studies/`, their register. The address of a type (`/knowledge/solutions/`) resolves
to the catalog narrowed to it. A feature, a roadmap, a capability, an affordance, a quality are anchors of the page
that holds them. Each crumb of a trail that names a page is a part of the address of the page (a test walks the
build).

Insights, the articles, are a section of their own (the same day: out of the catalog, an item of the menu after
Knowledge, a site of articles coherent with the rest; `src/pages/insights/`, `src/data/insights.ts`,
`src/styles/insights.css`). `/insights/` has the latest article at full width, where to start (the thesis,
`/insights/thesis/`, and the premises in their order), then every article, the latest first, with its date and its
time to read, a search and a filter of the premises (`?q=`, `?kind=`). An article has its byline (author, date, time
to read), the reader's note on delivery status, the text with its sections beside it on a wide screen, then its
author, the premises it applies or the articles that apply it, the newer and the older, and the way back. The feed
follows them, `/insights/feed.xml` (Atom). The trail of an article: Poesis, Insights, the article; its search, the
search of the articles.

Three data modules changed, only in how they derive a route: `site-navigation.ts` (the menu), `usage.ts` and
`poesis-platform.ts` (links that pointed at the former homepage, at `/pilot`, or at `docs.poesis.cloud`); a fourth,
`services.ts`, was deleted with the services.

### Redirects on GitHub Pages

GitHub Pages cannot answer with a configurable HTTP 301. The `redirects` of `astro.config.mjs`
produce static pages with `<meta http-equiv="refresh">` and a canonical link: a client-side
redirect, which search engines generally treat as permanent but which is not a 301. For that
reason no existing address was moved by this redesign; pages kept their URL and the hub links to
them. Moving the corpus under `/knowledge/…` would need a host with real redirects (Cloudflare
Pages, Netlify, or a proxy in front of GitHub Pages).

## What the site may say about SAF

`src/data/saf.ts` is the single source of every SAF statement on the conversion pages. Its
values were read from the public repositories, their releases and the marketplace manifest on
the date in `verifiedOn`. Change the values and the date together.

| Statement on the site | Source | Status |
| --- | --- | --- |
| Alpha preview; latest pre-releases: harness 1.0.0-alpha.3 (8 Nov 2026), organization 1.0.0-alpha.4 (22 Nov 2026) | GitHub releases of each repository (pre-release flag) and the preview manifest of the marketplace | Verified on 22 Nov 2026. The two products no longer share a version: the pages print each one, and only on `/developers/`. The docs "Milestones" page still shows harness `v1.0 Implemented` and organization `v0.1`: it is not a source |
| Open source, with no licence named | README, `NOTICE` and plugin manifests declare Apache-2.0, but the `LICENSE` file of the harness is not the canonical text and GitHub reports "Other" | **Not named on the site** until the licence files match what the repositories declare. The pages link to each `LICENSE` file |
| One supported host, GitHub Copilot (CLI, app, VS Code with the Copilot session target) | Harness README ("Today there is one, github-copilot"), docs Quickstart | Verified. No other host is presented as supported |
| Install from the **preview** channel | `marketplace.json` on `preview` lists harness 1.0.0-alpha.3 and organization 1.0.0-alpha.4; on `main` (stable) it lists none; commands match the organization README | Verified in source on 22 Nov 2026. **Not verified by a real install**: on the only machine available, Copilot CLI 0.0.423 rejects the `#preview` reference |
| Published / implemented / in progress / planned, and the known limits | Releases, READMEs, the site's catalog states, the docs page "Known alpha limitations" | Verified; printed separately on `/developers/#status` |
| No count of agents, skills or workflows | The organization was rebuilt between two pre-releases and its numbers changed | The pages link to the roster and catalog kept by the repository (`docs/catalog.md`) and print no number |
| Every workflow ends at a human gate; the decision is recorded as a committed artifact; the person is not authenticated yet | Usage model of the organization ("your decision becomes committed"), docs "known alpha limitations" | Verified on 22 Nov 2026 |
| "SAF Agentic Organization" as the marketing name | Poesis direction: no SAFe mark in marketing; `saf-agentic-organization` stays visible as the technical name | Applied |

`saf-agentic-workspace` is a private repository and is not linked. GitHub Discussions are not
enabled on the SAF repositories and are not mentioned.

## Case studies

`src/data/case-studies.ts` is the evidence register. It holds no real case: none has been
supplied with evidence and publication clearance. While that is so:

- `/case-studies/` keeps its address but is not presented as a collection. It explains how a
  pilot is documented, and is out of the menu, the sitemap and the index. Only the evidence
  section of the home page links to it.
- No fictional example: by decision of the team (22 November 2026) the site shows no invented
  client, even labelled as fiction. `illustrativeExample` in `src/data/case-studies.ts` is `null`.

To publish a real case, add a record with `status: 'published'`: its card, its page, the menu
entry and the proof sections appear. The validator refuses a published case without clearance,
inspectable evidence, stated limits or a method for each figure.

## Contact form

One component, `ContactForm`, on `/contact/` and at the end of the How It Works and Pilot pages.
The home page and the Transformation page send to `/contact/`. Five fields, three required (name,
work email, what to transform); the organization and one choice ("where to start", "a first
pilot", "not sure yet", and "a demo", which "Book a demo" chooses) are optional. A marked field is cleared while it is being corrected. Its transport is a build setting:

| Build | What the form does |
| --- | --- |
| No receiver configured (the default, and the current state) | Prepares an email in the visitor's mail app, addressed to `contact@poesis.cloud`, and says so. Never displays a confirmation |
| `PUBLIC_CONTACT_ENDPOINT` and `PUBLIC_CONTACT_PROCESSOR` set | Posts the request as JSON. Shows "Your request has reached Poesis" only when the receiver answers `{ "ok": true }`; otherwise says it was not sent and offers the email |

The receiver, its contract, the two ways to provide one and the go-live check are in
[`contact-endpoint/README.md`](contact-endpoint/README.md). **No receiver exists today and real
reception at `contact@poesis.cloud` (`partner@poesis.cloud` until 5 December 2026) has not been verified.**

## Measurement

Events are queued in `dataLayer` and sent to GA4 only after consent. None carries what a visitor
typed: only a placement name and the page path.

| Event | When |
| --- | --- |
| `business_transformation_click` | A step towards a path or the offer: "Get started", "See the use cases", "Follow the guide", a case study, the menu's path D |
| `business_contact_intent` | A call to action leading to the contact form ("Start a pilot", "Book a demo", the help to get started), or an email draft prepared |
| `business_contact_form_start` | First interaction with the form |
| `business_contact_sent` | The receiver confirmed the request. Never emitted for an email draft |
| `developer_repo_click`, `developer_docs_click`, `developer_install_click` | Links to repositories and documentation, install commands copied |
| `audience_subscribe_click` | The email asking for SAF news was prepared in the visitor's mail app |
| `audience_follow_click` | A link to a channel of Poesis: LinkedIn, GitHub, and YouTube once it opens |

An element opts in with `data-track` and `data-track-id`. One commercial call on every page,
"Start a pilot", leads to `/pilot/` (Clément Cazaud, 27 November 2026). The funnel these events
measure, its weekly review and the audience kept without a server (the channels of Poesis, GitHub
releases, their Atom feeds, a list kept by hand at `contact@poesis.cloud`, `partner@poesis.cloud` until 5 December 2026) are in
`strategy/site-funnel-and-audience.md` in the `poesis` repository.

The channels of Poesis (LinkedIn, GitHub, and YouTube once it opens) are listed once, in
`src/data/site.ts`, and shown in the header (the footer and the section "Stay informed" carried them until
29 November 2026, when that section left the home page). A channel shows once it
has an address. Their marks are served once, as `/icons.svg` (`src/data/brand-icons.ts`).

## SEO

- One H1 per page; title and H1 are the same words on every conversion page, the home page
  included (rule 12 of the SEO register, `strategy/seo.md` in the `poesis` repository). The home
  page's H1 is "Become an agentic organization." (Clément Cazaud, 26 and 28 November 2026; a test
  holds the title, the lead under it and the actions). The
  register itself must be updated by its owner for the new keyword owners: `/` (agentic
  organization), `/transformation/` (agentic transformation), `/developers/` (Systemic Agentic
  Framework), `/knowledge/platform/` (Organizational Intelligence Platform, formerly `/`).
- Structured data: `Organization` everywhere; `WebSite` on the home page; `Service`
  and `FAQPage` on `/transformation/`; `SoftwareSourceCode` on `/docs/saf/` (since 29 November 2026; it was on the page of path B); `BreadcrumbList`
  on inner pages; `BlogPosting` on research notes. No price, rating, review or award.
- `/llms.txt` gives language models the entities and the canonical pages. It is generated
  from `src/data/saf.ts`, so it cannot disagree with the pages. A convenience, not a ranking
  lever.

## Documentation

The documentation is under `/docs/`: one page per Markdown file of `src/content/docs/`, which anyone edits as they
would a README, on GitHub or in an editor ("Edit this page on GitHub", at the bottom of every page, opens the file).

- **A folder is a section**, and its page is its `README.md`, which GitHub also shows under the folder:
  `saf/README.md` is `/docs/saf/`, `saf/agentic-harness/README.md` is `/docs/saf/agentic-harness/`; the other files of
  the folder are its pages: `saf/quickstart.md` is `/docs/saf/quickstart/`. The folders at the root are the
  documentation of each solution; `README.md` at the root is the home of the documentation. Milestones & Versions is no longer a page of it
  (Clément Cazaud, 30 November 2026: "they are only in knowledge"): its Markdown is
  `src/content/knowledge/milestones.md`, its page `/knowledge/milestones` (under the roadmaps in the trail), where
  `/docs/milestones/` forwards; the pages of the documentation that name the register lead there, as the roadmaps of
  the products and the note of every article do (`CLAUSE_URL`). The Features pages keep their Milestone column.
- **The head of each file** gives its name in the menu (`title`), its place among the pages of its folder
  (`nav_order`, the lower first, then by name), the section of the menu of its solution it is listed in
  (`nav_section`: `Products` for the documentation of a product, `Agentic transformation` for the paths; none for
  the first section) and, rarely, `nav_exclude: true` for a page reached from its parent only.
- **A link to another page is a link to its file**, relative, as on GitHub: `[Quickstart](quickstart.md)`,
  `[the challenge loop](safe-agentic-organization/README.md#the-challenge-loop)`. The site turns it into the address of the page
  (`scripts/docs-markdown.mjs`); a test fails on a link to a file that does not exist, or to a section that does not.
- **Diagrams** are written in Mermaid (a `mermaid` code block): GitHub draws them, and so does the site, in the
  colours of its theme, with "Expand" to see them at their own size.
- `<!-- include: product-timelines -->`, on the Milestones page (a page of Knowledge, served by the same plugin), is where the site draws the version timeline of
  every product from `src/data/poesis-platform.ts`.

Around each page (`src/layouts/DocsLayout.astro`, `src/styles/docs.css`, `src/scripts/docs.ts`): the header and the
footer of the site, then the menu of the documentation (the solutions by their acronym, the full name
shown when one is pointed at, SAF by default; then the pages of that solution in sections, each product a group that
folds), the page, its sections ("On this page") and the pages before and after it, in the order of the
menu. Where a page is, from Poesis and Docs down, is in the bar of the trail under the header, as in Knowledge and
Insights; the search of the documentation is at the right of that bar. The menu is built from the folders (`src/data/docs.ts`). The Docs item of the menu opens `/docs/saf/`.

The three paths to an agentic organization are pages of the SAF documentation (Clément Cazaud, 29 November 2026):
`saf/path-a-adopt-ready-made.md`, `saf/path-b-generate-from-explicit-definition.md` and
`saf/path-c-generate-from-implicit-definition.md`, in the section "Agentic transformation". "Get started" on the home
page and "Build with SAF" lead there; their former pages (`/path-a-install-ready-made/` and the like)
forward there. `src/data/paths.ts` keeps what the home page and the page of Poesis services show of them.

The pages came from `docs.poesis.cloud` (the `pis-documentation-site` repository, Jekyll) on 29 November 2026, with
its three open pull requests (poesis-cloud/pis-documentation-site#13, #14 and #15 there), and kept their paths: `docs.poesis.cloud/saf/usage/` is
`/docs/saf/usage/`. The former addresses its pages still answered are in `src/data/docs-redirects.ts`. The GSM
specification pages, hidden there until publication, did not come.

## Tests

```bash
npm test                                           # data, navigation, corpus integrity, SAF facts, contact receiver
npm run build
CHECK_BUILT_USAGE=1 npm run test:usage             # built catalog, usage and pilot pages
CHECK_BUILT_PORTFOLIO=1 npm run test:portfolio     # built portfolio pages
npm run test:built                                 # built conversion site, legacy routes, links
```

One built check fails on `main` and still fails here, in a Knowledge template this redesign does not touch: product
pages no longer print the milestone version beside each feature (`test:portfolio`, "built core routes…"). The
other, on the service cards of `/catalog/services`, left with the services.

`npm run sync-roadmap` exports to the sibling documentation repository; it is not part of this
flow, and this site does not need it (the Milestones page of Knowledge reads the data itself). Workspace checks (`CHECK_WORKSPACE_PORTFOLIO=1`) need the sibling strategy and
documentation repositories.

## Hero and its demonstration

The home page opens on `.masthead` (`src/pages/index.astro`, `src/styles/site.css`): the promise
and two actions on one side, `src/components/DemoChat.astro` on the other. The block is not
called `.hero`: that class belongs to the Knowledge pages (`global.css`) and carries an animated
aurora that halved the frame rate when it applied here by accident.

`DemoChat` is one panel with two sides, "Build agentic organizations" and "Run agentic
organizations" (Clément's wording of 22 November 2026: a verb each, never an audience). Each side
speaks to several profiles, so each holds four cases asked by four different people. It is a
demonstration and says so ("Illustrative demo"): nothing calls a model, Git or a backend.

- **A choice first.** On the home page (`intro`) the panel opens on two lines that say what
  Poesis is about, then the two sides next to each other: one sentence, who it speaks to, an
  outline, and its cases. Nothing plays before the visitor picks a side or a case.
- **Then a chat.** The request is typed in a message field and sent; the one who answers writes
  a short message at each step, and earlier messages scroll up. Under the conversation, four
  steps, each with a window on the file, the command or the people it is about.
- **A refusal and its resolution open each side.** Build, Rules: an expert's write to a Feature
  is denied, so it writes a finding, which the owner answers. Run, "A refusal": an Epic cannot be
  ready without a Lean Business Case recommending go; the orchestrator names what is missing and
  the workflow that produces it; the case is written and challenged; the person decides.
- The cases live in `src/data/demo-scenarios.ts`, with the source of every line at the top of the
  file. Check them again when `src/data/saf.ts` is refreshed: file names, challenge panels, rule
  names and gate wording move between pre-releases.
- `src/scripts/demo-chat.ts` decides which steps are shown, cuts the request into keys and the
  answers into words to animate them, and keeps the conversation on its last message. Every word
  is in the page.
- Scripts on and motion accepted: it plays when on screen and waits while off screen. The cases
  of a side follow one another once, and the last one stays on show. Pause or play, next step
  and replay are offered; a case or a step chosen by hand stops the sequence.
- Reduced motion: the complete picture at once, the whole conversation readable, no controls;
  the choice, tabs, cases and steps still work.
- No scripts: the first case of each side, complete, one under the other.
- Only `opacity` and `transform` are animated, and the panel keeps its size from the first
  paint: the choice and the cases share one footprint.
- The Poesis mark (`/poesis-logo.png`) is the face of whoever answers.
- It lays itself out from its own width (container queries), so it can be placed on another
  page: `<DemoChat id="…" initial="run" initialCase="code" source="…" />`.

The same panel appears beside the introductions of `/transformation/` (Run) and `/developers/`
(Build, on its Install case), without the choice: the page already says which side it is. Both
tabs remain available. The text comes first on small screens; the demonstration sits beside it
from 1024 px. Each placement has its own element IDs and measurement source.

Captures: `docs/review/2026-11-23-build-run/` (current), and the earlier
`docs/review/2026-11-22-hero-demo/` and `docs/review/2026-11-22-page-demos/`.

The former hero film is no longer shipped. Its source stays in `scripts/hero-film/`, with its
geometry in `src/data/hero-diagram.json`.

The hero is a short animated story (Clément Cazaud, 27 November 2026): its words and a drawing,
`src/components/PeerMirror.astro`, play together. Every word stays real text in the page, in
reading order: the eyebrow, the title, the drawing, the lead in two paragraphs (what the framework
does, builds and runs; then the outcome, apart), the three actions ("See the outcomes" and "See
the use cases", then "Get started" on their right since 29 November 2026, each with its arrow down), set a little lower. The eyebrow
is the CRO's (27 November 2026), "SAF: the open source agentic framework" since 29 November 2026, "... by Poesis" since 1 December 2026; the CRO's trust indicators under the actions were taken off on
29 November 2026. Nothing is a picture file or a film.

**The drawing.** The people of an organization above a line, in two teams, each a lead and four
workers (Clément Cazaud, 29 November 2026): the two leads talk to each other, and the eight
workers, evenly spread over the width, form one value chain, end to end across the teams, from a
cross (what is to be done; "Pain point" under the pointer) to a check (what is done; "Value"),
what travels being artefacts that swell the line where they pass. Under the line, the agentic organization
built from it, a hierarchy the same way up, not a mirror: each team's orchestrator just under the
line, for its lead, and under it four AI agents, one per worker, its peer, with the same chart (who
asks whom). The agents never talk to one another, only to their orchestrator. The drawing is whole
at every width: nothing is cut on its sides. Under the pointer, each node shows its name: human
coordinator (a lead), human worker, agent coordinator (an orchestrator), agent worker (Clément
Cazaud, 29 November 2026).

**Who talks to whom**, by one rule, so the picture stays coherent (Clément Cazaud, 29 November
2026):

- a worker works with the orchestrator of the workflows their peer is in, their team's: their word
  goes to their peer by it, and their peer's work comes back to them by it. The orchestrator never
  messages a person who has not messaged it first;
- the orchestrator hands the work to the peer and takes its draft back; it has the agent before the
  peer in the team challenge it and takes its challenge back, then the agent after it, the same way,
  where there is one, never an agent of the other team (Clément Cazaud, 1 December 2026: human worker
  n, orchestrator agent, worker agent n, orchestrator agent, worker agent n-1, orchestrator agent,
  worker agent n+1, isolated in each team), and returns the whole to the worker. Each challenger
  answers with a thumb up or a thumb down; on a thumb down the orchestrator has the peer do the work
  again and the challenges start over, as a person sends work back at their gate (the same day);
  agent 3 turns down the second peer's first draft, agent 6 the seventh's, in every loop. On each
  node's corners, all one size, in the colours of the nodes of its organization (the same day: "all
  action icons on each organization, matching their node colors"): on the left, what it does, an
  agent's pencil while it writes a draft, the first or again, a person's word as it leaves them for
  the orchestrator; on the right, a verdict, read by its icon: a reviewer's thumb up or down, a
  person's tick or cross;
- before deciding, the worker reviews the work with their first neighbours on the value chain, the
  worker before them and the worker after them: the work goes to each, and each answers with a thumb
  up or a thumb down (Clément Cazaud, 1 December 2026: "the human reviewer also thumb up or down");
- sometimes the worker sends the work back: a cross rather than a tick, to show the framework doing
  its job at run time (Clément Cazaud, 29 November 2026). Their word goes down to the orchestrator,
  which has the peer do it again and returns the new draft; the worker decides again. The third and
  the sixth worker do so, one in each team, in every loop, after a thumb down from the fourth and the
  fifth;
- while a worker interacts with their peer, from the moment their word leaves them until the work
  is back with them, their way to it is lit: their link to the agent coordinator and its branch to
  the peer (Clément Cazaud, 29 November 2026);
- when the worker approves, the orchestrator calls the next peer, while the worker hands over to the
  next worker, the fourth to the fifth across the teams, who sends their own word to their
  orchestrator; the last worker's hand-over reaches the check;
- the first lead tells the second, and each lead asks their orchestrator; the last worker of each
  team reports to its lead, its orchestrator returns the result to the lead, who decides; then the
  second lead tells the first.

Two colours for the two organizations, reversed (Clément Cazaud, 1 December 2026: "teal and dark,
with teal edge when dark background on dark theme"; then "on white theme... with white, not black"):
the site's teal (`--accent`, darker on the light theme), with dark on the dark theme and white on the
light one. A person takes the dark or the white, their icon and edge teal; an agent is teal, its
icon dark or white. What belongs to the people, their chart,
their words, their rings and the work passed by hand before there are agents, is in the ink of the
page; sand is a draft, teal the agents' work; every mark takes the colours of the nodes of its
organization, and the pain point and the value, the ends of the people's value chain, are drawn as
the people (the same day: "the pain point and the value in the flow matching the human nodes
colors").

**The story**, timed in `src/data/hero-story.ts`. First the organization alone; then, for each
sentence of the lead, the sentence first and what it says after it. Each sentence carries a label
with its number (Clément Cazaud, 29 November 2026): the first two the framework's lifecycle, the third
their outcome (labelled Outcome on 1 December 2026, Grow until then):

1. the organization appears and works by hand: the work passes from the cross, from worker to
   worker, to the check;
2. **1 · Build**, *SAF encodes your expertise into agentic organizations, built on proven
   methods and fitted to your organization, its context and capabilities*: the line is drawn, each lead is echoed
   down into their team's orchestrator and each person into an agent, the agents' charts are drawn, and each person's link down to their orchestrator once
   it is there (1 December 2026),
   the work no longer flows by hand, and "agentic organization" lights up in the title;
3. **2 · Run**, *it runs them within your rules toward your objectives, through the popular AI
   assistants your teams already use*: each
   person receives a ring, and the work starts and loops, by the rule above; no exchange of every
   person with their peer all together before it (Clément Cazaud, 29 November 2026);
4. **3 · Outcome**, *as a result, your AI operations become industrial-grade*, a summary of the eight
   outcome classes the page details next, while the work goes on.

**One screen, from 1100 px** (`.masthead__story` in `src/styles/site.css`): the hero fills the
height left under the header, its head (the eyebrow and the title) on top, and the
drawing takes what the words leave, whole. The first two sentences sit
beside the drawing, on the axis of its line, the third under it, each under its numbered label. Everything is shown at once, the title, the three sentences and the actions (Clément
Cazaud, 27 November 2026): only the drawing plays, and the label of each sentence lights up when
the drawing reaches it. Below 1100 px the hero is the page in its order: the drawing just under
the title (Clément Cazaud, 27 November 2026), then the lead's two paragraphs and the actions; only
the drawing plays.

- The story plays while the drawing is on screen and waits while it is not. It has no controls:
  the play, pause and replay buttons were taken off (Clément Cazaud, 29 November 2026). Reduced
  motion: the
  complete picture, still, every word and action shown, every decision ticked. Without scripts:
  the picture appears once, then stays complete and still.
- The geometry and the times, in seconds, are in `src/data/peer-mirror.ts`. The page carries the
  still picture; where motion is accepted, the script (`src/scripts/peer-mirror.ts`) adds what
  moves from the same model, and generates its keyframes: the story waits for it
  (`data-story="off"` in the page), so that everything starts together. Only `opacity`,
  `transform` and `stroke-dashoffset` move, and `filter` for the accent of the title.
- The home page has a weight budget (120 KB, `scripts/site-structure.test.mjs`): the drawing's
  styles are global and prefixed so that its elements carry no scope attribute, and its two
  hundred moving elements are written by the browser rather than carried by the page.

## Deploy

`.github/workflows/deploy.yaml` builds and publishes `main` to GitHub Pages; `public/CNAME`
targets `poesis.cloud`. Nothing in this branch deploys by itself.

## License

Proprietary — see [LICENSE](LICENSE). (c) 2026 Poesis · Created by Clément Cazaud.
