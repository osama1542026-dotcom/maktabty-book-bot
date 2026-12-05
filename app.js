const API = (t, m) => `https://api.telegram.org/bot${t}/${m}`;
const HELP = 'ابعتلي اسم كتاب أو مؤلف أو مجال (أدب، تاريخ، فلسفة، علوم، نفس، أطفال، شعر، مسرحيات، بوليسي...) وأنا أجيبلك الكتاب PDF من المصادر المجانية القانونية: هنداوي، أرشيف الإنترنت، مشروع جوتنبرج.';

const BUILD = 'welcome-v5 reply-keyboard-only 2026-12-05T20:05Z';
const CAT_KB = { inline_keyboard: [['روايات', 'تنمية'], ['قصص', 'تاريخ'], ['قانون', 'كتب دينية'], ['روايات مترجمة', 'قصص أطفال']].map((r) => r.map((t) => ({ text: t, callback_data: 'c:' + t }))) };
const WELCOME = 'أهلاً بيك في مكتبتي 📚\nبجيبلك كتب PDF مجانية وقانونية من هنداوي وأرشيف الإنترنت ومشروع جوتنبرج.\nاكتب اسم كتاب أو مؤلف، أو اختار مجال من تحت 👇\nولو الكتاب مش لاقيه اكتب: اطلب كتاب: اسم الكتاب';
const WELCOME_KB = { inline_keyboard: [[{ text: '📖 تصفح الكتب', callback_data: 'n:browse' }, { text: '🔎 ابحث عن كتاب', callback_data: 'n:search' }], [{ text: '📩 اطلب كتاب', callback_data: 'n:request' }, { text: '❓ مساعدة', callback_data: 'n:help' }]] };
const REQ_MARK = '📩 اطلب كتاب';
const SEEN = new Set();
const REQ = new Map();
const sendWelcome = (env, chat) => tg(env, 'sendMessage', { chat_id: chat, text: WELCOME, reply_markup: MENU });
const DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const norm = (s) => (s || '').replace(DIAC, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();

const CATS = {
  'ادب': ['literature', 'literary.criticism'], 'روايات': ['novels'], 'روايات مترجمه': ['translated'], 'قصص اطفال': ['children.stories'], 'قصص الاطفال': ['children.stories'], 'رواية': ['novels'],
  'تاريخ': ['history'], 'فلسفه': ['philosophy'], 'علوم': ['science'], 'علم': ['science'],
  'نفس': ['psychology'], 'تنميه': ['psychology', 'business'], 'اطفال': ['children.stories'],
  'مسرحيات': ['plays'], 'بوليسي': ['detective.fiction'], 'شعر': ['poetry'], 'اقتصاد': ['economics'],
  'سياسه': ['politics'], 'سير': ['biographies'], 'تراجم': ['biographies'], 'رحلات': ['travel.literature'],
  'فنون': ['arts'], 'لغه': ['linguistics'], 'خيال علمي': ['science.fiction'], 'جغرافيا': ['geography'],
  'تكنولوجيا': ['technology'], 'ادارة': ['business'], 'اعمال': ['business'], 'اجتماع': ['social.sciences'],
  'نقد': ['literary.criticism'], 'قصص': ['children.stories'], 'كتب دينيه': ['religions'],
};

const MENU = { keyboard: [[{ text: 'روايات' }, { text: 'تنمية' }], [{ text: 'قصص' }, { text: 'تاريخ' }], [{ text: 'قانون' }, { text: 'كتب دينية' }], [{ text: 'روايات مترجمة' }, { text: 'قصص أطفال' }]], resize_keyboard: true, is_persistent: true };
const BOOKS = RAW.map(([id, title, author, cats]) => ({ id, title, author, cats: cats.split(' :: '), key: norm(title + ' ' + author) }));
const FOREIGN = ["ألفونس دنري", "ألكسندر ديماس", "ألفونس دو لامارتين", "ميشيل زيفاكو", "جول ماري", "بونسون دو ترايل", "يوهان فولفجانج جوته", "ويليام شكسبير", "وليم شيكسبير", "ثورنتن هال", "ألفريد دي موسيه", "موليير", "فولتير", "أوسكار وايلد", "ميخائيل أرتزيباشيف", "جون جالسورذي", "هنريك إبسن", "بيار كورناي", "ليو تولستوي", "الكونتيسة دي سيجور", "إدموند روستان", "تشارلز ديكنز", "مارك توين", "هنري غيز", "جان راسين", "سوفوكليس", "أوجين بريو", "تشارلتن", "هوميروس", "برتولد برشت", "جوتهولد إفرايم ليسنج", "بيتي سميث", "مايكل موربورجو", "دايف إيجرز", "روبرت بار", "ثورنتون دبليو برجس", "جول فيرن", "فيكتور هوجو", "كوري دوكتورو", "أليس مونرو", "هربرت جورج ويلز", "روث نستفولد", "آرثر كونان دويل", "جوزفين تاي", "هارييت بيتشر ستو", "بي دي جيمس", "جورج أورويل", "إدوارد بيدج ميتشل", "هانس كريستيان أندرسن", "جين ستراتون بورتر", "فرجينيا وولف", "فرانسيس هودجسون بيرنت", "يوهان ديفيد فيس", "ماري شيلي", "روبرت لويس ستيفنسون", "هاورد بيل", "إدوارد فيليبس أوبنهايم", "هيتايروس", "جوزيف كونراد", "ويلا كاثر", "إدجار آلان بو", "برام ستوكر", "جاك فوتريل", "هيرمان ميلفيل", "جي إم باري", "هيو لوفتينج", "هوجو جيرنزباك", "إيما أوركزي", "ميغل أنخل أستورياس", "أولدس هكسلي", "جون هوايتنج", "والتر سكوت", "جورج كيلي", "جيمس فينيمور كوبر", "لويزا ماي ألكوت", "الأخوان جريم", "دانيال ديفو", "يوكيو ميشيما", "جاك لندن", "توم مادوكس", "سونبين", "إديث نسبيت", "يوهانا شبيري", "فريدريك إتش مارتنز", "ستيفن كرين", "أنتونيا فيرينباخ", "جيروم كيه جيروم", "لويس برومفيلد", "أرنو جايجر", "إدوين إبوت", "تشينوا أتشيبي", "روديارد كبلينج", "أنتونيا سوزان بيات", "إثيل لينا وايت", "مايكل ديفيد لوكاس", "كيمبرلي رينولدز", "جون دوس باسوس", "إرنست همينجواي", "أولاف ستيبلدون"].map(norm);
const FICT = ['novels', 'detective.fiction', 'science.fiction', 'plays', 'children.stories', 'literature'];
for (const b of BOOKS) { if (b.cats.some((c) => FICT.includes(c)) && FOREIGN.some((f) => norm(b.author).includes(f))) b.cats.push('translated'); }

function searchHindawi(q, limit = 8) {
  const toks = norm(q).split(' ').filter((t) => t.length > 1);
  if (!toks.length) return [];
  const nq = norm(q);
  const out = [];
  for (const b of BOOKS) {
    if (toks.every((t) => b.key.includes(t))) out.push([toks.length * 10 - b.title.length / 100 + (norm(b.title).includes(nq) ? 3 : 0), b]);
  }
  out.sort((x, y) => y[0] - x[0]);
  return out.slice(0, limit).map((x) => x[1]);
}

function fieldBooks(word, offset = 0, n = 8) {
  const nq = norm(word);
  let cats = null;
  for (const [k, v] of Object.entries(CATS)) {
    if ([k, 'كتب ' + k, 'مجال ' + k, 'كتب ' + k + ' عربيه'].includes(nq)) { cats = v; break; }
  }
  if (!cats) return null;
  const pool = BOOKS.filter((b) => b.cats.some((c) => cats.includes(c)));
  return { books: pool.slice(offset, offset + n), total: pool.length };
}

function fieldKey(word) {
  const nq = norm(word);
  for (const k of Object.keys(CATS)) if ([k, 'كتب ' + k, 'مجال ' + k, 'كتب ' + k + ' عربيه'].includes(nq)) return k;
  return null;
}

const strip = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const cut = (t, n) => { const s = strip(t); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };
const label = (b) => {
  const t = b.title.split(':')[0].slice(0, 45);
  return b.author ? `${t} - ${b.author.slice(0, 25)}` : t;
};

const btnText = (b) => { const t = String(b.title || '').split(':')[0].trim(); const s = b.author ? `${t} — ${b.author}` : t; return s.slice(0, 60); };
const safeName = (t) => String(t || '').replace(/[\\/:*?"<>|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'book';
const STATE = new Map();
const PAGE = 8;

function mkKb(items, total, off, backAuthors) {
  const rows = [];
  for (let i = 0; i < items.length; i += 2) {
    const row = [{ text: items[i] }];
    if (items[i + 1]) row.push({ text: items[i + 1] });
    rows.push(row);
  }
  const nav = [];
  if (off + PAGE < total) nav.push({ text: 'المزيد ➡️' });
  if (backAuthors) nav.push({ text: 'رجوع للمؤلفين ↩️' });
  nav.push({ text: 'رجوع للمجالات ↩️' });
  rows.push(nav);
  return { keyboard: rows, resize_keyboard: true, is_persistent: true };
}
const UNK = 'مؤلفون متنوعون';
const auName = (b) => (b.author && b.author.trim()) || UNK;
function catPool(cat) { const cats = CATS[cat] || [cat]; return BOOKS.filter((b) => b.cats.some((c) => cats.includes(c))); }
function authorList(cat) {
  const m = new Map();
  for (const b of catPool(cat)) { const k = auName(b); m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'ar'));
}
const auBtn = ([n, c]) => `✍️ ${n.slice(0, 40)} (${c})`;
function authorKb(cat, off) { const l = authorList(cat); return { kb: mkKb(l.slice(off, off + PAGE).map(auBtn), l.length, off, false), total: l.length }; }
function authorBooks(cat, author, off) { const p = catPool(cat).filter((b) => auName(b) === author); return { books: p.slice(off, off + PAGE), total: p.length }; }
function bookKb(cat, author, off) { const r = authorBooks(cat, author, off); return { kb: mkKb(r.books.map((b) => btnText(b)), r.total, off, true), total: r.total, n: r.books.length }; }

async function sendDocNamed(env, chat, url, title, caption) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!r.ok || !r.body) return await tg(env, 'sendDocument', { chat_id: chat, document: url, caption });
    const len = Number(r.headers.get('content-length') || 0);
    if (len > 48 * 1024 * 1024) return { ok: false };
    const boundary = '----b' + Math.random().toString(16).slice(2);
    const enc = new TextEncoder();
    const name = safeName(title) + '.pdf';
    const head = enc.encode(`--${boundary}\r\nContent-Disposition: form-data; name="chat_id"\r\n\r\n${chat}\r\n--${boundary}\r\nContent-Disposition: form-data; name="caption"\r\n\r\n${caption}\r\n--${boundary}\r\nContent-Disposition: form-data; name="document"; filename="${name}"\r\nContent-Type: application/pdf\r\n\r\n`);
    const tail = enc.encode(`\r\n--${boundary}--\r\n`);
    const reader = r.body.getReader();
    let sent = false;
    const stream = new ReadableStream({
      start(c) { c.enqueue(head); },
      async pull(c) {
        const { done, value } = await reader.read();
        if (!done) { c.enqueue(value); return; }
        if (!sent) { sent = true; c.enqueue(tail); return; }
        c.close();
      },
    });
    const up = await fetch(API(env.BOT_TOKEN, 'sendDocument'), { method: 'POST', headers: { 'content-type': `multipart/form-data; boundary=${boundary}` }, body: stream });
    const j = await up.json();
    if (j && j.ok) return j;
    return await tg(env, 'sendDocument', { chat_id: chat, document: url, caption });
  } catch (e) {
    try { return await tg(env, 'sendDocument', { chat_id: chat, document: url, caption }); } catch (e2) { return { ok: false }; }
  }
}

