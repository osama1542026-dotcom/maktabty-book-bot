import csv, io, logging, os, re, hashlib
import requests
from telegram import InlineKeyboardButton, InlineKeyboardMarkup, Update
from telegram.ext import Application, CallbackQueryHandler, CommandHandler, ContextTypes, MessageHandler, filters

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("bookbot")
UA = {"User-Agent": "Mozilla/5.0"}
MAX_BYTES = 49 * 1024 * 1024
ALLOWED = {int(x) for x in os.environ.get("ALLOWED_USER_IDS", "").replace(" ", "").split(",") if x}

_DIAC = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
def norm(s):
    s = _DIAC.sub("", s or "")
    s = re.sub("[أإآٱ]", "ا", s).replace("ى", "ي").replace("ة", "ه")
    return re.sub(r"\s+", " ", s).strip().lower()

CATS = {  # Arabic field word -> Hindawi categories
    "ادب": ["literature", "literary.criticism"], "روايات": ["novels"], "رواية": ["novels"],
    "تاريخ": ["history"], "فلسفه": ["philosophy"], "علوم": ["science"], "علم": ["science"],
    "نفس": ["psychology"], "تنميه": ["psychology", "business"], "اطفال": ["children.stories"],
    "مسرحيات": ["plays"], "بوليسي": ["detective.fiction"], "شعر": ["poetry"], "اقتصاد": ["economics"],
    "سياسه": ["politics"], "سير": ["biographies"], "تراجم": ["biographies"], "رحلات": ["travel.literature"],
    "فنون": ["arts"], "لغه": ["linguistics"], "خيال علمي": ["science.fiction"], "جغرافيا": ["geography"],
    "تكنولوجيا": ["technology"], "ادارة": ["business"], "اعمال": ["business"], "اجتماع": ["social.sciences"],
    "نقد": ["literary.criticism"],
}

BOOKS = []
def load_catalog():
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "catalog.tsv")
    for r in csv.DictReader(open(path, encoding="utf-8"), delimiter="\t"):
        author = r["AuthorNam"] if r["AuthorNam"] not in ("", "None") else ""
        BOOKS.append({"id": r["BookID"], "title": r["BookTitle"], "author": author, "cats": r["BookCats"],
                      "key": norm(r["BookTitle"] + " " + author)})
load_catalog()

def search_hindawi(q, limit=8):
    toks = [t for t in norm(q).split() if len(t) > 1]
    if not toks:
        return []
    scored = []
    for b in BOOKS:
        hit = sum(1 for t in toks if t in b["key"])
        if hit == len(toks):
            scored.append((hit * 10 - len(b["title"]) / 100 + (3 if norm(q) in norm(b["title"]) else 0), b))
    scored.sort(key=lambda x: -x[0])
    return [b for _, b in scored[:limit]]

def field_books(q, offset=0, n=8):
    nq = norm(q)
    cats = None
    for k, v in CATS.items():
        if nq == k or nq == "كتب " + k or nq == "مجال " + k or nq == "كتب " + k + " عربيه":
            cats = v; break
    if not cats:
        return None
    pool = [b for b in BOOKS if any(c in b["cats"].split(" :: ") for c in cats)]
    return pool[offset:offset + n], len(pool)

def search_archive(q, limit=5):
    qq = q.replace('"', " ")
    query = f'title:({qq}) AND mediatype:texts AND (language:ara OR language:eng) AND -collection:inlibrary AND -collection:printdisabled'
    try:
        r = requests.get("https://archive.org/advancedsearch.php", params={
            "q": query, "fl[]": ["identifier", "title", "creator"], "rows": limit, "output": "json"}, headers=UA, timeout=20)
        return [{"id": d["identifier"], "title": str(d.get("title", ""))[:80], "author": str(d.get("creator", ""))[:40]}
                for d in r.json()["response"]["docs"]]
    except Exception as e:
        log.warning("archive search failed %s", e); return []

def search_gutenberg(q, limit=4):
    try:
        from bs4 import BeautifulSoup
        r = requests.get("https://www.gutenberg.org/ebooks/search/", params={"query": q}, headers=UA, timeout=20)
        out = []
        for li in BeautifulSoup(r.text, "html.parser").select("li.booklink")[:limit]:
            a = li.find("a", href=True)
            t = li.select_one("span.title"); au = li.select_one("span.subtitle")
            out.append({"id": a["href"].rstrip("/").split("/")[-1], "title": (t.text if t else "")[:80], "author": (au.text if au else "")[:40]})
        return out
    except Exception as e:
        log.warning("gutenberg search failed %s", e); return []

def label(b):
    t = b["title"].split(":")[0][:45]
    return f'{t} - {b["author"][:25]}' if b.get("author") else t

def fetch(url, limit=MAX_BYTES):
    r = requests.get(url, headers=UA, stream=True, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"http {r.status_code}")
    buf = io.BytesIO()
    for chunk in r.iter_content(65536):
        buf.write(chunk)
        if buf.tell() > limit:
            raise RuntimeError("too big")
    buf.seek(0)
    return buf

