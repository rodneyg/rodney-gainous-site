import assert from 'node:assert/strict';
import { test } from 'node:test';

import handler from '../api/top-youtube-shorts.js';

for (const channel of [undefined, '', 'bogus', 'constructor', 'toString', '__proto__', 'hasOwnProperty']) {
  test(`rejects channel ${JSON.stringify(channel)} without calling YouTube`, async (t) => {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
      throw new Error('unexpected fetch');
    });
    const response = {
      status(code) { this.code = code; return this; },
      json(body) { this.body = body; return this; },
      setHeader() {},
    };

    await handler({ query: { channel } }, response);

    assert.equal(response.code, 400);
    assert.match(response.body.error, /Invalid channel/);
    assert.equal(fetchMock.mock.callCount(), 0);
  });
}
