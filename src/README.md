# 藤原亮太の発信サイト（しくみ）

- 記事は `content/posts/` に1本1ファイル（.md）。先頭の `---` の中に、題名・テーマ・日付を書く
- `draft: true` の記事は本番には出ない。載せるときは `draft: false` にして `date`（載せた日）を入れる
- 組み立て：`python3 tools/build.py . 出力先 --preview 確認用.html`（必要なもの：`pip install markdown budoux`）
- 出力先の中身を、GitHubの置き場所（ryota-fujihara.github.io）の一番上に置くと公開される
- サイトの名前・住所・案内の文は `site.json`、見た目は `assets/site.css`

## 載せるまでの流れ
1. 亮太さんが話す
2. Claudeが記事にして、事実・言葉・書かないことを点検する
3. チャットで下書きを見せる
4. 亮太さんの「はい」
5. ClaudeがGitHubに載せ、実際のページを開いて確かめて報告する

下書きは、GitHubの置き場所には入れない（置き場所は公開のため）。

## 置き場（ryota-fujihara.github.io）の形
- 一番上：組み立てた出力（index.html、blog/、about/、assets/ など）
- `src/`：この一式。載せた記事だけを入れる（下書きは入れない）
- `karte/`：きらめきカルテ（試作）。発信サイトの組み立てでは触らない
- 載せるとき：出力を一時の場所に作る → 置き場の一番上の古い出力を入れ替える → `src/` を入れ替える。`karte/` と `.git` は残す
- 置き場は公開で、変更の履歴も残る。人が出てくる場面は、載せる前に決める

## 検索に載せる・載せない
- `site.json` の `"noindex": true` のあいだは、検索に載らない（サイトマップとAI向けの目次も出さない）
- 住所を会社のドメインに切り替えるときに、`base_url` と `custom_domain` を入れ、`noindex` を外して組み立て直す
