// 2.0: serie (solo questo, questo e i successivi), copia di un'occorrenza, vista salvata, barra estesa, zoom,
// clic destro, tastiera, annulla, inserimento con l'IA
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { VERSION, newItem, occurrences, toICS, parseICS, skipOcc, cutSeries, copyOcc, isOccurrence, initialView, anchorFor, aiPayload, AI_URL } from '../src/zenit.jsx';

let n = 0; const ok = (m) => { n++; console.log('  ok', m); };

/* ---- logica ---- */
assert.equal(VERSION, '2.0'); ok('versione 2.0');
const serie = newItem({ id: 'c', title: 'Corso', date: '2026-10-12', start: 540, end: 600, cat: 'l', repeat: { f: 'week', days: [0, 2], until: null }, folio: { by: 'hora', id: 'n1' }, icsUid: 'u1', doneDates: { '2026-10-14': true } });
{
  const one = skipOcc(serie, '2026-10-14');
  assert.deepEqual(occurrences(one, '2026-10-12', '2026-10-21'), ['2026-10-12', '2026-10-19', '2026-10-21']);
  assert.deepEqual(one.repeat.skip, ['2026-10-14']); assert.ok(!one.doneDates['2026-10-14']);
  assert.deepEqual(skipOcc(one, '2026-10-19').repeat.skip, ['2026-10-14', '2026-10-19']);
  assert.equal(serie.repeat.skip, undefined, "l'originale non cambia");
  const ics = toICS([one], []);
  assert.ok(ics.includes('EXDATE:20261014T090000') && ics.includes('RRULE:FREQ=WEEKLY;BYDAY=MO,WE'));
  assert.deepEqual(parseICS(ics)[0].repeat.skip, ['2026-10-14']);
  const allDay = skipOcc(newItem({ title: 'G', date: '2026-10-12', repeat: { f: 'day', days: [], until: null } }), '2026-10-13');
  assert.ok(toICS([allDay], []).includes('EXDATE;VALUE=DATE:20261013'));
  const last = newItem({ title: 'U', date: '2026-10-12', repeat: { f: 'day', days: [], until: '2026-10-12' } });
  assert.equal(skipOcc(last, '2026-10-12'), null, "tolta l'unica occorrenza non resta niente");
  ok('serie, solo questo: giorno saltato ed EXDATE nel file .ics');
}
{
  const cut = cutSeries(serie, '2026-10-19');
  assert.equal(cut.repeat.until, '2026-10-14');
  assert.deepEqual(occurrences(cut, '2026-10-01', '2026-12-31'), ['2026-10-12', '2026-10-14']);
  assert.ok(toICS([cut], []).includes('UNTIL=20261014'));
  assert.equal(cutSeries(serie, '2026-10-12'), null, 'dalla prima occorrenza: tutta la serie');
  const offStart = newItem({ title: 'X', date: '2026-10-13', repeat: { f: 'week', days: [2], until: null } });
  assert.equal(cutSeries(offStart, '2026-10-14'), null, 'nessuna occorrenza prima: tutta la serie');
  const kept = cutSeries(skipOcc(serie, '2026-10-14'), '2026-10-19');
  assert.equal(kept.repeat.until, '2026-10-12'); assert.deepEqual(kept.repeat.skip, ['2026-10-14']);
  assert.ok(isOccurrence(serie, '2026-10-14') && !isOccurrence(serie, '2026-10-13') && !isOccurrence(serie, null));
  ok("serie, questo e i successivi: fine all'occorrenza precedente");
}
{
  const c = copyOcc(serie, '2026-10-14');
  assert.ok(c.id !== serie.id && c.date === '2026-10-14' && c.start === 540 && c.end === 600 && c.title === 'Corso' && c.cat === 'l');
  assert.equal(c.repeat.f, 'none'); assert.ok(!('folio' in c) && !('icsUid' in c)); assert.deepEqual(c.doneDates, {});
  assert.deepEqual(occurrences(c, '2026-10-01', '2026-12-31'), ['2026-10-14']);
  const m = copyOcc(serie, '2026-10-14', { date: '2026-10-16', start: 1410 });
  assert.deepEqual([m.date, m.start, m.end], ['2026-10-16', 1380, 1440], 'la durata resta e non supera la mezzanotte');
  const trip = newItem({ title: 'Viaggio', date: '2026-10-23', endDate: '2026-10-25' });
  const t2 = copyOcc(trip, '2026-10-23', { date: '2026-11-02', start: 600 });
  assert.deepEqual([t2.date, t2.endDate, t2.start], ['2026-11-02', '2026-11-04', null], 'tutto il giorno: cambia solo il giorno');
  const rem = copyOcc(newItem({ type: 'promemoria', title: 'P', date: '2026-10-12', start: 600 }), '2026-10-12', { date: '2026-10-13', start: 615 });
  assert.deepEqual([rem.date, rem.start, rem.end], ['2026-10-13', 615, null]);
  ok("copia di un'occorrenza: elemento singolo, senza ripetizione e senza nota di folio");
}
{
  assert.deepEqual(initialView(null, 1280), { view: 'grid', days: 7 });
  assert.deepEqual(initialView(null, 1179), { view: 'grid', days: 1 });
  assert.deepEqual(initialView({ view: 'month', days: 3 }, 1280), { view: 'month', days: 3 });
  assert.deepEqual(initialView({ view: 'grid', days: 5 }, 390), { view: 'grid', days: 5 });
  assert.deepEqual(initialView({ view: 'boh', days: 9 }, 390), { view: 'grid', days: 1 });
  assert.deepEqual(initialView({ view: 'gantt', days: 4 }, 390), { view: 'gantt', days: 1 });
  assert.equal(anchorFor(5, '2026-10-17'), '2026-10-19'); assert.equal(anchorFor(5, '2026-10-14'), '2026-10-12');
  assert.equal(anchorFor(7, '2026-10-14', true), '2026-10-12'); assert.equal(anchorFor(3, '2026-10-14'), '2026-10-14');
  ok('vista iniziale: ultima usata, Settimana al primo accesso su schermo largo');
}
{
  const cats = [{ id: 'p', name: 'Personale', parent: null, order: 1 }, { id: 'l', name: 'Lavoro', parent: null, order: 0 }, { id: 'v', name: 'Viaggio', parent: 'p', order: 0 }];
  assert.deepEqual(aiPayload('dentista giovedì', cats, 'it', '2026-10-12'), { text: 'dentista giovedì', today: '2026-10-12', weekday: 'lunedì', categories: ['Lavoro', 'Personale', 'Personale › Viaggio'], lang: 'it' });
  assert.equal(AI_URL, 'https://zenit.nautargo.workers.dev/interpreta');
  ok("richiesta all'IA: testo, oggi, giorno della settimana, categorie, lingua");
}

