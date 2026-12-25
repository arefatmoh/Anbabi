export type VolunteerPosition = {
  id: string;
  title: string;
  /** One or two lines on what the person does. */
  summary: string;
  /** Shown as the "What we need" list. */
  needs: readonly string[];
  /** For example "3 hours a week". Leave out when it is not decided. */
  time?: string;
  /** Last day to apply, as YYYY-MM-DD. The position leaves the page the day after. */
  closesOn?: string;
};

/** The Google Form link. While it is empty, the apply button cannot be clicked. */
export const applicationFormUrl: string = "";

/** Keep each title the same as its choice in the Google Form. */
const volunteerPositions: readonly VolunteerPosition[] = [
  {
    id: "events-and-programs",
    title: "Events and programs",
    summary: "Help prepare reading sessions, workshops, and closing events.",
    needs: [
      "You enjoy reading and working with people.",
      "You can help plan and run sessions and workshops.",
      "You can give some time regularly.",
      "You answer messages and keep to agreed times.",
    ],
  },
];

export function getOpenPositions(now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Addis_Ababa",
  }).format(now);
  return volunteerPositions.filter(
    ({ closesOn }) => !closesOn || closesOn >= today,
  );
}

export function formatClosingDate(closesOn: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${closesOn}T00:00:00Z`));
}
