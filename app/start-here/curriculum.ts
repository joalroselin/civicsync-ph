export const COURSES = [
  { id: "basics", href: "/start-here", title: "Make sense of the basics" },
  { id: "transport", href: "/start-here/transport", title: "Walk through a real bill" },
  { id: "claims", href: "/start-here/claims", title: "Check a political claim" },
  { id: "take-part", href: "/start-here/take-part", title: "Have your say" },
  { id: "who-to-ask", href: "/start-here/who-to-ask", title: "Find the right office" },
] as const;

export type CourseId = typeof COURSES[number]["id"];
export type BillLessonRecord = { status: string | null; asOf: string | null };

export const SOURCES = {
  constitution: "https://lawphil.net/consti/cons1987.html",
  commuterBill: "https://docs.congress.hrep.online/legisdocs/basic_20/HB11345.pdf",
  transportCommittee: "https://www.congress.gov.ph/index.php/committees/committee/view/E509",
  ltfrb: "https://ltfrb.gov.ph/",
  ltfrbGuidance: "https://pia.gov.ph/news/ltfrb-revs-up-commuter-safety-measures-this-holiday-season/",
  localCode: "https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html",
  roadAtlas: "https://www.dpwh.gov.ph/dpwh/DPWH_ATLAS_2024/06%20Road%20Atlas%20WriteUp%202024%20Final.pdf",
};
