import type { ReaderPerk } from "@/lib/content-types";

/*
 * PROPOSED perks and gamification. These describe how rewards are planned to
 * work once reader accounts and weekly check-ins exist in My reading. Confirm
 * each benefit with the team (and partners, for discounts or events) before launch.
 */

/** How the reward loop works, step by step. */
export const perkSteps: readonly ReaderPerk[] = [
  {
    title: "Read and check in",
    description:
      "Each week, mark your reading in My reading and add one line: a thought, a quote or a question. Every check-in earns points.",
    icon: "checkIn",
  },
  {
    title: "Keep your streak",
    description:
      "Check in week after week to grow your reading streak. Missed a week? Pick it back up; streaks reward rhythm, not speed.",
    icon: "streak",
  },
  {
    title: "Earn badges",
    description:
      "First circle, Finished a book, Genre explorer, Circle leader, Published voice. Badges show on your reader profile.",
    icon: "badge",
  },
  {
    title: "Unlock rewards",
    description:
      "Points and badges unlock real benefits, from certificates to event seats and shop discounts.",
    icon: "reward",
  },
];

/** What readers get from Anbabi. */
export const readerBenefits: readonly ReaderPerk[] = [
  {
    title: "Completion certificate",
    description:
      "A certificate for every book you finish with a circle, ready to share.",
    icon: "certificate",
  },
  {
    title: "Get published",
    description:
      "Strong reflections can be featured on the Anbabi blog with your name.",
    icon: "pen",
  },
  {
    title: "Priority at events",
    description: "Early access to workshops, author talks and reading events.",
    icon: "ticket",
  },
  {
    title: "Shop discounts",
    description:
      "Use your points for discounts in the Anbabi shop, like the Reflection Journal.",
    icon: "tag",
  },
  {
    title: "Pick the next book",
    description: "Active readers vote first on the next main Anbabi cycle.",
    icon: "vote",
  },
  {
    title: "Lead a circle",
    description:
      "Grow into a circle leader, with training and recognition from the team.",
    icon: "flag",
  },
];
