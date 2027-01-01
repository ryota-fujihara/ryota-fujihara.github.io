#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""藤原亮太の発信サイトを組み立てる道具。

使い方:
  python3 build.py SRC OUT                  本番用（公開する記事だけ）を OUT に作る
  python3 build.py SRC OUT --preview FILE   下書きも入れた確認用の1枚（FILE）も作る

記事は SRC/content/posts/ に 1本1ファイル（.md）。
先頭の --- で囲んだ所に、題名・日付などを書く。draft: true の記事は本番には出ない。
必要なもの: Python 3 と markdown・budoux（pip install markdown budoux）
"""
import sys, re, json, html, math, shutil, pathlib, datetime, base64, hashlib
import markdown
import budoux

_PARSER = budoux.load_default_japanese_parser()
KEEP = []  # 途中で折り返したくない言葉（site.json の keep_together）

STAR = ('<svg class="endmark" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4c2.2 17.4 10.6 25.8 28 28'
        '-17.4 2.2-25.8 10.6-28 28-2.2-17.4-10.6-25.8-28-28 17.4-2.2 25.8-10.6 28-28z"/></svg>')
# 地は光白（#FAFBFF）。見た目の決まり「真っ白を地に使わない」に合わせる（2026/12/20 亮太さんがAを選んだ）
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&amp;family=Zen+Old+Mincho:wght@500;700&amp;display=swap" rel="stylesheet">')

# 確認用の1枚は、チャットの中でも読める配布元から同じ書体を読む
PREVIEW_FONTS = ('<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/zen-old-mincho@5.3.2/500.css">'
                 '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/zen-old-mincho@5.3.2/700.css">'
                 '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/zen-kaku-gothic-new@5.3.2/500.css">'
                 '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/zen-kaku-gothic-new@5.3.2/700.css">')


def esc(s):
    return html.escape(str(s), quote=True)


def phrases(text):
    joined = '\x01'.join(_PARSER.parse(str(text)))
    for w in KEEP:
        joined = re.sub('\x01?'.join(map(re.escape, w)), w, joined)
    out = []
    for x in joined.split('\x01'):
        if x:
            out.extend(split_long(x))
    return out


SPLIT_AFTER = 'がをにはでもへ'


def split_long(x, limit=10):
    """budoux が切らない長いかたまり（「やりたいことがわからない」と など）を、助詞のあとで分ける。
    分けないと、スマホで1行に収まらず、かっこだけが1行に残るなど、変な所で折り返す（2026/12/22）。"""
    if len(x) <= limit:
        return [x]
    best = None
    mid = len(x) / 2
    for i in range(3, len(x) - 3):
        if x[i - 1] in SPLIT_AFTER and x[i] not in '」』）、。' and x[i - 2] not in '「『（':
            if best is None or abs(i - mid) < abs(best - mid):
                best = i
    if best is None:
        return [x]
    return split_long(x[:best], limit) + split_long(x[best:], limit)


def ph(text):
    """見出しなどを、言葉の切れ目でだけ折り返せるようにする。"""
    return '<wbr>'.join(esc(x) for x in phrases(text))


OG_FONTS = ['/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSerifCJKjp-Bold.otf',
            '/System/Library/Fonts/ヒラギノ明朝 ProN.ttc']


def make_og(dest, site, title, sub='', foot='', face=None):
    """SNSやLINEで共有されたときに出る画像（1200×630）を作る。道具や書体が無ければ作らない。
    サイトと同じ色（光白の地に、緑と金の光・上の細い帯）。face があれば、右下に顔写真を丸く入れる。"""
    try:
        from PIL import Image, ImageDraw, ImageFont, ImageFilter
    except Exception:
        return False
    bold = next((x for x in OG_FONTS if pathlib.Path(x).exists()), None)
    if not bold:
        return False
    regular = bold.replace('Bold', 'Regular') if pathlib.Path(bold.replace('Bold', 'Regular')).exists() else bold

    def font(size, path):
        for idx in range(6):
            try:
                f = ImageFont.truetype(path, size, index=idx)
            except Exception:
                break
            if 'JP' in ' '.join(f.getname()):
                return f
        return ImageFont.truetype(path, size, index=0)

    W, H, pad = 1200, 630, 96
    ink, subc, gold, green = '#1E2D3D', '#5A6578', '#F0B441', '#157F5F'
    im = Image.new('RGB', (W, H), '#FAFBFF')
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((-520, -460, 400, 280), fill=(46, 191, 145, 86))
    g.ellipse((W - 400, -460, W + 520, 280), fill=(240, 180, 65, 98))
    glow = glow.filter(ImageFilter.GaussianBlur(115))
    im.paste(glow, (0, 0), glow)
    d = ImageDraw.Draw(im)
    stops = [(46, 191, 145), (93, 213, 173), (240, 180, 65), (93, 213, 173), (46, 191, 145)]
    for x in range(W):
        pos = x / (W - 1) * (len(stops) - 1)
        i = min(int(pos), len(stops) - 2)
        a, b, k2 = stops[i], stops[i + 1], pos - i
        d.line([(x, 0), (x, 11)], fill=tuple(round(a[j] + (b[j] - a[j]) * k2) for j in range(3)))
    d.text((pad, 78), site['title'], font=font(28, bold), fill=green)
    f = font(66, bold)
    lines, cur = [], ''
    for seg in phrases(title):
        if not cur or d.textlength(cur + seg, font=f) <= W - pad * 2 - (40 if face else 0):
            cur += seg
        else:
            lines.append(cur)
            cur = seg
    lines.append(cur)
    y = 200 if len(lines) <= 2 else 168
    for ln in lines[:3]:
        d.text((pad, y), ln, font=f, fill=ink)
        y += 102
    if sub:
        d.text((pad, y + 16), sub, font=font(32, regular), fill=subc)
    if foot:
        d.text((pad, H - 118), foot, font=font(26, regular), fill=subc)
    if face and pathlib.Path(face).exists():
        size, ring = 148, 8
        ph_ = Image.open(face).convert('RGB').resize((size * 3, size * 3), Image.LANCZOS)
        mask = Image.new('L', (size * 3, size * 3), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size * 3 - 1, size * 3 - 1), fill=255)
        ph_ = ph_.resize((size, size), Image.LANCZOS); mask = mask.resize((size, size), Image.LANCZOS)
        fx, fy = W - pad - size, H - 84 - size
        big = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(big).ellipse((fx - ring, fy - ring + 10, fx + size + ring, fy + size + ring + 10), fill=(30, 45, 61, 60))
        im.paste(big.filter(ImageFilter.GaussianBlur(14)), (0, 0), big.filter(ImageFilter.GaussianBlur(14)))
        d = ImageDraw.Draw(im)
        d.ellipse((fx - ring, fy - ring, fx + size + ring, fy + size + ring), fill='#FFFFFF')
        im.paste(ph_, (fx, fy), mask)
    else:
        cx, cy, r, k = W - 128, H - 102, 26, 0.2
        d.polygon([(cx, cy - r), (cx + r * k, cy - r * k), (cx + r, cy), (cx + r * k, cy + r * k), (cx, cy + r),
                   (cx - r * k, cy + r * k), (cx - r, cy), (cx - r * k, cy - r * k)], fill=gold)
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, 'PNG')
    return True


def guard(out):
    """公開する前の点検。プログラムや埋め込みがまぎれ込んでいたら、組み立てを止める。"""
    bad, hosts = [], set()
    for f in out.rglob('*.html'):
        t = f.read_text(encoding='utf-8')
        body = re.sub(r'<script type="application/ld\+json">.*?</script>', '', t, flags=re.S)
        # アクセス解析の2行だけは許す（中身を書かない読み込みだけ。ほかのプログラムがあれば今までどおり止める）
        body = re.sub(r'<script async src="https://www\.googletagmanager\.com/gtag/js\?id=G-[A-Z0-9]+"></script>\n?', '', body)
        body = body.replace('<script src="/assets/ga.js"></script>', '')
        # 動画の枠の1行だけは許す（YouTubeの、履歴を残さない住所の再生画面だけ。ほかの埋め込みがあれば今までどおり止める。2026/12/26）
        body = re.sub(r'<iframe class="video-frame" src="https://www\.youtube-nocookie\.com/embed/[A-Za-z0-9_-]{11}\?rel=0&amp;playsinline=1" [^<>]*></iframe>', '', body)
        for pat, why in ((r'<script', 'プログラム（script）がある'), (r'\son[a-z]+\s*=', 'on〜= の指定がある'),
                         (r'javascript:', 'javascript: の住所がある'), (r'<(iframe|object|embed|form)\b', '埋め込み・フォームがある')):
            if re.search(pat, body, re.I):
                bad.append(f'{f.relative_to(out)}: {why}')
        hosts |= set(re.findall(r'(?:href|src)="https?://([^/"]+)', t))
    if bad:
        raise SystemExit('公開前の点検で止めました:\n' + '\n'.join(bad))
    return sorted(hosts)


def read_doc(path):
    text = path.read_text(encoding='utf-8')
    m = re.match(r'^---\n(.*?)\n---\n(.*)$', text, re.S)
    if not m:
        raise SystemExit(f'先頭の --- が見つかりません: {path}')
    meta = {}
    for line in m.group(1).splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        k, _, v = line.partition(':')
        meta[k.strip()] = v.strip()
    meta['draft'] = meta.get('draft', '').lower() == 'true'
    return meta, m.group(2).strip()


def jdate(s):
    y, mo, d = (int(x) for x in s.split('-'))
    return f'{y}年{mo}月{d}日'


def to_html(body):
    h = markdown.markdown(body, extensions=['nl2br'], output_format='html5')

    def mark(m):
        inner = m.group(1)
        lines = [re.sub(r'<[^>]+>', '', x).strip() for x in re.split(r'<br\s*/?>', inner)]
        lines = [x for x in lines if x]
        if lines and all(x.startswith('「') and re.search(r'」。?$', x) for x in lines):
            return f'<p class="serifu">{inner}</p>'
        if len(lines) == 2 and lines[0].startswith('スパークルキャリア株式会社'):
            return f'<p class="sign">{inner}</p>'
        return m.group(0)

    h = re.sub(r'<p>(.*?)</p>', mark, h, flags=re.S)
    h = re.sub(r'<h2>([^<]*)</h2>', lambda m: f'<h2>{ph(html.unescape(m.group(1)))}</h2>', h)
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" rel="noopener"', h)
    h = re.sub(r'<h3>Q\.\s*([^<]*)</h3>', lambda m: f'<h3 class="faq-q"><span class="q">Q</span>{ph(html.unescape(m.group(1)))}</h3>', h)
    return h


def faq_items(md):
    """本文の「## よくある質問」の中の「### Q. 〜」と、その下の答えを取り出す（構造化データ用）。"""
    m = re.search(r'^## よくある質問\s*$(.*?)(?=^## |\Z)', md, flags=re.M | re.S)
    if not m:
        return []
    # 最後の答えに、記事の署名と、その下の出典が混ざらないようにする（2027/01/02）
    faq = re.sub(r'\n\s*スパークルキャリア株式会社[ \u3000]*\n代表取締役.*\Z', '\n', m.group(1), flags=re.S)
    items = []
    for q in re.finditer(r'^### Q\.\s*(.+?)\s*$(.*?)(?=^### |\Z)', faq, flags=re.M | re.S):
        ans = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', q.group(2))
        ans = re.sub(r'[*_`]', '', ans)
        ans = re.sub(r'\s+', '', ans.strip()) if re.search(r'[\u3040-\u30ff\u4e00-\u9fff]', ans) else ans.strip()
        if ans:
            items.append((q.group(1).strip(), ans))
    return items


