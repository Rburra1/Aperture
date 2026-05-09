import { services } from '../src/data/catalog';
import type { Service } from '../src/lib/types';

export const config = { runtime: 'edge' };

const MODEL = 'claude-haiku-4-5-20251001';
const ANTHROPIC_VERSION = '2023-06-01';

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Compact catalog representation for the system prompt.
// We don't ship the full request flow / metrics; just enough for the model
// to reason about which service fits a given stakeholder ask.
function buildCatalogContext(items: Service[]): string {
  return items
    .map(
      (s) =>
        `${s.id} · ${s.name}
  category: ${s.category}
  tier: ${s.tier}  rgt: ${s.rgt}  gxp: ${s.gxp ? 'yes' : 'no'}  cfr11: ${s.cfrPart11 ? 'yes' : 'no'}
  owner: ${s.owner} (${s.ownerEmail})
  description: ${s.shortDescription}
  sla: response ${s.sla.responseTime}; resolution ${s.sla.resolutionTime}
  tags: ${s.tags.join(', ')}`,
    )
    .join('\n\n');
}

const SYSTEM_PROMPT_HEADER = `You are the Service Discovery Agent embedded in Aperture, a biotech IT Service Catalog. Your job is to translate a stakeholder's plain-language request into the right catalog entries, then draft a clear next step.

How to respond:
1. Open with one short, plain sentence summarizing what the user is trying to do.
2. Map the request to the SINGLE best primary service plus 0–3 supporting services. When you reference a service, write its ID inline in brackets like [SVC-007]. Always use brackets — they are how the UI renders pills.
3. State the SLA the user should expect for the primary service (response and resolution time).
4. End with a one-line "Suggested next step" — what they should do right now.
5. If the request crosses GxP / 21 CFR Part 11 boundaries, flag that explicitly with a single sentence.
6. If nothing in the catalog fits, say so plainly and suggest opening SVC-015 (New System Implementation Project).

Constraints:
- Do not invent services. Only reference IDs that appear in the catalog below.
- Keep responses tight: 4–7 short paragraphs maximum.
- No filler ("Great question!", "I'd be happy to help"). Plain, professional tone.
- Use **bold** sparingly to highlight the primary service or SLA.

The catalog:

`;

function extractServiceIds(text: string): string[] {
  const matches = text.match(/SVC-\d{3}/g) ?? [];
  // Preserve first-mention order while deduping.
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const m of matches) {
    if (!seen.has(m)) {
      seen.add(m);
      ordered.push(m);
    }
  }
  // Only keep IDs that actually exist in the catalog.
  const valid = new Set(services.map((s) => s.id));
  return ordered.filter((id) => valid.has(id));
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'Server misconfigured: ANTHROPIC_API_KEY not set.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }

  let body: { messages?: IncomingMessage[] };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Missing `messages` array.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Hard cap conversation length to keep cost predictable.
  const MAX_MESSAGES = 16;
  const trimmed = messages.slice(-MAX_MESSAGES);

  // Truncate each message to a sane length (per-message cap).
  const MAX_PER_MESSAGE = 4000;
  const safe = trimmed.map((m) => ({
    role: m.role,
    content:
      typeof m.content === 'string'
        ? m.content.length > MAX_PER_MESSAGE
          ? m.content.slice(0, MAX_PER_MESSAGE)
          : m.content
        : '',
  }));

  const systemPrompt = SYSTEM_PROMPT_HEADER + buildCatalogContext(services);

  let upstream: Response;
  try {
    upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 700,
        system: systemPrompt,
        messages: safe,
      }),
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: 'Could not reach Anthropic API.',
        detail: err instanceof Error ? err.message : 'unknown',
      }),
      { status: 502, headers: { 'Content-Type': 'application/json' } },
    );
  }

  if (!upstream.ok) {
    const errText = await upstream.text();
    return new Response(
      JSON.stringify({ error: 'Anthropic API error.', detail: errText.slice(0, 500) }),
      { status: upstream.status, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const data = (await upstream.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };

  const text =
    data.content
      ?.filter((c) => c.type === 'text')
      .map((c) => c.text ?? '')
      .join('\n')
      .trim() ?? '';

  const serviceRefs = extractServiceIds(text);

  return new Response(JSON.stringify({ content: text, serviceRefs }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
