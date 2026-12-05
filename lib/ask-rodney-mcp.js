// Server-side client for the public Rodney MCP ask_rodney tool.
// The browser never talks to the MCP directly; api/ask-rodney.js calls this.
// Any failure returns null so the page falls back to its curated answers.

export const DEFAULT_MCP_ENDPOINTS = [
  'https://mcp.rodneygainous.com/mcp',
  'https://rodneybot-mcp.vercel.app/mcp',
];

export const UNKNOWN_ANSWER = "I don't know what Rodney thinks about that yet.";
const MAX_QUESTION = 500;
const MAX_LINES = 2;

export function mcpEndpoints(env = process.env) {
  const configured = typeof env.RODNEY_MCP_URL === 'string' ? env.RODNEY_MCP_URL.trim() : '';
  if (configured && /^https:\/\//.test(configured)) return [configured];
  return DEFAULT_MCP_ENDPOINTS;
}

export function cleanQuestion(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, MAX_QUESTION);
}

// Turn "fact [chunk.id]\nfact [chunk.id]" into one short readable answer.
export function formatAnswer(payload) {
  if (!payload || typeof payload.answer !== 'string') return null;
  if (payload.answer.trim() === UNKNOWN_ANSWER) return null;
  if (!Array.isArray(payload.sources) || payload.sources.length === 0) return null;
  const lines = payload.answer
    .split('\n')
    .map(line => line.replace(/\s*\[[\w.-]+\]\s*$/, '').replace(/\s+Status:.*$/, '').trim())
    .filter(Boolean)
    .slice(0, MAX_LINES)
    .map(line => (/[.!?]$/.test(line) ? line : `${line}.`));
  if (lines.length === 0) return null;
  return {
    answer: lines.join(' '),
    sources: payload.sources.slice(0, MAX_LINES).map(source => source.id).filter(id => typeof id === 'string'),
  };
}

function parseRpc(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) return JSON.parse(trimmed);
  // Streamable HTTP may answer as an SSE stream; take the last data line.
  const data = trimmed
    .split('\n')
    .filter(line => line.startsWith('data:'))
    .map(line => line.slice(5).trim())
    .pop();
  return data ? JSON.parse(data) : null;
}

export async function askRodneyMcp(question, { fetchImpl = fetch, env = process.env, timeoutMs = 3500 } = {}) {
  const q = cleanQuestion(question);
  if (!q) return null;
  const deadline = Date.now() + timeoutMs;
  for (const endpoint of mcpEndpoints(env)) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), remaining);
    try {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/call',
          params: { name: 'ask_rodney', arguments: { question: q, max_sources: MAX_LINES } },
        }),
        signal: controller.signal,
      });
      if (!res.ok) continue;
      const rpc = parseRpc(await res.text());
      const text = rpc?.result?.content?.[0]?.text;
      if (rpc?.result?.isError || typeof text !== 'string') continue;
      // A reachable server that has no grounded answer is a final answer.
      return formatAnswer(JSON.parse(text));
    } catch {
      // Network error, DNS failure or timeout: try the next endpoint.
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}
