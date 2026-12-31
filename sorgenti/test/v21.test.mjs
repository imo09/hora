// zenit 2.1: assistente con chiave propria (contesto, passi, applicazione, cassaforte, modulo dell'SDK, interfaccia),
// barra di comando, testo condiviso da altre app
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { VERSION, newItem, occurrences, itemLine, aiContext, aiRequest, aiPlan, aiApply, AI_SCHEMA, AI_MODELS, aiCost, vaultSeal, vaultOpen } from '../src/zenit.jsx';
import { ask, test as testKey, makeClient } from '../src/ai/ai.js';

let n = 0; const ok = (m) => { n++; console.log('  ok', m); };
const T = '2026-10-14'; // mercoledì
const it = (p) => newItem({ created: 1, ...p });
const cats = [{ id: 'l', name: 'Lavoro', icon: 'tag', color: 'mare', parent: null, order: 0 }, { id: 'p', name: 'Personale', icon: 'tag', color: 'ottone', parent: null, order: 1 }, { id: 'v', name: 'Viaggio', icon: 'tag', color: null, parent: 'p', order: 0 }];
const base = () => ({ v: 1, cats, alarmGroups: [], todos: {}, settings: { lang: 'it' }, items: [
  it({ id: 'den', title: 'Dentista', date: '2026-10-16', start: 930, end: 1050, cat: 'p', notes: 'portare le lastre', address: 'via Roma 1', alert: 60 }),
  it({ id: 'cor', title: 'Corso', date: '2026-10-12', start: 540, end: 600, cat: 'l', repeat: { f: 'week', days: [0, 2], until: null }, folio: { by: 'hora', id: 'n1' } }),
  it({ id: 'spe', type: 'promemoria', title: 'Spesa', date: '2026-10-15', start: 1050 }),
  it({ id: 'old', title: 'Vecchio', date: '2025-01-10', start: 600, end: 660 }),
  it({ id: 'lis', title: 'Lisbona', date: '2026-10-23', endDate: '2026-10-25', cat: 'v' })
] });

