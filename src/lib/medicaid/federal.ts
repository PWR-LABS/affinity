/** Public guidance only. State Medicaid agencies make individual eligibility decisions. */
export const MEDICAID_GUIDANCE_REVIEWED = "November 29, 2026";
/** Review date has day precision; fetching a page does not renew this review. */
export const MEDICAID_GUIDANCE_REVIEWED_DAY = "2026-11-29";
export function medicaidGuidanceCurrent(now = Date.now(), reviewedDay = MEDICAID_GUIDANCE_REVIEWED_DAY) {
  const reviewed = Date.parse(`${reviewedDay}T00:00:00Z`);
  return now >= reviewed && now - reviewed < 30 * 24 * 60 * 60 * 1000;
}

export const FEDERAL_MEDICAID_CHANGES = [
  {
    id: "renewals",
    kicker: "Renewals scheduled on or after January 1, 2027",
    title: "Six-month renewals for most expansion adults",
    summary:
      "Most people in the Medicaid adult expansion group will have their eligibility renewed every six months instead of every twelve. This does not apply to every Medicaid member.",
    nextStep:
      "Keep your contact information current. Your state may renew you using information it already has; if it sends a renewal form, follow the notice and its deadline.",
    sourceLabel: "CMS renewal guidance",
    sourceUrl: "https://www.medicaid.gov/federal-policy-guidance/downloads/smd26001.pdf",
  },
  {
    id: "community-engagement",
    kicker: "Generally required by January 1, 2027",
    title: "Community-engagement checks for certain adults",
    summary:
      "Some adults will need to meet a community-engagement requirement. Qualifying routes include 80 hours a month of work, a work program or community service, or half-time education; exemptions also apply. This rule has different scope from the six-month renewal rule.",
    nextStep:
      "If you are applying, check your state’s current requirements. If you are enrolled, watch for official notices and follow any documentation deadline.",
    sourceLabel: "CMS community-engagement rule",
    sourceUrl:
      "https://www.cms.gov/newsroom/fact-sheets/medicaid-community-engagement-requirement-certain-individuals-interim-final-rule-comment-period-cms",
  },
  {
    id: "community-engagement-hold-harmless",
    kicker: "Optional state transition through June 30, 2027",
    title: "Some states may temporarily pause work-rule denials",
    summary:
      "With CMS approval, participating states can pause denials and coverage terminations based only on the new work requirement. States still check whether people meet the requirement or qualify for an exclusion. Renewal schedules and other eligibility rules still apply.",
    nextStep:
      "Check what your state has announced. Keep your renewal appointment or deadline and respond to requests for information.",
    sourceLabel: "CMS transition guidance",
    sourceUrl: "https://www.medicaid.gov/Federal-Policy-Guidance/Downloads/smd26006.pdf",
  },
] as const;
