import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { chatHasContent, pinChatToBottom } from '../src/components/askRodneyScroll.js';

const empty = { messages: [], streamedText: '', followUps: [], showCategories: false };

function fakeLog() {
  const el = { scrollTop: 0, reads: 0 };
  Object.defineProperty(el, 'scrollHeight', { get() { el.reads += 1; return 640; } });
  return el;
}

test('an empty chat never reads scrollHeight, so the first render forces no layout', () => {
  const el = fakeLog();
  assert.equal(chatHasContent(empty), false);
  assert.equal(pinChatToBottom(el, empty), false);
  assert.equal(el.reads, 0);
  assert.equal(el.scrollTop, 0);
  assert.equal(pinChatToBottom(null, { ...empty, messages: [{ id: 1 }] }), false);
});

test('any chat content pins the log to its newest line', () => {
  for (const state of [
    { ...empty, messages: [{ id: 1 }] },
    { ...empty, streamedText: 'Hi' },
    { ...empty, followUps: [0] },
    { ...empty, showCategories: true },
  ]) {
    const el = fakeLog();
    assert.equal(pinChatToBottom(el, state), true);
    assert.equal(el.scrollTop, 640);
    assert.equal(el.reads, 1);
  }
});

test('the Ask Rodney section uses the guarded scroll helper', () => {
  const src = readFileSync(new URL('../src/components/AIEngineerShowcase.tsx', import.meta.url), 'utf8');
  assert.match(src, /pinChatToBottom\(scrollContainerRef\.current, \{ messages, streamedText, followUps, showCategories \}\)/);
  assert.doesNotMatch(src, /el\.scrollTop = el\.scrollHeight/);
});