/* ---- interfaccia ---- */
const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const it = (p) => ({ endDate: null, end: null, cat: null, alert: null, repeat: { f: 'none', days: [], until: null }, address: '', link: '', notes: '', doneDates: {}, ...p });
const seed = () => ({ v: 1, cats: [{ id: 'l', name: 'Lavoro', icon: 'valigetta', color: 'verderame', parent: null, order: 0, gantt: true }], alarmGroups: [], todos: {},
  items: [it({ id: 'c', type: 'evento', title: 'Corso', date: '2026-10-12', start: 540, end: 600, cat: 'l', repeat: { f: 'week', days: [0, 2], until: null }, folio: { by: 'hora', id: 'n1', title: 'Appunti' } }),
    it({ id: 'e', type: 'evento', title: 'Pranzo', date: '2026-10-15', start: 780, end: 840 })],
  settings: { lang: 'it', splash: false, ganttUnassigned: true, hourH: 48, monthTitles: false, ganttScale: 'week', recent: [], notify: false, sun: { on: false, name: 'Roma', lat: 41.9, lon: 12.5 } } });
const errors = [], calls = [];
let reply = () => ({ ok: true, status: 200, json: async () => ({ block: '#hora\n16/10 15:30-16:30 | Dentista | evento | Salute\n' }) });
const open = (width, extra) => new JSDOM(html, {
  runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://zenit.nautargo.com/',
  beforeParse(w) {
    const RD = w.Date, FIX = new RD(2026, 9, 14, 10, 0).getTime(); // mercoledì 14 ottobre 2026
    class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(FIX); } static now() { return FIX; } }
    w.Date = FD;
    w.localStorage.setItem('zenit.v1', JSON.stringify(seed()));
    if (extra) extra(w);
    w.console.error = (...a) => errors.push(a.join(' '));
    w.fetch = (url, opt) => { calls.push({ url: String(url), opt }); return url === 'https://zenit.nautargo.workers.dev/interpreta' ? Promise.resolve().then(reply) : Promise.reject(new Error('rete')); };
    Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { get() { return width; } });
    w.Element.prototype.getBoundingClientRect = function () { return { top: 0, left: 0, right: width, bottom: 800, width, height: 800, x: 0, y: 0 }; };
  }
});
const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));

