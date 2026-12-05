// Browser side: ask the site's own API, which calls the Rodney MCP server-side.
// Returns the answer text, or null on any error so the caller can fall back.
export async function fetchMcpAnswer(question, { fetchImpl = fetch, timeoutMs = 5000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl('/api/ask-rodney', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.answer === 'string' && data.answer.trim() ? data.answer : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