async function sendBook(env, chat, kind, id) {
  try {
    const { title, author, blurb, url } = await resolve(kind, id);
    const capParts = [title];
    if (author) capParts.push(author);
    if (blurb) capParts.push(blurb);
    const caption = capParts.join('\n').slice(0, 1000);
    if (!url) throw new Error('no file');
    const r = await sendDocNamed(env, chat, url, title, caption);
    if (!r.ok) {
      await tg(env, 'sendMessage', { chat_id: chat, text: `معلش، مقدرتش أبعت «${title}» هنا (الملف كبير). جرب كتاب تاني.` });
    }
  } catch (e) {
    await tg(env, 'sendMessage', { chat_id: chat, text: `حصلت مشكلة (${e.message}). جرب كتاب تاني.` });
  }
}

async function searchArchive(q, limit = 5) {
  try {
    const tq = q.replace(/['"():]/g, ' ').trim();
    const query = `(title:(${tq}) OR creator:(${tq})) AND mediatype:texts AND -collection:inlibrary AND -collection:printdisabled`;
    const u = new URL('https://archive.org/advancedsearch.php');
    u.searchParams.set('q', query);
    for (const f of ['identifier', 'title', 'creator']) u.searchParams.append('fl[]', f);
    u.searchParams.set('rows', String(limit));
    u.searchParams.set('output', 'json');
    const j = await (await fetch(u)).json();
    const toks = norm(q).split(' ').filter((t) => t.length > 1);
    return j.response.docs
      .map((d) => ({ id: d.identifier, title: String(d.title || '').slice(0, 80), author: String(d.creator || '').slice(0, 40) }))
      .filter((b) => { const k = norm(b.title + ' ' + b.author); return toks.length ? toks.some((t) => k.includes(t)) : true; });
  } catch (e) { return []; }
}

async function searchGutenberg(q, limit = 4) {
  try {
    const j = await (await fetch('https://gutendex.com/books/?search=' + encodeURIComponent(q))).json();
    return j.results.slice(0, limit).map((b) => ({ id: String(b.id), title: (b.title || '').slice(0, 80), author: ((b.authors && b.authors[0] && b.authors[0].name) || '').slice(0, 40) }));
  } catch (e) { return []; }
}

async function resolve(kind, id) {
  if (kind === 'h') {
    const b = BOOKS.find((x) => x.id === id);
    if (!b) throw new Error('unknown book');
    let blurb = '';
    try {
      const r = await fetch(`https://www.hindawi.org/books/${id}/`, { headers: { 'user-agent': 'Mozilla/5.0' } });
      if (r.ok) {
        const h = await r.text();
        const m = h.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) || h.match(/<div[^>]+class=["'][^"']*description[^"']*["'][^>]*>([\s\S]{0,800}?)<\/div>/i);
        if (m) blurb = cut(m[1], 260);
      }
    } catch (e) {}
    return { title: b.title, author: b.author || '', blurb, url: `https://downloads.hindawi.org/books/${id}.pdf`, page: `https://www.hindawi.org/books/${id}/` };
  }
  if (kind === 'g') {
    const j = await (await fetch(`https://gutendex.com/books/${id}`)).json();
    const f = j.formats || {};
    const url = f['application/pdf'] || f['application/epub+zip'] || '';
    const au = ((j.authors && j.authors[0] && j.authors[0].name) || '').replace(/,.*/, '');
    return { title: j.title || 'gutenberg-' + id, author: au, blurb: cut((j.subjects || []).slice(0, 2).join(' · '), 160), url, page: `https://www.gutenberg.org/ebooks/${id}` };
  }
  if (kind === 'a') {
    const md = await (await fetch(`https://archive.org/metadata/${id}`)).json();
    const files = (md.files || []).filter((f) => /\.(pdf|epub)$/i.test(f.name) && !f.private);
    files.sort((a, b) => (/\.pdf$/i.test(a.name) ? 0 : 1) - (/\.pdf$/i.test(b.name) ? 0 : 1) || Number(a.size || 0) - Number(b.size || 0));
    if (!files.length) throw new Error('no downloadable file');
    let t = (md.metadata || {}).title || id;
    if (Array.isArray(t)) t = t[0];
    let au = (md.metadata || {}).creator || '';
    if (Array.isArray(au)) au = au[0];
    let bl = (md.metadata || {}).description || '';
    if (Array.isArray(bl)) bl = bl[0];
    return { title: String(t), author: String(au || ''), blurb: cut(bl, 260), url: `https://archive.org/download/${id}/${encodeURIComponent(files[0].name)}`, page: `https://archive.org/details/${id}` };
  }
  throw new Error('bad kind');
}

async function tg(env, method, body) {
  const r = await fetch(API(env.BOT_TOKEN, method), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}

const kb = (books, kind) => books.map((b) => [{ text: label(b), callback_data: `${kind}:${b.id}` }]);

async function onText(env, chat, text, msg) {
  const first = !SEEN.has(chat); SEEN.add(chat);
  const rt = (msg && msg.reply_to_message && msg.reply_to_message.text) || '';
  const reqPending = REQ.has(chat) && Date.now() - REQ.get(chat) < 10 * 60 * 1000;
  if ((rt.startsWith(REQ_MARK) || reqPending) && text.trim().length > 1 && !text.startsWith('/') && !fieldKey(text.trim()) && !text.includes('↩️') && !text.startsWith('✍️') && !text.startsWith('المزيد')) {
    REQ.delete(chat);
    const admin = (env.ALLOWED_USER_IDS || '').split(',')[0].trim();
    const f = (msg && msg.from) || {};
    if (admin) await tg(env, 'sendMessage', { chat_id: admin, text: `📩 طلب كتاب من ${f.first_name || ''} ${f.username ? '@' + f.username : ''}:\n${text.trim().slice(0, 500)}` });
    return tg(env, 'sendMessage', { chat_id: chat, text: 'تمام ✅ وصّلت طلبك لصاحب المكتبة. لو الكتاب اتوفر هيتضاف.', reply_markup: MENU });
  }
  const rq = text.trim().match(/^(?:اطلب|طلب)\s+كتاب\s*[:：-]?\s*(.+)$/s);
  if (rq && !rt.startsWith(REQ_MARK)) {
    const admin = (env.ALLOWED_USER_IDS || '').split(',')[0].trim();
    const f = (msg && msg.from) || {};
    if (admin) await tg(env, 'sendMessage', { chat_id: admin, text: `📩 طلب كتاب من ${f.first_name || ''} ${f.username ? '@' + f.username : ''}:\n${rq[1].trim().slice(0, 500)}` });
    return tg(env, 'sendMessage', { chat_id: chat, text: 'تمام ✅ وصّلت طلبك لصاحب المكتبة.', reply_markup: MENU });
  }
  let q = text.trim().replace(/^(كتاب|كتب)\s*[:：]\s*/, '');
  if (q === '/start') return sendWelcome(env, chat);
  if (q === '/version') return tg(env, 'sendMessage', { chat_id: chat, text: 'build: ' + BUILD });
  if (q === '/help') return tg(env, 'sendMessage', { chat_id: chat, text: HELP, reply_markup: MENU });
  if (first && !fieldKey(q)) { await sendWelcome(env, chat); }
  if (q === '/menu' || q === 'القائمة' || q === 'القائمه') return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال من تحت 👇', reply_markup: MENU });
  if (norm(q).replace(/[^\p{L}\p{N} ]/gu, '').trim().length < 2) return tg(env, 'sendMessage', { chat_id: chat, text: HELP });
  if (q === 'المزيد ➡️' || q === 'المزيد') {
    const st0 = STATE.get(chat);
    if (!st0) return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال من تحت 👇', reply_markup: MENU });
    const off = st0.off + PAGE;
    if (st0.lvl === 'a') {
      const r = authorKb(st0.cat, off);
      if (off >= r.total) return tg(env, 'sendMessage', { chat_id: chat, text: 'دول آخر المؤلفين.', reply_markup: authorKb(st0.cat, st0.off).kb });
      STATE.set(chat, { ...st0, off });
      return tg(env, 'sendMessage', { chat_id: chat, text: 'كمان مؤلفين:', reply_markup: r.kb });
    }
    const r = bookKb(st0.cat, st0.author, off);
    if (!r.n) return tg(env, 'sendMessage', { chat_id: chat, text: 'دي آخر كتب المؤلف ده.', reply_markup: bookKb(st0.cat, st0.author, st0.off).kb });
    STATE.set(chat, { ...st0, off });
    return tg(env, 'sendMessage', { chat_id: chat, text: 'كمان كتب:', reply_markup: r.kb });
  }
  if (q === 'رجوع للمؤلفين ↩️') {
    const st0 = STATE.get(chat);
    if (!st0) return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال 👇', reply_markup: MENU });
    STATE.set(chat, { lvl: 'a', cat: st0.cat, off: 0 });
    return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مؤلف 👇', reply_markup: authorKb(st0.cat, 0).kb });
  }
  if (q === 'رجوع للمجالات ↩️' || q === 'رجوع') { STATE.delete(chat); return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال 👇', reply_markup: MENU }); }
  if (q.startsWith('✍️ ')) {
    const nm = q.slice(3).replace(/\s*\(\d+\)\s*$/, '').trim();
    const st0 = STATE.get(chat);
    let cat = st0 && st0.cat;
    const has = (c) => catPool(c).some((b) => auName(b).slice(0, 40) === nm);
    if (!cat || !has(cat)) cat = Object.keys(CATS).find(has);
    if (cat) {
      const full = catPool(cat).map(auName).find((n) => n.slice(0, 40) === nm);
      STATE.set(chat, { lvl: 'b', cat, author: full, off: 0 });
      const r = bookKb(cat, full, 0);
      return tg(env, 'sendMessage', { chat_id: chat, text: `${r.total} كتاب لـ ${full}. اختار 👇`, reply_markup: r.kb });
    }
  }
  const fk = fieldKey(q);
  if (fk) {
    STATE.set(chat, { lvl: 'a', cat: fk, off: 0 });
    const r = authorKb(fk, 0);
    return tg(env, 'sendMessage', { chat_id: chat, text: `${catPool(fk).length} كتاب عند ${r.total} مؤلف في «${q}». اختار مؤلف 👇`, reply_markup: r.kb });
  }
  const exact = BOOKS.find((b) => norm(b.title) === norm(q)) || BOOKS.find((b) => norm(btnText(b)) === norm(q));
  if (exact) { await sendBook(env, chat, 'h', exact.id); return { ok: true }; }
  let h = [], a = [], g = [];
  try { h = searchHindawi(q) || []; } catch (e) { h = []; }
  const st = await Promise.allSettled([searchArchive(q), searchGutenberg(q)]);
  if (st[0].status === 'fulfilled' && st[0].value) a = st[0].value;
  if (st[1].status === 'fulfilled' && st[1].value) g = st[1].value;
  const rows = [...kb(h, 'h'), ...kb(a, 'a'), ...kb(g, 'g')];
  if (!rows.length) return tg(env, 'sendMessage', { chat_id: chat, text: `ملقتش نسخة مجانية من «${q}» في هنداوي ولا أرشيف الإنترنت ولا جوتنبرج.\nجرب اسم تاني، أو اسم المؤلف لوحده، أو اختار مجال من تحت 👇`, reply_markup: MENU });
  return tg(env, 'sendMessage', { chat_id: chat, text: 'لقيت دول (هنداوي، أرشيف الإنترنت، جوتنبرج). اختار:', reply_markup: { inline_keyboard: rows.slice(0, 14) } }).then((r) => (tg(env, 'sendMessage', { chat_id: chat, text: 'أو اختار مجال من تحت 👇', reply_markup: MENU }), r));
}

async function onButton(env, cq) {
  const chat = (cq.message && cq.message.chat && cq.message.chat.id) || cq.from.id;
  try { await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id }); } catch (e) {}
  try { return await onButton2(env, cq, chat); } catch (e) { await tg(env, 'sendMessage', { chat_id: chat, text: 'حصلت مشكلة (' + String(e && e.message).slice(0, 80) + '). جرب تاني.' }); return { err: String(e && e.message) }; }
}

async function onButton2(env, cq, chat) {
  const i = cq.data.indexOf(':');
  const kind = cq.data.slice(0, i), rest = cq.data.slice(i + 1);
  if (kind === 'c') return onText(env, chat, rest, null);
  if (kind === 'n') {
    if (rest === 'browse') { await tg(env, 'sendMessage', { chat_id: chat, text: '📖 اختار مجال:', reply_markup: CAT_KB }); return tg(env, 'sendMessage', { chat_id: chat, text: 'أو اكتب اسم أي مجال أو كتاب.', reply_markup: MENU }); }
    if (rest === 'search') return tg(env, 'sendMessage', { chat_id: chat, text: '🔎 اكتب اسم الكتاب أو المؤلف في رسالة (مثال: نجيب محفوظ):', reply_markup: MENU });
    if (rest === 'request') { REQ.set(chat, Date.now()); return tg(env, 'sendMessage', { chat_id: chat, text: REQ_MARK + '\nاكتب اسم الكتاب (واسم المؤلف لو تعرفه) في رسالة وأنا أوصّله لصاحب المكتبة:', reply_markup: MENU }); }
    if (rest === 'help') return tg(env, 'sendMessage', { chat_id: chat, text: HELP, reply_markup: MENU });
    return;
  }
  if (kind === 'm') {
    const j = rest.lastIndexOf(':');
    const word = rest.slice(0, j), off = Number(rest.slice(j + 1));
    const fb = fieldBooks(word, off);
    if (!fb) return;
    const rows = kb(fb.books, 'h');
    if (off + 8 < fb.total) rows.push([{ text: 'المزيد ➡️', callback_data: `m:${word}:${off + 8}` }]);
    return tg(env, 'sendMessage', { chat_id: chat, text: 'كمان:', reply_markup: { inline_keyboard: rows } });
  }
  try {
    await sendBook(env, chat, kind, rest);
  } catch (e) {
    await tg(env, 'sendMessage', { chat_id: chat, text: `حصلت مشكلة (${e.message}). جرب كتاب تاني.` });
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/setup') {
      const r = await tg(env, 'setWebhook', { url: url.origin + '/hook', secret_token: env.WEBHOOK_SECRET, drop_pending_updates: true, allowed_updates: ['message', 'callback_query'] });
      return new Response(JSON.stringify(r));
    }
    if (url.pathname === '/version') return new Response('build: ' + BUILD);
    if (url.pathname !== '/hook' || req.method !== 'POST') return new Response('ok');
    if (req.headers.get('x-telegram-bot-api-secret-token') !== env.WEBHOOK_SECRET) return new Response('no', { status: 403 });
    const u = await req.json();
    const from = (u.message && u.message.from) || (u.callback_query && u.callback_query.from);
    if (!from) return new Response('ok');
    try {
      if (u.message && u.message.text) { try { const r = await onText(env, u.message.chat.id, u.message.text, u.message); return new Response(JSON.stringify({ ok: true, diag: r })); } catch (e) { await tg(env, 'sendMessage', { chat_id: u.message.chat.id, text: 'حصلت مشكلة مؤقتة في البحث. جرب تاني بعد شوية.' }); return new Response(JSON.stringify({ err: String(e && e.message) })); } }
      else if (u.callback_query) { const r = await onButton(env, u.callback_query); return new Response(JSON.stringify({ ok: true, diag: r })); }
    } catch (e) { console.log('err', e.message); return new Response(JSON.stringify({ err: String(e && e.message) })); }
    return new Response(JSON.stringify({ ok: true }));
  },
};
