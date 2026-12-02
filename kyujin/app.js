/* 求人サイトの試作（デモ）。入力した内容はどこにも送りません。 */
(function () {
  'use strict';

  var D = window.DEMO;
  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var bbAsk = document.getElementById('bb-ask');
  var FAV_KEY = 'kyujin-demo-fav';
  var WD = ['日', '月', '火', '水', '木', '金', '土'];

  /* 画面の項目が、Twentyのどの欄から来るか（「データの出どころを表示」で見える） */
  var SRC = {
    verify: 'Twenty: lastVerifiedAt（確認日）＋新しい欄（案）: 何で確認したか',
    vis: 'Twenty: webPublishPermission',
    title: 'Twenty: publishedTitle',
    sub: 'Twenty: publishedSubtitle',
    pay: 'Twenty: annualIncomeMinimum/Maximum（なければ salaryMinimum）',
    meta: 'Twenty: occupation・employmentType・serviceName・prefecture・city',
    points: 'Twenty: jobFeatures から3つ（案）',
    org: 'Twenty: 法人・施設のつながり',
    owner: 'Twenty: recruiterOwner',
    summary: 'Twenty: jobOpportunityPrPoint',
    background: 'Twenty: recruitmentBackground',
    scope: 'Twenty: jobDescription',
    holidays: 'Twenty: holidays / annualHolidays',
    overtime: 'Twenty: overtime',
    values: 'Twenty: companyPrPoint',
    atmosphere: '新しい欄（案）: 雰囲気',
    hardParts: '新しい欄（案）: 大変なところ（法人の確認つき）',
    relationships: '新しい欄（案）: 人間関係',
    staffing: '新しい欄（案）: 職員体制',
    ehr: '新しい欄（案）: 電子カルテ',
    careLevel: '新しい欄（案）: 平均要介護度',
    interview: '新しい欄（案）: 施設の責任者に聞きました（取材）',
    caComment: '新しい欄（案）: 担当コメント',
    contract: 'Twenty: employmentType',
    salaryDescription: 'Twenty: salaryDescription',
    workingHours: 'Twenty: workingHours',
    termsHolidays: 'Twenty: holidays',
    dutiesInitial: 'Twenty: jobDescription（雇い入れ直後）',
    dutiesScope: '新しい欄（法令）: 業務の変更の範囲',
    placeInitial: 'Twenty: 施設の所在地',
    placeScope: '新しい欄（法令）: 就業場所の変更の範囲',
    trialPeriod: 'Twenty: trialPeriod / trialPeriodConditions',
    renewalCap: '新しい欄（法令）: 有期契約の更新上限',
    smokingMeasure: '新しい欄（法令）: 受動喫煙を防ぐ措置',
    insurance: 'Twenty: insuranceBenefits',
    qualifications: 'Twenty: applicationQualifications（年齢・性別は書かない）',
    voices: '新しい欄（案）: 入社した方の声（本人の同意つき）',
    visits: '新しい欄（案）: 訪問の記録',
    faq: '新しい欄（案）: よくある質問'
  };

  var FORMS = {
    ask: {
      title: '担当に聞いてみる（無料・登録不要）',
      lead: '聞きたいことを、1つだけ書いてください。担当から1営業日以内にご連絡します。',
      button: '送る',
      fields: [
        { name: 'name', label: 'お名前（ニックネームでも大丈夫です）', required: true },
        { name: 'contact', label: 'ご連絡先（電話またはメール）', required: true },
        { name: 'question', label: '聞きたいこと（1つだけ）', type: 'textarea', required: true, help: '例：夜勤はありますか？　見学はできますか？' }
      ]
    },
    consult: {
      title: 'キャリア相談（無料）',
      lead: '転職するか決めていない段階でも、相談できます。',
      button: '予約を申し込む',
      fields: [
        { name: 'name', label: 'お名前', required: true },
        { name: 'contact', label: 'ご連絡先（電話またはメール）', required: true },
        { name: 'current', label: '今の勤め先（法人名）', required: false, help: '非公開求人の法人名をお伝えする前に、伺っています。' },
        { name: 'memo', label: '相談したいこと', type: 'textarea', required: false }
      ]
    },
    scout: {
      title: 'スカウト登録（4項目）',
      lead: '載せていない求人や、求人票になる前の相談をお届けします。',
      button: '登録する',
      fields: [
        { name: 'name', label: 'お名前', required: true },
        { name: 'contact', label: 'ご連絡先（電話またはメール）', required: true },
        { name: 'position', label: '今の役職', type: 'select', required: true, options: ['施設長・管理者', '本部・管理職', '主任・リーダー', 'サービス提供責任者', '生活相談員', 'ケアマネジャー', '看護職', 'そのほか'] },
        { name: 'pref', label: 'お住まいの府県', type: 'select', required: true, options: ['大阪府', '兵庫県', '京都府', '奈良県', '滋賀県', '和歌山県', 'そのほか'] }
      ]
    },
    company: {
      title: '採用のご相談（事業者の方）',
      lead: '求人の書き方から、ご一緒します。',
      button: '相談を申し込む',
      fields: [
        { name: 'org', label: '法人名', required: true },
        { name: 'person', label: 'ご担当者名', required: true },
        { name: 'contact', label: 'ご連絡先（電話またはメール）', required: true },
        { name: 'memo', label: 'ご相談の内容', type: 'textarea', required: false }
      ]
    }
  };
  var TYPE_LABEL = { ask: '担当に聞いてみる', consult: 'キャリア相談', scout: 'スカウト登録', company: '採用のご相談' };

  /* ---------- 小さな道具 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function fmtDate(iso) { if (!iso) return ''; var p = iso.split('-'); return p[0] + '/' + p[1] + '/' + p[2]; }
  function byKey(list, key) { for (var i = 0; i < list.length; i++) { if (list[i].key === key) return list[i]; } return null; }
  function roleLabel(k) { var r = byKey(D.roles, k); return r ? r.label : ''; }
  function areaLabel(k) { var a = byKey(D.areas, k); return a ? a.label : ''; }
  function findJob(id) { for (var i = 0; i < D.jobs.length; i++) { if (D.jobs[i].id === id) return D.jobs[i]; } return null; }
  function li(x) { return '<li>' + esc(x) + '</li>'; }
  function ul(list) { return list && list.length ? '<ul>' + list.map(li).join('') + '</ul>' : ''; }
  function para(s) { return s ? '<p>' + esc(s) + '</p>' : ''; }
  function srcAttr(s) { return s ? ' data-src="' + esc(s) + '"' : ''; }
  function query(o) {
    var parts = [];
    Object.keys(o).forEach(function (k) { if (o[k]) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(o[k])); });
    return parts.length ? '?' + parts.join('&') : '';
  }

  function store(kind) { try { return kind === 'session' ? window.sessionStorage : window.localStorage; } catch (e) { return null; } }
  function getItem(kind, key) { try { var s = store(kind); return s ? s.getItem(key) : null; } catch (e) { return null; } }
  function setItem(kind, key, val) { try { var s = store(kind); if (s) s.setItem(key, val); } catch (e) { /* 保存できない環境では何もしない */ } }
  function favs() { try { var f = JSON.parse(getItem('local', FAV_KEY) || '[]'); return Array.isArray(f) ? f : []; } catch (e) { return []; } }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    var f = favs(); var i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    setItem('local', FAV_KEY, JSON.stringify(f));
    return i < 0;
  }

  function payText(j) {
    if (j.annualIncomeMinimum) {
      return j.annualIncomeMaximum ? '年収' + j.annualIncomeMinimum + '万〜' + j.annualIncomeMaximum + '万円' : '年収' + j.annualIncomeMinimum + '万円〜';
    }
    if (j.salaryMinimum) {
      var t = j.salaryType || '月給';
      return j.salaryMaximum ? t + j.salaryMinimum + '万〜' + j.salaryMaximum + '万円' : t + j.salaryMinimum + '万円〜';
    }
    return '給与は、キャリア相談でお伝えします';
  }
  function payNote(j) {
    return j.annualIncomeMinimum ? '年収は、法人から提示された金額です' : '年収は法人から提示がないため、月給で載せています';
  }
  function sortedJobs(list) {
    return list.slice().sort(function (a, b) {
      var av = a.lastVerifiedAt || '', bv = b.lastVerifiedAt || '';
      return av < bv ? 1 : av > bv ? -1 : 0;
    });
  }
  function options(list, sel, allLabel) {
    return '<option value="">' + esc(allLabel) + '</option>' + list.map(function (o) {
      return '<option value="' + esc(o.key) + '"' + (o.key === sel ? ' selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('');
  }
  function crumbs(items) {
    return '<p class="crumbs">' + items.map(function (it) {
      return it[0] ? '<a href="' + esc(it[0]) + '">' + esc(it[1]) + '</a>' : esc(it[1]);
    }).join(' ／ ') + '</p>';
  }
  function receiptNo() {
    var d = new Date(), n;
    try { var a = new Uint16Array(1); window.crypto.getRandomValues(a); n = a[0] % 10000; } catch (e) { n = Math.floor(Math.random() * 10000); }
    return 'SC-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + ('000' + n).slice(-4);
  }
  function isClosed(d) {
    var day = d.getDay(); if (day === 0 || day === 6) return true;
    var m = d.getMonth() + 1, dt = d.getDate();
    return (m === 12 && dt >= 29) || (m === 1 && dt <= 3);
  }
  function nextBusinessDay() {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    do { d.setDate(d.getDate() + 1); } while (isClosed(d));
    return (d.getMonth() + 1) + '/' + d.getDate() + '（' + WD[d.getDay()] + '）18:00';
  }

  /* ---------- 部品 ---------- */
  function visBadge(j) { return '<span class="vis"' + srcAttr(SRC.vis) + '>' + (j.visibility === 'private' ? '非公開' : '公開') + '</span>'; }
  function verifyBadge(j) {
    return j.lastVerifiedAt
      ? '<span class="verify">確認日 ' + fmtDate(j.lastVerifiedAt) + '</span>'
      : '<span class="verify pending">確認中</span>';
  }
  function chips(list) { return list && list.length ? '<ul class="chips">' + list.map(li).join('') + '</ul>' : ''; }
  function favBtn(id) {
    var on = isFav(id);
    return '<button type="button" class="fav' + (on ? ' on' : '') + '" data-fav="' + esc(id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '★ 気になる' : '☆ 気になる') + '</button>';
  }
  function card(j) {
    var priv = j.visibility === 'private';
    var org = priv
      ? '<p class="card-org">法人名は、キャリア相談でお伝えします</p>'
      : '<p class="card-org">' + esc(j.companyName) + '／' + esc(j.facilityName) + '<span class="card-ca">担当：' + esc(j.recruiterOwner) + '</span></p>';
    return '<article class="card' + (priv ? ' is-private' : '') + '">' +
      '<div class="card-top">' + visBadge(j) + verifyBadge(j) + '</div>' +
      '<h3 class="card-title"><a href="#/job/' + esc(j.id) + '">' + esc(j.publishedTitle) + '</a></h3>' +
      '<p class="card-pay">' + esc(payText(j)) + '</p>' +
      '<p class="card-meta">' + esc(j.occupation) + '・' + esc(j.employmentType) + '・' + esc(j.serviceName) + '<br>' + esc(j.prefecture) + '　' + esc(j.city) + '</p>' +
      chips(j.sellingPoints) + org +
      '<div class="card-actions"><a class="btn small" href="#/job/' + esc(j.id) + '">くわしく見る</a>' + favBtn(j.id) + '</div>' +
      '</article>';
  }
  function zeroBlock() {
    return '<div class="zero"><p class="zero-title">この条件の求人は、いま載せていません</p>' +
      '<p>載せていない求人や、求人票になる前の相談もあります。</p>' +
      '<div class="zero-actions"><a class="btn" href="#/contact/ask">担当に聞いてみる</a>' +
      '<a class="btn quiet" href="#/contact/scout">スカウト登録で新着を受け取る</a>' +
      '<a class="textbtn" href="#/jobs">条件をはずす</a></div></div>';
  }
  function srcSwitch() {
    var on = document.body.classList.contains('show-src');
    return '<label class="srcswitch"><input type="checkbox" data-srctoggle' + (on ? ' checked' : '') + '> データの出どころを表示（Twentyの欄）</label>';
  }
  function sec(n, title, src, inner) {
    var empty = !inner;
    return '<section class="dsec' + (empty ? ' is-empty' : '') + '"' + srcAttr(src) + '>' +
      '<h2><span class="num">' + n + '</span>' + esc(title) + '</h2>' +
      (empty ? '<p class="gap">まだ書けていません（本番では、この欄が埋まるまで出しません）</p>' : inner) + '</section>';
  }
  function rows(list) {
    var any = false;
    var html = list.map(function (r) {
      var v = r[1]; if (v) any = true;
      return '<div class="row' + (v ? '' : ' is-empty') + '"><dt' + srcAttr(r[2]) + '>' + esc(r[0]) + '</dt><dd>' + (v ? esc(v) : 'まだ書けていません') + '</dd></div>';
    }).join('');
    return any ? '<dl class="rows">' + html + '</dl>' : '';
  }
  function plainRows(list) {
    return '<dl class="rows">' + list.map(function (r) { return '<div class="row"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  function qa(list, withWho) {
    if (!list || !list.length) return '';
    return '<dl class="qa">' + list.map(function (x) {
      return '<dt>' + esc(x.q) + '</dt><dd>' + esc(x.a) + (withWho && x.who ? '<span class="who">— ' + esc(x.who) + '</span>' : '') + '</dd>';
    }).join('') + '</dl>';
  }
  function voices(list) {
    if (!list || !list.length) return '';
    return list.map(function (v) {
      return '<div class="voice"><p>「' + esc(v.text) + '」</p><p class="who">' + esc(v.who) + '（本番では、ご本人の同意をいただいて載せます）</p></div>';
    }).join('');
  }
  function visits(list) {
    if (!list || !list.length) return '';
    return '<ul class="visits">' + list.map(function (v) { return '<li><strong>' + esc(fmtDate(v.date)) + '</strong>　' + esc(v.text) + '</li>'; }).join('') + '</ul>';
  }

  /* ---------- 画面 ---------- */
  function viewHome() {
    var combos = [];
    D.areas.forEach(function (a) {
      D.roles.forEach(function (r) {
        var n = D.jobs.filter(function (j) { return j.areaKey === a.key && j.roleKey === r.key; }).length;
        if (n) combos.push('<li><a href="#/jobs' + query({ role: r.key, area: a.key }) + '">' + esc(a.label) + 'の' + esc(r.label) + 'の求人（' + n + '件）</a></li>');
      });
    });
    combos.push('<li><a href="#/jobs' + query({ role: 'kanri', area: 'kyoto' }) + '">京都府の施設長・管理者・本部の求人（0件）</a></li>');
    var latest = sortedJobs(D.jobs).slice(0, 4);
    return {
      t: '介護・福祉で次の役割を担う人の求人',
      h: '<section class="hero">' +
        '<p class="eyebrow">大阪・関西の介護・福祉の求人</p>' +
        '<h1>介護・福祉で、<br><span class="nb">次の役割を</span><span class="nb">担う人の求人。</span></h1>' +
        '<p>施設長・管理者・サ責・相談員・ケアマネの求人を、確認日と、何で確かめたかをつけて載せています。</p>' +
        '<form class="search" data-search>' +
        '<div><label for="s-role">職種</label><select id="s-role" name="role">' + options(D.roles, '', 'すべての職種') + '</select></div>' +
        '<div><label for="s-area">エリア</label><select id="s-area" name="area">' + options(D.areas, '', 'すべてのエリア') + '</select></div>' +
        '<button class="btn" type="submit">求人を探す</button>' +
        '</form></section>' +
        '<div class="entrances">' +
        '<a class="entrance" href="#/jobs"><p class="e-for">転職を考えている方</p><p class="e-title">介護のハイクラス転職をお考えの方はこちら</p><p class="e-text">施設長・管理者・サ責・相談員・ケアマネなど、次の役割を考えている方へ</p></a>' +
        '<a class="entrance" href="#/for-companies"><p class="e-for">事業者の方</p><p class="e-title">採用のご相談はこちら</p><p class="e-text">求人の書き方から、一緒に考えます</p></a>' +
        '</div>' +
        '<h2 class="block-title">このサイトの約束</h2>' +
        '<ul class="promise">' +
        '<li><strong>確認日を載せます</strong>いつ・何で募集を確かめたかを、求人ごとに書きます。</li>' +
        '<li><strong>大変なところも書きます</strong>法人の方に読んでいただいてから載せます。</li>' +
        '<li><strong>1営業日以内にご連絡します</strong>受付は平日です。休みの日は自動でご案内します。</li>' +
        '</ul>' +
        '<h2 class="block-title">確認日の新しい求人</h2>' +
        '<div class="cards">' + latest.map(card).join('') + '</div>' +
        '<p class="more"><a class="btn quiet" href="#/jobs">すべての求人を見る（' + D.jobs.length + '件）</a></p>' +
        '<h2 class="block-title">地域と職種から探す</h2>' +
        '<ul class="linkgrid">' + combos.join('') + '</ul>' +
        '<h2 class="block-title">求人票になる前の相談も</h2>' +
        '<div class="zero"><p>経営者や幹部の頭の中にある、まだ求人になっていない相談があります。スカウト登録の方に、先にお届けします。</p>' +
        '<div class="zero-actions"><a class="btn" href="#/contact/scout">スカウト登録（4項目）</a><a class="btn quiet" href="#/contact/consult">キャリア相談を予約</a></div></div>' +
        '<h2 class="block-title">キャリア相談でよく聞かれる質問</h2>' +
        '<div class="faq">' + D.questions.map(function (x) {
          return '<details><summary>' + esc(x.q) + '</summary><p>' + esc(x.a) + '</p>' +
            (x.link ? '<p><a href="' + esc(x.link[0]) + '">' + esc(x.link[1]) + '</a></p>' : '') + '</details>';
        }).join('') + '</div>' +
        '<h2 class="block-title">転職ガイド</h2>' +
        '<div class="entrances">' + Object.keys(D.articles).map(function (k) {
          var a = D.articles[k];
          return '<a class="entrance" href="#/guide/' + esc(k) + '"><p class="e-for">' + esc(a.kind) + '</p><p class="e-title">' + esc(a.title) + '</p></a>';
        }).join('') + '</div>'
    };
  }

  function viewJobs(qs) {
    var role = byKey(D.roles, qs.role) ? qs.role : '';
    var area = byKey(D.areas, qs.area) ? qs.area : '';
    var list = sortedJobs(D.jobs.filter(function (j) { return (!role || j.roleKey === role) && (!area || j.areaKey === area); }));
    var title = (area ? areaLabel(area) + 'の' : '') + (role ? roleLabel(role) + 'の' : '') + '求人';
    return {
      t: title,
      h: crumbs([['#/', 'トップ'], [null, title]]) +
        '<h1 class="page-title">' + esc(title) + '</h1>' +
        '<form class="filters" data-filter>' +
        '<div><label for="f-role">職種</label><select id="f-role" name="role">' + options(D.roles, role, 'すべての職種') + '</select></div>' +
        '<div><label for="f-area">エリア</label><select id="f-area" name="area">' + options(D.areas, area, 'すべてのエリア') + '</select></div>' +
        '</form>' +
        '<p class="count">' + list.length + '件（確認日の新しい順）</p>' +
        (list.length ? '<div class="cards">' + list.map(card).join('') + '</div>' : zeroBlock())
    };
  }

  function publicBody(j) {
    var w = j.workplace || {}, t = j.terms || {};
    return sec(1, '要点', SRC.summary, ul(j.summary)) +
      sec(2, '募集の背景', SRC.background, para(j.recruitmentBackground)) +
      sec(3, '任される範囲', SRC.scope, ul(j.jobDescription)) +
      sec(4, '職場の中身', '', rows([
        ['休み', w.holidays, SRC.holidays], ['残業', w.overtime, SRC.overtime], ['大切にしていること', w.values, SRC.values],
        ['雰囲気', w.atmosphere, SRC.atmosphere], ['大変なところ', w.hardParts, SRC.hardParts], ['人間関係', w.relationships, SRC.relationships],
        ['職員体制', w.staffing, SRC.staffing], ['電子カルテ', w.ehr, SRC.ehr], ['平均要介護度', w.careLevel, SRC.careLevel]
      ])) +
      sec(5, '施設の責任者に聞きました', SRC.interview, qa(j.managerInterview, true)) +
      sec(6, '担当コメント', SRC.caComment, j.caComment ? '<p>' + esc(j.caComment) + '</p><p class="byline">— ' + esc(j.recruiterOwner) + '</p>' : '') +
      sec(7, '募集要項', '', rows([
        ['雇用形態', t.contract, SRC.contract], ['給与', t.salaryDescription, SRC.salaryDescription], ['勤務時間', t.workingHours, SRC.workingHours],
        ['休日', t.holidays, SRC.termsHolidays], ['業務（雇い入れ直後）', t.dutiesInitial, SRC.dutiesInitial], ['業務の変更の範囲', t.dutiesScope, SRC.dutiesScope],
        ['就業場所（雇い入れ直後）', t.placeInitial, SRC.placeInitial], ['就業場所の変更の範囲', t.placeScope, SRC.placeScope],
        ['試用期間', t.trialPeriod, SRC.trialPeriod], ['契約の更新の上限', t.renewalCap, SRC.renewalCap], ['受動喫煙を防ぐ措置', t.smokingMeasure, SRC.smokingMeasure],
        ['加入保険', t.insurance, SRC.insurance], ['応募資格', t.qualifications, SRC.qualifications]
      ])) +
      sec(8, '入社した方の声', SRC.voices, voices(j.voices)) +
      sec(9, '訪問の記録', SRC.visits, visits(j.visits)) +
      sec(10, 'よくある質問', SRC.faq, qa(j.faq, false));
  }

  function privateBody(j) {
    return sec(1, '要点', SRC.summary, ul(j.summary)) +
      sec(2, '担当コメント', SRC.caComment, '<p>' + esc(j.caComment) + '</p><p class="byline">— ' + esc(j.recruiterOwner) + '</p>') +
      '<section class="locked"><h2>詳細条件・限定オファー</h2>' +
      '<p>次の内容は、スカウト登録（4項目）のあとに見られます。</p>' + ul(j.locked) +
      '<p>法人名は、キャリア相談のときにお伝えします。先に今の勤め先を伺います。</p>' +
      '<div class="zero-actions"><a class="btn" href="#/contact/scout' + query({ job: j.id }) + '">スカウト登録（4項目）</a>' +
      '<a class="btn quiet" href="#/contact/consult' + query({ job: j.id }) + '">キャリア相談を予約</a></div></section>';
  }

  function contactBox(j) {
    var pending = !j.lastVerifiedAt;
    var acts = pending
      ? '<p class="cb-note">募集が続いているか確認中のため、この求人の受付を止めています。</p>' +
        '<a class="btn block" href="#/contact/scout' + query({ job: j.id }) + '">再開したら知らせてもらう</a>' +
        '<a class="btn quiet block" href="#/jobs' + query({ role: j.roleKey }) + '">似た求人を見る</a>'
      : '<a class="btn block" href="#/contact/ask' + query({ job: j.id }) + '">担当に聞いてみる（無料・登録不要）</a>' +
        '<a class="btn quiet block" href="#/contact/consult' + query({ job: j.id }) + '">キャリア相談を予約</a>' +
        '<button type="button" class="textbtn" data-demo="line">LINEで聞く</button>';
    return '<aside class="contact-box" aria-label="この求人の担当">' +
      '<p class="cb-label">この求人の担当</p>' +
      '<p class="cb-name"' + srcAttr(SRC.owner) + '>' + esc(j.recruiterOwner) + '</p>' +
      '<p class="cb-note">公開のはじめは、当番のキャリアアドバイザーがお受けします。1営業日以内にご連絡します（受付は平日）。</p>' +
      acts + '</aside>';
  }

  function viewJob(id) {
    var j = findJob(id);
    if (!j) return viewNotFound();
    setItem('session', 'kyujin-lastjob', j.id);
    var priv = j.visibility === 'private';
    var verify = j.lastVerifiedAt
      ? '<p><strong>確認日 ' + fmtDate(j.lastVerifiedAt) + '</strong>　' + esc(j.verificationMethod) + '</p>'
      : '<p><strong>確認中</strong>　募集が続いているか、いま法人に確認しています。確認が取れるまで、応募の受付を止めています。</p>';
    var head =
      crumbs([['#/', 'トップ'], ['#/jobs' + query({ role: j.roleKey }), roleLabel(j.roleKey) + 'の求人'], [null, '求人の詳細']]) +
      srcSwitch() +
      '<div class="verify-box' + (j.lastVerifiedAt ? '' : ' pending') + '"' + srcAttr(SRC.verify) + '>' + verify + '</div>' +
      '<div class="card-top">' + visBadge(j) + '</div>' +
      '<h1 class="detail-title"' + srcAttr(SRC.title) + '>' + esc(j.publishedTitle) + '</h1>' +
      (j.publishedSubtitle ? '<p class="detail-sub"' + srcAttr(SRC.sub) + '>' + esc(j.publishedSubtitle) + '</p>' : '') +
      '<p class="detail-pay"' + srcAttr(SRC.pay) + '>' + esc(payText(j)) + '</p>' +
      '<p class="paynote">' + esc(payNote(j)) + '</p>' +
      '<p class="card-meta"' + srcAttr(SRC.meta) + '>' + esc(j.occupation) + '・' + esc(j.employmentType) + '・' + esc(j.serviceName) + '　' + esc(j.prefecture) + '　' + esc(j.city) + '</p>' +
      (j.sellingPoints && j.sellingPoints.length ? '<div' + srcAttr(SRC.points) + '>' + chips(j.sellingPoints) + '</div>' : '') +
      (priv
        ? '<p class="card-org">法人名は、キャリア相談でお伝えします（先に今の勤め先を伺います）</p>'
        : '<p class="card-org"' + srcAttr(SRC.org) + '>' + esc(j.companyName) + '／' + esc(j.facilityName) + '</p>') +
      '<div class="photo">写真は、取材のあとに載せます（本物の写真だけ・法人の許可つき）</div>';
    return {
      t: j.publishedTitle,
      h: '<div class="detail"><div class="detail-main">' + head + (priv ? privateBody(j) : publicBody(j)) + '</div>' + contactBox(j) + '</div>'
    };
  }

  function viewGuide(slug) {
    var g = D.articles[slug];
    if (!g) return viewNotFound();
    var body = g.sections.map(function (s) {
      var extra = (s.items ? ul(s.items) : '') + (s.rows ? plainRows(s.rows) : '') + (s.p ? para(s.p) : '');
      if (s.q) {
        return '<h2>' + esc(s.q) + '</h2><p class="answer">' + esc(s.a) + '</p>' + extra;
      }
      return '<h2>' + esc(s.h) + '</h2>' + extra;
    }).join('');
    return {
      t: g.title,
      h: crumbs([['#/', 'トップ'], [null, '転職ガイド']]) +
        '<article class="article"><p class="eyebrow">' + esc(g.kind) + '</p>' +
        '<h1 class="page-title">' + esc(g.title) + '</h1>' +
        '<p class="byline">' + esc(g.byline) + '</p>' +
        (g.source ? '<p class="byline">' + esc(g.source) + '</p>' : '') +
        '<p class="lead">' + esc(g.lead) + '</p>' + body +
        '<div class="endcta"><p class="zero-title">次の一歩</p>' +
        '<a class="btn" href="#/jobs' + query({ role: 'kanri' }) + '">施設長・管理者の求人を見る</a>' +
        '<a class="btn quiet" href="#/contact/ask">担当に聞いてみる</a>' +
        '<a class="btn quiet" href="#/contact/consult">キャリア相談を予約</a></div></article>'
    };
  }

  function viewCompanies() {
    return {
      t: '採用のご相談（事業者の方へ）',
      h: crumbs([['#/', 'トップ'], [null, '事業者の方へ']]) +
        '<h1 class="page-title">採用のご相談（事業者の方へ）</h1>' +
        '<p class="lead">介護専門の転職エージェントとして、施設長・管理者・サ責・相談員・ケアマネなどの採用をお手伝いしています。</p>' +
        '<h2 class="block-title">求人は、一緒に書きます</h2>' +
        ul(['募集の背景、任せたい範囲、大変なところまで、お話を伺って書きます', '載せる前に、必ず読んでいただきます', '写真は本物だけを、許可をいただいてから載せます']) +
        '<h2 class="block-title">確認日を載せます</h2>' +
        '<p>載せている求人は、募集が続いているかを定期的に確かめ、確認日を載せます。募集が終わったら、すぐに外します。</p>' +
        '<h2 class="block-title">法人名を出さない募集もできます</h2>' +
        '<p>非公開で募集し、法人名はキャリア相談の場でお伝えします。</p>' +
        '<p class="more"><a class="btn" href="#/contact/company">採用の相談をする</a></p>'
    };
  }

  function viewForm(type, qs) {
    var f = FORMS[type];
    if (!f) return viewNotFound();
    var j = qs.job ? findJob(qs.job) : null;
    var fields = f.fields.map(function (fd) {
      var id = 'fd-' + fd.name;
      var tag = fd.required ? '<span class="req">必須</span>' : '<span class="opt">任意</span>';
      var req = fd.required ? ' required' : '';
      var input;
      if (fd.type === 'textarea') {
        input = '<textarea id="' + id + '" name="' + fd.name + '"' + req + '></textarea>';
      } else if (fd.type === 'select') {
        input = '<select id="' + id + '" name="' + fd.name + '"' + req + '><option value="">選んでください</option>' +
          fd.options.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
      } else {
        input = '<input id="' + id + '" name="' + fd.name + '" type="text" autocomplete="off"' + req + '>';
      }
      return '<div class="field"><label for="' + id + '">' + esc(fd.label) + tag + '</label>' + input + (fd.help ? '<p class="help">' + esc(fd.help) + '</p>' : '') + '</div>';
    }).join('');
    return {
      t: f.title,
      h: crumbs([['#/', 'トップ'], [null, f.title]]) +
        '<h1 class="page-title">' + esc(f.title) + '</h1>' +
        '<p class="lead">' + esc(f.lead) + '</p>' +
        (j ? '<p class="verify-box">この求人について：' + esc(j.publishedTitle) + '</p>' : '') +
        '<form class="form" data-form="' + esc(type) + '" data-job="' + esc(j ? j.id : '') + '">' +
        '<p class="notice">試作（デモ）のため、入力した内容はどこにも送られません。</p>' + fields +
        '<label class="agree"><input type="checkbox" name="agree" required><span>個人情報の取り扱いに同意します（本番では、プライバシーポリシーへのリンクを置きます）</span></label>' +
        '<button class="btn" type="submit">' + esc(f.button) + '（デモ）</button></form>'
    };
  }

  function viewThanks(qs) {
    var j = qs.job ? findJob(qs.job) : null;
    var no = /^SC-\d{8}-\d{4}$/.test(qs.no || '') ? qs.no : receiptNo();
    var label = TYPE_LABEL[qs.type] || 'お問い合わせ';
    var first = getItem('session', 'kyujin-first') || '#/';
    var last = getItem('session', 'kyujin-lastjob');
    var seen = j || (last ? findJob(last) : null);
    var deadline = nextBusinessDay();
    return {
      t: '受け付けました',
      h: '<h1 class="page-title">「' + esc(label) + '」を受け付けました（デモ）</h1>' +
        '<p class="eyebrow">受付番号</p><p class="receipt">' + esc(no) + '</p>' +
        '<p>1営業日以内に、担当からご連絡します。受付は平日です。12/29〜1/3はお休みのため、自動でご案内します。</p>' +
        '<p class="notice">試作（デモ）のため、実際には送られていません。確認のメールも届きません。</p>' +
        '<h2 class="block-title">裏側で起きること（本番）</h2>' +
        plainRows([
          ['Twentyに入ること', 'どこから来たか：このサイト／最初に見たページ：' + first + '／見ていた求人：' + (seen ? seen.publishedTitle : 'なし') + '／担当：当番／受付日時／進捗（受付→連絡済み→カウンセリング）'],
          ['営業のSlackチャンネル', '新しい相談 ' + no + '｜' + label + (j ? '｜' + j.occupation + '（' + j.city + '）' : '') + '｜期限：' + deadline + '（名前・連絡先は載せません）'],
          ['期限が近いとき', '期限の前に連絡が済んでいなければ、チームの別のメンバーにも知らせます'],
          ['確認のメール', '受付番号つきの確認メールを、ご本人に送ります']
        ]) +
        '<p class="more"><a class="btn quiet" href="#/">トップへ戻る</a></p>'
    };
  }

  function viewAbout() {
    var tags = { have: ['have', 'Twentyにある'], 'new': ['new', '新しい欄（案）'], law: ['law', '新しい欄（法令で必要）'] };
    var map = D.fieldMap.map(function (r) {
      var tg = tags[r[2]];
      return '<tr><td>' + esc(r[0]) + '</td><td><code>' + esc(r[1]) + '</code></td><td><span class="tag ' + tg[0] + '">' + esc(tg[1]) + '</span></td></tr>';
    }).join('');
    var never = D.neverShown.map(function (r) {
      return '<tr><td>' + esc(r[0]) + '</td><td><code>' + esc(r[1]) + '</code></td><td><span class="tag never">サイトに出さない</span></td></tr>';
    }).join('');
    return {
      t: 'このデモについて',
      h: crumbs([['#/', 'トップ'], [null, 'このデモについて']]) +
        '<h1 class="page-title">このデモについて</h1>' +
        '<p class="lead">スパークルキャリアの求人サイトの試作です。12月2日の資料（求人の載せ方／求人サイトの中で求職者がどう進むか／インスタと記事）をもとに、実際に動く形にしました。見ながら意見を出し合うためのものです。</p>' +
        '<div class="notice"><p>求人・法人・人物・数字は、すべて架空です（名前には「仮称」をつけています）。応募・送信・電話はできません。検索エンジンに載らない設定にしています。</p></div>' +
        '<h2 class="block-title">試作に入れた方針（12/2）</h2><ol class="decisions">' + D.decisions.map(li).join('') + '</ol>' +
        '<p>まだ決めていないこと：' + esc(D.undecided.join('／')) + '</p>' +
        '<h2 class="block-title">画面とTwentyの欄</h2>' +
        '<p>求人の詳細ページで「データの出どころを表示」をオンにすると、画面のどこがTwentyのどの欄から来るかが見えます。空の欄は「まだ書けていません」と出ます（本番では出しません）。</p>' +
        srcSwitch() +
        '<div class="tblwrap"><table class="tbl"><thead><tr><th>画面の項目</th><th>Twentyの欄</th><th>状態</th></tr></thead><tbody>' + map + never + '</tbody></table></div>' +
        '<h2 class="block-title">記事と質問の元になったもの</h2>' +
        '<p>「キャリア相談でよく聞かれる質問」と記事の候補は、キャリア相談の記録をまとめた分析をもとにしています。この試作には、人数・割合・名前は載せていません。</p>' +
        '<p>記事の候補：</p>' + ul(D.articlePlans) +
        '<p>記事の書き方：見出しに質問を置き、その直後に1〜2文で結論を書きます。書いた人と出典（人数と期間）を必ず載せます。</p>' +
        '<h2 class="block-title">法令のチェック</h2>' + ul(D.legal) +
        '<h2 class="block-title">意見の出し方</h2>' +
        '<p>気になった画面のスクリーンショットと一言を、スパークルキャリアの代表あてに送ってください。</p>'
    };
  }

  function viewNotFound() {
    return { t: 'ページが見つかりません', h: '<h1 class="page-title">ページが見つかりません</h1><p class="more"><a class="btn" href="#/">トップへ</a></p>' };
  }

  /* ---------- 画面の切り替え ---------- */
  function parse() {
    var h = (location.hash || '').replace(/^#/, '') || '/';
    var qi = h.indexOf('?');
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var qs = {};
    if (qi >= 0) {
      h.slice(qi + 1).split('&').forEach(function (kv) {
        if (!kv) return;
        var i = kv.indexOf('=');
        try { qs[decodeURIComponent(i >= 0 ? kv.slice(0, i) : kv)] = decodeURIComponent(i >= 0 ? kv.slice(i + 1) : ''); } catch (e) { /* 読めない値は無視 */ }
      });
    }
    return { parts: path.split('/').filter(Boolean), qs: qs };
  }
  function route(r) {
    var p = r.parts;
    if (!p.length) return viewHome();
    switch (p[0]) {
      case 'jobs': return viewJobs(r.qs);
      case 'job': return viewJob(p[1]);
      case 'guide': return viewGuide(p[1] || 'shisetsucho');
      case 'for-companies': return viewCompanies();
      case 'contact': return viewForm(p[1], r.qs);
      case 'thanks': return viewThanks(r.qs);
      case 'about': return viewAbout();
      default: return viewNotFound();
    }
  }
  function render() {
    if (!getItem('session', 'kyujin-first')) setItem('session', 'kyujin-first', location.hash || '#/');
    var r = parse();
    var v = route(r);
    app.innerHTML = v.h;
    document.title = '【試作】' + v.t + '｜スパークルキャリア';
    var jobId = r.parts[0] === 'job' && r.parts[1] ? r.parts[1] : '';
    bbAsk.setAttribute('href', '#/contact/ask' + query({ job: jobId }));
    window.scrollTo(0, 0);
  }

  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-demo],[data-fav]') : null;
    if (!el) return;
    if (el.hasAttribute('data-fav')) {
      var on = toggleFav(el.getAttribute('data-fav'));
      el.classList.toggle('on', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.textContent = on ? '★ 気になる' : '☆ 気になる';
      toast(on ? '気になるに入れました（この端末だけに保存）' : '気になるから外しました');
      return;
    }
    toast(el.getAttribute('data-demo') === 'tel'
      ? 'デモのため発信しません（本番は会社の電話につながります）'
      : 'デモのためLINEは開きません（本番は公式LINEにつながります）');
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-srctoggle')) {
      document.body.classList.toggle('show-src', t.checked);
      return;
    }
    var form = t.form;
    if (form && form.hasAttribute('data-filter')) {
      location.hash = '#/jobs' + query({ role: form.elements.role.value, area: form.elements.area.value });
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form.hasAttribute('data-search') || form.hasAttribute('data-filter')) {
      e.preventDefault();
      location.hash = '#/jobs' + query({ role: form.elements.role.value, area: form.elements.area.value });
      return;
    }
    if (form.hasAttribute('data-form')) {
      e.preventDefault();
      var type = form.getAttribute('data-form');
      var job = form.getAttribute('data-job');
      form.reset();
      location.hash = '#/thanks' + query({ type: type, no: receiptNo(), job: job });
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
