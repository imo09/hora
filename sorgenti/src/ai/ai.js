/* zenit - modulo dell'assistente: l'unico punto che parla con l'API di Anthropic, attraverso l'SDK ufficiale.
   Viene compilato in assistente.js e caricato al primo uso. La chiave è quella dell'utente. */
import Anthropic from '@anthropic-ai/sdk';
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema';
import { betaJSONSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/beta/json-schema';

/* codici d'errore per l'interfaccia: auth (chiave), perm, rate, busy, bad (con il messaggio dell'API), net, refusal, cut, empty */
const fail = (code, msg) => Object.assign(new Error(msg || code), { code });
function mapErr(e) {
  if (e && typeof e.code === 'string' && e.name === 'Error' && !(e instanceof Anthropic.APIError)) return e;
  if (e instanceof Anthropic.AuthenticationError) return fail('auth');
  if (e instanceof Anthropic.PermissionDeniedError) return fail('perm', e.message);
  if (e instanceof Anthropic.RateLimitError) return fail('rate');
  if (e instanceof Anthropic.BadRequestError) return fail('bad', e.message);
  if (e instanceof Anthropic.APIConnectionError) return fail('net');
  if (e instanceof Anthropic.APIError) return fail(e.status >= 500 ? 'busy' : 'bad', e.message);
  /* non è un errore dell'API: la risposta è arrivata ma non si legge (tagliata, o fuori dallo schema) */
  return fail('empty', String((e && e.message) || e));
}
export const makeClient = (apiKey, opts) => new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 90000, ...(opts || {}) });

/* una richiesta con risposta in formato rigido. fallback: se il modello rifiuta, l'API ripete la richiesta su un altro modello */
export async function ask({ apiKey, model, effort, system, content, schema, fallback, client }) {
  const c = client || makeClient(apiKey);
  const base = { model, max_tokens: 16000, system, messages: [{ role: 'user', content }] };
  let res = null;
  try {
    if (fallback) {
      try {
        res = await c.beta.messages.parse({ ...base, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default', output_config: { effort, format: betaJSONSchemaOutputFormat(schema) } });
      } catch (e) { if (!(e instanceof Anthropic.BadRequestError)) throw e; }
    }
    if (!res) res = await c.messages.parse({ ...base, output_config: { effort, format: jsonSchemaOutputFormat(schema) } });
  } catch (e) { throw mapErr(e); }
  if (res.stop_reason === 'refusal') throw fail('refusal');
  if (res.stop_reason === 'max_tokens') throw fail('cut');
  if (res.stop_reason !== 'end_turn' || !res.parsed_output) throw fail('empty');
  return { out: res.parsed_output, usage: { input: res.usage.input_tokens || 0, output: res.usage.output_tokens || 0 }, model: res.model };
}

/* prova della chiave: una richiesta minima */
export async function test({ apiKey, model, client }) {
  const c = client || makeClient(apiKey);
  try {
    const res = await c.messages.create({ model, max_tokens: 256, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Rispondi solo con: ok' }] });
    return { ok: true, model: res.model };
  } catch (e) { throw mapErr(e); }
}
