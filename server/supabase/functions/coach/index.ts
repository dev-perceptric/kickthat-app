// The AI coach. It checks the person's limits, asks Claude, and sends back one answer. It stores and logs no messages.
import Anthropic from 'npm:@anthropic-ai/sdk@1.25.0';

import { aboutText, ANSWER_SHAPE, costOf, readAnswer, readRequest, SYSTEM } from './rules.ts';

const MODEL = 'claude-opus-5-6';
// Thinking counts too. This is also what start_coach sets money aside for.
const MAX_TOKENS = 4000;
const TIMEOUT_MS = 45_000;
const MAX_BODY = 60_000;
const KNOWN = ['account_gone', 'coach_limit', 'coach_full'];

const URL_ = Deno.env.get('SUPABASE_URL');
const ANON = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const hasKey = Boolean(Deno.env.get('ANTHROPIC_API_KEY'));

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const send = (body: object): Response => Response.json(body, { headers: CORS });

const rpc = (name: string, apikey: string, authorization: string, args: object = {}): Promise<Response> =>
  fetch(`${URL_}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey, authorization, 'content-type': 'application/json' }, body: JSON.stringify(args) });

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (!hasKey) return send({ error: 'coach_off' });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return send({ error: 'too_long' });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    body = null;
  }
  const asked = readRequest(body);
  if (!asked) return send({ error: 'empty' });

  // The database checks who is asking and both limits, in one step.
  const allowed = await rpc('start_coach', ANON, request.headers.get('authorization') ?? '');
  if (!allowed.ok) {
    const problem = await allowed.text();
    return send({ error: KNOWN.find((reason) => problem.includes(reason)) ?? 'account_gone' });
  }

  // Left at the full amount set aside unless we learn the real cost.
  let cost: number | null = null;
  try {
    const client = new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 1 });
    const message = await client.beta.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      betas: ['server-side-fallback-2026-07-01'],
      // If a safety check stops the main model by mistake, another Claude model answers.
      fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: ANSWER_SHAPE } },
      system: [
        { type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } },
        { type: 'text', text: aboutText(asked.about) },
      ],
      messages: asked.turns.map((turn) => ({ role: turn.from === 'me' ? ('user' as const) : ('assistant' as const), content: turn.text })),
    });
    cost = costOf(message.usage);
    if (message.stop_reason !== 'end_turn') {
      console.error('coach: stopped with', message.stop_reason);
      return send({ error: 'coach_quiet' });
    }
    const answer = readAnswer(message.content.map((block) => (block.type === 'text' ? block.text : '')).join(''));
    return send(answer ?? { error: 'coach_quiet' });
  } catch (error) {
    // The type and status only. Messages must never reach a log.
    if (error instanceof Anthropic.APIConnectionError) console.error('coach: no connection');
    else if (error instanceof Anthropic.APIError) {
      console.error('coach: refused with', error.status);
      cost = 0;
    } else console.error('coach: failed');
    return send({ error: 'coach_quiet' });
  } finally {
    if (cost !== null) await rpc('settle_coach', SERVICE, `Bearer ${SERVICE}`, { cost }).catch(() => undefined);
  }
});
