import assert from 'node:assert/strict';
import { test } from 'node:test';

import { askRodneyMcp, formatAnswer, mcpEndpoints, UNKNOWN_ANSWER } from '../lib/ask-rodney-mcp.js';
import handler from '../api/ask-rodney.js';
import { fetchMcpAnswer } from '../src/components/askRodneyRemote.js';

const grounded = {
  answer: 'Automation: If I do something twice, I build a system for it. [voice.sample.2]\nSmall, shipped products and open-source tools [profile.focus.2]\nThird line [x.y]',
  sources: [{ id: 'voice.sample.2' }, { id: 'profile.focus.2' }, { id: 'x.y' }],
};

function rpcResponse(payload, { sse = false, status = 200 } = {}) {
  const rpc = { jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } };
  const body = sse ? `event: message\ndata: ${JSON.stringify(rpc)}\n\n` : JSON.stringify(rpc);
  return new Response(body, { status });
}

test('formats a grounded answer without chunk ids and caps it at two lines', () => {
  assert.deepEqual(formatAnswer(grounded), {
    answer: 'Automation: If I do something twice, I build a system for it. Small, shipped products and open-source tools.',
    sources: ['voice.sample.2', 'profile.focus.2'],
  });
});

test('treats the unknown answer and empty sources as no answer', () => {
  assert.equal(formatAnswer({ answer: UNKNOWN_ANSWER, sources: [] }), null);
  assert.equal(formatAnswer({ answer: 'x [a]', sources: [] }), null);
  assert.equal(formatAnswer(null), null);
});

test('calls ask_rodney over JSON-RPC and parses JSON and SSE replies', async () => {
  const calls = [];
  for (const sse of [false, true]) {
    const result = await askRodneyMcp('What is his philosophy?', {
      env: {},
      fetchImpl: async (url, init) => {
        calls.push({ url, body: JSON.parse(init.body) });
        return rpcResponse(grounded, { sse });
      },
    });
    assert.equal(result.sources.length, 2);
  }
  assert.equal(calls[0].url, 'https://mcp.rodneygainous.com/mcp');
  assert.equal(calls[0].body.method, 'tools/call');
  assert.equal(calls[0].body.params.name, 'ask_rodney');
});

test('falls through to the next endpoint on a network error, then returns null', async () => {
  const seen = [];
  const ok = await askRodneyMcp('What is Safe?', {
    env: {},
    fetchImpl: async url => {
      seen.push(url);
      if (url.includes('mcp.rodneygainous.com')) throw new TypeError('getaddrinfo ENOTFOUND');
      return rpcResponse(grounded);
    },
  });
  assert.ok(ok);
  assert.deepEqual(seen, ['https://mcp.rodneygainous.com/mcp', 'https://rodneybot-mcp.vercel.app/mcp']);

  const none = await askRodneyMcp('What is Safe?', { env: {}, fetchImpl: async () => { throw new Error('down'); } });
  assert.equal(none, null);
  const bad = await askRodneyMcp('What is Safe?', { env: {}, fetchImpl: async () => new Response('nope', { status: 500 }) });
  assert.equal(bad, null);
});

test('only accepts an https RODNEY_MCP_URL override', () => {
  assert.deepEqual(mcpEndpoints({ RODNEY_MCP_URL: 'https://example.com/mcp' }), ['https://example.com/mcp']);
  assert.equal(mcpEndpoints({ RODNEY_MCP_URL: 'http://insecure/mcp' })[0], 'https://mcp.rodneygainous.com/mcp');
});

function res() {
  return {
    statusCode: 200, headers: {}, body: undefined,
    setHeader(k, v) { this.headers[k] = v; },
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
}

test('api route rejects GET and empty questions', async () => {
  const get = res();
  await handler({ method: 'GET', body: {} }, get);
  assert.equal(get.statusCode, 405);
  const empty = res();
  await handler({ method: 'POST', body: { question: '   ' } }, empty);
  assert.equal(empty.statusCode, 400);
});

test('browser helper returns null on errors so the page keeps its fallback', async () => {
  assert.equal(await fetchMcpAnswer('q', { fetchImpl: async () => { throw new Error('offline'); } }), null);
  assert.equal(await fetchMcpAnswer('q', { fetchImpl: async () => new Response('{}', { status: 500 }) }), null);
  assert.equal(await fetchMcpAnswer('q', { fetchImpl: async () => new Response(JSON.stringify({ answer: null })) }), null);
  assert.equal(await fetchMcpAnswer('q', { fetchImpl: async () => new Response(JSON.stringify({ answer: 'Hi.' })) }), 'Hi.');
});