def plain_len(h):
    return len(re.sub(r'\s', '', html.unescape(re.sub(r'<[^>]+>', '', h))))


def ver(path):
    """ファイルの中身から作る短い印。住所の後ろに ?v= で付けて、直したあとに古い版が読まれないようにする。"""
    return hashlib.md5(pathlib.Path(path).read_bytes()).hexdigest()[:8]


class Ctx:
    def __init__(self, site, preview, src=None, out=None):
        self.site, self.preview, self.src, self.out = site, preview, src, out
        self.css_v = ver(src / 'assets' / 'site.css') if src else ''

    def url(self, kind, slug=''):
        if self.preview:
            return {'home': '#top', 'about': '#about', 'blog': '#blog', 'post': f'#post-{slug}', 'theme': '#blog'}[kind]
        return {'home': '/', 'about': '/about/', 'blog': '/blog/', 'post': f'/blog/{slug}/',
                'theme': f'/blog/theme/{THEMES.get(slug, "")}/'}[kind]


# テーマ別の記事一覧の住所（2026/12/17）。テーマを足したらここにも足す
THEME_DESC = {
    '経営の判断': '経営者として何をどう決めたのか、その理由まで書いています。',
    '会社の考え方': 'キャリア相談で何を大切にしているのか、私たちの考え方を書いています。',
    '人材業界': '介護の転職と、転職エージェントという仕事について書いています。',
    '代表の歩み': '創業までの歩みと、その時々に考えたことを書いています。',
}
THEMES = {'経営の判断': 'keiei', '会社の考え方': 'kangaekata', '人材業界': 'jinzai-gyokai', '代表の歩み': 'ayumi'}


MIME = {'jpg': 'image/jpeg', 'png': 'image/png', 'webp': 'image/webp'}


def img(ctx, name):
    """写真やロゴの住所。確認用の1枚では、ファイルの中に埋め込む（1枚だけで開けるように）。"""
    if ctx.preview:
        data = (ctx.src / 'assets' / 'img' / name).read_bytes()
        return f'data:{MIME[name.rsplit(".", 1)[1]]};base64,' + base64.b64encode(data).decode()
    return f'/assets/img/{name}?v={ver(ctx.src / "assets" / "img" / name)}'


def picture(ctx, name, alt, w, h, cls='', wide='', first=False):
    """写真を出す。軽い形式（webp）を先に、読めない環境には jpg を出す。wide は、広い画面のときの別の切り取り。"""
    load = 'fetchpriority="high" decoding="async"' if first else 'loading="lazy" decoding="async"'
    c = f' class="{cls}"' if cls else ''
    if ctx.preview:
        return f'<picture{c}><img src="{img(ctx, name + ".jpg")}" alt="{esc(alt)}" width="{w}" height="{h}"></picture>'
    src = ''
    if wide:
        src += (f'<source media="(min-width:768px)" type="image/webp" srcset="{img(ctx, wide + ".webp")}">'
                f'<source media="(min-width:768px)" srcset="{img(ctx, wide + ".jpg")}">')
    src += f'<source type="image/webp" srcset="{img(ctx, name + ".webp")}">'
    return f'<picture{c}>{src}<img src="{img(ctx, name + ".jpg")}" alt="{esc(alt)}" width="{w}" height="{h}" {load}></picture>'


def header(ctx, current=''):
    s = ctx.site

    def nav(kind, label):
        cur = ' aria-current="page"' if current == kind else ''
        return f'<a href="{ctx.url(kind)}" data-nav="{kind}"{cur}>{label}</a>'

    skip = '' if ctx.preview else '<a class="skip" href="#main">本文へ進む</a>'
    return (f'{skip}<header class="site-head"><a class="site-brand" href="{ctx.url("home")}">'
            f'<span class="site-name">{esc(s["name"])}</span><span class="site-role">{esc(s["role"])}</span></a>'
            f'<nav class="site-nav" aria-label="このサイトの案内">{nav("blog", "記事")}{nav("about", "プロフィール")}'
            f'<a class="nav-hp" href="{esc(s["company"]["url"])}" rel="noopener">公式HP</a>'
            # 相談の入口を、どのページのいちばん上にも置く（2026/12/27）。スマホでは「公式HP」を上の案内から外す（site.css）
            + (f'<a class="nav-cta" href="{esc(s["company"]["contact"])}" rel="noopener">{esc(s["soudan"]["nav"])}</a>' if s.get('soudan') else '')
            + '</nav></header>')


