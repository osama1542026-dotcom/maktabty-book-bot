const API = (t, m) => `https://api.telegram.org/bot${t}/${m}`;
const HELP = 'ابعتلي اسم كتاب أو مؤلف أو مجال (أدب، تاريخ، فلسفة، علوم، نفس، أطفال، شعر، مسرحيات، بوليسي...) وأنا أجيبلك الكتاب PDF من المصادر المجانية القانونية: هنداوي، أرشيف الإنترنت، مشروع جوتنبرج.\nوفي أقسام تحت: قصص وروايات للكبار، قصص أطفال، علم النفس، الفلسفة، كتب دينية، وقانون.';

const BUILD = 'welcome-v114 catalog-extra31b 2026-12-17T11:20Z';
let LASTCH = 0;
const FILEIDS = new Map();

const CAT_KB = { inline_keyboard: [['روايات', 'تنمية'], ['قصص', 'تاريخ'], ['قانون', 'كتب دينية'], ['روايات مترجمة', 'قصص أطفال']].map((r) => r.map((t) => ({ text: t, callback_data: 'c:' + t }))) };
const WELCOME = '📚 مكتبتي — من أكبر مكتبات الكتب الإلكترونية على تليجرام: أكثر من __K__ كتاب بين التحميل والقراءة على الموقع، مقسّمة بالقسم والمؤلف، وببلاش.\n\nالأقسام تحت: روايات، قصص وروايات للكبار، قصص أطفال، روايات مترجمة، علم النفس، الفلسفة، تنمية، تاريخ، قانون، كتب دينية، 🗳️ السياسة، 🕵️ قصص دفتر المفتش، و📚 كل المجالات.\n\nاكتب اسم كتاب أو مؤلف، أو اختار من تحت 👇';
const BOT_DESC = '📚 مكتبتي — من أكبر مكتبات الكتب الإلكترونية على تليجرام: أكثر من __K__ كتاب بين التحميل والقراءة على الموقع، مقسّمة بالقسم والمؤلف، وببلاش.';
const BOT_SHORT = '📚 مكتبتي — من أكبر مكتبات الكتب الإلكترونية على تليجرام: أكثر من __K__ كتاب بين التحميل والقراءة على الموقع.';
const ARD = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n).replace(/\d/g, (d) => ARD[+d]);
const bookK = () => '٣٠ ألف';
const fillK = (s) => String(s).split('__K__').join(bookK());
const WELCOME_KB = { inline_keyboard: [[{ text: '📖 تصفح الكتب', callback_data: 'n:browse' }, { text: '🔎 ابحث عن كتاب', callback_data: 'n:search' }], [{ text: '📩 اطلب كتاب', callback_data: 'n:request' }, { text: '❓ مساعدة', callback_data: 'n:help' }]] };
const REQ_MARK = '📩 اطلب كتاب';
const IH = 'https://api3.islamhouse.com/v3/paV29H2gm56kvLPy/main';
const REL = [['تفسير', 'tafsir', 728011], ['حديث', 'hadith', 132381], ['فقه', 'fiqh', 199946], ['سيرة', 'seera', 795], ['عقيدة', 'aqeeda', 192525], ['أذكار وأدعية', 'adhkar', 728014], ['علوم القرآن', 'quran', 192742], ['فتاوى', 'fatawa', 816379]];
const REL_MENU = { keyboard: [[{ text: '📖 تفسير' }, { text: '📖 حديث' }], [{ text: '📖 فقه' }, { text: '📖 سيرة' }], [{ text: '📖 عقيدة' }, { text: '📖 أذكار وأدعية' }], [{ text: '📖 علوم القرآن' }, { text: '📖 فتاوى' }], [{ text: 'رجوع للمجالات ↩️' }]], resize_keyboard: true, is_persistent: true };
const LAW = [["دستور جمهورية مصر العربية 2014 (المعدّل)", "https://www.elections.eg/images/pdfs/laws/Constitution_2014.pdf"], ["قانون العمل رقم 14 لسنة 2025", "https://eta.gov.eg/sites/default/files/2026-03/law.no_.14.of_.2025.pdf"], ["قانون العمل رقم 12 لسنة 2003 (ملغى بقانون 14 لسنة 2025)", "https://www.eta.gov.eg/sites/default/files/2024-10/law-12-2003.pdf"], ["القانون المدني رقم 131 لسنة 1948", "https://portal.eta.gov.eg/sites/default/files/2024-10/law-131-1948.pdf"], ["قانون العقوبات رقم 58 لسنة 1937", "https://faolex.fao.org/docs/pdf/egy243762.pdf"], ["قانون الإجراءات الجنائية رقم 150 لسنة 1950", "https://menarights.org/sites/default/files/2016-11/EGY_code%20of%20criminal%20procedure_1950_AR.pdf"], ["قانون السجل التجاري رقم 34 لسنة 1976", "https://portal.eta.gov.eg/sites/default/files/2024-10/law-34-1976.pdf"], ["قانون تنظيم مباشرة الحقوق السياسية رقم 45 لسنة 2014", "https://www.elections.eg/images/pdfs/laws/PoliRights-2014-45.pdf.pdf"], ["قانون مجلس النواب رقم 46 لسنة 2014", "https://www.elections.eg/images/pdfs/laws/prlaman-46-2014.pdf"], ["قانون مجلس الشيوخ رقم 141 لسنة 2020", "https://www.elections.eg/images/pdfs/laws/Senate-2020-141.pdf.pdf"], ["قانون الهيئة الوطنية للانتخابات رقم 198 لسنة 2017", "https://www.elections.eg/images/pdfs/laws/NEAlaw-2017-198.pdf.pdf"]];
async function showLaw(env, chat) {
  const rows = LAW.map(([t], i) => [{ text: t.slice(0, 50) + ' 〔l:' + i + '〕' }]);
  rows.push([{ text: 'رجوع للمجالات ↩️' }]);
  return tg(env, 'sendMessage', { chat_id: chat, text: '⚖️ قوانين مصرية بنصوصها الرسمية (من مواقع حكومية ومنظمات رسمية). اختار القانون من تحت 👇 وينزلك PDF.', reply_markup: { keyboard: rows, resize_keyboard: true, is_persistent: true } });
}
async function ihJson(path) { const r = await fetch(IH + '/' + path, { headers: { 'user-agent': 'Mozilla/5.0' } }); return r.json(); }
const ihAuthor = (b) => { const a = (b.prepared_by || []).find((p) => p.kind === 'author') || (b.prepared_by || [])[0]; return a ? String(a.title || '').slice(0, 30) : ''; };
async function showRel(env, chat, key, page) {
  const r = REL.find((x) => x[1] === key);
  if (!r) return;
  const d = await ihJson(`get-category-items/${r[2]}/books/ar/ar/${page}/10/json`);
  const items = (d.data || []).filter((b) => (b.attachments || []).some((a) => /pdf/i.test(a.extension_type)) && arTitle(b.title));
  if (!items.length) return tg(env, 'sendMessage', { chat_id: chat, text: 'مفيش كتب كمان في القسم ده.', reply_markup: REL_MENU });
  const items2 = pageDedupe(items, ihAuthor);
  const rlab = uniqLabels(items2.map((b) => ({ label: (arTitle(b.title).slice(0, 40) + (ihAuthor(b) ? ' - ' + arTitle(ihAuthor(b)).slice(0, 20) : '')).slice(0, 62), title: b.title, b })));
  const rows = rlab.map((x, i) => [{ text: x.label + ' 〔i:' + items2[i].id + '〕' }]);
  const L = d.links || {};
  if (L.next) rows.push([{ text: `المزيد ➡️ 〔r:${key}:${page + 1}〕` }]);
  rows.push([{ text: 'رجوع للأقسام الدينية ↩️' }, { text: 'رجوع للمجالات ↩️' }]);
  return tg(env, 'sendMessage', { chat_id: chat, text: `📖 ${r[0]}: ${L.total_items || ''} كتاب (من إسلام هاوس). صفحة ${page} من ${L.pages_number || 1}. اختار الكتاب من تحت 👇 وينزلك PDF.`, reply_markup: { keyboard: rows, resize_keyboard: true, is_persistent: true } });
}
const WORKER = 'https://black-union-061a.osama1542026.workers.dev';
const wsrv = (u) => 'https://images.weserv.nl/?url=' + encodeURIComponent(u) + '&output=jpg&w=540&q=85';
const cardUrl = (t, a) => wsrv(WORKER + '/card.svg?t=' + encodeURIComponent(String(t || '').slice(0, 120)) + '&a=' + encodeURIComponent(String(a || '').slice(0, 60)));
const xe = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function wrapLines(t, n) {
  const out = []; let cur = '';
  for (const w of String(t).split(/\s+/).filter(Boolean)) {
    if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  return out.slice(0, 7);
}
function cardSvg(t, a) {
  const tl = wrapLines(t, 15);
  const y0 = 250 - (tl.length - 1) * 30;
  const title = tl.map((l, i) => `<text x="270" y="${y0 + i * 62}" font-size="46" font-weight="700" fill="#ffffff" text-anchor="middle" direction="rtl" font-family="Noto Naskh Arabic, Noto Sans Arabic, DejaVu Sans, Arial, sans-serif">${xe(l)}</text>`).join('');
  const au = a ? `<text x="270" y="${y0 + tl.length * 62 + 50}" font-size="32" fill="#f4d58d" text-anchor="middle" direction="rtl" font-family="Noto Naskh Arabic, Noto Sans Arabic, DejaVu Sans, Arial, sans-serif">${xe(String(a).slice(0, 40))}</text>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="720" viewBox="0 0 540 720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16324f"/><stop offset="1" stop-color="#0b1c2c"/></linearGradient></defs><rect width="540" height="720" fill="url(#g)"/><rect x="24" y="24" width="492" height="672" fill="none" stroke="#f4d58d" stroke-width="3"/>${title}${au}<text x="270" y="660" font-size="26" fill="#8fb3d9" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif">📚</text></svg>`;
}
async function sendCover(env, chat, cover, title, author) {
  const cap = (String(title || '') + (author ? '\n' + author : '')).slice(0, 900);
  const tries = [];
  if (cover) tries.push(cover);
  try { tries.push(cardUrl(title, author)); } catch (e) {}
  for (const p of tries) {
    try { const r = await tg(env, 'sendPhoto', { chat_id: chat, photo: p, caption: cap }); if (r && r.ok) return true; } catch (e) {}
  }
  try { await tg(env, 'sendMessage', { chat_id: chat, text: '📕 ' + cap }); } catch (e) {}
  return false;
}
const SEEN = new Set();
const REQ = new Map();
const sendWelcome = async (env, chat) => { try { await ensureCatalog(); } catch (e) {} return tg(env, 'sendMessage', { chat_id: chat, text: fillK(WELCOME), reply_markup: MENU }); };
const DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const norm = (s) => (s || '').replace(DIAC, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();
function bkey(s) { return norm(String(s == null ? '' : s)).replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(); }

const CATS = {
  'ادب': ['literature', 'literary.criticism'], 'روايات': ['novels'], 'روايات مترجمه': ['translated'], 'قصص اطفال': ['children.stories'], 'قصص الاطفال': ['children.stories'], 'رواية': ['novels'],
  'قواميس': ['dict'], 'قواميس ومعاجم': ['dict'], 'معاجم': ['dict'], 'تاريخ': ['history'], 'فلسفه': ['philosophy'], 'علوم': ['science'], 'علم': ['science'],
  'نفس': ['psychology'], 'تنميه': ['psychology', 'business'], 'اطفال': ['children.stories'],
  'مسرحيات': ['plays'], 'بوليسي': ['detective.fiction'], 'شعر': ['poetry'], 'اقتصاد': ['economics'],
  'سياسه': ['politics'], 'سير': ['biographies'], 'تراجم': ['biographies'], 'رحلات': ['travel.literature'],
  'فنون': ['arts'], 'لغه': ['linguistics'], 'خيال علمي': ['science.fiction'], 'جغرافيا': ['geography'],
  'تكنولوجيا': ['technology'], 'ادارة': ['business'], 'اعمال': ['business'], 'اجتماع': ['social.sciences'],
  'نقد': ['literary.criticism'], 'قصص طويله': ['literature'], 'كتب دينيه': ['religions'], 'علم النفس': ['psychology'], 'الفلسفه': ['philosophy'], 'كتب فلسفه': ['philosophy'],
};

const MENU = { keyboard: [[{ text: '🧭 مساعدك' }], [{ text: '📖 الروايات والقصص' }, { text: '🕌 كتب دينية' }], [{ text: '🧠 علم النفس' }, { text: '🏛️ الفلسفة' }], [{ text: '📜 تاريخ' }, { text: '🗳️ السياسة' }], [{ text: '🎈 قصص أطفال' }, { text: '🕵️ قصص دفتر المفتش' }], [{ text: '⚖️ قانون' }, { text: '📖 قواميس ومعاجم' }], [{ text: '🌱 تنمية بشرية' }, { text: '📚 كل المجالات' }]], resize_keyboard: true, is_persistent: true };
const ADULT = [['روايات', 'روايات', '📚'], ['روايات مترجمه', 'روايات مترجمة', '🌍'], ['قصص طويله', 'أدب وقصص طويلة', '📖'], ['بوليسي', 'بوليسي', '🕵️'], ['خيال علمي', 'خيال علمي', '🚀'], ['مسرحيات', 'مسرحيات', '🎭']];
const ADULT_MENU = { keyboard: [[{ text: '📚 روايات' }, { text: '🌍 روايات مترجمة' }], [{ text: '📖 أدب وقصص طويلة' }, { text: '🕵️ بوليسي' }], [{ text: '🚀 خيال علمي' }, { text: '🎭 مسرحيات' }], [{ text: 'رجوع للمجالات ↩️' }]], resize_keyboard: true, is_persistent: true };
const showAdult = (env, chat) => tg(env, 'sendMessage', { chat_id: chat, text: '📕 قصص وروايات للكبار — حاجة تانية خالص غير قصص الأطفال.\nروايات كاملة وقصص طويلة ومسرحيات وبوليسي وخيال علمي. اختار النوع من تحت 👇', reply_markup: ADULT_MENU });
const BOOKS = RAW.map(([id, title, author, cats]) => ({ id, title, author, cats: cats.split(' :: '), key: norm(title + ' ' + author) }));
const FOREIGN = ["ألفونس دنري", "ألكسندر ديماس", "ألفونس دو لامارتين", "ميشيل زيفاكو", "جول ماري", "بونسون دو ترايل", "يوهان فولفجانج جوته", "ويليام شكسبير", "وليم شيكسبير", "ثورنتن هال", "ألفريد دي موسيه", "موليير", "فولتير", "أوسكار وايلد", "ميخائيل أرتزيباشيف", "جون جالسورذي", "هنريك إبسن", "بيار كورناي", "ليو تولستوي", "الكونتيسة دي سيجور", "إدموند روستان", "تشارلز ديكنز", "مارك توين", "هنري غيز", "جان راسين", "سوفوكليس", "أوجين بريو", "تشارلتن", "هوميروس", "برتولد برشت", "جوتهولد إفرايم ليسنج", "بيتي سميث", "مايكل موربورجو", "دايف إيجرز", "روبرت بار", "ثورنتون دبليو برجس", "جول فيرن", "فيكتور هوجو", "كوري دوكتورو", "أليس مونرو", "هربرت جورج ويلز", "روث نستفولد", "آرثر كونان دويل", "جوزفين تاي", "هارييت بيتشر ستو", "بي دي جيمس", "جورج أورويل", "إدوارد بيدج ميتشل", "هانس كريستيان أندرسن", "جين ستراتون بورتر", "فرجينيا وولف", "فرانسيس هودجسون بيرنت", "يوهان ديفيد فيس", "ماري شيلي", "روبرت لويس ستيفنسون", "هاورد بيل", "إدوارد فيليبس أوبنهايم", "هيتايروس", "جوزيف كونراد", "ويلا كاثر", "إدجار آلان بو", "برام ستوكر", "جاك فوتريل", "هيرمان ميلفيل", "جي إم باري", "هيو لوفتينج", "هوجو جيرنزباك", "إيما أوركزي", "ميغل أنخل أستورياس", "أولدس هكسلي", "جون هوايتنج", "والتر سكوت", "جورج كيلي", "جيمس فينيمور كوبر", "لويزا ماي ألكوت", "الأخوان جريم", "دانيال ديفو", "يوكيو ميشيما", "جاك لندن", "توم مادوكس", "سونبين", "إديث نسبيت", "يوهانا شبيري", "فريدريك إتش مارتنز", "ستيفن كرين", "أنتونيا فيرينباخ", "جيروم كيه جيروم", "لويس برومفيلد", "أرنو جايجر", "إدوين إبوت", "تشينوا أتشيبي", "روديارد كبلينج", "أنتونيا سوزان بيات", "إثيل لينا وايت", "مايكل ديفيد لوكاس", "كيمبرلي رينولدز", "جون دوس باسوس", "إرنست همينجواي", "أولاف ستيبلدون"].map(norm);
const FICT = ['novels', 'detective.fiction', 'science.fiction', 'plays', 'literature'];
function tagTrans(b) {
  if (b.cats.includes('translated')) return;
  if (b.cats.some((c) => FICT.includes(c)) && FOREIGN.some((f) => norm(b.author).includes(f))) b.cats.push('translated');
}
for (const b of BOOKS) tagTrans(b);
const SELFDEV = ["92815806","82064868","51493058","38473814","72614757","72819315","95038270","30903814","29419353","51846050","80637930","74757291","74969797","91936096","29150372","47281708","96495040"];
const SELFDEV_SET = new Set(SELFDEV);
const IDSET = new Set();
const IDMAP = new Map();
const SRCSET = new Set();
let DUP_COUNT = 0;
for (const b of BOOKS) { IDSET.add(b.id); IDMAP.set(b.id, b); }

const EXTRA_BASE = 'https://raw.githubusercontent.com/osama1542026-dotcom/maktabty-book-bot/main/';
const EXTRA_FILES = ['extra.json', 'extra2.json', 'extra3.json', 'extra4.json', 'extra5.json', 'extra6.json', 'extra7.json', 'extra8.json', 'extra9.json', 'extra10.json', 'extra11.json', 'extra12.json', 'extra13.json', 'extra14.json', 'extra15.json', 'extra16.json', 'extra17.json', 'extra18.json', 'extra19.json', 'extra20.json', 'extra21.json', 'extra22.json'];
let EXTRA_LOADED = false, EXTRA_COUNT = 0;
function mergeExtra(data) {
  if (!data) return;
  for (const row of (data.books || [])) {
    const id = String(row[0] || '');
    if (!id || IDSET.has(id)) continue;
    const srcU = String(row[5] || '');
    // nohome-filter: drop rows whose link is the noor homepage
    if (srcU.replace(/\/$/, '') === 'https://www.noor-book.com') continue;
    let dupKey = '';
    const mRev = srcU.match(/book\/review\/(\d+)/);
    if (mRev) dupKey = 'noor:' + mRev[1];
    else if (srcU) dupKey = 'src:' + srcU;
    const keepCurated = String(row[3] || '').includes('dict');
    if (dupKey && !keepCurated) { if (SRCSET.has(dupKey)) { DUP_COUNT++; continue; } SRCSET.add(dupKey); }
    const nb = { id, kind: String(row[4] || 'h'), src: String(row[5] || ''), cover: String(row[6] || ''), label: String(row[7] || ''), desc: String(row[8] || ''), title: String(row[1] || ''), author: String(row[2] || ''), cats: String(row[3] || '').split(' :: '), key: norm(row[1] + ' ' + (row[2] || '')) };
    const _u = nb.src.indexOf('archive.org/details/')>-1 ? nb.src.split('archive.org/details/')[1].split('?')[0].split('#')[0].replace(/\/$/,'') : '';
    // archive-send: every archive.org row keeps its item id and is delivered as the PDF file
    if (_u) { nb.arid = decodeURIComponent(_u); nb.kind = 'a'; }
    BOOKS.push(nb); IDSET.add(id); IDMAP.set(id, nb);
    EXTRA_COUNT++;
  }
  for (const [id, c] of Object.entries(data.retag || {})) {
    const b = IDMAP.get(id);
    if (!b) continue;
    for (const cc of String(c).split(' :: ')) if (!b.cats.includes(cc)) b.cats.push(cc);
  }
}
async function ensureCatalog() {
  if (EXTRA_LOADED) return;
  EXTRA_LOADED = true;
  try {
    const PRE = new Map();
    const seenF = new Set(EXTRA_FILES);
    let FILES = EXTRA_FILES.slice();
    try { const probes = []; for (let i = 22; i <= 40; i++) probes.push('extra' + i + '.json'); const pr = await Promise.allSettled(probes.map((f) => fetch(EXTRA_BASE + f + '?v=' + encodeURIComponent(BUILD), { cf: { cacheTtl: 300, cacheEverything: true } }))); pr.forEach((x, k) => { if (x.status === 'fulfilled' && x.value && x.value.ok) { PRE.set(probes[k], x.value); if (!seenF.has(probes[k])) { seenF.add(probes[k]); FILES.push(probes[k]); } } }); } catch (e) {}
    const rs = await Promise.allSettled(FILES.map((f) => (PRE.has(f) ? Promise.resolve(PRE.get(f)) : fetch(EXTRA_BASE + f + '?v=' + encodeURIComponent(BUILD), { cf: { cacheTtl: 300, cacheEverything: true } }))));
    for (const x of rs) { if (x.status === 'fulfilled' && x.value && x.value.ok) { try { mergeExtra(await x.value.json()); } catch (e) {} } }
    try { const rf = await fetch(EXTRA_BASE + 'fileids.json?v=' + encodeURIComponent(BUILD), { cf: { cacheTtl: 300, cacheEverything: true } }); if (rf.ok) { const jf = await rf.json(); for (const k in (jf.ids || {})) FILEIDS.set(k, jf.ids[k]); } } catch (e) {}
    try { const rg = await fetch(EXTRA_BASE + 'genres.json?v=' + encodeURIComponent(BUILD), { cf: { cacheTtl: 300, cacheEverything: true } }); if (rg.ok) { const jg = await rg.json(); const gm = jg.g || {}; const cm = jg.c || {}; for (const b of BOOKS) { const gs = gm[b.id]; if (gs && gs.length) for (const t of gs) { if (!b.cats.includes(t)) b.cats.push(t); } const cs = cm[b.id]; if (cs && cs.length) for (const t of cs) { if (!b.cats.includes(t)) b.cats.push(t); } } } } catch (e) {}
    for (const b of BOOKS) tagTrans(b);
  } catch (e) { EXTRA_LOADED = false; }
}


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

const ARX = /[\u0600-\u06FF]/;
function arTitle(t) {
  const s = String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  if (!s || !ARX.test(s)) return '';
  const segs = s.split(/[\.\|]|\s[-–—]\s|\s\/\s/).map((x) => x.trim()).filter(Boolean);
  const score = (x) => (x.match(/[\u0600-\u06FF]/g) || []).length;
  let best = s;
  for (const g of segs) if (ARX.test(g) && score(g) >= score(best)) best = g;
  let out = best;
  out = out.replace(/[A-Za-z][A-Za-z'’.\-]*/g, ' ');
  out = out.replace(/[0-9\u0660-\u0669\u06F0-\u06F9]+/g, ' ');
  out = out.replace(/[^\u0600-\u06FF\s،؛؟!:«»()\[\]]/g, ' ');
  out = out.replace(/\s+/g, ' ').replace(/^[\s\-–—:،]+|[\s\-–—:،]+$/g, '').trim();
  return out;
}
const partTag = (t) => { const m = String(t || '').match(/(?:الجزء|جزء|المجلد|مجلد|القس?م|قسم)\s*([0-9\u0660-\u0669]{1,3})/); if (m) return m[1]; const p = String(t || '').match(/\(([0-9\u0660-\u0669]{1,3})\)\s*$/); return p ? p[1] : ''; };
function uniqLabels(items) {
  const seen = new Map();
  return items.map((it) => {
    let lb = it.label;
    const n = seen.get(lb) || 0; seen.set(lb, n + 1);
    if (n > 0) { const tag = partTag(it.title) || arNum(n + 1); lb = (lb.slice(0, 50) + ' — جزء ' + tag).slice(0, 64); }
    return { label: lb, b: it.b };
  });
}
function pageDedupe(items, authorOf) {
  const seen = new Set();
  return items.filter((b) => {
    const a = authorOf ? authorOf(b) : b.author;
    const k = norm(String(b.title || '')) + '|' + norm(String(a || ''));
    if (seen.has(k)) return false;
    seen.add(k); return true;
  });
}
const strip = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const cut = (t, n) => { const s = strip(t); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };
const label = (b) => {
  const t = (arTitle(b.title) || String(b.title || '')).split(':')[0].slice(0, 45);
  const a = arTitle(b.author);
  return a ? `${t} - ${a.slice(0, 25)}` : t;
};

const btnText = (b) => { const t = (arTitle(b.title) || '').split(':')[0].trim(); const a = arTitle(b.author); const s = a ? `${t} — ${a.slice(0, 24)}` : t; return s.slice(0, 60); };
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

const SECT = { 'علم النفس': ['psychology', '🧠 علم النفس'], 'الفلسفة': ['philosophy', '🏛️ الفلسفة'], 'السياسة': ['politics', '🗳️ السياسة'] };
const sectKeyByCat = (cat) => Object.keys(SECT).find((k) => SECT[k][0] === cat) || null;
const SECT_ALIAS = { 'نفس': 'علم النفس', 'سيكولوجيه': 'علم النفس', 'فلسفه': 'الفلسفة', 'سياسه': 'السياسة' };
const CATALOG = [['أديان', 'religions'], ['روايات', 'novels'], ['أدب وقصص', 'literature'], ['قصص أطفال', 'children.stories'], ['شعر', 'poetry'], ['مسرحيات', 'plays'], ['بوليسي', 'detective.fiction'], ['خيال علمي', 'science.fiction'], ['نقد أدبي', 'literary.criticism'], ['رحلات', 'travel.literature'], ['تاريخ', 'history'], ['تراجم وسير', 'biographies'], ['فلسفة', 'philosophy'], ['علم نفس', 'psychology'], ['علوم اجتماعية', 'social.sciences'], ['اقتصاد', 'economics'], ['سياسة', 'politics'], ['إدارة أعمال', 'business'], ['علوم', 'science'], ['تكنولوجيا', 'technology'], ['جغرافيا', 'geography'], ['فنون', 'arts'], ['ألسنيات', 'linguistics'], ['صحة', 'health'], ['بيئة', 'environmental.sciences'], ['أديان', 'religions']];
CATALOG.push(['قواميس ومعاجم', 'dict']);
CATALOG.push(['تنمية بشرية', 'selfdev']);
function showCat(env, chat, cat, label) {
  STATE.set(chat, { lvl: 's', cat, label, off: 0 });
  return tg(env, 'sendMessage', { chat_id: chat, text: `${label}: ${catPool(cat).length} كتاب — من مصادر مجانية قانونية.\nاختار من تحت 👇`, reply_markup: { keyboard: [[{ text: '📚 كل الكتب' }, { text: '✍️ حسب المؤلف' }], [{ text: 'رجوع للمجالات ↩️' }]], resize_keyboard: true, is_persistent: true } });
}
const sectHub = (env, chat, key) => showCat(env, chat, SECT[key][0], SECT[key][1]);

const WIZ_KINDS = ['a', 'h', 'i', 'f'];
const wizHas = (b) => WIZ_KINDS.includes(String(b.kind || 'h'));
const wizEq = (a, b) => String(a).trim() === String(b).trim() || bkey(String(a)) === bkey(String(b));
function wizPick(list, n, seed) { const arr = list.slice(); const out = []; let h = 7; const s = String(seed || ''); for (let k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) >>> 0; while (arr.length && out.length < n) { h = (h * 1103515245 + 12345) >>> 0; out.push(arr.splice(h % arr.length, 1)[0]); } return out; }
const wizKb = (rows) => ({ keyboard: rows, resize_keyboard: true, is_persistent: true });
const wizLabel = (b) => { const t = (arTitle(b.title) || '').split(':')[0].trim(); const a = arTitle(b.author); return (a ? t + ' — ' + a : t).slice(0, 60); };
const WIZ_BACK = [{ text: 'رجوع ↩️' }];
const WIZ_OPT_AUTH2 = '✍️ بالمؤلف';
const WIZ_TAG_LB = { translated: 'روايات مترجمة', stories: 'قصص', dict: 'قواميس', law: 'قانون', selfdev: 'تنمية بشرية', 'detective.fiction': 'بوليسي', 'science.fiction': 'خيال علمي', plays: 'مسرحيات', poetry: 'شعر', literature: 'أدب وقصص' };
const WIZ_GENRE_LB = { 'g.horror': 'رعب', 'g.detective': 'بوليسي', 'g.scifi': 'خيال علمي', 'g.fantasy': 'فانتازيا', 'g.romance': 'رومانسي', 'g.adventure': 'مغامرات', 'g.drama': 'دراما', 'g.social': 'اجتماعية', 'g.historical': 'تاريخية', 'g.children': 'أطفال', 'g.short': 'قصص قصيرة', 'g.poetry': 'شعر', 'g.biography': 'سير ومذكرات', 'g.essays': 'مقالات وخواطر', 'g.humor': 'فكاهة', 'g.religious': 'ديني', 'g.philosophy': 'فلسفي', 'g.psychology': 'نفسي', 'g.history': 'تاريخي', 'g.travel': 'رحلات', 'g.politics': 'سياسية' };
const SUB_BLOCK = { science: ['g.children', 'g.psychology'] };
const TAG_TOT = new Map();
function tagTotals() { if (TAG_TOT.size) return TAG_TOT; for (const b of BOOKS) for (const c of (b.cats || [])) TAG_TOT.set(c, (TAG_TOT.get(c) || 0) + 1); return TAG_TOT; }
function wizSubs(cat, min) {
  const pool = catPool(cat);
  const g = new Map(), m = new Map();
  for (const b of pool) for (const c of (b.cats || [])) {
    if (c === cat) continue;
    if (c.startsWith('g.')) g.set(c, (g.get(c) || 0) + 1); else m.set(c, (m.get(c) || 0) + 1);
  }
  const tot = tagTotals(), N = BOOKS.length || 1, NP = pool.length || 1;
  const fits = (c, n) => { const gshare = (tot.get(c) || 1) / N; const cshare = n / NP; return cshare >= 3 * gshare && n >= 5; };
  for (const [c, n] of [...g.entries()]) if (!fits(c, n)) g.delete(c);
  for (const [c, n] of [...m.entries()]) if (!fits(c, n)) m.delete(c);
  for (const bad of (SUB_BLOCK[cat] || [])) { g.delete(bad); m.delete(bad); }
  const useG = g.size >= 2;
  const src = useG ? g : m;
  const lim = useG ? 1 : (min || 5);
  return [...src.entries()].filter(([, n]) => n >= lim).sort((x, y) => y[1] - x[1]).slice(0, 10)
    .map(([c, n]) => ({ tag: c, n, label: useG ? (WIZ_GENRE_LB[c] || c) : (CATALOG.find((x) => x[1] === c) || [WIZ_TAG_LB[c] || c])[0] }));
}
async function wizSubScreen(env, chat, st) {
  const subs = st.subs || [];
  STATE.set(chat, { lvl: 'wiz', step: 'sub', cat: st.cat, lb: st.lb, subs });
  const rows = [];
  for (let i = 0; i < subs.length; i += 2) rows.push(subs.slice(i, i + 2).map((x) => ({ text: x.label })));
  rows.push([{ text: WIZ_OPT_AUTH2 }]);
  rows.push(WIZ_BACK);
  return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٢ من ٣ — «' + (st.lb || '') + '»\nاختار الصنف 👇', reply_markup: wizKb(rows) });
}
const WIZ_OPT_FILE = '📥 كتب بملف', WIZ_OPT_ANY = '📚 أي كتاب', WIZ_OPT_AUTH = '✍️ بالمؤلف';
const WIZ_CATS = [['📖 روايات', 'novels'], ['أدب وقصص', 'literature'], ['🎈 قصص أطفال', 'children.stories'], ['📜 تاريخ', 'history'], ['🏛️ فلسفة', 'philosophy'], ['🧠 علم نفس', 'psychology'], ['🕌 أديان', 'religions'], ['🗳️ سياسة', 'politics'], ['💰 اقتصاد', 'economics'], ['🔬 علوم', 'science'], ['✍️ شعر', 'poetry'], ['🌱 تنمية بشرية', 'selfdev']];
async function wizStart(env, chat) {
  const items = WIZ_CATS.filter(([, c]) => catPool(c).length);
  const rows = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2).map(([lb]) => ({ text: lb })));
  rows.push([{ text: '📚 كل المجالات' }]);
  rows.push(WIZ_BACK);
  STATE.set(chat, { lvl: 'wiz', step: 'cat', cats: items });
  return tg(env, 'sendMessage', { chat_id: chat, text: '🧭 مساعدك — الخطوة ١ من ٣\nاختار المجال الأول 👇', reply_markup: wizKb(rows) });
}
async function wizBooks(env, chat, st, onlyFiles, author, sub) {
  let pool = catPool(st.cat).filter((b) => arTitle(b.title));
  if (sub) pool = pool.filter((b) => (b.cats || []).includes(sub));
  if (author) pool = pool.filter((b) => auName(b) === author);
  if (onlyFiles) pool = pool.filter(wizHas);
  if (!pool.length) return tg(env, 'sendMessage', { chat_id: chat, text: 'مفيش كتب في الاختيار ده. جرب اختيار تاني 👇', reply_markup: MENU });
  const seen = new Set(), picks = [];
  for (const b of wizPick(pool, 14, String(Date.now()).slice(0, 8) + st.cat + (author || ''))) {
    const label = wizLabel(b);
    if (!label || seen.has(label)) continue;
    seen.add(label); picks.push({ label, id: b.id, kind: b.kind || 'h' });
    if (picks.length === 3) break;
  }
  STATE.set(chat, { ...st, step: 'books', picks });
  const rows = picks.map((p) => [{ text: p.label }]);
  rows.push([{ text: '🧭 مساعدك تاني' }, { text: '📚 كل المجالات' }]);
  rows.push(WIZ_BACK);
  const who = author ? ' لـ' + author : '';
  const where = '«' + (st.subLb ? st.subLb + '» من «' : '') + (st.lb || '') + (st.subLb ? '»' : '»');
  return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٣ من ٣ — ٣ كتب ترشيحي ليك' + who + ' في ' + where + ' 👇\nدوس على أي واحد يتبعتلك.', reply_markup: wizKb(rows) });
}
async function wizHandle(env, chat, text) {
  const st = STATE.get(chat);
  if (!st || st.lvl !== 'wiz') return null;
  const t = String(text || '').trim();
  if (!t) return null;
  if (t === 'رجوع ↩️') {
    if (st.step === 'books' || st.step === 'auth' || st.step === 'opt' || st.step === 'sub') {
      if ((st.subs || []).length >= 2) return wizSubScreen(env, chat, st);
      return wizStart(env, chat);
    }
    STATE.delete(chat);
    return tg(env, 'sendMessage', { chat_id: chat, text: 'تحت أمرك 👇', reply_markup: MENU });
  }
  if (st.step === 'cat') {
    const hit = (st.cats || []).find(([lb]) => wizEq(lb, t));
    if (!hit) return null;
    const subs = wizSubs(hit[1], 5);
    if (subs.length >= 2) {
      STATE.set(chat, { lvl: 'wiz', step: 'sub', cat: hit[1], lb: hit[0], subs });
      const rows = [];
      for (let i = 0; i < subs.length; i += 2) rows.push(subs.slice(i, i + 2).map((x) => ({ text: x.label })));
      rows.push([{ text: WIZ_OPT_AUTH2 }]);
      rows.push(WIZ_BACK);
      return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٢ من ٣ — «' + hit[0] + '»\nاختار الصنف 👇', reply_markup: wizKb(rows) });
    }
    return wizBooks(env, chat, { lvl: 'wiz', cat: hit[1], lb: hit[0] }, true);
  }
  if (st.step === 'sub') {
    if (wizEq(WIZ_OPT_AUTH2, t)) {
      const m = new Map();
      for (const b of catPool(st.cat)) { const a = auName(b); if (a && a !== UNK) m.set(a, (m.get(a) || 0) + 1); }
      const tops = [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 10).map((x) => x[0]);
      if (!tops.length) return tg(env, 'sendMessage', { chat_id: chat, text: 'مفيش مؤلفين مسجلين في «' + (st.lb || '') + '».', reply_markup: MENU });
      STATE.set(chat, { ...st, step: 'auth', auths: tops });
      return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٢ من ٣ — اختار المؤلف 👇', reply_markup: wizKb(tops.map((a) => [{ text: a }]).concat([WIZ_BACK])) });
    }
    const sub = (st.subs || []).find((x) => wizEq(x.label, t));
    if (!sub) return null;
    return wizBooks(env, chat, { ...st, sub: sub.tag, subLb: sub.label }, true);
  }
  if (st.step === 'opt') {
    if (wizEq(WIZ_OPT_FILE, t)) return wizBooks(env, chat, st, true);
    if (wizEq(WIZ_OPT_ANY, t)) return wizBooks(env, chat, st, false);
    if (wizEq(WIZ_OPT_AUTH, t)) {
      const m = new Map();
      for (const b of catPool(st.cat)) { const a = auName(b); if (a && a !== UNK) m.set(a, (m.get(a) || 0) + 1); }
      const tops = [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 10).map((x) => x[0]);
      if (!tops.length) return tg(env, 'sendMessage', { chat_id: chat, text: 'مفيش مؤلفين مسجلين في «' + (st.lb || '') + '».', reply_markup: MENU });
      STATE.set(chat, { ...st, step: 'auth', auths: tops });
      return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٢ من ٣ — اختار المؤلف 👇', reply_markup: wizKb(tops.map((a) => [{ text: a }]).concat([WIZ_BACK])) });
    }
    return null;
  }
  if (st.step === 'auth') {
    const a = (st.auths || []).find((x) => wizEq(x, t));
    if (!a) return null;
    return wizBooks(env, chat, st, true, a, st.sub);
  }
  if (st.step === 'books') {
    const p = (st.picks || []).find((x) => wizEq(x.label, t));
    if (!p) return null;
    await sendBook(env, chat, p.kind, p.id); return { ok: true };
  }
  return null;
}
function showStories(env, chat) {
  const n = catPool('stories').length;
  STATE.set(chat, { lvl: 's', cat: 'stories', label: '🕵️ قصص دفتر المفتش', off: 0 });
  return tg(env, 'sendMessage', { chat_id: chat, text: `🕵️ قصص دفتر المفتش: ${n} قصة من مدونة «دفتر المفتش».\nكل قصة كارت لوحده فيه الغلاف والوصف ولينك القراءة على المدونة.\nاختار قصة من تحت 👇`, reply_markup: { keyboard: [[{ text: '📚 كل القصص' }, { text: 'رجوع للمجالات ↩️' }]], resize_keyboard: true, is_persistent: true } });
}
function showDict(env, chat) {
  const n = catPool('dict').length;
  STATE.set(chat, { lvl: 'f', cat: 'dict', off: 0 });
  return tg(env, 'sendMessage', { chat_id: chat, text: `📖 قواميس ومعاجم: ${n} معجم — عربي، وعربي-إنجليزي، وإنجليزي-إنجليزي.\nكل كارت فيه اسم المعجم والمصدر واللينك ووصف سطر واحد.\nاختار من تحت 👇`, reply_markup: flatKb('dict', 0).kb });
}
const HUB_PAGE = 8;
function showHub(env, chat, off) {
  const items = CATALOG.slice(off, off + HUB_PAGE);
  const rows = items.map(([label, cat], i) => [{ text: `${label} 〔c:${off + i}〕` }]);
  const nav = [];
  if (off + HUB_PAGE < CATALOG.length) nav.push({ text: 'المزيد ➡️' });
  nav.push({ text: 'رجوع للمجالات ↩️' });
  rows.push(nav);
  STATE.set(chat, { lvl: 'h', off });
  return tg(env, 'sendMessage', { chat_id: chat, text: '📚 كل المجالات — اختار مجال 👇', reply_markup: { keyboard: rows, resize_keyboard: true, is_persistent: true } });
}

const GUT_API = 'https://gutendex.com/books';
const GUT_PAGE = 10;
async function gutPage(page) {
  const r = await fetch(`${GUT_API}?languages=ar&page=${page}`, { headers: { 'user-agent': 'MaktabtyBot/1.0' }, signal: AbortSignal.timeout(7000) });
  if (!r.ok) throw new Error('gut ' + r.status);
  const j = await r.json();
  const items = (j.results || []).filter((b) => b.copyright === false);
  return { items, next: !!j.next, count: j.count || 0 };
}
async function showGut(env, chat, page) {
  return tg(env, 'sendMessage', { chat_id: chat, text: 'مشروع جوتنبرج مفيهوش كتب عربية (المكتبة العربية عنده بتعد بالواحد).\nعندنا بداله: هنداوي، أرشيف الإنترنت، إسلام هاوس، وويكي مصدر — اختار مجال من تحت 👇', reply_markup: MENU });
}
function flatKb(cat, off) {
  const pool = catPool(cat).filter((b) => arTitle(b.title) || b.kind === 'd');
  const items = pageDedupe(pool.slice(off, off + PAGE));
  const lab = uniqLabels(items.map((b) => ({ label: (b.kind === 'd' ? (arTitle(b.title) || String(b.title || '')) : btnText(b)).slice(0, 44), title: b.title, b })));
  const rows = lab.map((x, i) => [{ text: x.label + ' 〔' + (items[i].kind || 'h') + ':' + items[i].id + '〕' }]);
  const nav = [];
  if (off + PAGE < pool.length) nav.push({ text: 'المزيد ➡️' });
  nav.push({ text: 'رجوع للمجالات ↩️' });
  rows.push(nav);
  return { kb: { keyboard: rows, resize_keyboard: true, is_persistent: true }, total: pool.length, n: items.length };
}

const UNK = 'مؤلفون متنوعون';
const auName = (b) => (b.author && b.author.trim()) || UNK;
const REL_KW = ['قرآن','قران','قراءات','قراءه','تفسير','تاويل','تجويد','ترتيل','حديث','فقه','فتوي','فتاوى','اصول','تخريج','سيره','عقيده','عقائد','توحيد','اذكار','دعاء','ادعيه','استغفار','اسلام','مسلم','دين','ديني','ديانات','شريعه','صلاه','زكاه','صوم','صيام','حج','عمره','انبياء','نبي','رسول','صحابه','خلفاء','امام','مذاهب','صوفيه','تصوف','بدع','ملل','نحل','الهيات','لاهوت','توراه','انجيل','مسيحيه','يهوديه','بوذيه','هندوسيه','روحانيات','جنه','نار','بعث','قيامه','قدر','ملائكه','شيطان','ابليس','تحريف','اديان','معتقد','سلف','اثر','مصطلح','اسناد','رواه','رواه الحديث','جرح','تعديل','وعظ','خطب','خطبه','مواعظ','زهد','رقائق','الله','النبي','الرسول','القرآن','السنه','السنن','الشاطبيه','الطيبه','حفص','ورش','قالون','الدوري','ابن كثير','البزي','قنبل','هشام','ابن ذكوان','الكسائي','ابو عمرو','ابو عمر','الخلاف','الاحكام','الحلال','الحرام','الفتوي','الذبح','الاضحيه','الجنائز','الطلاق','الميراث','الوصيه','الوقف','البيوع','الربا','الزكاه','الحجاب','النكاح','الحيض','الصيام','الاعتكاف','العشره','الرقائق','التوحيد','الشرك','الكفر','الايمان','المنافقين','الملائكه','الرسل','الصحابه','التابعين','الائمه','الفرق','الرد علي','ابطال','دحض','شبهات','الملحدين','المستشرقين','التنصير','التبشير','الاستشراق','الاعجاز','الغيبيات','القيامه','الاخره','البرزخ','الجنه','النار','الشفاعه','الملاحم','الفتن','اشراط الساعه'];
const REL_KWSET = REL_KW.map((k) => norm(k));
const isRelBook = (b) => { const s = norm(String(b.title || '') + ' ' + String(b.author || '')); return REL_KWSET.some((k) => k && s.includes(k)); };
function catPool(cat) { const ok = (b) => arTitle(b.title) || b.kind === 'd'; if (cat === 'selfdev') return BOOKS.filter((b) => SELFDEV_SET.has(String(b.id)) && ok(b)); const cats = CATS[cat] || [cat]; const pool = BOOKS.filter((b) => b.cats.some((c) => cats.includes(c)) && ok(b)); if (cat === 'religions') return pool.filter(isRelBook); return pool; }
function authorList(cat) {
  const m = new Map();
  for (const b of catPool(cat)) { const k = auName(b); m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'ar'));
}
const auBtn = ([n, c]) => `✍️ ${n.slice(0, 44)}`;
function authorKb(cat, off) { const l = authorList(cat); return { kb: mkKb(l.slice(off, off + PAGE).map(auBtn), l.length, off, false), total: l.length }; }
function authorBooks(cat, author, off) { const p = catPool(cat).filter((b) => auName(b) === author && arTitle(b.title)); return { books: pageDedupe(p.slice(off, off + PAGE)), total: p.length }; }
function bookKb(cat, author, off) { const r = authorBooks(cat, author, off); const lab = uniqLabels(r.books.map((b) => ({ label: btnText(b), title: b.title, b }))); return { kb: mkKb(lab.map((x) => x.label), r.total, off, true), total: r.total, n: r.books.length }; }

async function sendDocNamed(env, chat, url, title, caption) {
  try { const j0 = await tg(env, 'sendDocument', { chat_id: chat, document: url, caption }); if (j0 && j0.ok) return j0; } catch (e0) {}
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (r.ok && r.body) {
      const len = Number(r.headers.get('content-length') || 0);
      if (len <= 48 * 1024 * 1024) {
        const buf = await r.arrayBuffer();
        const fd = new FormData();
        fd.append('chat_id', String(chat));
        fd.append('caption', caption);
        const fn0 = (safeName(title).replace(/[^\x20-\x7E]/g, '').replace(/[^A-Za-z0-9 _-]/g, '').trim().replace(/\s+/g, '-').slice(0, 40)) || 'maktabty-book';
        const extm = ((String(r.headers.get('content-disposition') || '').match(/\.(pdf|epub|azw3|mobi)/i) || ['.pdf'])[0] || '.pdf').toLowerCase();
        const ct2 = extm === '.epub' ? 'application/epub+zip' : (extm === '.azw3' ? 'application/vnd.amazon.ebook' : (extm === '.mobi' ? 'application/x-mobipocket-ebook' : 'application/pdf'));
        fd.append('document', new Blob([buf], { type: ct2 }), fn0 + extm);
        const up = await fetch(API(env.BOT_TOKEN, 'sendDocument'), { method: 'POST', body: fd });
        const j = await up.json();
        if (j && j.ok) return j;
      }
    }
  } catch (e1) {}
  return { ok: false, url };
}