/* ---- logica ---- */
assert.equal(VERSION, '2.2'); ok('versione 2.2');
{
  const st = base();
  assert.equal(itemLine(st.items[0], cats), '16/10/2026 15:30-17:30 | Dentista | evento | Personale | avviso 1 ora');
  assert.equal(itemLine(st.items[1], cats), '12/10/2026 09:00-10:00 | Corso | evento | Lavoro | ripete lun mer');
  assert.equal(itemLine(st.items[4], cats), '23/10/2026-25/10/2026 | Lisbona | evento | Personale › Viaggio');
  assert.equal(itemLine(st.items[2], cats), '15/10/2026 17:30 | Spesa | promemoria');
  ok('una riga per elemento, nel formato dei blocchi');
  const c = aiContext(st, T);
  assert.ok(c.text.startsWith('Oggi è mercoledì 14/10/2026.'));
  assert.ok(c.text.includes('Categorie: Lavoro; Personale; Personale › Viaggio.'));
  assert.ok(/E\d+ = 16\/10\/2026 15:30-17:30 \| Dentista/.test(c.text) && c.refs[Object.keys(c.refs).find((k) => c.refs[k] === 'den')] === 'den');
  assert.ok(!c.text.includes('lastre') && !c.text.includes('via Roma'), 'note e indirizzi non partono');
  assert.ok(!c.text.includes('Vecchio'), 'elementi lontani nel passato esclusi');
  assert.ok(/mer 14\/10\/2026: 09:00-10:00 Corso \(E\d+\)/.test(c.text) && /dom 18\/10\/2026: libero/.test(c.text));
  assert.ok(/ven 23\/10\/2026: tutto il giorno Lisbona/.test(c.text) && /sab 24\/10\/2026: tutto il giorno Lisbona/.test(c.text));
  ok('contesto: categorie, elementi con sigla, agenda; mai note e indirizzi');
  const r = aiRequest(st, 'sposta il dentista', null, T);
  assert.equal(r.model, 'claude-haiku-5-5'); assert.equal(r.fallback, false); assert.ok(r.content.endsWith('Richiesta dell\'utente:\nsposta il dentista'));
  const r2 = aiRequest({ ...st, settings: { lang: 'it', aiModel: 'smart' } }, '', { type: 'image/jpeg', data: 'AAAA' }, T);
  assert.equal(r2.model, 'claude-sonnet-5-6'); assert.equal(r2.fallback, true); assert.equal(r2.content[0].type, 'image'); assert.ok(r2.content[1].text.includes('Estrai gli elementi'));
  assert.deepEqual(AI_SCHEMA.required, ['reply', 'actions']); assert.equal(AI_SCHEMA.additionalProperties, false);
  ok('richiesta: modello scelto, immagine, schema rigido');
}
const refOf = (st, id) => { const c = aiContext(st, T); return [c.refs, Object.keys(c.refs).find((k) => c.refs[k] === id)]; };
{
  // aggiunta, con una categoria che non c'è
  const st = base();
  const p = aiPlan({ reply: '', actions: [{ op: 'add', ref: '', scope: 'all', occ_date: '', line: '20/10/2026 18:00 | Yoga | evento | Salute | ripete mar' }] }, st, {}, T);
  assert.equal(p.steps.length, 1); assert.deepEqual(p.steps[0].draft.missing, ['Salute']);
  const s2 = aiApply(st, p.steps), y = s2.items.find((x) => x.title === 'Yoga');
  assert.deepEqual([y.date, y.start, y.end, y.repeat.f, y.repeat.days], ['2026-10-20', 1080, 1140, 'week', [1]]);
  assert.equal(s2.cats.find((c) => c.id === y.cat).name, 'Salute'); assert.equal(st.items.length, 5, 'lo stato di partenza non cambia');
  ok('aggiungi: elemento e categoria nuova');
}
{
  // sposta: cambia giorno e ora, la durata e ciò che la riga non dice restano
  const st = base(), [refs, e] = refOf(st, 'den');
  const p = aiPlan({ reply: '', actions: [{ op: 'update', ref: e, scope: 'all', occ_date: '', line: '19/10/2026 10:00 | Dentista | evento | Personale | avviso 1 ora' }] }, st, refs, T);
  assert.equal(p.steps.length, 1);
  const d = aiApply(st, p.steps).items.find((x) => x.id === 'den');
  assert.deepEqual([d.date, d.start, d.end, d.notes, d.address, d.alert, d.cat], ['2026-10-19', 600, 720, 'portare le lastre', 'via Roma 1', 60, 'p']);
  // riga identica: nessun passo
  assert.equal(aiPlan({ reply: '', actions: [{ op: 'update', ref: e, scope: 'all', occ_date: '', line: itemLine(st.items[0], cats) }] }, st, refs, T).steps.length, 0);
  // sigla sconosciuta: scartata e contata
  const bad = aiPlan({ reply: '', actions: [{ op: 'delete', ref: 'E99', scope: 'all', occ_date: '', line: '' }] }, st, refs, T);
  assert.deepEqual([bad.steps.length, bad.skipped], [0, 1]);
  ok('modifica: solo i campi cambiati, durata mantenuta, niente azioni a vuoto');
}
{
  // serie: una sola occorrenza spostata
  const st = base(), [refs, e] = refOf(st, 'cor');
  const p = aiPlan({ reply: '', actions: [{ op: 'update', ref: e, scope: 'one', occ_date: '14/10/2026', line: '15/10/2026 11:00-12:00 | Corso | evento | Lavoro | ripete lun mer' }] }, st, refs, T);
  assert.deepEqual([p.steps[0].scope, p.steps[0].occ], ['one', '2026-10-14']);
  const s2 = aiApply(st, p.steps), ser = s2.items.find((x) => x.id === 'cor'), one = s2.items.find((x) => x.title === 'Corso' && x.id !== 'cor');
  assert.deepEqual(occurrences(ser, '2026-10-12', '2026-10-21'), ['2026-10-12', '2026-10-19', '2026-10-21']);
  assert.deepEqual([one.date, one.start, one.end, one.repeat.f, one.folio], ['2026-10-15', 660, 720, 'none', undefined]);
  // un giorno che non è della serie: scartato
  assert.equal(aiPlan({ reply: '', actions: [{ op: 'update', ref: e, scope: 'one', occ_date: '15/10/2026', line: '16/10/2026 11:00 | Corso | evento | Lavoro' }] }, st, refs, T).skipped, 1);
  // da un'occorrenza in poi: la serie si chiude e ne nasce una nuova
  const pf = aiPlan({ reply: '', actions: [{ op: 'update', ref: e, scope: 'following', occ_date: '19/10/2026', line: '19/10/2026 14:00-15:00 | Corso | evento | Lavoro | ripete lun mer' }] }, st, refs, T);
  const s3 = aiApply(st, pf.steps), a = s3.items.find((x) => x.id === 'cor'), b = s3.items.find((x) => x.title === 'Corso' && x.id !== 'cor');
  assert.equal(a.repeat.until, '2026-10-14'); assert.deepEqual([b.date, b.start, b.end, b.repeat.days], ['2026-10-19', 840, 900, [0, 2]]);
  // elimina: una, da lì in poi, tutta
  const del = (scope, occ) => aiApply(st, aiPlan({ reply: '', actions: [{ op: 'delete', ref: e, scope, occ_date: occ, line: '' }] }, st, refs, T).steps).items.find((x) => x.id === 'cor');
  assert.deepEqual(del('one', '14/10/2026').repeat.skip, ['2026-10-14']); assert.equal(del('following', '21/10/2026').repeat.until, '2026-10-19'); assert.equal(del('all', ''), undefined);
  ok('serie: solo questa, da qui in poi, tutta');
}
{
  const v = await vaultSeal('sk-ant-segreta', 'parola lunga');
  assert.ok(v.c && v.s && v.i && !JSON.stringify(v).includes('segreta'));
  assert.equal(await vaultOpen(v, 'parola lunga'), 'sk-ant-segreta');
  await assert.rejects(() => vaultOpen(v, 'parola sbagliata'));
  assert.equal(aiCost({ fast: { n: 10, i: 1e6, o: 1e6 }, smart: { n: 1, i: 1e6, o: 0 } }), AI_MODELS.fast.inp + AI_MODELS.fast.out + AI_MODELS.smart.inp);
  ok('cassaforte: la chiave si apre solo con la parola d\'ordine; stima dei costi');
}