def footer(ctx):
    s, c = ctx.site, ctx.site['company']
    feed = '' if ctx.preview else '<a href="/feed.xml">更新を受け取る（RSS）</a>'
    year = datetime.date.today().year
    # 会社の思い（企業理念）と会社のロゴを、どのページの終わりにも置く
    rinen = (f'<p class="rinen"><span class="rinen-l">企業理念</span><span class="rinen-t">{esc(s["rinen"])}</span></p>'
             if s.get('rinen') else '')
    logo = (f'<a class="foot-logo" href="{esc(c["url"])}" rel="noopener"><img src="{img(ctx, "logo.png")}" '
            f'alt="スパークルキャリア 公式HP" width="170" height="40" loading="lazy" decoding="async"></a>')
    return (f'<footer class="site-foot"><div class="in">{rinen}{logo}<p>{esc(s["description"])}</p><p>{esc(s["made_note"])}</p>'
            f'<nav aria-label="関連する場所"><a href="{esc(c["url"])}" rel="noopener">スパークルキャリア 公式HP</a>'
            f'<a href="{esc(c["contact"])}" rel="noopener">キャリア相談</a>'
            f'<a href="{esc(c["for_companies"])}" rel="noopener">法人の方へ</a>'
            f'<a href="{ctx.url("about")}">藤原亮太について</a>{feed}</nav>'
            f'<p class="copy">© {year} 藤原亮太</p></div></footer>')


def video_card(ctx, v):
    """相談の案内の中に置く動画（site.json の "connect" の "video"）。
    YouTubeの本物の再生画面をそのまま置く（ひと目でYouTubeの動画だと分かるように。2026/12/26）。
    画面の近くまで読み進めたときにだけ読み込むので、ページのはじめの表示は重くならない。"""
    if not v or not v.get('id'):
        return ''
    vid = esc(v['id'])
    length = f'（{esc(v["length"])}）' if v.get('length') else ''
    label = f'動画：{esc(v["title"])}{length}'
    return (f'<div class="video"><iframe class="video-frame" src="{VIDEO_HOST}/embed/{vid}?rel=0&amp;playsinline=1" '
            f'title="{label}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'
            f'<p class="video-cap"><span class="video-t">{esc(v["title"])}<span class="video-len">{length}</span></span>'
            f'<span class="video-n">{ph(v["note"])}</span></p></div>')


def connect(ctx):
    """読んだ人を、スパークルキャリア（相談の入口）へつなぐ案内。"""
    s, c = ctx.site, ctx.site['company']
    k = s.get('connect')
    if not k:
        return ''
    return (f'<aside class="connect"><h2 class="label">{esc(k["label"])}</h2><p class="connect-lead">{ph(k["lead"])}</p>'
            f'{video_card(ctx, k.get("video"))}'
            + (f'<p class="connect-proof"><a href="{esc(s["proof"]["items"][0]["url"])}" rel="noopener">{esc(s["proof"]["review_line"])}</a></p>' if s.get('proof') else '') +
            f'<p class="connect-links"><a class="btn" href="{esc(c["contact"])}" rel="noopener">{esc(k["career"])}</a>'
            f'<a class="btn btn-ghost" href="{esc(c["for_companies"])}" rel="noopener">{esc(k["company"])}</a>'
            f'<a class="more" href="{esc(c["url"])}" rel="noopener">{esc(k["site"])}</a></p></aside>')


def line_meta(p):
    bits = [f'<span class="theme">{esc(p["theme"])}</span>']
    if p.get('vol'):
        bits.append(f'<span>Vol.{int(p["vol"]):02d}</span>')
    if p['draft']:
        bits.append('<span class="draft">公開前の下書き</span>')
    elif p.get('date'):
        bits.append(f'<span><time datetime="{p["date"]}">{jdate(p["date"])}</time></span>')
    if p.get('origin'):
        bits.append(f'<span>初出 {esc(p["origin"])}</span>')
    return f'<span class="meta">{"".join(bits)}</span>'


def post_list(ctx, posts, heading):
    lis = []
    for p in posts:
        sub = f'<span class="s">{ph(p["subtitle"])}</span>' if p.get('subtitle') else ''
        lis.append(f'<li><a href="{ctx.url("post", p["slug"])}">{line_meta(p)}'
                   f'<span class="t">{ph(p["title"])}</span>{sub}</a></li>')
    head = f'<h2 class="label">{heading}</h2>' if heading else ''
    return f'<section class="list wide">{head}<ol>{"".join(lis)}</ol></section>'


def cover(ctx):
    """表紙。写真の上に、問いを書いたしおり（縦書き）を重ねる。"""
    s = ctx.site
    q = ''.join(f'<span>{esc(x)}</span>' for x in s['question'])
    cv = s.get('cover') or {}
    pic = picture(ctx, 'cover-m', cv.get('alt', ''), 1180, 991, cls='cover-pic', wide='cover-w', first=True) if cv else ''
    # 名前の横に顔写真（丸）。出す・出さないは site.json の "photo" の "cover_face"（2026/12/27、亮太さんの「はい」）
    face = (f'<img class="hero-face" src="{img(ctx, "avatar.jpg")}" alt="藤原亮太の顔写真" width="96" height="96" decoding="async">'
            if (s.get('photo') or {}).get('cover_face') else '')
    return (f'<section class="cover{"" if cv else " cover-plain"}">{pic}<div class="cover-body">'
            f'<div class="shiori"><p class="hero-q">{q}</p>{STAR.replace("endmark", "shiori-mark")}</div>'
            # 大見出しは名前（「藤原亮太」で探した人と検索に、だれの場所かを最初に伝える。2026/12/26）
            f'<div class="intro"><div class="hero-id">{face}<div class="hero-id-t"><h1 class="hero-name">{esc(s["name"])}</h1>'
            f'<p class="hero-kana">{esc(s["author"]["kana"])}</p></div></div>'
            f'<p class="hero-who"><span>{esc(s["author"]["job"])}</span></p>'
            f'<p class="hero-lead">{ph(s["lead"])}</p>'
            + (f'<p class="hero-rinen"><span class="hero-rinen-l">企業理念</span>{esc(s["rinen"])}</p>' if s.get('rinen') else '') +
            f'<p class="intro-links"><a class="btn" href="{ctx.url("blog")}">記事を読む</a>'
            f'<a class="btn btn-ghost" href="{ctx.url("about")}">プロフィール</a></p></div></div></section>')


def proof(ctx):
    """表紙の下に置く、会社の裏づけ（口コミ・実績・取材）。数字は site.json の "proof"。時点を必ず添え、月初の点検で数字を確かめる。"""
    k = ctx.site.get('proof')
    if not k:
        return ''
    lis = ''.join(f'<li><a href="{esc(x["url"])}"' + (' rel="noopener"' if x["url"].startswith('http') else '') + '>'
                  f'<span class="pf-l">{esc(x["label"])}</span>'
                  f'<span class="pf-n">{esc(x["num"])}<small>{esc(x["unit"])}</small></span>'
                  f'<span class="pf-s">{"".join("<span>" + esc(n) + "</span>" for n in x["note"])}</span></a></li>' for x in k['items'])
    return f'<section class="proof wide"><h2 class="label">{esc(k["label"])}</h2><ul>{lis}</ul></section>'


