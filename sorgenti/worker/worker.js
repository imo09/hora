// SPENTO dalla 2.1: l'assistente usa la chiave dell'utente e chiama l'API dal browser (src/ai/ai.js).
// Il file resta per memoria; su Cloudflare il Worker non ha più la chiave e risponde 410.
// zenit - interprete: trasforma testo libero (o una foto) in elementi di calendario.
// Segreti del Worker: ANTHROPIC_API_KEY (obbligatorio), ACCESS_CODE (facoltativo).
// Variabili: MODEL (predefinito claude-haiku-5-5), ALLOWED_ORIGINS (separati da virgola).

const DEFAULT_ORIGINS = 'https://hora.nautargo.com,https://zenit.nautargo.com,http://localhost:8080,http://127.0.0.1:8080';
const MAX_TEXT = 4000;
const MAX_IMAGE = 4 * 1024 * 1024; // base64
const PER_MINUTE = 12;
const hits = new Map(); // limite semplice per indirizzo, per istanza

const SYSTEM = `Converti la richiesta dell'utente in elementi per un calendario. Rispondi SOLO con un blocco di testo in questo formato, senza commenti e senza recinti di codice:

#zenit
GG/MM/AAAA HH:MM-HH:MM | Titolo | evento | Categoria | campi facoltativi

Regole:
1. Una riga per elemento. Campi separati da " | ".
2. Campo 1: data GG/MM/AAAA; per più giorni GG/MM/AAAA-GG/MM/AAAA; poi l'ora HH:MM oppure HH:MM-HH:MM. Senza ora = tutto il giorno. Senza fine un evento dura un'ora: non inventare la fine.
3. Campo 2: titolo breve, con l'iniziale maiuscola, senza data né ora.
4. Campo 3: evento, promemoria oppure sveglia. Un appuntamento con un orario (visita, riunione, cena) è un evento. È un promemoria solo una cosa da fare o da ricordare (ricordami, devo, da fare).
5. Campo 4: una delle categorie fornite, scritta identica (le sottocategorie usano " › "). Se nessuna è adatta lascia il campo vuoto. Le sveglie non hanno categoria.
6. Campi facoltativi, solo se richiesti: "ripete lun mer ven", "ripete ogni giorno", "ripete ogni settimana", "ripete ogni mese", "ripete ogni anno", con eventuale "fino al GG/MM/AAAA"; "avviso 30 minuti", "avviso 1 ora", "avviso 1 giorno"; "indirizzo: ..."; "link: ..."; "note: ...".
7. Le date relative (domani, giovedì, tra due settimane) si calcolano dalla data di oggi fornita. Un giorno della settimana senza altro è il prossimo con quel nome, oggi compreso.
8. Senza indicazioni, le ore da 1 a 6 sono del pomeriggio, tranne per le sveglie.
9. Se la richiesta chiede di modificare o cancellare elementi esistenti, o non contiene nulla da mettere in calendario, rispondi solo con: #vuoto`;

const json = (obj, status, cors) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...cors } });

function corsFor(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(',').map((s) => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin);
  return { ok, headers: ok ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'content-type, x-zenit-code', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {} };
}

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > PER_MINUTE;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsFor(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: cors.ok ? 204 : 403, headers: cors.headers });
    if (request.method === 'GET' && url.pathname === '/') return json({ servizio: 'zenit interprete', pronto: !!env.ANTHROPIC_API_KEY }, 200, {});
    if (request.method !== 'POST' || url.pathname !== '/interpreta') return json({ error: 'Non trovato' }, 404, cors.headers);
    if (!cors.ok) return json({ error: 'Origine non ammessa' }, 403, {});
    if (env.ACCESS_CODE && request.headers.get('X-Zenit-Code') !== env.ACCESS_CODE) return json({ error: 'Codice di accesso mancante o errato' }, 401, cors.headers);
    if (!env.ANTHROPIC_API_KEY) return json({ error: 'Servizio non ancora configurato: manca la chiave API' }, 503, cors.headers);
    if (limited(request.headers.get('CF-Connecting-IP') || '?')) return json({ error: 'Troppe richieste, riprova tra un minuto' }, 429, cors.headers);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'Richiesta non valida' }, 400, cors.headers); }
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, MAX_TEXT) : '';
    const image = body.image && typeof body.image.data === 'string' && /^image\/(png|jpeg|webp|gif)$/.test(body.image.type || '') ? body.image : null;
    if (!text && !image) return json({ error: 'Testo mancante' }, 400, cors.headers);
    if (image && image.data.length > MAX_IMAGE) return json({ error: 'Immagine troppo grande' }, 413, cors.headers);
    const today = /^\d{4}-\d{2}-\d{2}$/.test(body.today || '') ? body.today : new Date().toISOString().slice(0, 10);
    const cats = Array.isArray(body.categories) ? body.categories.filter((c) => typeof c === 'string').slice(0, 80).map((c) => c.slice(0, 80)) : [];
    const context = `Oggi è ${typeof body.weekday === 'string' ? body.weekday.slice(0, 20) + ' ' : ''}${today} (AAAA-MM-GG).\nCategorie disponibili: ${cats.length ? cats.join('; ') : 'nessuna'}.\n\nRichiesta:\n${text || 'Estrai gli elementi di calendario da questa immagine.'}`;
    const content = image ? [{ type: 'image', source: { type: 'base64', media_type: image.type, data: image.data } }, { type: 'text', text: context }] : context;

    let res;
    try {
      res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2026-10-21' },
        body: JSON.stringify({ model: env.MODEL || 'claude-haiku-5-5', max_tokens: 4000, output_config: { effort: 'low' }, system: SYSTEM, messages: [{ role: 'user', content }] }),
      });
    } catch (e) { return json({ error: 'Servizio IA non raggiungibile' }, 502, cors.headers); }
    if (!res.ok) {
      const status = res.status === 429 || res.status === 529 ? 503 : 502;
      return json({ error: res.status === 401 ? 'Chiave API non valida' : status === 503 ? 'Servizio IA occupato, riprova tra poco' : 'Errore del servizio IA (' + res.status + ')' }, status, cors.headers);
    }
    const data = await res.json();
    if (data.stop_reason === 'refusal') return json({ error: 'Richiesta non elaborabile' }, 422, cors.headers);
    const out = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').replace(/```[a-z]*\n?/g, '').trim();
    const at = out.search(/#(zenit|hora)\b/);
    if (at < 0) return json({ block: '', empty: true }, 200, cors.headers);
    return json({ block: out.slice(at) }, 200, cors.headers);
  },
};