async function sendBook(env, chat, kind, id) {
  try {
    if (kind === 'n') {
      const b = BOOKS.find((x) => x.id === id) || { title: id, author: '', src: '' };
      try {
        const _q = String(b.title || '');
        const _alt = _q ? (searchHindawi(_q) || []) : [];
        if (_alt.length) {
          const _rows = _alt.slice(0, 5).map((x) => [{ text: label(x).slice(0, 55) + ' 〔h:' + x.id + '〕' }]);
          _rows.push([{ text: 'رجوع للمجالات ↩️' }]);
          return tg(env, 'sendMessage', { chat_id: chat, text: 'عندنا نسخة PDF من «' + _q + '» على هنداوي 👇', reply_markup: { keyboard: _rows, resize_keyboard: true, is_persistent: true } });
        }
      } catch (e) {}
      const page = b.src || ('https://www.noor-book.com/book/' + id);
      const srcName = b.label || 'مكتبة نور';
      await sendCover(env, chat, b.cover || null, b.title, b.author || '');
      const nl = [b.title, b.author ? '✍️ ' + b.author : '', b.desc ? '📝 ' + b.desc : '', '📚 المصدر: ' + srcName, '🔗 ' + page, '📜 التحميل من صفحة المصدر نفسها — راجع الرخصة على الصفحة قبل أي إعادة نشر.'].filter(Boolean).join('\n');
      return tg(env, 'sendMessage', { chat_id: chat, text: nl.slice(0, 3800), reply_markup: MENU });
    }
    if (kind === 'd') {
      const b = BOOKS.find((x) => x.id === id) || { title: id, src: '', desc: '', label: '', cover: '' };
      const dx = [b.label ? '🗂️ ' + b.label : '', b.desc || '', '🔗 ' + b.src, '📚 المصدر: مدونة «دفتر المفتش»'].filter(Boolean).join('\n');
      await sendCover(env, chat, b.cover || null, b.title, dx);
      return { ok: true };
    }
    if (kind === 'w') {
      const b = BOOKS.find((x) => x.id === id) || { title: id, author: '' };
      const page = 'https://ar.wikisource.org/wiki/' + encodeURIComponent(String(b.title).replace(/ /g, '_'));
      await sendCover(env, chat, null, b.title, b.author || '');
      const wl = [b.title, b.author ? '✍️ ' + b.author : '', '📚 المصدر: ويكي مصدر (نص كامل + تحميل PDF من الصفحة)', '🔗 ' + page, '📜 النص ملكية عامة، والصفحة منشورة تحت رخصة CC BY-SA.'].filter(Boolean).join('\n');
      return tg(env, 'sendMessage', { chat_id: chat, text: wl.slice(0, 3800), reply_markup: MENU });
    }
    const info = await resolve(kind, id);
    const { title, author, blurb, url } = info;
    const capParts = [title];
    if (author) capParts.push(author);
    if (blurb) capParts.push(blurb);
    const caption = capParts.join('\n').slice(0, 1000);
    if (kind === 'g') {
      try { await sendCover(env, chat, info.cover, title, author); } catch (e) {}
      const ln = [title, author ? '✍️ ' + author : '', blurb || '', '🔗 صفحة الكتاب على مشروع جوتنبرج:\n' + (info.page || ''), '📜 الكتاب في الملكية العامة في أمريكا — راجع نص الرخصة على صفحة المصدر قبل أي إعادة نشر.'].filter(Boolean).join('\n');
      return tg(env, 'sendMessage', { chat_id: chat, text: ln.slice(0, 3800), reply_markup: MENU });
    }
    if (!url) throw new Error('no file');
    await sendCover(env, chat, info.cover, title, author);
    let r;
    if (kind === 'i' && arguments.length >= 0) {
      r = { ok: true };
      const fl = (await resolve('i', id)).files;
      for (let k = 0; k < fl.length; k++) { const rr = await sendDocNamed(env, chat, fl[k].url, fl.length > 1 ? title + ' ' + (k + 1) : title, fl.length > 1 ? caption + '\n' + String(fl[k].description || '').slice(0, 120) : caption); if (!rr.ok) r = rr; }
    } else { const fid = kind === 'f' ? FILEIDS.get(id) : ''; r = fid ? await tg(env, 'sendDocument', { chat_id: chat, document: fid, caption: String(title || '').slice(0, 200) }) : await sendDocNamed(env, chat, url, title, caption); }
    if (!r.ok) { if (kind === 'f') { const bb = BOOKS.find((x) => x.id === id) || {}; return tg(env, 'sendMessage', { chat_id: chat, text: [title, author ? '✍️ ' + author : '', '📥 تحميل الكتاب:\n' + (bb.src || url), '📚 المصدر: ' + (bb.label || 'درايف')].filter(Boolean).join('\n').slice(0, 3800), reply_markup: MENU }); }
      const _bb = BOOKS.find((x) => x.id === id) || {};
      await tg(env, 'sendMessage', { chat_id: chat, text: ['معلش، مقدرتش أبعت «' + title + '» كملف هنا.', '📥 لينك التحميل المباشر:', url, _bb.label ? '📚 المصدر: ' + _bb.label : ''].filter(Boolean).join('\n').slice(0, 3800), reply_markup: MENU });
      return { ok: true };
    }
  } catch (e) {
    if (kind === 'a') { const _fb = BOOKS.find((x) => x.id === id) || {}; try { await tg(env, 'sendMessage', { chat_id: chat, text: [_fb.title || '', '📥 صفحة الكتاب على أرشيف.أورج:\n' + (_fb.src || ('https://archive.org/details/' + (_fb.arid || id))), '📚 المصدر: أرشيف.أورج'].filter(Boolean).join('\n').slice(0, 3800), reply_markup: MENU }); return; } catch (e3) {} }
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

async function searchGutenberg(q, limit = 4) { return []; }

async function resolve(kind, id) {
  if (kind === 'f') { const b = BOOKS.find((x) => x.id === id); if (!b) throw new Error('unknown book'); return { cover: b.cover || '', title: b.title, author: b.author || '', blurb: b.desc || '', url: b.src, page: b.src }; }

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
    return { cover: wsrv(`https://downloads.hindawi.org/covers/svg/270x360/${id}.svg`), title: b.title, author: b.author || '', blurb, url: `https://downloads.hindawi.org/books/${id}.pdf`, page: `https://www.hindawi.org/books/${id}/` };
  }
  if (kind === 'i') {
    const b = await ihJson(`get-item/${id}/ar/json`);
    const files = (b.attachments || []).filter((a) => /pdf/i.test(a.extension_type)).slice(0, 5);
    if (!files.length) throw new Error('no pdf');
    return { cover: b.image || '', title: String(b.title || 'book'), author: ihAuthor(b), blurb: '', url: files[0].url, files, page: '' };
  }
  if (kind === 'g') {
    const j = await (await fetch(`https://gutendex.com/books/${id}`, { signal: AbortSignal.timeout(7000) })).json();
    const f = j.formats || {};
    const url = f['application/pdf'] || f['application/epub+zip'] || '';
    const au = ((j.authors && j.authors[0] && j.authors[0].name) || '').replace(/,.*/, '');
    return { cover: f['image/jpeg'] || '', title: j.title || 'gutenberg-' + id, author: au, blurb: cut((j.subjects || []).slice(0, 2).join(' · '), 160), url, page: `https://www.gutenberg.org/ebooks/${id}` };
  }
  if (kind === 'a') {
    const _bb = BOOKS.find((x) => x.id === id) || {};
    const aid = _bb.arid || id;
    const md = await (await fetch(`https://archive.org/metadata/${aid}`)).json();
    const files = (md.files || []).filter((f) => /\.(pdf|epub)$/i.test(f.name) && !f.private);
    files.sort((a, b) => (/\.pdf$/i.test(a.name) ? 0 : 1) - (/\.pdf$/i.test(b.name) ? 0 : 1) || Number(a.size || 0) - Number(b.size || 0));
    if (!files.length) throw new Error('no downloadable file');
    let t = (md.metadata || {}).title || aid;
    if (Array.isArray(t)) t = t[0];
    let au = (md.metadata || {}).creator || '';
    if (Array.isArray(au)) au = au[0];
    let bl = (md.metadata || {}).description || '';
    if (Array.isArray(bl)) bl = bl[0];
    return { cover: `https://archive.org/services/img/${aid}`, title: String(t), author: String(au || ''), blurb: cut(bl, 260), url: `https://archive.org/download/${aid}/${encodeURIComponent(files[0].name)}`, page: `https://archive.org/details/${aid}` };
  }
  throw new Error('bad kind');
}

const LASTERR = [];
const LASTUPD = [];
const KB = new Map();
function stripKb(chat, kbObj) {
  if (!kbObj || !Array.isArray(kbObj.keyboard)) return kbObj;
  const m = new Map();
  const rows = kbObj.keyboard.map((row) => row.map((btn) => {
    const t = String(btn.text || '');
    const mm = t.match(/^(.*?)\s*〔([a-z]):([^〕]+)〕\s*$/s);
    if (mm && mm[1].trim()) { const lb = mm[1].trim(); if (!m.has(lb)) m.set(lb, mm[2] + ':' + mm[3]); return { ...btn, text: lb }; }
    return btn;
  }));
  KB.set(chat, m);
  return { ...kbObj, keyboard: rows };
}
async function tg(env, method, body) {
  if (env && env.__testlog) { env.__testlog.push({ m: method, t: String((body && (body.text || body.caption)) || '').slice(0, 90), kb: !!(body && body.reply_markup), n: (body && body.reply_markup && body.reply_markup.keyboard ? body.reply_markup.keyboard.length : 0) }); return { ok: true, result: { message_id: 1 } }; }
  try { if (body && body.reply_markup && body.reply_markup.keyboard && body.chat_id) body = { ...body, reply_markup: stripKb(body.chat_id, body.reply_markup) }; } catch (e) {}
  const r = await fetch(API(env.BOT_TOKEN, method), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  let j = await r.json();
  if (j && j.ok !== true && j.error_code === 429) {
    const wait = Math.min(Number((j.parameters && j.parameters.retry_after) || 1) * 1000, 3000);
    await new Promise((res) => setTimeout(res, wait));
    const r2 = await fetch(API(env.BOT_TOKEN, method), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    j = await r2.json();
  }
  if (!j || j.ok !== true) { try { LASTERR.push({ t: Date.now(), m: method, chat: body && body.chat_id, code: (j && j.error_code) || r.status, desc: (j && j.description) || '', kbrows: body && body.reply_markup && body.reply_markup.keyboard ? body.reply_markup.keyboard.length : 0, txt: String((body && body.text) || '').slice(0, 80) }); if (LASTERR.length > 40) LASTERR.shift(); } catch (e) {} }
  return j;
}

const kb = (books, kind) => books.map((b) => [{ text: label(b), callback_data: `${kind}:${b.id}` }]);

async function onText(env, chat, text, msg) {
  const first = !SEEN.has(chat); SEEN.add(chat);
  const rt = (msg && msg.reply_to_message && msg.reply_to_message.text) || '';
  const reqPending = REQ.has(chat) && Date.now() - REQ.get(chat) < 10 * 60 * 1000;
  if ((rt.startsWith(REQ_MARK) || reqPending) && text.trim().length > 1 && !text.startsWith('/') && !fieldKey(text.trim()) && !text.includes('↩️') && !text.includes('🧭') && !text.startsWith('✍️') && !text.startsWith('📥') && !text.startsWith('المزيد')) {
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
  if (text.includes('مساعدك')) {
    const wst = STATE.get(chat);
    if (wst && wst.lvl === 'wiz' && wst.step === 'sub' && !text.includes('تاني')) {
      const rows = [];
      for (let i = 0; i < (wst.subs || []).length; i += 2) rows.push(wst.subs.slice(i, i + 2).map((x) => ({ text: x.label })));
      rows.push([{ text: WIZ_OPT_AUTH2 }]);
      rows.push(WIZ_BACK);
      return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٢ من ٣ — «' + (wst.lb || '') + '»\nاختار الصنف 👇', reply_markup: wizKb(rows) });
    }
    if (wst && wst.lvl === 'wiz' && (wst.step === 'opt' || wst.step === 'auth') && !text.includes('تاني')) {
      if (wst.step === 'auth' && wst.auths && wst.auths.length) return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٢ من ٣ — اختار المؤلف 👇', reply_markup: wizKb(wst.auths.map((a) => [{ text: a }]).concat([WIZ_BACK])) });
      return tg(env, 'sendMessage', { chat_id: chat, text: 'الخطوة ٢ من ٣ — «' + (wst.lb || '') + '»\nتحب أرشحلك إيه؟ 👇', reply_markup: wizKb([[{ text: WIZ_OPT_FILE }], [{ text: WIZ_OPT_ANY }], [{ text: WIZ_OPT_AUTH }], WIZ_BACK]) });
    }
    return wizStart(env, chat);
  }
  { const wz = await wizHandle(env, chat, text); if (wz !== null) return wz; }
  let mk = text.trim().match(/〔([a-z]):([^〕]+)〕\s*$/);
  if (!mk) { const kbm = KB.get(chat); const hit = kbm && kbm.get(text.trim()); if (hit) { const j = hit.indexOf(':'); mk = [hit, hit.slice(0, j), hit.slice(j + 1)]; } }
  if (mk) {
    const mkind = mk[1], mrest = mk[2];
    if (mkind === 'c') { const cc = CATALOG[Number(mrest)]; if (cc) return showCat(env, chat, cc[1], cc[0]); return; }
    if (mkind === 'r') { const j = mrest.lastIndexOf(':'); return showRel(env, chat, mrest.slice(0, j), Number(mrest.slice(j + 1)) || 1); }
    if (mkind === 'l') { const x = LAW[Number(mrest)]; if (!x) return; await sendCover(env, chat, null, x[0], 'نص رسمي'); const rr = await sendDocNamed(env, chat, x[1], x[0], x[0]); if (!rr.ok) await tg(env, 'sendMessage', { chat_id: chat, text: 'معلش، مقدرتش أبعت الملف. جرب تاني.' }); return rr; }
    await sendBook(env, chat, mkind, mrest); return { ok: true };
  }
  let q = text.trim().replace(/^(كتاب|كتب)\s*[:：]\s*/, '');
  if (q === '/start') return sendWelcome(env, chat);
  if (q === '/version') return tg(env, 'sendMessage', { chat_id: chat, text: 'build: ' + BUILD });
  if (q === '/help') return tg(env, 'sendMessage', { chat_id: chat, text: HELP, reply_markup: MENU });
  if (first && !fieldKey(q)) { await sendWelcome(env, chat); }
  if (q === '/menu' || q === 'القائمة' || q === 'القائمه') return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال من تحت 👇', reply_markup: MENU });
  if (norm(q).replace(/[^\p{L}\p{N} ]/gu, '').trim().length < 2) return tg(env, 'sendMessage', { chat_id: chat, text: HELP });
  if (bkey(q) === bkey('المزيد')) {
    const st0 = STATE.get(chat);
    if (!st0) return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال من تحت 👇', reply_markup: MENU });
    if (st0.lvl === 'h') return showHub(env, chat, (st0.off || 0) + HUB_PAGE);
    if (st0.lvl === 'g') return showGut(env, chat, (st0.page || 1) + 1);
    if (st0.lvl === 'wiz') return wizStart(env, chat);
    const off = (st0.off || 0) + PAGE;
    if (st0.lvl === 'f') {
      const rf = flatKb(st0.cat, off);
      if (!rf.n) return tg(env, 'sendMessage', { chat_id: chat, text: 'دي آخر الكتب.', reply_markup: flatKb(st0.cat, st0.off).kb });
      STATE.set(chat, { ...st0, off });
      return tg(env, 'sendMessage', { chat_id: chat, text: 'كمان كتب:', reply_markup: rf.kb });
    }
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
  if (bkey(q) === bkey('رجوع للمؤلفين')) {
    const st0 = STATE.get(chat);
    if (!st0) return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال 👇', reply_markup: MENU });
    STATE.set(chat, { lvl: 'a', cat: st0.cat, off: 0, adult: !!st0.adult });
    return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مؤلف 👇', reply_markup: authorKb(st0.cat, 0).kb });
  }
  if (bkey(q) === bkey('رجوع للمجالات') || bkey(q) === 'رجوع') { const stb = STATE.get(chat); STATE.delete(chat); if (stb && stb.adult) return showAdult(env, chat); if (stb && stb.lvl === 's') return showHub(env, chat, 0);
    if (stb && stb.cat && ['f', 'a'].includes(stb.lvl)) return showCat(env, chat, stb.cat, stb.label || (CATALOG.find((x) => x[1] === stb.cat) || [stb.cat])[0]); return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال 👇', reply_markup: MENU }); }
  if (q.startsWith('✍️ ')) {
    const nm = q.slice(3).replace(/\s*\(\d+\)\s*$/, '').trim();
    const st0 = STATE.get(chat);
    let cat = st0 && st0.cat;
    const has = (c) => catPool(c).some((b) => auName(b).slice(0, 40) === nm);
    if (!cat || !has(cat)) cat = Object.keys(CATS).find(has);
    if (cat) {
      const full = catPool(cat).map(auName).find((n) => n.slice(0, 40) === nm);
      STATE.set(chat, { lvl: 'b', cat, author: full, off: 0, adult: !!(st0 && st0.adult) });
      const r = bookKb(cat, full, 0);
      return tg(env, 'sendMessage', { chat_id: chat, text: `${r.total} كتاب لـ ${full}. اختار 👇`, reply_markup: r.kb });
    }
  }
  if (bkey(q) === bkey('رجوع للأقسام الدينية')) return tg(env, 'sendMessage', { chat_id: chat, text: '🕌 اختار قسم من الكتب الدينية 👇', reply_markup: REL_MENU });
  if (bkey(q) === bkey('كتب دينية') || bkey(q) === bkey('كتب دينيه')) return tg(env, 'sendMessage', { chat_id: chat, text: '🕌 اختار قسم من الكتب الدينية 👇', reply_markup: REL_MENU });
  if (['اديان', 'الاديان', 'اديان وملل', 'قسم الاديان', 'كتب الاديان', 'ملل ونحل'].some((x) => bkey(q) === bkey(x))) return showCat(env, chat, 'religions', '🕌 أديان');
  const rel = REL.find((x) => bkey(q) === bkey(x[0]));
  if (rel) { STATE.delete(chat); return showRel(env, chat, rel[1], 1); }
  if (bkey(q) === 'قانون' || bkey(q) === 'قوانين' || bkey(q) === bkey('كتب قانون') || bkey(q) === bkey('كتب قانونيه')) return showLaw(env, chat);
  if (['قصص وروايات للكبار', 'قصص وروايات', 'قصص للكبار', 'قصص الكبار', 'قصص', 'الروايات والقصص', 'روايات وقصص'].some((x) => bkey(q) === bkey(x))) { STATE.delete(chat); return showAdult(env, chat); }
  const ad = ADULT.find((x) => bkey(q) === bkey(x[2] + ' ' + x[1]) || bkey(q) === bkey(x[1]));
  if (ad) { STATE.set(chat, { lvl: 'a', cat: ad[0], off: 0, adult: true }); const r = authorKb(ad[0], 0); return tg(env, 'sendMessage', { chat_id: chat, text: `📕 ${ad[1]}: ${catPool(ad[0]).length} كتاب عند ${r.total} مؤلف. اختار مؤلف 👇`, reply_markup: r.kb }); }
  if (['كل المجالات', 'المجالات', 'كل الاقسام', 'الأقسام'].some((x) => bkey(q) === bkey(x))) return showHub(env, chat, 0);
  if (['قواميس ومعاجم', 'قواميس', 'معاجم', 'المعاجم', 'قاموس', 'قواميس ومعاجم 📖'].some((x) => bkey(q) === bkey(x))) return showDict(env, chat);
  if (['قصص دفتر المفتش', 'دفتر المفتش', 'قصص المفتش', 'قصص دفتر المفتش 🕵️'].some((x) => bkey(q) === bkey(x))) return showStories(env, chat);
  if (bkey(q) === bkey('كل القصص')) { const r = flatKb('stories', 0); STATE.set(chat, { lvl: 'f', cat: 'stories', off: 0 }); return tg(env, 'sendMessage', { chat_id: chat, text: `${catPool('stories').length} قصة. اختار من تحت 👇`, reply_markup: r.kb }); }
  if (['جوتنبرج', 'جوتنبيرج', 'كتب جوتنبرج', 'مشروع جوتنبرج', 'كتب مشروع جوتنبرج'].some((x) => bkey(q) === bkey(x))) return showGut(env, chat, 1);
  const sk = Object.keys(SECT).find((k) => [k, k.replace(/^ال/, ''), 'كتب ' + k, 'قسم ' + k].some((x) => bkey(q) === bkey(x))) || SECT_ALIAS[bkey(q)];
  if (sk) { STATE.set(chat, { lvl: 's', cat: SECT[sk][0], off: 0 }); return sectHub(env, chat, sk); }
  if (bkey(q) === bkey('كل الكتب')) { const stx = STATE.get(chat); if (!stx) return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال من تحت 👇', reply_markup: MENU }); const r = flatKb(stx.cat, 0); STATE.set(chat, { lvl: 'f', cat: stx.cat, off: 0, adult: stx.adult, label: stx.label }); return tg(env, 'sendMessage', { chat_id: chat, text: `${catPool(stx.cat).length} كتاب. اختار من تحت 👇`, reply_markup: r.kb }); }
  if (bkey(q) === bkey('حسب المؤلف')) { const sty = STATE.get(chat); if (!sty) return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار مجال من تحت 👇', reply_markup: MENU }); STATE.set(chat, { lvl: 'a', cat: sty.cat, off: 0, adult: sty.adult, label: sty.label }); const r = authorKb(sty.cat, 0); return tg(env, 'sendMessage', { chat_id: chat, text: `${catPool(sty.cat).length} كتاب عند ${r.total} مؤلف. اختار مؤلف 👇`, reply_markup: r.kb }); }
  if (bkey(q) === bkey('تاريخ') || bkey(q) === bkey('كتب تاريخ') || bkey(q) === bkey('مجال تاريخ')) return showCat(env, chat, 'history', '📜 تاريخ');
  if (['قصص أطفال', 'قصص الاطفال', 'أطفال', 'قصص اطفال'].some((x) => bkey(q) === bkey(x))) return showCat(env, chat, 'children.stories', '🎈 قصص أطفال');
  if (['تنمية بشرية','تنمية بشريه','تنمية','كتب تنمية بشرية','تطوير الذات'].some((x) => bkey(q) === bkey(x))) { STATE.delete(chat); return showCat(env, chat, 'selfdev', '🌱 تنمية بشرية'); }
  const fk = fieldKey(q);
  if (fk) {
    STATE.set(chat, { lvl: 'a', cat: fk, off: 0 });
    const r = authorKb(fk, 0);
    return tg(env, 'sendMessage', { chat_id: chat, text: `${catPool(fk).length} كتاب عند ${r.total} مؤلف في «${q}». اختار مؤلف 👇`, reply_markup: r.kb });
  }
  const kbSet = new Set();
  for (const kbd of [MENU, ADULT_MENU, REL_MENU]) for (const row of (kbd.keyboard || [])) for (const b of row) kbSet.add(bkey(b.text));
  ['المزيد', 'رجوع للمجالات', 'رجوع للمؤلفين', 'رجوع للأقسام الدينية', 'كل الكتب', 'حسب المؤلف', 'كل القصص', 'رجوع'].forEach((x) => kbSet.add(bkey(x)));
  if (kbSet.has(bkey(q))) return tg(env, 'sendMessage', { chat_id: chat, text: 'اختار من القايمة اللي تحت 👇', reply_markup: MENU });
  const exact = BOOKS.find((b) => norm(b.title) === norm(q)) || BOOKS.find((b) => norm(btnText(b)) === norm(q));
  if (exact) { await sendBook(env, chat, exact.kind || 'h', exact.id); return { ok: true }; }
  let h = [], a = [], g = [];
  try { h = searchHindawi(q) || []; } catch (e) { h = []; }
  const st = await Promise.allSettled([searchArchive(q), searchGutenberg(q)]);
  if (st[0].status === 'fulfilled' && st[0].value) a = st[0].value;
  if (st[1].status === 'fulfilled' && st[1].value) g = st[1].value;
  const kk = (books, kind) => books.map((b) => [{ text: (label(b).slice(0, 55) + ' 〔' + (b.kind || kind) + ':' + b.id + '〕') }]);
  const rows = [...kk(h, 'h'), ...kk(a, 'a'), ...kk(g, 'g')];
  if (!rows.length) return tg(env, 'sendMessage', { chat_id: chat, text: `ملقتش نسخة مجانية من «${q}» في هنداوي ولا أرشيف الإنترنت ولا ويكي مصدر.\nجرب اسم تاني، أو اسم المؤلف لوحده، أو اختار مجال من تحت 👇`, reply_markup: MENU });
  const kr = rows.slice(0, 14); kr.push([{ text: 'رجوع للمجالات ↩️' }]);
  return tg(env, 'sendMessage', { chat_id: chat, text: 'لقيت دول (هنداوي، أرشيف الإنترنت، ويكي مصدر). اختار من تحت 👇', reply_markup: { keyboard: kr, resize_keyboard: true, is_persistent: true } });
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
  if (kind === 'r') { const j = rest.lastIndexOf(':'); return showRel(env, chat, rest.slice(0, j), Number(rest.slice(j + 1)) || 1); }
  if (kind === 'l') { const x = LAW[Number(rest)]; if (!x) return; const rr = await sendDocNamed(env, chat, x[1], x[0], x[0]); if (!rr.ok) await tg(env, 'sendMessage', { chat_id: chat, text: 'معلش، مقدرتش أبعت الملف. جرب تاني.' }); return rr; }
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
    if (url.pathname === '/setdesc') {
      await ensureCatalog();
      const d1 = await tg(env, 'setMyDescription', { description: fillK(BOT_DESC) });
      const s1 = await tg(env, 'setMyShortDescription', { short_description: fillK(BOT_SHORT) });
      const g1 = await tg(env, 'getMyDescription', {});
      const g2 = await tg(env, 'getMyShortDescription', {});
      return new Response(JSON.stringify({ set: [d1, s1], now: g1, short: g2 }), { headers: { 'content-type': 'application/json' } });
    }
    if (url.pathname === '/me') { const r = await tg(env, 'getMe', {}); return new Response(JSON.stringify(r), { headers: { 'content-type': 'application/json' } }); }
    if (url.pathname === '/counts') {
      await ensureCatalog();
      const cats = {};
      const put = (label, cat) => { const p = catPool(cat); cats[cat] = { label, n: p.length, au: new Set(p.map(auName)).size }; };
      for (const [label, cat] of CATALOG) put(label, cat);
      for (const [ar, label] of ADULT) put(label, ar);
      for (const [ar, cat] of REL) put(ar, cat);
      const tops = {};
      for (const cat of ['novels', 'literature', 'history', 'philosophy', 'psychology', 'politics', 'religions', 'poetry', 'plays', 'detective.fiction', 'science.fiction', 'children.stories', 'translated', 'biographies', 'social.sciences', 'economics', 'science']) {
        const m = new Map();
        for (const b of catPool(cat)) { const k = auName(b); m.set(k, (m.get(k) || 0) + 1); }
        tops[cat] = [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6);
      }
      return new Response(JSON.stringify({ build: BUILD, total: BOOKS.length, cats, tops, stories: catPool('stories').length, religions: catPool('religions').length }), { headers: { 'content-type': 'application/json' } });
    }
    if (url.pathname === '/card.svg') return new Response(cardSvg(url.searchParams.get('t') || '', url.searchParams.get('a') || ''), { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
    if (url.pathname === '/lasterr') return new Response(JSON.stringify({ build: BUILD, errs: LASTERR.slice(-20), upd: LASTUPD.slice(-20) }), { headers: { 'content-type': 'application/json' } });
    if (url.pathname === '/version') return new Response('build: ' + BUILD);
    if (url.pathname === '/health') { await ensureCatalog(); return new Response(JSON.stringify({ build: BUILD, books: BOOKS.length, extra: EXTRA_COUNT, dups: DUP_COUNT, dict: catPool('dict').length, psychology: catPool('psychology').length, philosophy: catPool('philosophy').length, politics: catPool('politics').length, stories: catPool('stories').length }), { headers: { 'content-type': 'application/json' } }); }

    if (url.pathname === '/health/sources') { const out = {}; try { const r = await fetch('https://gutendex.com/books?languages=ar&page=1', { signal: AbortSignal.timeout(8000) }); out.gutendex = { status: r.status, count: r.ok ? (await r.json()).count : null }; } catch (e) { out.gutendex = { error: String(e && e.message) }; } return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } }); }
    if (url.pathname !== '/hook' || req.method !== 'POST') return new Response('ok');
    if (req.headers.get('x-telegram-bot-api-secret-token') !== env.WEBHOOK_SECRET) return new Response('no', { status: 403 });
    await ensureCatalog();
    const u = await req.json();
    if (u.channel_post) { const cid = u.channel_post.chat.id; LASTCH = cid; await tg(env, 'sendMessage', { chat_id: cid, text: '✅ تم توصيل القناة. رقمها: ' + cid }); await tg(env, 'sendMessage', { chat_id: 1005726325, text: 'رقم قناة الملفات: ' + cid }); return new Response(JSON.stringify({ ok: true, channel: cid }), { headers: { 'content-type': 'application/json' } }); }
    try { LASTUPD.push({ t: Date.now(), chat: (u.message && u.message.chat && u.message.chat.id) || 0, text: String((u.message && u.message.text) || '').slice(0, 60) }); if (LASTUPD.length > 40) LASTUPD.shift(); } catch (e) {}
    const from = (u.message && u.message.from) || (u.callback_query && u.callback_query.from);
    if (!from) return new Response('ok');
    try {
      if (u.message && u.message.text) { try { const r = await onText(env, u.message.chat.id, u.message.text, u.message); return new Response(JSON.stringify({ ok: true, diag: r })); } catch (e) { await tg(env, 'sendMessage', { chat_id: u.message.chat.id, text: 'حصلت مشكلة مؤقتة في البحث. جرب تاني بعد شوية.' }); return new Response(JSON.stringify({ err: String(e && e.message) })); } }
      else if (u.callback_query) { const r = await onButton(env, u.callback_query); return new Response(JSON.stringify({ ok: true, diag: r })); }
    } catch (e) { console.log('err', e.message); return new Response(JSON.stringify({ err: String(e && e.message) })); }
    return new Response(JSON.stringify({ ok: true }));
  },
};
