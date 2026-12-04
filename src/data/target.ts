/**
 * target.ts — whether the site shows the target of the roadmaps as done. A module of its own, with no import, so that
 * every module of data can read it.
 *
 * The site shows the target of the roadmaps as done (Clément Cazaud, 4 December 2026: "it is the site of the target of
 * what we have in the roadmaps"; "act as if it were done"; asked whether the statuses left should read as done too:
 * "yes, everywhere"). The catalog keeps every delivery state as authored, and the tests of the commitments read them;
 * the pages show none: no mark of a status, no filter by status, no roadmap and no milestone register, no note on the
 * statuses, and the views that kept to what is delivered show the whole target. False brings the statuses back.
 */
export const showsTargetAsDone = true;
