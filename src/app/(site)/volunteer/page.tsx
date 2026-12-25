import type { Metadata } from "next";

import { VolunteerPage } from "@/components/volunteer/volunteer-page";
import { getOpenPositions, volunteerApplication } from "@/lib/volunteer";

export const metadata: Metadata = {
  title: "Volunteer with us",
  description:
    "See the open volunteer positions at Read & Revive / አንባቢ and apply.",
  alternates: { canonical: "/volunteer" },
};

// Checked every hour, so a position disappears after its closing date.
export const revalidate = 3600;

export default function VolunteerRoute() {
  return (
    <VolunteerPage
      positions={getOpenPositions()}
      application={volunteerApplication}
    />
  );
}
