import { askRodneyMcp, cleanQuestion } from '../lib/ask-rodney-mcp.js';

// POST { question } -> { answer, sources, source: 'rodney-mcp' } or { answer: null }.
// A null answer tells the page to use its curated fallback.
export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('allow', 'POST');
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const question = cleanQuestion(request.body && request.body.question);
  if (!question) {
    response.status(400).json({ error: 'Missing question' });
    return;
  }
  response.setHeader('cache-control', 'no-store');
  try {
    const result = await askRodneyMcp(question);
    console.log(JSON.stringify({ kind: 'ask-rodney', outcome: result ? 'mcp_answer' : 'fallback' }));
    response.status(200).json(result ? { ...result, source: 'rodney-mcp' } : { answer: null });
  } catch {
    console.log(JSON.stringify({ kind: 'ask-rodney', outcome: 'error' }));
    response.status(200).json({ answer: null });
  }
}