def resolve(kind, ident):
    """returns (title, url, filename, source page)"""
    if kind == "h":
        b = next((x for x in BOOKS if x["id"] == ident), None)
        if not b: raise RuntimeError("unknown book")
        return b["title"], f"https://downloads.hindawi.org/books/{ident}.pdf", f'{b["title"][:80]}.pdf', f"https://www.hindawi.org/books/{ident}/"
    if kind == "g":
        from bs4 import BeautifulSoup
        h = requests.get(f"https://www.gutenberg.org/ebooks/{ident}", headers=UA, timeout=20).text
        t = BeautifulSoup(h, "html.parser").select_one("h1")
        title = (t.text if t else f"gutenberg-{ident}").strip()
        return title, f"https://www.gutenberg.org/ebooks/{ident}.epub.images", f"{title[:80]}.epub", f"https://www.gutenberg.org/ebooks/{ident}"
    if kind == "a":
        md = requests.get(f"https://archive.org/metadata/{ident}", headers=UA, timeout=20).json()
        files = [f for f in md.get("files", []) if f["name"].lower().endswith((".pdf", ".epub")) and not f.get("private")]
        files.sort(key=lambda f: (not f["name"].lower().endswith(".pdf"), int(f.get("size", 0) or 0)))
        if not files: raise RuntimeError("no downloadable file")
        f = files[0]
        title = md.get("metadata", {}).get("title", ident)
        title = title if isinstance(title, str) else str(title[0])
        from urllib.parse import quote
        return title, f"https://archive.org/download/{ident}/{quote(f['name'])}", f["name"].split("/")[-1], f"https://archive.org/details/{ident}"
    raise RuntimeError("bad kind")

def ok(update):
    uid = update.effective_user.id if update.effective_user else 0
    return not ALLOWED or uid in ALLOWED

HELP = ("ابعتلي اسم كتاب أو مؤلف أو مجال (أدب، تاريخ، فلسفة، علوم، نفس، أطفال، شعر، مسرحيات، بوليسي...) "
        "وأنا أجيبلك الكتاب PDF من المصادر المجانية القانونية: هنداوي، أرشيف الإنترنت، مشروع جوتنبرج.")

async def start(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if ok(update): await update.message.reply_text("أهلا 👋\n" + HELP)

def kb_for(results, kind):
    return [[InlineKeyboardButton(label(b), callback_data=f"{kind}:{b['id']}")] for b in results]

async def on_text(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    if not ok(update): return
    q = update.message.text.strip()
    q = re.sub(r"^(كتاب|كتب)\s*[:：]\s*", "", q)
    fb = field_books(q)
    if fb:
        books, total = fb
        rows = kb_for(books, "h")
        if total > 8: rows.append([InlineKeyboardButton("المزيد ➡️", callback_data=f"m:{norm(q)}:8")])
        await update.message.reply_text(f"{total} كتاب في المجال ده من هنداوي. اختار:", reply_markup=InlineKeyboardMarkup(rows)); return
    rows = kb_for(search_hindawi(q), "h")
    rows += kb_for(search_archive(q), "a")
    rows += kb_for(search_gutenberg(q), "g")
    if not rows:
        await update.message.reply_text("ملقتش الكتاب ده في المصادر المجانية. جرب اسم تاني أو اسم المؤلف."); return
    await update.message.reply_text("لقيت دول (هنداوي، أرشيف الإنترنت، جوتنبرج). اختار:", reply_markup=InlineKeyboardMarkup(rows[:14]))

async def on_button(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
    q = update.callback_query
    if not ok(update): return
    await q.answer()
    kind, _, rest = q.data.partition(":")
    if kind == "m":
        word, _, off = rest.rpartition(":"); off = int(off)
        books, total = field_books(word, off)
        rows = kb_for(books, "h")
        if off + 8 < total: rows.append([InlineKeyboardButton("المزيد ➡️", callback_data=f"m:{word}:{off+8}")])
        await q.message.reply_text("كمان:", reply_markup=InlineKeyboardMarkup(rows)); return
    msg = await q.message.reply_text("بجيبه... ⏳")
    try:
        title, url, fname, page = resolve(kind, rest)
        try:
            data = fetch(url)
        except Exception as e:
            log.warning("download failed %s", e)
            await msg.edit_text(f"{title}\nمقدرتش أبعته هنا (الملف كبير أو الموقع منع التحميل). حمّله من هنا:\n{url}\nصفحة الكتاب: {page}"); return
        await q.message.reply_document(document=data, filename=fname, caption=f"{title}\nالمصدر: {page}")
        await msg.delete()
    except Exception as e:
        log.exception("send failed")
        await msg.edit_text(f"حصلت مشكلة ({e}). جرب كتاب تاني.")

def main():
    token = os.environ["BOT_TOKEN"]
    app = Application.builder().token(token).build()
    app.add_handler(CommandHandler(["start", "help"], start))
    app.add_handler(CallbackQueryHandler(on_button))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, on_text))
    base = os.environ.get("WEBHOOK_URL") or os.environ.get("RENDER_EXTERNAL_URL")
    if base:
        secret = hashlib.sha256(token.encode()).hexdigest()[:32]
        app.run_webhook(listen="0.0.0.0", port=int(os.environ.get("PORT", "10000")), url_path=secret,
                        webhook_url=f"{base.rstrip('/')}/{secret}", secret_token=secret[:20], drop_pending_updates=True)
    else:
        app.run_polling(drop_pending_updates=True)

if __name__ == "__main__":
    main()
