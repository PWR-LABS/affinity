import assert from 'node:assert/strict';
import test from 'node:test';
import { ohioPolicyAnswer } from '@/lib/guru/ohio-medicaid';

import { OHIO_MEDICAID_GUIDANCE_REVIEWED_DAY } from '@/lib/medicaid/states';

const reviewed = Date.parse(OHIO_MEDICAID_GUIDANCE_REVIEWED_DAY);
const expired = reviewed + 30 * 86_400_000;

test('Ohio notice and first-time application have different actions and a shared CMS caveat', () => {
 const notice = ohioPolicyAnswer('I live in Ohio and already have Group VIII Medicaid. Can I ignore a February 2027 work-verification notice?', '', null, reviewed)!;
 const applicant = ohioPolicyAnswer('I live in Ohio and am applying for Medicaid for the first time. Does the six-month transition automatically approve me?', '', null, reviewed)!;
 assert.equal(notice.topic, 'notice');
 assert.match(notice.paragraphs[0], /deadline on the notice/i);
 assert.equal(applicant.topic, 'application');
 assert.match(applicant.paragraphs[0], /Ohio Benefits.*county Department.*Ohio reviews/i);
 for (const answer of [notice, applicant]) {
  assert.match(answer.paragraphs.join(' '), /January 1, 2027.*June 30, 2027.*otherwise eligible applicants and current members.*solely.*subject to CMS approval.*has yet to be verified/i);
  assert.ok(answer.links.some(link => link.url.includes('smd26006.pdf')));
  assert.ok(answer.links.every(link => !link.url.includes('healthcare.gov')));
 }
});

test('follow-ups keep Marketplace dates separate and direct people to the right source', () => {
 const cms = ohioPolicyAnswer('Has CMS approved the transition plan?', '', 'notice', reviewed)!;
 const marketplace = ohioPolicyAnswer('What was the Marketplace deadline for coverage beginning January 1, 2027?', '', cms.topic, reviewed)!;
 assert.match(cms.paragraphs.join(' '), /subject to CMS approval/);
 assert.equal(marketplace.topic, 'marketplace');
 assert.match(marketplace.paragraphs.join(' '), /December 22, 2026 for January 1 coverage.*January 31, 2027 for February 1 coverage/);
 assert.doesNotMatch(marketplace.paragraphs.join(' '), /June 30|CMS approval/);
 assert.deepEqual(marketplace.links.map(link => new URL(link.url).hostname), ['content.govdelivery.com', 'www.healthcare.gov']);
});

test('other states and ordinary benefit questions keep their existing routes', () => {
 assert.equal(ohioPolicyAnswer('I changed jobs in Ohio. Can I keep my doctor?', '', null, reviewed), undefined);
 assert.equal(ohioPolicyAnswer('I moved to Michigan. Does Medicaid have a work rule?', 'OH', 'notice', reviewed), undefined);
 assert.equal(ohioPolicyAnswer('Can I apply for a Marketplace plan?', '', 'application', reviewed), undefined);
});

test('an expired Medicaid review keeps the official action and links available', () => {
 const answer = ohioPolicyAnswer('Can I ignore my Group VIII notice in Ohio?', '', null, expired)!;
 assert.match(answer.paragraphs.join(' '), /deadline on the notice/);
 assert.doesNotMatch(answer.paragraphs.join(' '), /June 30/);
 assert.ok(answer.links.some(link => link.url.includes('smd26006.pdf')));
});


test('June applications and July renewals preserve the distinction between work verification and other eligibility', () => {
 const june = ohioPolicyAnswer('I am applying for Ohio Medicaid in June 2027 and still have to prove work hours. Could I be denied for that or for high income?', '', null, reviewed)!;
 assert.equal(june.topic, 'application');
 assert.match(june.paragraphs.join(' '), /otherwise eligible applicants.*solely for the new work requirement/);
 assert.match(june.paragraphs.join(' '), /income and residency.*denial or loss/);
 assert.ok(june.links.some(link => link.url.includes('co.summitoh.net/pages/Federal-SNAP-and-Medicaid-Program-Changes')));
 const july = ohioPolicyAnswer('My Ohio Group VIII renewal starts July 2027 and my notice is due in October. Can I ignore a June notice?', '', 'application', reviewed)!;
 assert.equal(july.topic, 'notice');
 assert.match(july.paragraphs[0], /deadline on the notice/);
 assert.match(july.paragraphs.join(' '), /renewals started on or after July 1, 2027/);
 assert.doesNotMatch(july.paragraphs.join(' '), /October/);
});
