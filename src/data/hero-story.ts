/**
 * The story of the home page's hero (Clément Cazaud, 27 November 2026): its words and its drawing
 * play together. First the organization alone, as it works today; then, for each sentence of the
 * lead, the sentence first and what it says after it.
 *
 * One source for the times, in seconds from the story's first frame. Two readers: the drawing
 * (src/components/PeerMirror.astro), and the page that lays the words beside it
 * (src/pages/index.astro, styled in src/styles/site.css).
 */
/**
 * The story starts at once (Clément Cazaud, 27 November 2026: everything in the hero is shown at
 * once; the title no longer waits at the centre, and the words never wait for the drawing).
 */
const start = 0;

export const heroStory = {
  /** First, the visitor's organization, alone. */
  organization: {
    /** Its people appear, the lead first. */
    people: start,
    /** They work as they do today: the lead asks, and the work passes from hand to hand. */
    handOffs: start + 1.3,
  },
  /** "SAF encodes your expertise into agentic organizations, built on proven methods and fitted to your organization, its context and capabilities." (Build, Clément Cazaud, 29 November 2026; its verb, the slogan's, and its subject, the framework's name, 1 December 2026) */
  mirror: {
    /** The sentence appears… */
    words: start + 2.6,
    /** …then the mirror is drawn, */
    line: start + 3.8,
    /** each person is echoed through it, */
    echoes: start + 4.6,
    /** into an agent: the agentic organization appears, and its name lights up in the title. */
    agents: start + 5.5,
  },
  /** "It then runs your agentic organizations within your rules toward your objectives, through the popular AI assistants your teams already use." (Run, the same day) */
  supervise: {
    words: start + 7.1,
    /** Each person receives the ring of a supervisor, */
    rings: start + 8,
    /** then the work starts, and loops from here: no exchange of every person with their agent all together before it
     * (Clément Cazaud, 29 November 2026). */
    work: start + 8.9,
  },
  /** "As a result, your operations become industrial-grade AI operations: more productive, cost-efficient and of higher quality, yet secure, supervised, regulated, governed and sovereign." (the same day; labelled Outcome since 1 December 2026, Grow until then; your operations, not your AI
   * operations alone, since 2 December 2026) */
  result: {
    words: start + 12.6,
  },
} as const;