def soudan_mid(ctx):
    """記事の終わりに置く、静かな相談の案内（「だから、こう決めた」のあと、よくある質問の手前。よくある質問が無ければ、本文のいちばん最後）。文は site.json の "soudan"。"""
    s, c = ctx.site, ctx.site['company']
    k = s.get('soudan')
    if not k:
        return ''
    return (f'<aside class="soudan-mid"><p class="sm-lead">{ph(k["mid_lead"])}</p>'
            f'<p class="sm-links"><a class="btn" href="{esc(c["contact"])}" rel="noopener">{esc(k["mid_btn"])}</a>'
            f'<a class="more" href="{esc(c["for_companies"])}" rel="noopener">{esc(k["mid_company"])}</a></p></aside>')


def first_line(p):
    """表紙のカードに出す一文。検索向けの説明文ではなく、記事の冒頭の言い切り（本文の最初の段落）を出す（2026/12/19）。"""
    m = re.search(r'<p>(.*?)</p>', p['html'], re.S)
    t = html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip() if m else ''
    return t if t and len(t) <= 120 else p['excerpt']


def start_list(ctx, posts):
    """はじめての方へ：初めて来た人が最初に読む3本（site.json の "start"。2026/12/20 亮太さんの任せで選んだ）。今の一覧の形をそのまま使う"""
    st = ctx.site.get('start') or {}
    by = {p['slug']: p for p in posts}
    mine = [by[s] for s in st.get('posts', []) if s in by]
    return post_list(ctx, mine, esc(st.get('label', 'はじめての方へ'))) if mine else ''


def home_main(ctx, posts):
    out = [cover(ctx)]
    if not ctx.preview and proof(ctx):
        out.append(proof(ctx))
    if posts and start_list(ctx, posts):
        out.append(start_list(ctx, posts))
    if not posts:
        out.append('<section class="wide"><p>記事は準備中です。</p></section>')
        return '\n'.join(out)
    p = posts[0]
    link = ctx.url('post', p['slug'])
    sub = f'<p class="subtitle">{ph(p["subtitle"])}</p>' if p.get('subtitle') else ''
    out.append(f'<section class="latest wide"><h2 class="label">新しい記事</h2><div class="latest-in">{line_meta(p)}'
               f'<h3><a href="{link}">{ph(p["title"])}</a></h3>{sub}<p class="excerpt">{ph(first_line(p))}</p>'
               f'<a class="more" href="{link}">この記事を読む</a></div></section>')
    if posts[1:]:
        # 表紙には新しい順に8本だけ。続きはテーマ別と記事の一覧へ（2026/12/17。44本が全部並ぶと、スマホでとても長かった）
        more = '' if ctx.preview or len(posts) <= 9 else (
            f'<p class="all wide"><a class="btn btn-ghost" href="{ctx.url("blog")}">記事をすべて見る（{len(posts)}本）</a></p>')
        nav = '' if ctx.preview else theme_nav(ctx, posts)
        out.append(post_list(ctx, posts[1:] if ctx.preview else posts[1:9], 'これまでの記事') + more)
        if nav:
            out.append(f'<section class="wide"><h2 class="label">テーマで読む</h2></section>{nav}')
    c = connect(ctx)
    if c:
        out.append(f'<div class="wide">{c}</div>')
    return '\n'.join(out)


def theme_nav(ctx, posts, current=''):
    counts = {k: sum(1 for p in posts if p['theme'] == k) for k in THEMES}
    items = ''.join(f'<li><a href="{ctx.url("theme", k)}"{" aria-current=\"page\"" if k == current else ""}>{esc(k)}'
                    f'<span class="n">{n}本</span></a></li>' for k, n in counts.items() if n)
    return f'<nav class="themes wide" aria-label="テーマで選ぶ"><ul>{items}</ul></nav>' if items else ''


def blog_main(ctx, posts):
    body = post_list(ctx, posts, '') if posts else '<section class="wide"><p>記事は準備中です。</p></section>'
    nav = '' if ctx.preview else theme_nav(ctx, posts)
    return f'<div class="pagehead wide"><h1>記事</h1></div>{nav}{body}'


def theme_main(ctx, posts, theme):
    mine = [p for p in posts if p['theme'] == theme]
    lead = f'<p class="lead">藤原亮太が「{esc(theme)}」について書いた記事です（{len(mine)}本）。</p>'
    return (f'<div class="pagehead wide"><h1>{esc(theme)}</h1>{lead}</div>{theme_nav(ctx, posts, theme)}'
            f'{post_list(ctx, mine, "")}')


def related_posts(posts, p, newer, older, n=3):
    """あわせて読みたい記事：同じテーマの新しい順。前後の記事は除く。足りなければほかのテーマの新しい記事で埋める（2026/12/17）"""
    skip = {p['slug']} | {x['slug'] for x in (newer, older) if x}
    same = [x for x in posts if x['slug'] not in skip and x['theme'] == p['theme']]
    rest = [x for x in posts if x['slug'] not in skip and x['theme'] != p['theme']]
    return (same + rest)[:n]


def post_main(ctx, p, newer, older, rel=()):
    s = ctx.site
    rows = []
    if p['draft']:
        rows.append('<li><span class="draft">公開前の下書き</span></li>')
    # ほかの場所（noteなど）で先に出した記事は、日付を2つだけ出す：初出の日と、この場所に載せた日
    # （検索に伝える公開日 datePublished は初出の日、更新日 dateModified はこの場所に載せた日。画面の日付と同じにする）
    labels = ((('date', f'初出（{p["origin"]}）'), ('updated', 'この場所に載せた日')) if p.get('origin') else
              (('date', '載せた日'), ('spoken', '話した日'), ('written', 'まとめた日'), ('updated', '直した日')))
    for key, label in labels:
        if p.get(key):
            rows.append(f'<li><span>{label}</span><span><time datetime="{p[key]}">{jdate(p[key])}</time></span></li>')
    first_key = labels[0][0]
    top = (f'<p class="meta dates-one"><time datetime="{p[first_key]}">{jdate(p[first_key])}</time>'
           f'<span aria-hidden="true">・</span><span>約{p["minutes"]}分で読めます</span></p>')
    draft_row = rows[0] if p['draft'] else ''
    date_rows = rows[1:] if p['draft'] else rows
    vol = f'<span>Vol.{int(p["vol"]):02d}</span>' if p.get('vol') else ''
    sub = f'<p class="subtitle">{ph(p["subtitle"])}</p>' if p.get('subtitle') else ''
    th = (f'<a class="theme" href="{ctx.url("theme", p["theme"])}">{esc(p["theme"])}</a>' if p['theme'] in THEMES and not ctx.preview
          else f'<span class="theme">{esc(p["theme"])}</span>')
    crumb = ('' if ctx.preview else
             f'<nav class="crumbs" aria-label="現在の場所"><a href="/">表紙</a><span aria-hidden="true">›</span>'
             f'<a href="{ctx.url("blog")}">記事</a>' + (f'<span aria-hidden="true">›</span><a href="{ctx.url("theme", p["theme"])}">{esc(p["theme"])}</a>'
                                                       if p['theme'] in THEMES else '') + '</nav>')
    head = (f'<header class="post-head">{crumb}<p class="meta">{th}{vol}</p>'
            f'<h1>{ph(p["title"])}</h1>{sub}{("<ul class=\"meta dates\">" + draft_row + "</ul>") if draft_row else ""}{top}</header>')
    dates_end = f'<section class="dates-end"><h2 class="label">この記事の日付</h2><ul class="meta dates">{"".join(date_rows)}</ul></section>'
    a = s['author']
    made = (f'この記事は、{p["origin"]}で公開した文章を、この場所に移すにあたって整え直したものです。'
            if p.get('origin') else s['made_note'])
    face = (f'<img class="avatar" src="{img(ctx, "avatar.jpg")}" alt="" width="72" height="72" loading="lazy" decoding="async">'
            if (s.get('photo') or {}).get('avatar') else '')
    author = (f'<aside class="author">{face}<div class="author-in"><h2 class="label">書いた人</h2><p class="who">{esc(a["name"])}</p>'
              f'<p>{esc(a["job"])}。{esc(a["bio"])}</p><p>{esc(made)}</p>'
              f'<p><a href="{ctx.url("about")}">藤原亮太について</a></p></div></aside>')
    links = []
    if older:
        links.append(f'<a class="prev" href="{ctx.url("post", older["slug"])}"><span class="dir">前の記事</span>{ph(older["title"])}</a>')
    if newer:
        links.append(f'<a class="next" href="{ctx.url("post", newer["slug"])}"><span class="dir">次の記事</span>{ph(newer["title"])}</a>')
    pager = f'<nav class="pager" aria-label="前後の記事">{"".join(links)}</nav>' if links else ''
    rel_html = ''
    if rel:
        items = ''.join(f'<li><a href="{ctx.url("post", x["slug"])}"><span class="t">{ph(x["title"])}</span>'
                        f'<span class="s">{esc(x["theme"])}</span></a></li>' for x in rel)
        rel_html = f'<nav class="related" aria-label="あわせて読みたい"><h2 class="label">あわせて読みたい</h2><ul>{items}</ul></nav>'
    body = p['html']
    mid = soudan_mid(ctx)
    if mid:
        hs = [(m.start(), re.sub(r'<[^>]+>', '', m.group(0))) for m in re.finditer(r'<h2[^>]*>.*?</h2>', body, re.S)]
        at = next((i for i, x in hs if 'よくある質問' in x), None)
        if at is None and any('だから、こう決めた' in x for i, x in hs):
            at = len(body)  # よくある質問が無い記事は、結び（署名があればその後ろ）のあとに置く（2027/01/02）
        if at is not None:
            body = body[:at] + mid + body[at:]
    if ctx.preview:
        body = re.sub(r'href="/blog/([a-z0-9-]+)/"', r'href="#post-\1"', body)
    return f'<article class="post wrap">{head}<div class="body">{body}</div>{STAR}{dates_end}{author}{connect(ctx)}{rel_html}{pager}</article>'