/* ---- modulo dell'SDK, con l'API simulata ---- */
{
  const sent = [];
  const msg = (over) => ({ id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-haiku-5-5', content: [{ type: 'text', text: JSON.stringify({ reply: '', actions: [] }) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 1200, output_tokens: 40 }, ...over });
  let answer = () => new Response(JSON.stringify(msg()), { status: 200, headers: { 'content-type': 'application/json' } });
  const client = () => makeClient('sk-ant-prova', { maxRetries: 0, fetch: async (url, init) => { sent.push({ url: String(url), headers: new Headers(init.headers), body: JSON.parse(init.body) }); return answer(sent.length); } });
  const req = { model: 'claude-haiku-5-5', effort: 'low', system: 'S', content: 'ciao', schema: AI_SCHEMA };
  const r = await ask({ ...req, client: client() });
  assert.deepEqual(r.out, { reply: '', actions: [] }); assert.deepEqual(r.usage, { input: 1200, output: 40 });
  const q = sent[0];
  assert.equal(q.url, 'https://api.anthropic.com/v1/messages'); assert.equal(q.headers.get('authorization'), 'Bearer sk-ant-prova'); assert.equal(q.headers.get('anthropic-version'), '2026-10-21');
  assert.equal(q.headers.get('anthropic-dangerous-direct-browser-access'), 'true');
  assert.equal(q.body.model, 'claude-haiku-5-5'); assert.equal(q.body.output_config.effort, 'low'); assert.equal(q.body.output_config.format.type, 'json_schema');
  assert.deepEqual(q.body.output_config.format.schema.required, ['reply', 'actions']); assert.equal(q.body.system, 'S'); assert.equal(q.body.thinking, undefined); assert.equal(q.body.temperature, undefined);
  ok('SDK: richiesta diretta con la chiave dell\'utente e formato rigido');
  // modello accurato: riserva lato server; se l'API non la accetta, si riprova senza
  sent.length = 0;
  answer = (k) => (k === 1 ? new Response(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'fallbacks non accettato' } }), { status: 400, headers: { 'content-type': 'application/json' } }) : new Response(JSON.stringify(msg({ model: 'claude-sonnet-5-6' })), { status: 200, headers: { 'content-type': 'application/json' } }));
  const r2 = await ask({ ...req, model: 'claude-sonnet-5-6', fallback: true, client: client() });
  assert.equal(sent.length, 2); assert.equal(sent[0].body.fallbacks, 'default'); assert.ok(String(sent[0].headers.get('anthropic-beta')).includes('server-side-fallback-2026-07-01'));
  assert.equal(sent[1].body.fallbacks, undefined); assert.equal(r2.model, 'claude-sonnet-5-6');
  ok('SDK: riserva in caso di rifiuto, con ripiego se non è accettata');
  const code = async (resp) => { answer = resp; try { await ask({ ...req, client: client() }); return 'nessun errore'; } catch (e) { return e.code; } };
  assert.equal(await code(() => new Response(JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }), { status: 401, headers: { 'content-type': 'application/json' } })), 'auth');
  assert.equal(await code(() => new Response(JSON.stringify({ type: 'error', error: { type: 'rate_limit_error', message: 'x' } }), { status: 429, headers: { 'content-type': 'application/json' } })), 'rate');
  assert.equal(await code(() => new Response(JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'x' } }), { status: 529, headers: { 'content-type': 'application/json' } })), 'busy');
  assert.equal(await code(() => { throw new TypeError('Failed to fetch'); }), 'net');
  assert.equal(await code(() => new Response(JSON.stringify(msg({ stop_reason: 'refusal', content: [] })), { status: 200, headers: { 'content-type': 'application/json' } })), 'refusal');
  assert.equal(await code(() => new Response(JSON.stringify(msg({ stop_reason: 'max_tokens', content: [{ type: 'text', text: '{"reply":"' }] })), { status: 200, headers: { 'content-type': 'application/json' } })), 'empty');
  let bad = null;
  answer = () => new Response(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'Your credit balance is too low' } }), { status: 400, headers: { 'content-type': 'application/json' } });
  try { await ask({ ...req, client: client() }); } catch (e) { bad = e; }
  assert.equal(bad.code, 'bad'); assert.ok(bad.message.includes('credit balance'));
  ok('SDK: errori riconosciuti (chiave, troppe richieste, servizio occupato, rete, rifiuto, credito)');
  answer = () => new Response(JSON.stringify(msg({ content: [{ type: 'text', text: 'ok' }] })), { status: 200, headers: { 'content-type': 'application/json' } });
  assert.equal((await testKey({ model: 'claude-haiku-5-5', client: client() })).ok, true);
  ok('SDK: prova della chiave');
}

