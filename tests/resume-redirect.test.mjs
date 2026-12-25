import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

test('legacy /resume.pdf permanently redirects to the experience section', () => {
  const rule = (config.redirects ?? []).find((r) => r.source === '/resume.pdf');
  assert.ok(rule, 'vercel.json needs a redirect for /resume.pdf');
  assert.equal(rule.permanent, true);
  assert.equal(rule.destination, '/#experience');
});

test('no resume PDF is published from public/', () => {
  assert.equal(existsSync(new URL('../public/resume.pdf', import.meta.url)), false);
});

test('the experience section anchor exists on the homepage', () => {
  const src = readFileSync(new URL('../src/components/ExperienceSection.tsx', import.meta.url), 'utf8');
  assert.match(src, /<section id="experience"/);
});

test('Blueprint role shows November 2025 to November 2026', () => {
  const src = readFileSync(new URL('../src/components/ExperienceSection.tsx', import.meta.url), 'utf8');
  const block = src.slice(src.indexOf('company: "Blueprint'));
  assert.match(block, /startDate: "November 2025"/);
  assert.match(block, /endDate: "November 2026"/);
  assert.doesNotMatch(block.slice(0, 600), /October 2026/);
});