def page_main(ctx, pg, posts=()):
    fig = ''
    if pg.get('slug') == 'about' and (ctx.site.get('photo') or {}).get('portrait'):
        fig = f'<figure class="portrait">{picture(ctx, "portrait", "藤原亮太", 720, 960, first=True)}</figure>'
    start = start_list(ctx, list(posts)) if pg.get('slug') == 'about' and posts else ''
    return f'<article class="page wrap"><h1>{ph(pg["title"])}</h1>{fig}<div class="body">{pg["html"]}</div></article>{start}'


CSP = ("default-src 'none'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
       "img-src 'self' data:; base-uri 'self'; form-action 'none'")
# アクセス解析（GA4）を入れるときだけ、Googleの計測に要る行き先を足す。ページの中に直接書くプログラムは今もゼロ（2026/12/17）
GA_HOSTS = ('https://www.googletagmanager.com', 'https://*.google-analytics.com', 'https://*.analytics.google.com')


VIDEO_HOST = 'https://www.youtube-nocookie.com'


def has_video(site):
    return bool(((site.get('connect') or {}).get('video') or {}).get('id'))


def csp(site):
    # 動画を置くときだけ、YouTubeの再生画面（履歴を残さない住所）を枠の中に読み込めるようにする（2026/12/26）
    frame = f"; frame-src {VIDEO_HOST}" if has_video(site) else ''
    if not site.get('ga4'):
        return CSP + frame
    g = ' '.join(GA_HOSTS)
    return (CSP.replace("img-src 'self' data:", f"img-src 'self' data: {g}")
            + f"; script-src 'self' https://www.googletagmanager.com; connect-src {g}{frame}")



def ga_tags(site):
    gid = site.get('ga4')
    if not gid:
        return ''
    return (f'<script async src="https://www.googletagmanager.com/gtag/js?id={esc(gid)}"></script>\n'
            '<script src="/assets/ga.js"></script>\n')


def x_handle(site):
    """X（旧Twitter）のアカウント名（@つき）。same_as の x.com の住所から取る。"""
    for u in site.get('same_as', []):
        m = re.match(r'https://(?:x|twitter)\.com/([A-Za-z0-9_]+)/?$', u)
        if m:
            return '@' + m.group(1)
    return ''


def layout(ctx, *, title, desc, path, main, current='', jsonld=(), og_type='website', og='', noindex=False, og_alt='', article=None):
    s = ctx.site
    base = s['base_url'].rstrip('/')
    ogv = ''
    if og and ctx.out and (ctx.out / 'assets' / 'og' / f'{og}.png').exists():
        ogv = '?v=' + ver(ctx.out / 'assets' / 'og' / f'{og}.png')
    card = (f'<meta property="og:image" content="{base}/assets/og/{og}.png{ogv}">\n<meta property="og:image:width" content="1200">\n'
            f'<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="{esc(og_alt or title)}">\n'
            f'<meta name="twitter:card" content="summary_large_image">'
            if og else '<meta name="twitter:card" content="summary">')
    # Xで共有されたときに、書いた人のアカウントを出す（2026/12/20）
    xh = x_handle(s)
    if xh:
        card += f'\n<meta name="twitter:creator" content="{esc(xh)}">'
    # 記事の公開日・更新日・テーマ・書いた人を、SNSと検索に伝える（2026/12/20）
    if article:
        card += (f'\n<meta property="article:published_time" content="{article["published"]}T00:00:00+09:00">'
                 f'\n<meta property="article:modified_time" content="{article["modified"]}T00:00:00+09:00">'
                 f'\n<meta property="article:section" content="{esc(article["section"])}">'
                 f'\n<meta property="article:author" content="{base}/about/">')
    me = ''.join(f'<link rel="me" href="{esc(u)}">\n' for u in s['same_as'])
    ld = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in jsonld)
    # site.json の "noindex": true のあいだは、全ページが検索に載らない。「ページが見つかりません」のページは、いつも載せない
    # 検索に載せるページは、検索結果やDiscoverで大きな画像と長めの抜粋を出してよいと伝える（2026/12/20）
    noidx = ('<meta name="robots" content="noindex,follow">\n' if (s.get('noindex') or noindex)
             else '<meta name="robots" content="max-image-preview:large,max-snippet:-1">\n')
    return f'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#FAFBFF">