const dom = open(1300, (w) => w.localStorage.setItem('zenit.ai', 'segreto'));
const w = dom.window, d = w.document;
const $ = (s) => d.querySelector(s), $$ = (s) => [...d.querySelectorAll(s)];
const click = (el) => { assert.ok(el, 'elemento mancante'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
const byText = (sel, txt) => $$(sel).find((e) => e.textContent.trim().includes(txt));
const store = () => JSON.parse(w.localStorage.getItem('zenit.v1'));
const type = (el, v) => {
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};
const rclick = (el, x, y) => { assert.ok(el, 'elemento mancante'); const e = new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 }); el.dispatchEvent(e); return e; };
const key = (k, mod) => { const e = new w.KeyboardEvent('keydown', { key: k, ctrlKey: !!mod, bubbles: true, cancelable: true }); d.body.dispatchEvent(e); return e; };
const evKey = (k) => $(`.ev[data-key="${k}"]`);
const sc = () => $('.g-scroll');

await wait(200);
// primo accesso su schermo largo: Settimana, e la vista viene salvata
assert.equal($$('.g-day').length, 7); assert.equal($('.main').dataset.range, '2026-10-12/2026-10-18');
assert.deepEqual(JSON.parse(w.localStorage.getItem('zenit.view')), { view: 'grid', days: 7 }); ok('primo accesso a 1.300 px: Settimana, vista salvata');
// barra estesa
assert.ok(!$('.ctl.today .corner') && !$('.hdr1 button[aria-label="Cerca"]'));
for (const l of ['Filtro', 'Cerca', 'Vai a data', 'Nuovo', 'Impostazioni']) assert.ok(byText('.hdr2 .ctl.lab', l), 'tasto ' + l);
assert.ok($('.hdr2 .ctl.today') && $('.hdr2 button[aria-label="Successivo"]')); ok('barra estesa: Filtro, Cerca, Vai a data, Oggi, frecce, Nuovo, Impostazioni');
click($('.hdr2 button[aria-label="Tema chiaro o scuro"]')); await wait();
assert.equal(d.documentElement.dataset.theme, 'dark'); assert.equal(store().settings.theme, 'dark');
click($('.hdr2 button[aria-label="Tema chiaro o scuro"]')); await wait();
assert.equal(d.documentElement.dataset.theme, 'light'); ok('commutatore del tema');
// zoom verticale: cursore e Ctrl + rotella
const zoom = $('.zoom input[type=range]');
assert.ok(zoom && zoom.value === '48');
type(zoom, '96'); await wait(60);
assert.equal($('.g-body').style.height, 24 * 96 + 'px'); assert.equal(evKey('c@2026-10-14').style.top, '864px');
await wait(500);
assert.equal(store().settings.hourH, 96); ok("cursore dello zoom: altezza dell'ora cambiata e salvata");
const wh = new w.WheelEvent('wheel', { bubbles: true, cancelable: true, ctrlKey: true, deltaY: 50, clientY: 300 });
$('.g-col').dispatchEvent(wh);
assert.ok(wh.defaultPrevented); await wait(60);
assert.equal($('.g-body').style.height, 24 * 48 + 'px'); ok('Ctrl + rotella sul calendario: zoom, senza lo zoom della pagina');
await wait(500);
// clic destro su un elemento: menu, Copia
let cm = rclick(evKey('c@2026-10-14'), 500, 440);
assert.ok(cm.defaultPrevented);
await wait();
assert.deepEqual($$('.ctx button').map((b) => b.textContent), ['Copia', 'Duplica', 'Modifica', 'Elimina']); ok('clic destro su un elemento: Copia, Duplica, Modifica, Elimina');
click(byText('.ctx button', 'Copia')); await wait();
assert.ok(!$('.ctx') && $('.toast').textContent.includes('Copiato') && evKey('c@2026-10-14').classList.contains('sel'));
// clic destro su una cella vuota: Incolla qui a quel giorno e ora
rclick($$('.g-col')[0], 100, 720); await wait();
assert.deepEqual($$('.ctx button').map((b) => b.textContent), ['Incolla qui', 'Nuovo']); assert.ok(!$('.ctx button').disabled);
click(byText('.ctx button', 'Incolla qui')); await wait(100);
let s = store();
assert.equal(s.items.length, 3);
let cp = s.items[2];
assert.deepEqual([cp.title, cp.date, cp.start, cp.end, cp.repeat.f, cp.cat], ['Corso', '2026-10-12', 900, 960, 'none', 'l']); assert.ok(!cp.folio && cp.id !== 'c');
assert.ok(evKey(cp.id + '@2026-10-12').classList.contains('sel')); ok('clic destro su una cella: Incolla qui, copia singola e selezionata');
// annulla dal tasto dell'avviso
assert.equal($('.toast button').textContent, 'Annulla');
click($('.toast button')); await wait(100);
assert.equal(store().items.length, 2); ok('Annulla sull\'avviso: copia tolta');
// tastiera: Ctrl+C, Ctrl+V nella stessa posizione, Ctrl+Z
rclick(evKey('c@2026-10-14'), 500, 440); await wait(); key('Escape'); await wait();
assert.ok(!$('.ctx'));
assert.ok(key('c', true).defaultPrevented); await wait();
assert.ok(key('v', true).defaultPrevented); await wait(100);
s = store(); cp = s.items[2];
assert.deepEqual([s.items.length, cp.date, cp.start, cp.end, cp.repeat.f], [3, '2026-10-14', 540, 600, 'none']);
assert.ok(evKey(cp.id + '@2026-10-14').classList.contains('sel')); ok('Ctrl+C e Ctrl+V: copia nella stessa posizione, selezionata');
// Canc sulla copia (elemento singolo): conferma come sempre
key('Delete'); await wait();
assert.ok($('.dlg') && !$('.dlg-o')); click($('.dlg .btn.danger')); await wait(100);
assert.equal(store().items.length, 2);
assert.ok(key('z', true).defaultPrevented); await wait(100);
assert.ok(store().items.some((x) => x.id === cp.id)); ok('Canc con conferma, Ctrl+Z la riporta');
key('Delete'); await wait(); click($('.dlg .btn.danger')); await wait(100);
// niente scorciatoie mentre si scrive o con un foglio aperto
click(byText('.hdr2 .ctl.lab', 'Nuovo')); await wait(300);
assert.ok($('.smart-ta') && !key('v', true).defaultPrevented); await wait();
assert.equal(store().items.length, 2); ok('con un foglio aperto le scorciatoie non agiscono');
// Interpreta con IA: errore di rete, poi il blocco passa dalla conferma
const good = reply;
reply = () => { throw new TypeError('Failed to fetch'); };
click($('.ai-go')); await wait();
assert.ok($('.ai-err').textContent.includes('Scrivi o detta'), 'senza testo non parte');
type($('.smart-ta'), 'dentista venerdì alle 15 e 30 per un\'ora'); await wait();
click($('.ai-go')); await wait(100);
assert.ok($('.ai-err').textContent.includes('non raggiungibile') && $('.smart-ta')); ok('IA: errore di rete con messaggio chiaro');
reply = () => ({ ok: true, status: 200, json: async () => ({ block: '  ' }) });
click($('.ai-go')); await wait(100);
assert.ok($('.ai-err').textContent.includes('non ha riconosciuto')); ok('IA: risposta vuota');
reply = () => ({ ok: false, status: 401, json: async () => ({ error: 'codice errato' }) });
click($('.ai-go')); await wait(100);
assert.ok($('.ai-err').textContent.includes('Codice')); ok('IA: codice rifiutato');
reply = good;
click($('.ai-go')); await wait(150);
const call = calls[calls.length - 1], body = JSON.parse(call.opt.body);
assert.equal(call.opt.method, 'POST'); assert.equal(call.opt.headers['X-Zenit-Code'], 'segreto');
assert.deepEqual(body, { text: "dentista venerdì alle 15 e 30 per un'ora", today: '2026-10-14', weekday: 'mercoledì', categories: ['Lavoro'], lang: 'it' });
assert.ok(byText('.screen .tag', 'Origine: IA') && byText('.imp', 'Dentista') && byText('.catchip', 'Salute (nuova)'));
assert.equal(store().items.length, 2, 'niente salvato prima della conferma'); ok('IA: il blocco arriva nell\'elenco Da aggiungere, senza salvare');
click(byText('.foot2 .btn.pri', 'Aggiungi 1')); await wait(150);
s = store();
const den = s.items.find((x) => x.title === 'Dentista');
assert.deepEqual([den.date, den.start, den.end], ['2026-10-16', 930, 990]); assert.ok(s.cats.some((c) => c.name === 'Salute')); ok('IA: confermato, elemento e categoria aggiunti');
assert.equal(s.settings.aiCode, undefined, 'il codice non sta tra i dati');
// serie: elimina dal menu, solo questo, poi annulla
rclick(evKey('c@2026-10-14'), 500, 440); await wait();
click(byText('.ctx button', 'Elimina')); await wait();
assert.deepEqual($$('.dlg-o .btn').map((b) => b.textContent), ['Solo questo', 'Questo e i successivi', 'Tutta la serie']);
click(byText('.dlg-o .btn', 'Solo questo')); await wait(100);
assert.deepEqual(store().items.find((x) => x.id === 'c').repeat.skip, ['2026-10-14']); assert.ok(!evKey('c@2026-10-14') && evKey('c@2026-10-12')); ok('serie: Solo questo toglie una sola occorrenza');
key('z', true); await wait(100);
assert.ok(!store().items.find((x) => x.id === 'c').repeat.skip && evKey('c@2026-10-14')); ok('serie: Ctrl+Z riporta l\'occorrenza');
// riepilogo: Duplica ed Elimina accanto alla matita; questo e i successivi
const mouse = (el, kind, x, y, target = el) => target.dispatchEvent(new w.MouseEvent(kind, { bubbles: true, clientX: x, clientY: y, button: 0 }));
mouse(sc(), 'mousedown', 500, 440, evKey('c@2026-10-14')); mouse(w, 'mouseup', 500, 440); await wait(150);
assert.ok($('.iv-head button[aria-label="Modifica"]') && $('.iv-head button[aria-label="Duplica"]') && $('.iv-head button[aria-label="Elimina"]')); ok('riepilogo: Duplica ed Elimina accanto alla matita');
click($('.iv-head button[aria-label="Duplica"]')); await wait(100);
s = store(); cp = s.items[s.items.length - 1];
assert.ok(!$('.iv-head') && cp.title === 'Corso' && cp.date === '2026-10-14' && cp.repeat.f === 'none' && !cp.folio); ok('riepilogo: Duplica crea un elemento singolo');
key('z', true); await wait(100);
mouse(sc(), 'mousedown', 500, 440, evKey('c@2026-10-14')); mouse(w, 'mouseup', 500, 440); await wait(150);
click($('.iv-head button[aria-label="Elimina"]')); await wait();
click(byText('.dlg-o .btn', 'Questo e i successivi')); await wait(100);
assert.equal(store().items.find((x) => x.id === 'c').repeat.until, '2026-10-12'); assert.ok(!$('.iv-head') && !evKey('c@2026-10-14')); ok('serie: Questo e i successivi chiude la serie al giorno prima');
// Mese: clic destro su un giorno, la vista resta salvata
click(byText('.tabs button', 'Mese')); await wait(100);
assert.deepEqual(JSON.parse(w.localStorage.getItem('zenit.view')), { view: 'month', days: 7 });
rclick($('.m-cell[aria-label^="Mar 20 ottobre"]'), 300, 300); await wait();
click(byText('.ctx button', 'Incolla qui')); await wait(100);
s = store(); cp = s.items[s.items.length - 1];
assert.deepEqual([cp.title, cp.date, cp.start], ['Corso', '2026-10-20', 540]); ok('Mese: Incolla qui sul giorno, con la stessa ora');
assert.deepEqual(errors.filter((e) => !/Not implemented|navigation/i.test(e)), []);
w.close();

