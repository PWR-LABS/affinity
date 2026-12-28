import { medicaidResourceByCode, OHIO_MEDICAID_TRANSITION as ohio, ohioMedicaidGuidanceCurrent, STATE_MEDICAID_RESOURCES } from '../medicaid/states';

const workRule = /\b(?:group viii|community[- ]engagement|work[- ]verification|work (?:rule|requirements?|hours))\b/i;
const application = /\b(?:first[- ]time|new applicant|apply(?:ing)?|application|automatic(?:ally)?)\b/i;
const notice = /\b(?:notices?|renew(?:al|ing)?|(?:existing|already have) coverage)\b/i;
const transition = /\b(?:transition|mitigation plan|cms (?:approve|approval|approved)|six[- ]month)\b/i;
const marketplace = /\b(?:marketplace|healthcare\.gov)\b/i;
const deadline = /\b(?:deadline|cutoff|dates?|open enrollment)\b/i;

export type OhioTopic = 'notice' | 'application' | 'transition' | 'marketplace';
type PolicyAnswer = {
  topic: OhioTopic;
  title: string;
  paragraphs: string[];
  links: ReadonlyArray<{ label: string; url: string }>;
};

const ohioBenefits = { label: 'Ohio Benefits', url: medicaidResourceByCode('OH')!.applyUrl };
const marketplace2027 = { label: 'CMS 2027 Marketplace enrollment update', url: 'https://content.govdelivery.com/accounts/USCMSHIM/bulletins/4367295' };
const stateGuidance = { label: 'Ohio Medicaid desk', url: '/medicaid#state-watch' };
const stateName = new RegExp(`\\b(?:${STATE_MEDICAID_RESOURCES.filter(({ code }) => code !== 'OH').map(({ state }) => state).join('|')})\\b`, 'i');

export function ohioPolicyAnswer(
  question: string,
  state: string,
  previousTopic: OhioTopic | null,
  now = Date.now(),
): PolicyAnswer | undefined {
  const mentionsOhio = /\bohio\b/i.test(question) || /\bOH\b/.test(question);
  if (stateName.test(question) || (!mentionsOhio && state && state !== 'OH')) return;
  if (!mentionsOhio && state !== 'OH' && !previousTopic) return;

  if (marketplace.test(question) && deadline.test(question) && !(workRule.test(question) && (notice.test(question) || application.test(question)))) {
    const asksAbout2027 = /\b2027\b/.test(question);
    return {
      topic: 'marketplace',
      title: 'Marketplace enrollment dates',
      paragraphs: [
        ...(asksAbout2027 ? ['CMS’s updated HealthCare.gov schedule for 2027 lists December 22, 2026 for January 1 coverage and January 31, 2027 for February 1 coverage.'] : []),
        'Marketplace enrollment follows its own schedule. Check the HealthCare.gov dates for your coverage year separately from Ohio’s Medicaid transition.',
      ],
      links: asksAbout2027 ? [marketplace2027, ohio.sources.marketplace] : [ohio.sources.marketplace],
    };
  }

  const namesMedicaid = /\bmedicaid\b/i.test(question);
  const ruleQuestion = workRule.test(question) || transition.test(question);
  if (!ruleQuestion && !(notice.test(question) || application.test(question))) return;
  if (!namesMedicaid && !workRule.test(question) && (!previousTopic || marketplace.test(question))) return;

  const topic = notice.test(question) ? 'notice' : application.test(question) ? 'application' : 'transition';
  const title = { notice: 'Ohio Medicaid notices', application: 'Applying for Ohio Medicaid', transition: 'Ohio Medicaid transition' }[topic];
  const nextStep = topic === 'notice' ? ohio.notice : topic === 'application' ? ohio.application
    : 'Use Ohio Benefits or contact your county Department of Job and Family Services to verify what applies to your case.';
  if (!ohioMedicaidGuidanceCurrent(now)) {
    return { topic, title, paragraphs: [nextStep, 'Check the current Ohio and CMS guidance for the status of the transition.'], links: [ohioBenefits, ohio.sources.announcement, ohio.sources.cms, ohio.sources.cmsAnnouncement, ohio.sources.state] };
  }

  return {
    topic, title,
    paragraphs: [
      nextStep,
      `${ohio.checks} ${ohio.announcement}`,
      `${ohio.approval} ${ohio.caseReview}`,
      ohio.afterTransition,
    ],
    links: [ohioBenefits, stateGuidance, ohio.sources.announcement, ohio.sources.cms, ohio.sources.cmsAnnouncement, ohio.sources.state],
  };
}