<meta http-equiv="Content-Security-Policy" content="{csp(s) if not ctx.preview else CSP}">
{"" if ctx.preview or s.get("noindex") or noindex else ga_tags(s)}<meta name="referrer" content="strict-origin-when-cross-origin">
{noidx}<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="author" content="{esc(s['author']['name'])}">
<link rel="canonical" href="{base}{path}">
<meta property="og:site_name" content="{esc(s.get('site_name') or s['title'])}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{base}{path}">
<meta property="og:locale" content="ja_JP">
{card}
{me}<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="alternate" type="application/atom+xml" title="{esc(s['title'])}" href="/feed.xml">
{FONTS}
<link rel="stylesheet" href="/assets/site.css?v={ctx.css_v}">
{ld}</head>
<body>
{header(ctx, current)}
<main id="main">
{main}
</main>
{footer(ctx)}
</body>
</html>
'''


def person_ld(s):
    base = s['base_url'].rstrip('/')
    who = {'@context': 'https://schema.org', '@type': 'Person', '@id': f'{base}/#person',
           'name': s['author']['name'], 'alternateName': [s['author']['kana'], s['author']['name'].replace(' ', '')] + list(s['author'].get('alt_names') or []), 'jobTitle': '代表取締役',
           'workLocation': {'@type': 'Place', 'name': '大阪'},
           'worksFor': {'@type': 'Organization', 'name': s['company']['name'], 'url': s['company']['url']},
           'description': f"{s['author']['job']}。{s['author']['bio']}",
           'url': f'{base}/', 'sameAs': s['same_as']}
    # 何に詳しい人かを、検索とAIに伝える（2026/12/19）
    if s.get('knows_about'):
        who['knowsAbout'] = s['knows_about']
    c = s['company']
    who['worksFor'] = {'@type': 'Organization', '@id': f"{c['url'].rstrip('/')}/#organization", 'name': c['name'], 'url': c['url']}
    if c.get('logo'):
        who['worksFor']['logo'] = c['logo']
    if c.get('same_as'):
        who['worksFor']['sameAs'] = c['same_as']
    if (s.get('photo') or {}).get('portrait'):
        who['image'] = {'@type': 'ImageObject', 'url': f'{base}/assets/img/portrait.jpg', 'width': 720, 'height': 960}
    # プロフィールのページを、この人の説明のページとして結ぶ（2026/12/20）
    who['mainEntityOfPage'] = f'{base}/about/'
    who['knowsLanguage'] = 'ja'
    # 第三者が書いた取材記事を、この人についての記事として結ぶ（site.json の "interviews"。2026/12/26）
    if s.get('interviews'):
        who['subjectOf'] = [{'@type': 'Article', 'headline': x['name'], 'url': x['url'],
                             'publisher': {'@type': 'Organization', 'name': x['publisher']},
                             **({'datePublished': x['date']} if x.get('date') else {})} for x in s['interviews']]
    return who


def load(src, with_drafts):
    posts = []
    for f in sorted((src / 'content' / 'posts').glob('*.md')):
        meta, body = read_doc(f)
        if meta['draft'] and not with_drafts:
            continue
        if not meta['draft'] and not meta.get('date'):
            raise SystemExit(f'公開する記事に date（載せた日）がありません: {f.name}')
        if not meta['draft'] and meta.get('origin') and not (meta.get('updated') and meta['updated'] >= meta['date']):
            raise SystemExit(f'ほかの場所で先に出した記事には、date（初出の日）と updated（この場所に載せた日）が要ります: {f.name}')
        meta['md'] = body
        meta['html'] = to_html(body)
        meta['minutes'] = max(1, math.ceil(plain_len(meta['html']) / 500))
        posts.append(meta)
    posts.sort(key=lambda p: (p.get('date') or '9999-12-31', int(p.get('vol') or 0)), reverse=True)
    pages = {}
    for f in sorted((src / 'content' / 'pages').glob('*.md')):
        meta, body = read_doc(f)
        meta['md'] = body
        meta['html'] = to_html(body)
        pages[meta['slug']] = meta
    return posts, pages


def touch_icon(mark, dest, size=180):
    """ブラウザ・検索・ホーム画面に出る印（会社のロゴのS）。地は光白。2026/12/31"""
    from PIL import Image
    m = Image.open(mark).convert('RGBA')
    im = Image.new('RGBA', m.size, '#FAFBFF')
    im.alpha_composite(m)
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.convert('RGB').resize((size, size), Image.LANCZOS).save(dest)


def favicon_svg(png):
    import base64
    data = base64.b64encode(png.read_bytes()).decode('ascii')
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">'
            f'<image width="180" height="180" href="data:image/png;base64,{data}"/></svg>')


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')


def build_site(src, out, site):
    ctx = Ctx(site, False, src, out)
    posts, pages = load(src, with_drafts=False)
    base = site['base_url'].rstrip('/')
    who = person_ld(site)
    # 検索結果に出るサイトの名前（Googleは表紙の WebSite の name を見る）。短い名前を name に、ほかの呼び方を alternateName に（2026/12/27）
    web = {'@context': 'https://schema.org', '@type': 'WebSite', '@id': f'{base}/#website', 'name': site.get('site_name') or site['title'],
           **({'alternateName': site['site_alt']} if site.get('site_alt') else {}), 'url': f'{base}/',
           'description': site['description'], 'inLanguage': 'ja', 'author': {'@id': who['@id']}, 'publisher': {'@id': who['@id']}}
    if out.exists():
        shutil.rmtree(out)
    face = src / 'assets' / 'img' / 'avatar.jpg'
    face = face if face.exists() and (site.get('photo') or {}).get('avatar') else None
    og_site = 'site' if make_og(out / 'assets' / 'og' / 'site.png', site, ''.join(site['question']), face=face) else ''
    write(out / 'index.html', layout(ctx, title=site.get('home_title') or site['title'], desc=site.get('home_description') or site['description'], path='/',
                                     main=home_main(ctx, posts), jsonld=(who, web), og=og_site))
    # 記事の一覧にも構造化データを出す（どの記事が、いつ出たものかを、検索やAIが読み取れるように）
    blog_ld = {'@context': 'https://schema.org', '@type': 'Blog', '@id': f'{base}/blog/#blog',
               'name': f'記事｜{site["title"]}', 'description': site['description'], 'url': f'{base}/blog/', 'inLanguage': 'ja',
               'author': {'@id': who['@id'], '@type': 'Person', 'name': site['author']['name'], 'url': f'{base}/about/'},
               'publisher': {'@id': who['@id']}, 'isPartOf': {'@type': 'WebSite', 'name': site.get('site_name') or site['title'], 'url': f'{base}/'},
               'blogPost': [{'@type': 'BlogPosting', 'headline': p['title'], 'url': f'{base}/blog/{p["slug"]}/',
                             'datePublished': p['date'], 'dateModified': p.get('updated') or p['date']} for p in posts]}
    blog_crumb = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': site['name'], 'item': f'{base}/'},
        {'@type': 'ListItem', 'position': 2, 'name': '記事', 'item': f'{base}/blog/'}]}
    # 記事の一覧の説明文は、表紙と同じ文にしない（検索で同じ説明が2ページに並ばないように。2026/12/20）
    blog_desc = (f'スパークルキャリア代表・藤原亮太が書いた記事の一覧です（{len(posts)}本）。テーマは'
                 + '・'.join(k for k in THEMES if any(p['theme'] == k for p in posts)) + '。')
    blog_ld['description'] = blog_desc
    write(out / 'blog' / 'index.html', layout(ctx, title=f'記事｜{site["title"]}', desc=blog_desc, path='/blog/',
                                              main=blog_main(ctx, posts), current='blog', jsonld=(blog_ld, blog_crumb), og=og_site))
    for theme, tslug in THEMES.items():
        mine = [p for p in posts if p['theme'] == theme]
        if not mine:
            continue
        tpath = f'/blog/theme/{tslug}/'
        tdesc = f'大阪の介護専門の転職エージェント、スパークルキャリアの代表・藤原亮太が「{theme}」について書いた記事の一覧です（{len(mine)}本）。' + THEME_DESC.get(theme, '')
        t_ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': f'{theme}｜{site["title"]}',
                'url': f'{base}{tpath}', 'inLanguage': 'ja', 'description': tdesc, 'about': theme,
                'author': {'@id': who['@id']}, 'isPartOf': {'@type': 'WebSite', 'name': site.get('site_name') or site['title'], 'url': f'{base}/'},
                'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(mine), 'itemListElement': [
                    {'@type': 'ListItem', 'position': i + 1, 'url': f'{base}/blog/{p["slug"]}/', 'name': p['title']}
                    for i, p in enumerate(mine)]}}
        t_crumb = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': site['name'], 'item': f'{base}/'},
            {'@type': 'ListItem', 'position': 2, 'name': '記事', 'item': f'{base}/blog/'},
            {'@type': 'ListItem', 'position': 3, 'name': theme, 'item': f'{base}{tpath}'}]}
        write(out / 'blog' / 'theme' / tslug / 'index.html',
              layout(ctx, title=f'{theme}｜{site["title"]}', desc=tdesc, path=tpath, main=theme_main(ctx, posts, theme),
                     current='blog', jsonld=(t_ld, t_crumb), og=og_site))
    for i, p in enumerate(posts):
        newer = posts[i - 1] if i > 0 else None
        older = posts[i + 1] if i + 1 < len(posts) else None
        path = f'/blog/{p["slug"]}/'
        foot = '　'.join(x for x in (f'Vol.{int(p["vol"]):02d}' if p.get('vol') else '', p['theme']) if x)
        og = p['slug'] if make_og(out / 'assets' / 'og' / f'{p["slug"]}.png', site, p['title'], p.get('subtitle', ''), foot, face=face) else og_site
        ld = {'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': p['title'],
              'description': p['excerpt'], 'datePublished': p['date'], 'dateModified': p.get('updated') or p['date'],
              'inLanguage': 'ja', 'url': f'{base}{path}', 'mainEntityOfPage': f'{base}{path}',
              'author': {'@id': who['@id'], '@type': 'Person', 'name': site['author']['name'], 'url': f'{base}/about/'},
              'publisher': {'@id': who['@id']}, 'isPartOf': {'@type': 'WebSite', 'name': site.get('site_name') or site['title'], 'url': f'{base}/'},
              'articleSection': p['theme'], 'wordCount': plain_len(p['html']),
              'timeRequired': f'PT{p["minutes"]}M', 'isAccessibleForFree': True}
        if p.get('subtitle'):
            ld['alternativeHeadline'] = p['subtitle']
        ld['author']['sameAs'] = site['same_as']
        if og:
            ld['image'] = {'@type': 'ImageObject', 'url': f'{base}/assets/og/{og}.png', 'width': 1200, 'height': 630}
        crumb = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': site['name'], 'item': f'{base}/'},
            {'@type': 'ListItem', 'position': 2, 'name': '記事', 'item': f'{base}/blog/'},
            {'@type': 'ListItem', 'position': 3, 'name': p['title'], 'item': f'{base}{path}'}]}
        lds = [ld, crumb]
        faq = faq_items(p['md'])
        if faq:
            lds.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': 'ja', 'url': f'{base}{path}',
                        'mainEntity': [{'@type': 'Question', 'name': q,
                                        'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]})
        write(out / 'blog' / p['slug'] / 'index.html',
              layout(ctx, title=f'{p["title"]}｜{site["title"]}', desc=p['excerpt'], path=path,
                     main=post_main(ctx, p, newer, older, related_posts(posts, p, newer, older)), current='blog', jsonld=tuple(lds), og_type='article', og=og,
                     article={'published': p['date'], 'modified': p.get('updated') or p['date'], 'section': p['theme']}))
    if 'about' in pages and not pages['about']['draft']:
        pg = pages['about']
        prof = {'@context': 'https://schema.org', '@type': 'ProfilePage', 'url': f'{base}/about/', 'inLanguage': 'ja',
                'isPartOf': {'@id': f'{base}/#website'},
                'mainEntity': {k: v for k, v in who.items() if k not in ('@context', 'mainEntityOfPage')}}
        about_crumb = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': site['name'], 'item': f'{base}/'},
            {'@type': 'ListItem', 'position': 2, 'name': pg['title'], 'item': f'{base}/about/'}]}
        about_lds = [prof, about_crumb]
        if pg.get('updated'):
            # Googleのプロフィールページの決まりは「日付＋時刻＋時差」。日付だけだと Search Console に
            # 「dateModified の日時値が無効」と出る（2026/12/27）。日付だけのときは日本時間の0時を足す
            upd = str(pg['updated']).strip()
            prof['dateModified'] = f'{upd}T00:00:00+09:00' if re.fullmatch(r'\d{4}-\d{2}-\d{2}', upd) else upd
        if faq_items(pg['md']):
            about_lds.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': 'ja', 'url': f'{base}/about/',
                              'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}}
                                             for q, a in faq_items(pg['md'])]})
        write(out / 'about' / 'index.html', layout(ctx, title=f'{pg["title"]}｜{site["role"]}', desc=pg['excerpt'],
                                                   path='/about/', main=page_main(ctx, pg, posts), current='about', jsonld=tuple(about_lds),
                                                   og_type='profile', og=og_site))
    write(out / '404.html', layout(ctx, title=f'ページが見つかりません｜{site["title"]}', desc=site['description'], path='/404.html', noindex=True,
                                   main='<div class="pagehead wrap"><h1>ページが見つかりません</h1></div>'
                                        '<div class="wrap"><p>住所が変わったか、まだ無いページです。</p>'
                                        '<p><a href="/blog/">記事の一覧を見る</a>　<a href="/">表紙へ戻る</a></p></div>'))
    (out / 'assets').mkdir(parents=True, exist_ok=True)
    shutil.copy(src / 'assets' / 'site.css', out / 'assets' / 'site.css')
    if site.get('ga4'):
        write(out / 'assets' / 'ga.js', "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}"
              f"gtag('js',new Date());gtag('config','{site['ga4']}');\n"
              # 公式HPへのクリックを数える（キャリア相談・法人の方へ・そのほか）。2026/12/20
              "document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;"
              "var u;try{u=new URL(a.href)}catch(_){return}if(u.hostname!=='www.sparkle-career.co.jp')return;"
              "var n=u.pathname.indexOf('/contact/')===0?'hasshin_soudan_click':(u.pathname.indexOf('/for-companies/')===0?'hasshin_houjin_click':'hasshin_hp_click');"
              "gtag('event',n,{link_url:a.href,link_text:(a.textContent||'').trim().slice(0,40),from_page:location.pathname,transport_type:'beacon'})});\n")
    if (src / 'assets' / 'img').exists():
        shutil.copytree(src / 'assets' / 'img', out / 'assets' / 'img', dirs_exist_ok=True)
    touch_icon(src / 'assets' / 'img' / 'mark.png', out / 'assets' / 'apple-touch-icon.png')
    write(out / 'assets' / 'favicon.svg', favicon_svg(out / 'assets' / 'apple-touch-icon.png'))
    # /favicon.ico を見に来る古い仕組みのために、同じ印を置く（16・32・48。2026/12/20）
    from PIL import Image
    Image.open(out / 'assets' / 'apple-touch-icon.png').save(out / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(timespec='seconds')
    entries = []
    for p in posts:
        u = f'{base}/blog/{p["slug"]}/'
        entries.append(f'<entry><title>{esc(p["title"])}</title><link href="{u}"/><id>{u}</id>'
                       f'<published>{p["date"]}T00:00:00+09:00</published>'
                       f'<updated>{(p.get("updated") or p["date"])}T00:00:00+09:00</updated>'
                       f'<summary>{esc(p["excerpt"])}</summary><content type="html">{esc(p["html"])}</content></entry>')
    write(out / 'feed.xml', f'<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ja">'
                            f'<title>{esc(site["title"])}</title><link href="{base}/"/><link rel="self" href="{base}/feed.xml"/>'
                            f'<id>{base}/</id><updated>{now}</updated><author><name>{esc(site["author"]["name"])}</name></author>'
                            f'{"".join(entries)}</feed>\n')
    urls = [f'{base}/', f'{base}/blog/'] + [f'{base}/blog/theme/{v}/' for k, v in THEMES.items() if any(p['theme'] == k for p in posts)] \
        + [f'{base}/blog/{p["slug"]}/' for p in posts]
    if (out / 'about' / 'index.html').exists():
        urls.append(f'{base}/about/')
    last = {f'{base}/blog/{p["slug"]}/': (p.get('updated') or p['date']) for p in posts}
    if pages.get('about', {}).get('updated'):
        last[f'{base}/about/'] = pages['about']['updated']
    # 表紙・一覧・テーマ別の一覧にも、いちばん新しい記事の日付を「最後に変わった日」として付ける（2026/12/20）
    if posts:
        newest = max(last.values())
        last[f'{base}/'] = last[f'{base}/blog/'] = newest
        for k, v in THEMES.items():
            mine = [(p.get('updated') or p['date']) for p in posts if p['theme'] == k]
            if mine:
                last[f'{base}/blog/theme/{v}/'] = max(mine)
    # 置き場に一緒に入れる元の文章（/src/）は、検索が見に来ないようにする
    robots = ['User-agent: *', 'Allow: /', 'Disallow: /src/']
    if site.get('noindex'):
        # 検索に載らない設定のあいだは、サイトマップとAI向けの目次を出さない（切り替えたら自動で出る）
        write(out / 'robots.txt', '\n'.join(robots) + '\n')
    else:
        write(out / 'sitemap.xml', '<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                                   + ''.join(f'<url><loc>{u}</loc>' + (f'<lastmod>{last[u]}</lastmod>' if u in last else '') + '</url>'
                                             for u in urls) + '</urlset>\n')
        write(out / 'robots.txt', '\n'.join(robots + [f'Sitemap: {base}/sitemap.xml']) + '\n')
        # llms.txt の形（題名・引用の要約・本文・節ごとのリンク）にそろえる。誰が書いた場所かを先に書く（2026/12/20）
        a = site['author']
        lines = [f'# {site["title"]}', '', f'> {site["description"]}', '',
                 f'書いた人：{a["name"]}（{a["kana"]}）。{a["job"]}。{a["bio"]}',
                 f'企業理念：{site["rinen"]}' if site.get('rinen') else '',
                 ('詳しいこと：' + '、'.join(site['knows_about'])) if site.get('knows_about') else '',
                 site['made_note'], '',
                 '## この場所について', f'- [藤原亮太について]({base}/about/): {pages["about"]["excerpt"]}' if 'about' in pages else f'- [藤原亮太について]({base}/about/)',
                 f'- [記事の一覧]({base}/blog/): {len(posts)}本', f'- [全文（AI向け）]({base}/llms-full.txt): すべての記事の本文',
                 ]
        st = site.get('start') or {}
        by = {p['slug']: p for p in posts}
        if st.get('posts'):
            lines += ['', f'## {st.get("label", "はじめての方へ")}']
            lines += [f'- [{by[s]["title"]}]({base}/blog/{s}/): {by[s]["excerpt"]}' for s in st['posts'] if s in by]
        lines += ['', '## テーマ']
        lines += [f'- [{k}]({base}/blog/theme/{v}/): {sum(1 for p in posts if p["theme"] == k)}本'
                  for k, v in THEMES.items() if any(p['theme'] == k for p in posts)]
        lines += ['', '## 記事']
        lines += [f'- [{p["title"]}]({base}/blog/{p["slug"]}/): {p["excerpt"]}（{p["theme"]}・{p["date"]}）' for p in posts]
        c = site['company']
        lines += ['', '## スパークルキャリア', f'- [公式HP]({c["url"]}): 大阪を拠点にする介護専門の転職エージェント',
                  f'- [代表メッセージ]({c["message"]})', f'- [キャリア相談]({c["contact"]})', f'- [法人の方へ]({c["for_companies"]})']
        lines = [x for i, x in enumerate(lines) if x or (i and lines[i - 1])]
        write(out / 'llms.txt', '\n'.join(lines) + '\n')
        full = [f'# {site["title"]}', '', f'> {site["description"]}', '',
                f'書いた人：{a["name"]}（{a["kana"]}）。{a["job"]}。{a["bio"]}', site['made_note'], '']
        for p in posts:
            full += [f'## {p["title"]}' + (f'｜{p["subtitle"]}' if p.get('subtitle') else ''),
                     (f'初出（{p["origin"]}）: {p["date"]}　この場所に載せた日: {p["updated"]}' if p.get('origin')
                      else f'載せた日: {p["date"]}') + f'　住所: {base}/blog/{p["slug"]}/', '', p['md'].replace('\n## ', '\n### '), '']
        write(out / 'llms-full.txt', '\n'.join(full) + '\n')
    write(out / '.nojekyll', '')
    if site.get('custom_domain'):
        write(out / 'CNAME', site['custom_domain'] + '\n')
    # IndexNow（Bingなどに新しい記事を知らせる仕組み）の確認用ファイル。中身は公開してよい確認用の文字列（2026/12/17）
    if site.get('indexnow_key') and not site.get('noindex'):
        write(out / f"{site['indexnow_key']}.txt", site['indexnow_key'])
    hosts = guard(out)
    print('外へ出るリンク先・読み込み先:', '、'.join(hosts))
    return len(posts)


def build_preview(src, dest, site):
    ctx = Ctx(site, True, src)
    posts, pages = load(src, with_drafts=True)
    views = [('top', home_main(ctx, posts)), ('blog', blog_main(ctx, posts))]
    for i, p in enumerate(posts):
        newer = posts[i - 1] if i > 0 else None
        older = posts[i + 1] if i + 1 < len(posts) else None
        views.append((f'post-{p["slug"]}', post_main(ctx, p, newer, older, related_posts(posts, p, newer, older))))
    if 'about' in pages:
        views.append(('about', page_main(ctx, pages['about'])))
    css = (src / 'assets' / 'site.css').read_text(encoding='utf-8')
    secs = '\n'.join(f'<div data-view="{vid}"{"" if vid == "top" else " hidden"}>\n{h}\n</div>' for vid, h in views)
    doc = f'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>藤原亮太の発信サイト（公開前の下書き）</title>
<meta name="claude:search" content="藤原亮太（スパークルキャリア代表）の発信サイトの、公開前の下書き。表紙、記事の一覧、記事3本、プロフィールを上の案内から切り替えて読める。緑と金の光が差す明るい地に明朝体、表紙は並木道の写真に縦書きの見出しを重ねた読み物のページ。代表ブログ・個人ブログの下書き。">
<meta name="robots" content="noindex">
{PREVIEW_FONTS}
<style>
{css}
</style>
</head>
<body>
<div class="draftbar">公開前の下書きです。まだどこにも載せていません。</div>
{header(ctx)}
<main id="main">
{secs}
</main>
{footer(ctx)}
<script>
(function(){{
  var views=[].slice.call(document.querySelectorAll('[data-view]'));
  var navs=[].slice.call(document.querySelectorAll('[data-nav]'));
  function show(){{
    var id=(location.hash||'#top').slice(1), hit=null;
    views.forEach(function(v){{ if(v.getAttribute('data-view')===id) hit=v; }});
    if(!hit){{ id='top'; hit=views[0]; }}
    views.forEach(function(v){{ v.hidden=(v!==hit); }});
    var kind=id==='about'?'about':(id==='blog'||id.indexOf('post-')===0)?'blog':'';
    navs.forEach(function(a){{ if(a.getAttribute('data-nav')===kind) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); }});
    window.scrollTo(0,0);
  }}
  window.addEventListener('hashchange',show);
  show();
}})();
</script>
</body>
</html>
'''
    write(dest, doc)
    return len(posts)


def main():
    args = sys.argv[1:]
    if len(args) < 2:
        raise SystemExit(__doc__)
    src, out = pathlib.Path(args[0]), pathlib.Path(args[1])
    site = json.loads((src / 'site.json').read_text(encoding='utf-8'))
    KEEP[:] = site.get('keep_together', [])
    n = build_site(src, out, site)
    print(f'本番用: 記事 {n} 本 → {out}')
    if '--preview' in args:
        dest = pathlib.Path(args[args.index('--preview') + 1])
        m = build_preview(src, dest, site)
        print(f'確認用: 記事 {m} 本（下書きを含む） → {dest}')


if __name__ == '__main__':
    main()
