import assert from 'node:assert/strict';
import test from 'node:test';
import { ohioPolicyAnswer } from '@/lib/guru/ohio-medicaid';

const reviewed = Date.parse('2026-12-14T17:00:00Z');

test('Ohio notice and first-time application have different actions and a shared CMS caveat', () => {
 const notice = ohioPolicyAnswer('I live in Ohio and already have Group VIII Medicaid. Can I ignore a February 2027 work-verification notice?', '', null, reviewed)!;
 const applicant = ohioPolicyAnswer('I live in Ohio and am applying for Medicaid for the first time. Does the six-month transition automatically approve me?', '', null, reviewed)!;
 assert.equal(notice.topic, 'notice');
 assert.match(notice.paragraphs[0], /deadline on the notice/i);
 assert.equal(applicant.topic, 'application');
 assert.match(applicant.paragraphs[0], /Ohio Benefits.*county Department.*Ohio reviews/i);
 for (const answer of [notice, applicant]) {
  assert.match(answer.paragraphs.join(' '), /January 1, 2027.*solely.*June 30, 2027.*subject to CMS approval.*has yet to be verified/i);
  assert.ok(answer.links.some(link => link.url.includes('smd26006.pdf')));
  assert.ok(answer.links.every(link => !link.url.includes('healthcare.gov')));
 }
});

test('follow-ups keep Marketplace dates separate and direct people to the right source', () => {
 const cms = ohioPolicyAnswer('Has CMS approved the transition plan?', '', 'notice', reviewed)!;
 const marketplace = ohioPolicyAnswer('What was the Marketplace deadline for coverage beginning January 1, 2027?', '', cms.topic, reviewed)!;
 assert.match(cms.paragraphs.join(' '), /subject to CMS approval/);
 assert.equal(marketplace.topic, 'marketplace');
 assert.match(marketplace.paragraphs.join(' '), /December 15, 2026/);
 assert.doesNotMatch(marketplace.paragraphs.join(' '), /June 30|CMS approval/);
 assert.deepEqual(marketplace.links.map(link => new URL(link.url).hostname), ['www.healthcare.gov']);
});

test('other states and ordinary benefit questions keep their existing routes', () => {
 assert.equal(ohioPolicyAnswer('I changed jobs in Ohio. Can I keep my doctor?', '', null, reviewed), undefined);
 assert.equal(ohioPolicyAnswer('I moved to Michigan. Does Medicaid have a work rule?', 'OH', 'notice', reviewed), undefined);
 assert.equal(ohioPolicyAnswer('Can I apply for a Marketplace plan?', '', 'application', reviewed), undefined);
});

test('an expired Medicaid review keeps the official action and links available', () => {
 const answer = ohioPolicyAnswer('Can I ignore my Group VIII notice in Ohio?', '', null, Date.parse('2027-01-05'))!;
 assert.match(answer.paragraphs.join(' '), /deadline on the notice/);
 assert.doesNotMatch(answer.paragraphs.join(' '), /June 30/);
 assert.ok(answer.links.some(link => link.url.includes('smd26006.pdf')));
});