/* ---- interfaccia ---- */
const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const errors = [];
const open = (width, { key = true, url = 'https://zenit.nautargo.com/', ai } = {}) => new JSDOM(html, {
  runScripts: 'dangerously', pretendToBeVisual: true, url,
  beforeParse(w) {
    const RD = w.Date, FIX = new RD(2026, 9, 14, 10, 0).getTime();
    class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(FIX); } static now() { return FIX; } }
    w.Date = FD;
    w.localStorage.setItem('zenit.v1', JSON.stringify({ ...base(), settings: { lang: 'it', splash: false, ganttUnassigned: true, hourH: 48, monthTitles: false, ganttScale: 'week', recent: [], notify: false, sun: { on: false, name: 'Roma', lat: 41.9, lon: 12.5 } } }));
    if (key) w.localStorage.setItem('zenit.aikey', 'sk-ant-miachiave');
    w.console.error = (...a) => errors.push(a.join(' '));
    w.fetch = () => Promise.reject(new Error('rete'));
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
    w.__zenitAI = ai;
    Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { get() { return width; } });
    w.Element.prototype.getBoundingClientRect = function () { return { top: 0, left: 0, right: width, bottom: 800, width, height: 800, x: 0, y: 0 }; };
  }
});
const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));
const tools = (dom) => {
  const w = dom.window, d = w.document;
  const $ = (s) => d.querySelector(s), $$ = (s) => [...d.querySelectorAll(s)];
  const click = (el) => { assert.ok(el, 'elemento mancante'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
  const byText = (sel, txt) => $$(sel).find((e) => e.textContent.trim().includes(txt));
  const store = () => JSON.parse(w.localStorage.getItem('zenit.v1'));
  const type = (el, v) => { const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const key = (k, mod) => { const e = new w.KeyboardEvent('keydown', { key: k, ctrlKey: !!mod, bubbles: true, cancelable: true }); d.body.dispatchEvent(e); return e; };
  return { w, d, $, $$, click, byText, store, type, key };
};

{
  // senza chiave: il tasto porta alla guida; la chiave si prova e resta fuori dai dati
  const tested = [];
  const dom = open(390, { key: false, ai: { ask: async () => { throw new Error('non deve partire'); }, test: async (r) => { tested.push(r); if (r.apiKey !== 'sk-ant-buona') throw Object.assign(new Error('auth'), { code: 'auth' }); return { ok: true }; } } });
  const { w, $, $$, click, byText, store, type } = tools(dom);
  await wait(200);
  click($('.fab')); await wait(300);
  assert.equal($('.smart-ta').getAttribute('aria-label'), 'Scrivi, detta o incolla');
  assert.ok(byText('.ai-go', 'Attiva l\'assistente') && !$('.li-in[aria-label="Codice per l\'IA"]'));
  click($('.ai-go')); await wait(150);
  assert.ok(byText('.screen .bar, .screen', 'Assistente') && byText('.screen .ai-state', 'Non attivo'));
  assert.equal($$('.screen .ai-li').length, 4);
  assert.deepEqual($$('.screen .ai-li a').map((a) => a.getAttribute('href')), ['https://platform.claude.com/', 'https://platform.claude.com/spending/spend-limits', 'https://platform.claude.com/keys/api-keys']);
  ok('senza chiave: guida in quattro passi con i collegamenti alla Console');
  const inp = $('.screen input[aria-label="Chiave API"]');
  type(inp, 'chiave qualsiasi'); click($('.ai-save')); await wait();
  assert.ok($('.screen .ai-err').textContent.includes('sk-ant-') && !tested.length);
  type(inp, 'sk-ant-sbagliata'); click($('.ai-save')); await wait(100);
  assert.ok($('.screen .ai-err').textContent.includes('non è valida') && !w.localStorage.getItem('zenit.aikey'));
  type(inp, 'sk-ant-buona'); click($('.ai-save')); await wait(100);
  assert.equal(w.localStorage.getItem('zenit.aikey'), 'sk-ant-buona'); assert.equal(tested[tested.length - 1].model, 'claude-haiku-5-5');
  assert.ok(byText('.screen .ai-state', 'Attivo') && byText('.screen small', 'sk-ant-...uona') && !$('.screen .ai-li'));
  assert.ok(!JSON.stringify(store()).includes('sk-ant-buona'), 'la chiave non sta tra i dati');
  ok('chiave: forma, prova, salvataggio solo sul dispositivo');
  // modello: due voci
  click(byText('.screen .li[role="radio"]', 'Accurato')); await wait();
  assert.equal(store().settings.aiModel, 'smart');
  // altri dispositivi: chiusa con una parola d'ordine, viaggia con i dati sincronizzati
  const pw = $('.screen input[aria-label="Parola d\'ordine"]');
  type(pw, 'corta'); click(byText('.screen .btn', 'Proteggi e sincronizza')); await wait(50);
  assert.ok(byText('.screen .ai-err', 'almeno 8'));
  type(pw, 'una parola lunga'); click(byText('.screen .btn', 'Proteggi e sincronizza')); await wait(1500);
  const v = store().vault;
  assert.ok(v && v.c && !JSON.stringify(v).includes('buona')); assert.equal(await vaultOpen(v, 'una parola lunga'), 'sk-ant-buona');
  assert.ok(byText('.screen .li', 'Chiave protetta nella sincronizzazione'));
  ok('modello a scelta; cassaforte per gli altri dispositivi');
  // rimozione: resta la cassaforte, e con la parola d'ordine la chiave torna
  click(byText('.screen .li', 'Rimuovi la chiave')); await wait(); click($('.dlg .btn.danger')); await wait(100);
  assert.equal(w.localStorage.getItem('zenit.aikey'), null); assert.ok(byText('.screen .sg-h', 'C\'è una chiave protetta'));
  type($('.screen input[aria-label="Parola d\'ordine"]'), 'sbagliata!'); click(byText('.screen .btn', 'Sblocca')); await wait(1500);
  assert.ok(byText('.screen .ai-err', 'sbagliata') && !w.localStorage.getItem('zenit.aikey'));
  type($('.screen input[aria-label="Parola d\'ordine"]'), 'una parola lunga'); click(byText('.screen .btn', 'Sblocca')); await wait(1500);
  assert.equal(w.localStorage.getItem('zenit.aikey'), 'sk-ant-buona');
  ok('rimozione e sblocco con la parola d\'ordine');
  w.close();
}
{
  // con la chiave: richieste, conferma, annulla
  const asked = [];
  let answer = () => ({ reply: '', actions: [] });
  const dom = open(1300, { ai: { ask: async (r) => { asked.push(r); const o = answer(r); if (o instanceof Error) throw o; return { out: o, usage: { input: 2000, output: 100 }, model: r.model }; }, test: async () => ({ ok: true }) } });
  const { w, $, $$, click, byText, store, type, key } = tools(dom);
  await wait(200);
  const ref = (r, title) => (r.content.match(new RegExp('(E\\d+) = [^\\n]*\\| ' + title)) || [])[1];
  // barra di comando: la richiesta apre il Nuovo e parte da sola
  answer = () => ({ reply: '', actions: [{ op: 'add', ref: '', scope: 'all', occ_date: '', line: '20/10/2026 18:30-19:30 | Yoga | evento | Personale' }] });
  const cmd = $('.cmd input');
  assert.ok(cmd && cmd.getAttribute('placeholder').includes('sposta il dentista'));
  assert.ok(key('k', true).defaultPrevented && dom.window.document.activeElement === cmd);
  type(cmd, 'yoga martedì alle 18 e 30'); $('.cmd').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await wait(300);
  assert.equal(asked.length, 1);
  const r0 = asked[0];
  assert.equal(r0.apiKey, 'sk-ant-miachiave'); assert.equal(r0.model, 'claude-haiku-5-5'); assert.equal(r0.effort, 'low'); assert.ok(!r0.fallback && r0.schema && r0.system.includes('zenit'));
  assert.ok(r0.content.includes('Richiesta dell\'utente:\nyoga martedì alle 18 e 30') && !r0.content.includes('lastre') && !r0.content.includes('via Roma'));
  // un solo elemento nuovo: compila il modulo, niente salvato finché non si conferma
  assert.ok($('.ai-ok') && !$('.ai-res') && $('input[aria-label="Titolo"], .fl input') && store().items.length === 5);
  click(byText('.sh-foot .btn.pri', 'Aggiungi')); await wait(150);
  let y = store().items.find((x) => x.title === 'Yoga');
  assert.deepEqual([y.date, y.start, y.end, y.cat], ['2026-10-20', 1110, 1170, 'p']);
  ok('barra di comando: un elemento nuovo compila il modulo e si aggiunge con la conferma');
  // spostare un'occorrenza di una serie: passo da confermare, poi Annulla
  click(byText('.hdr2 .ctl.lab', 'Nuovo')); await wait(300);
  answer = (r) => ({ reply: '', actions: [{ op: 'update', ref: ref(r, 'Corso'), scope: 'one', occ_date: '14/10/2026', line: '15/10/2026 11:00-12:00 | Corso | evento | Lavoro' }, { op: 'delete', ref: ref(r, 'Spesa'), scope: 'all', occ_date: '', line: '' }] });
  type($('.smart-ta'), 'sposta il corso di oggi a domani alle 11 e togli la spesa'); await wait();
  click($('.ai-go')); await wait(150);
  assert.equal($$('.ai-res .ai-step').length, 2);
  assert.ok(byText('.ai-step.update .ai-op', 'Modifica') && byText('.ai-step.update .ai-op', 'solo') && byText('.ai-step.delete', 'Spesa'));
  assert.ok(byText('.sh-foot .ai-apply', 'Conferma (2)') && store().items.length === 6, 'niente applicato prima della conferma');
  // si può togliere un passo
  click($('.ai-step.delete .cb')); await wait();
  assert.ok(byText('.sh-foot .ai-apply', 'Conferma') && !byText('.sh-foot .ai-apply', '(2)'));
  click($('.ai-step.delete .cb')); await wait();
  click($('.sh-foot .ai-apply')); await wait(150);
  let s = store();
  assert.deepEqual(s.items.find((x) => x.id === 'cor').repeat.skip, ['2026-10-14']); assert.ok(!s.items.some((x) => x.id === 'spe'));
  const moved = s.items.find((x) => x.title === 'Corso' && x.id !== 'cor');
  assert.deepEqual([moved.date, moved.start, moved.end], ['2026-10-15', 660, 720]); assert.ok(!$('.smart-ta'));
  assert.ok(byText('.toast', 'Fatto: 2 modifiche') && byText('.toast button', 'Annulla'));
  ok('più azioni: elenco da confermare, poi applicate insieme');
  assert.ok(key('z', true).defaultPrevented); await wait(100);
  s = store();
  assert.ok(!s.items.find((x) => x.id === 'cor').repeat.skip && s.items.some((x) => x.id === 'spe') && s.items.length === 6);
  ok('Ctrl+Z annulla tutte le azioni dell\'assistente in un colpo');
  // una domanda: risposta, nessun passo
  click(byText('.hdr2 .ctl.lab', 'Nuovo')); await wait(300);
  answer = () => ({ reply: 'Venerdì hai il dentista dalle 15:30 alle 17:30.', actions: [] });
  type($('.smart-ta'), 'cosa ho venerdì?'); await wait();
  $('.smart-ta').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(150);
  assert.ok(byText('.ai-reply', 'dentista dalle 15:30') && !$('.ai-step') && byText('.sh-foot .btn', 'Chiudi') && !$('.sh-foot .ai-apply'));
  ok('domanda: risposta in chiaro, con Invio');
  // errori in parole chiare; riscrivere la richiesta toglie il vecchio esito
  type($('.smart-ta'), 'sposta il dentista'); await wait();
  assert.ok(!$('.ai-res'));
  answer = () => Object.assign(new Error('auth'), { code: 'auth' });
  click($('.ai-go')); await wait(100);
  assert.ok($('.ai-err').textContent.includes('non è valida'));
  answer = () => Object.assign(new Error('Your credit balance is too low'), { code: 'bad' });
  click($('.ai-go')); await wait(100);
  assert.ok($('.ai-err').textContent.includes('credit balance'));
  answer = () => ({ reply: '', actions: [] });
  click($('.ai-go')); await wait(100);
  assert.ok($('.ai-err').textContent.includes('non ha trovato nulla'));
  ok('errori: chiave, messaggio dell\'API, niente da fare');
  // esempi toccabili
  click(byText('.ai-row .lnk', 'Esempi')); await wait();
  assert.ok(byText('.vhelp .vex', 'Sposta il dentista a venerdì') && byText('.vhelp .vex', 'dentista giovedì alle 15 e 30'));
  // consumo del mese
  const use = JSON.parse(w.localStorage.getItem('zenit.aiuse'));
  assert.equal(use.fast.n, 4); assert.equal(use.fast.i, 8000);
  ok('esempi toccabili; consumo del mese contato');
  assert.deepEqual(errors.filter((e) => !/Not implemented|navigation/i.test(e)), []);
  w.close();
}
{
  // testo condiviso da un'altra app (Android): si apre il Nuovo già compilato
  const dom = open(390, { key: false, url: 'https://zenit.nautargo.com/?st=Invito&sx=cena%20sabato%20alle%2020&su=https%3A%2F%2Fesempio.it%2Fx' });
  const { w, $ } = tools(dom);
  await wait(350);
  assert.equal($('.smart-ta').value, 'cena sabato alle 20 https://esempio.it/x'); assert.equal(w.location.search, '');
  ok('condivisione da altre app: testo nel Nuovo');
  w.close();
}
assert.deepEqual(errors.filter((e) => !/Not implemented|navigation/i.test(e)), []);
console.log(`2.1: ${n} test superati`);
process.exit(0);