// alla riapertura: l'ultima vista; sul telefono, al primo accesso, resta Giorno e la barra di sempre
const dom2 = open(1300, (w2) => w2.localStorage.setItem('zenit.view', JSON.stringify({ view: 'grid', days: 3 })));
await wait(200);
assert.equal(dom2.window.document.querySelectorAll('.g-day').length, 3); ok('riapertura: ultima vista usata');
dom2.window.close();
const dom3 = open(390);
await wait(200);
const d3 = dom3.window.document;
assert.equal(d3.querySelectorAll('.g-day').length, 1);
assert.ok(d3.querySelector('.ctl.today .corner') && !d3.querySelector('.zoom') && !d3.querySelector('.hdr2 .ctl.lab')); ok('telefono: Giorno al primo accesso, barra invariata');
// telefono: il tasto Giorno, toccato di nuovo, passa a 3 e poi a 5 giorni (da lunedì a venerdì)
const tap3 = (el) => el.dispatchEvent(new dom3.window.MouseEvent('click', { bubbles: true }));
tap3(d3.querySelector('.tabs button')); await wait(80);
assert.equal(d3.querySelectorAll('.g-day').length, 3);
tap3(d3.querySelector('.tabs button')); await wait(80);
assert.equal(d3.querySelectorAll('.g-day').length, 5); assert.equal(d3.querySelector('.main').dataset.range, '2026-10-12/2026-10-16');
tap3(d3.querySelector('.tabs button')); await wait(80);
assert.equal(d3.querySelectorAll('.g-day').length, 1); ok('telefono: Giorno, 3 giorni, 5 giorni a ogni tocco');
dom3.window.close();
// schermo largo: tasto 5 giorni, e le frecce saltano di una settimana
const dom4 = open(1300);
await wait(200);
const d4 = dom4.window.document, tap4 = (el) => el.dispatchEvent(new dom4.window.MouseEvent('click', { bubbles: true }));
assert.equal(d4.querySelectorAll('.tabs button').length, 4);
tap4([...d4.querySelectorAll('.tabs button')].find((e) => e.textContent.includes('5 giorni'))); await wait(100);
assert.equal(d4.querySelector('.main').dataset.range, '2026-10-12/2026-10-16');
const fire4 = (el, tp) => el.dispatchEvent(new dom4.window.MouseEvent(tp, { bubbles: true }));
const nx = d4.querySelector('.ctl-pair .ctl[aria-label="Successivo"]') || d4.querySelectorAll('.ctl-pair .ctl')[1];
fire4(nx, 'pointerdown'); fire4(nx, 'pointerup'); fire4(nx, 'click'); await wait(100);
assert.equal(d4.querySelector('.main').dataset.range, '2026-10-19/2026-10-23'); ok('schermo largo: 5 giorni da lunedì a venerdì, le frecce saltano di una settimana');
dom4.window.close();
assert.deepEqual(errors.filter((e) => !/Not implemented|navigation/i.test(e)), []);
console.log(`2.0: ${n} test superati`);
process.exit(0);
