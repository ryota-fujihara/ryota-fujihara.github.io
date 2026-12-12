if (window.top !== window.self) { window.top.location = window.self.location.href; }
(function(){
"use strict";
var SITE = location.origin + location.pathname;
var CONTACT_URL = "https://sparkle-career.co.jp/contact/";
var STORE = "kirameki-karte-v1";

var CARDS = ["利用者さんの笑顔","チームで支え合う","任される","学び続ける","家族との時間","安定した暮らし","正当に評価される","自分のペースで働く","新しいことをつくる","人を育てる","誠実である","地域の役に立つ"];
var CONDS = ["給与","勤務地","勤務時間","休日","職種","役職","法人の考え方","人間関係"];
var LEVELS = ["譲れない","できれば","こだわらない"];
var NEXT = {
  "話を聞いてほしい":"誰かに話すと、言葉がもう一段深くなります。キャリアアドバイザーに、このカルテをもとに無料で話せます。",
  "今の職場でできることを探す":"「本当に求めているもの」を一つだけ選んで、次の面談で上司に話してみてください。",
  "求人を見てみる":"「譲れない」条件だけで探すと、大切にしていることがこぼれ落ちます。求人を見るときは、このカルテの「大切にしていること」と並べて見比べてください。",
  "書類を整える":"下の「書類の材料」から、自己PRの一文を書いてみましょう。",
  "今は何もしない":"それも大切な選択です。3か月後、もう一度このカルテを開いてみてください。"
};

var QUESTIONS = [
  {id:"q0", type:"single", title:"いまの気持ちに、いちばん近いものは？", options:["モヤモヤしている","何かを変えたい","転職を決めている","まだわからない"]},
  {id:"q1", type:"scale", title:"いまの働き方に点数をつけるなら、10点中何点ですか？", sub:{id:"q1b", label:"あと1点上がるとしたら、何が変わっていますか？", ph:"例：夜勤明けに、ゆっくり休めている"}},
  {id:"q2", type:"text", title:"この仕事をしていて「よかった」と心から思えた場面を、一つ教えてください。", hint:"いつ、誰に、何をしたか。短くて大丈夫です。", ph:"例：退院された方のご家族から、名前を呼んでお礼を言われた"},
  {id:"q3", type:"cards", title:"その場面で、あなたが大切にしていたことは？", hint:"3つまで選んでください。", sub:{id:"q3b", label:"自分の言葉で言うと？（なくても大丈夫です）", ph:""}},
  {id:"q4", type:"pair", title:"時間を忘れて打ち込める仕事と、終わるとどっと疲れる仕事は？", fields:[{id:"q4a", label:"時間を忘れて打ち込める仕事", ph:"例：新人さんに手順を教えているとき"},{id:"q4b", label:"終わるとどっと疲れる仕事", ph:"例：記録の書き直し"}]},
  {id:"q5", type:"pair", title:"周りから、よく頼まれることは？", fields:[{id:"q5a", label:"よく頼まれること・任されること", ph:"例：難しいご家族との話し合い"},{id:"q5b", label:"同僚があなたを一言で紹介するとしたら？", ph:"例：困ったときに最初に顔が浮かぶ人"}]},
  {id:"q6", type:"pair", title:"違和感やもどかしさを感じた場面は？", hint:"人の名前や施設名は書かなくて大丈夫です。", fields:[{id:"q6a", label:"違和感やもどかしさを感じた場面", ph:"例：急いで終わらせることが、いちばん評価される"},{id:"q6b", label:"本当は、どうあってほしかったですか？", ph:"例：一人ひとりと話す時間が、仕事として認められていてほしい"}]},
  {id:"q7", type:"text", title:"3年後のある平日。朝起きてから帰るまで、どんな一日なら「いいな」と思えますか？", ph:"例：朝は子どもを送ってから出勤。チームで相談しながら、夕方には笑って帰れる"},
  {id:"q8", type:"triage", title:"次の条件を、あなたにとっての大切さで分けてください。"},
  {id:"q9", type:"single", title:"次の一歩として、いまのあなたにしっくりくるのは？", options:Object.keys(NEXT)}
];

var app = document.getElementById("app");
var state = load();
var step = 0;

function load(){
  try{ var s = JSON.parse(localStorage.getItem(STORE)); if(s && typeof s==="object"){ s.a=s.a||{}; s.gifts=s.gifts||[]; return s; } }catch(e){}
  return {a:{}, gifts:[], done:false};
}
function save(){ try{ localStorage.setItem(STORE, JSON.stringify(state)); }catch(e){} }
function clearAll(){ try{ localStorage.removeItem(STORE); }catch(e){} state={a:{},gifts:[],done:false}; }

function el(tag, attrs, kids){
  var n = document.createElement(tag);
  if(attrs){ for(var k in attrs){ var v=attrs[k]; if(v==null) continue;
    if(k==="class") n.className=v; else if(k==="text") n.textContent=v;
    else if(k.slice(0,2)==="on") n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v); } }
  (kids||[]).forEach(function(c){ if(c==null) return; n.appendChild(typeof c==="string"?document.createTextNode(c):c); });
  return n;
}
function render(node){ app.innerHTML=""; app.appendChild(node); window.scrollTo(0,0); }
function toast(msg){ var t=document.getElementById("toast"); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(function(){t.hidden=true;},2200); }

function b64e(obj){ var bytes=new TextEncoder().encode(JSON.stringify(obj)); var s=""; bytes.forEach(function(b){s+=String.fromCharCode(b);}); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function b64d(str){ try{ str=str.replace(/-/g,"+").replace(/_/g,"/"); while(str.length%4) str+="="; var s=atob(str); var bytes=new Uint8Array(s.length); for(var i=0;i<s.length;i++) bytes[i]=s.charCodeAt(i); return JSON.parse(new TextDecoder().decode(bytes)); }catch(e){ return null; } }
function trimEnd(s){ return String(s||"").replace(/[。．.、，\s]+$/,""); }
function clip(s,n){ s=String(s||"").trim(); return s.length>n? s.slice(0,n):s; }

function shareLine(text){
  var url = "https://line.me/R/share?text=" + encodeURIComponent(text);
  window.open(url, "_blank", "noopener");
}
function copy(text){
  if(navigator.clipboard){ navigator.clipboard.writeText(text).then(function(){toast("コピーしました");},function(){toast("コピーできませんでした");}); }
  else toast("コピーできませんでした");
}

/* ---------- intro ---------- */
function intro(){
  var hasSaved = state.done;
  render(el("div",{class:"wrap"},[
    el("section",{class:"intro"},[
      el("p",{class:"name",text:"きらめきカルテ　介護・福祉で働く人のキャリアカルテ"}),
      el("h1",null,["あなたの働き方を、",el("br"),"あなたの言葉で、",el("br"),"振り返る。"]),
      el("div",{class:"lightline"}),
      el("p",{text:"10の問いに答えると、大切にしていること、強み、ありたい姿が、その場で一枚のカルテになります。転職を決めていなくても使えます。"}),
      el("ul",{class:"promise"},[
        el("li",{text:"無料・登録不要、約10分"}),
        el("li",{text:"回答はこの端末の中だけに保存され、どこにも送られません"}),
        el("li",{text:"答えたくない問いは、飛ばして大丈夫です"})
      ]),
      el("div",{class:"row-actions"},[
        el("button",{class:"btn",type:"button",onclick:function(){ step=0; question(); }, text: hasSaved?"はじめからつくる":"はじめる"}),
        hasSaved? el("button",{class:"btn quiet",type:"button",onclick:karte,text:"前回のカルテを見る"}):null
      ])
    ]),
    footer()
  ]));
}

function footer(){
  return el("footer",{class:"foot"},[
    el("p",{text:"運営：スパークルキャリア株式会社（介護専門の転職エージェント）"}),
    el("p",null,[el("a",{href:"https://sparkle-career.co.jp/",target:"_blank",rel:"noopener",text:"会社のホームページ"})])
  ]);
}

/* ---------- questions ---------- */
function question(){
  var Q = QUESTIONS[step];
  var a = state.a;
  var body = el("section",{class:"q","aria-labelledby":"qt"});
  body.appendChild(el("p",{class:"count",text:"問い "+(step+1)+" / "+QUESTIONS.length}));
  body.appendChild(el("h2",{id:"qt",text:Q.title}));
  if(Q.hint) body.appendChild(el("p",{class:"hint",text:Q.hint}));

  if(Q.type==="single"){
    var box=el("div",{class:"choices",role:"group","aria-labelledby":"qt"});
    Q.options.forEach(function(o){
      var b=el("button",{class:"choice",type:"button","aria-pressed":String(a[Q.id]===o),text:o,onclick:function(){
        a[Q.id]= a[Q.id]===o? "" : o; save();
        Array.prototype.forEach.call(box.children,function(c){c.setAttribute("aria-pressed",String(c.textContent===a[Q.id]));});
      }});
      box.appendChild(b);
    });
    body.appendChild(box);
  }
  if(Q.type==="scale"){
    var sc=el("div",{class:"scale",role:"group","aria-labelledby":"qt"});
    for(var i=0;i<=10;i++){ (function(v){
      sc.appendChild(el("button",{class:"choice",type:"button","aria-pressed":String(a[Q.id]===v),"aria-label":v+"点",text:String(v),onclick:function(){
        a[Q.id]= a[Q.id]===v? null : v; save();
        Array.prototype.forEach.call(sc.children,function(c,idx){c.setAttribute("aria-pressed",String(idx===a[Q.id]));});
      }}));
    })(i); }
    body.appendChild(sc);
    body.appendChild(el("div",{class:"scale-ends"},[el("span",{text:"0点"}),el("span",{text:"10点"})]));
  }
  if(Q.type==="cards"){
    var picked = Array.isArray(a[Q.id])? a[Q.id] : (a[Q.id]=[]);
    var lim = el("p",{class:"limit",text:""});
    var cg=el("div",{class:"cards",role:"group","aria-labelledby":"qt"});
    CARDS.forEach(function(c){
      cg.appendChild(el("button",{class:"choice",type:"button","aria-pressed":String(picked.indexOf(c)>=0),text:c,onclick:function(ev){
        var i=picked.indexOf(c);
        if(i>=0) picked.splice(i,1);
        else if(picked.length<3) picked.push(c);
        else { lim.textContent="選べるのは3つまでです。ほかを外してから選んでください。"; return; }
        lim.textContent=""; save(); ev.currentTarget.setAttribute("aria-pressed",String(picked.indexOf(c)>=0));
      }}));
    });
    body.appendChild(cg); body.appendChild(lim);
  }
  if(Q.type==="text"){ body.appendChild(textarea(Q.id, Q.title, Q.ph)); }
  if(Q.type==="pair"){
    Q.fields.forEach(function(f){
      body.appendChild(el("p",{class:"sub",id:f.id+"l",text:f.label}));
      body.appendChild(textarea(f.id, null, f.ph, f.id+"l"));
    });
  }
  if(Q.type==="triage"){
    var cond = a.q8 || (a.q8={});
    var tg=el("div",{class:"triage"});
    CONDS.forEach(function(c){
      var opts=el("div",{class:"opts",role:"group","aria-label":c});
      LEVELS.forEach(function(l){
        opts.appendChild(el("button",{class:"choice",type:"button","aria-pressed":String(cond[c]===l),text:l,onclick:function(){
          cond[c]= cond[c]===l? "" : l; save();
          Array.prototype.forEach.call(opts.children,function(x){x.setAttribute("aria-pressed",String(x.textContent===cond[c]));});
        }}));
      });
      tg.appendChild(el("div",{class:"row"},[el("div",{class:"label",text:c}),opts]));
    });
    body.appendChild(tg);
  }
  if(Q.sub){
    body.appendChild(el("p",{class:"sub",id:Q.sub.id+"l",text:Q.sub.label}));
    body.appendChild(textarea(Q.sub.id, null, Q.sub.ph, Q.sub.id+"l"));
  }

  var pct = Math.round((step)/QUESTIONS.length*100);
  var bar = el("div",{class:"bar",style:"width:"+pct+"%"});
  var last = step===QUESTIONS.length-1;
  render(el("div",null,[
    el("div",{class:"progress","aria-hidden":"true"},[el("div",{class:"track"},[bar])]),
    el("div",{class:"wrap"},[body]),
    el("nav",{class:"nav","aria-label":"問いの移動"},[el("div",{class:"wrap"},[
      el("button",{class:"textbtn",type:"button",text: step===0?"やめる":"戻る",onclick:function(){ if(step===0) intro(); else { step--; question(); } }}),
      el("button",{class:"btn",type:"button",text: last?"カルテをつくる":"次へ",onclick:function(){ if(last){ state.done=true; state.date=new Date().toISOString(); save(); karte(true); } else { step++; question(); } }})
    ])])
  ]));
  requestAnimationFrame(function(){ bar.style.width = Math.round((step+1)/QUESTIONS.length*100)+"%"; });
}

function textarea(id, label, ph, labelledby){
  var t = el("textarea",{id:id, placeholder:ph||"", "aria-labelledby": labelledby || "qt", maxlength:"400"});
  t.value = state.a[id] || "";
  t.addEventListener("input", function(){ state.a[id]=t.value; save(); });
  return t;
}

/* ---------- karte ---------- */
function v(id){ var x=state.a[id]; return (typeof x==="string")? x.trim() : x; }

function words(text, fallback){
  return text ? el("p",{class:"words",text:text}) : el("p",{class:"words empty",text:fallback||"まだ書かれていません。いつでも書き足せます。"});
}
function sec(title, kids){ return el("section",{class:"sec"},[el("h3",{text:title})].concat(kids)); }

function karte(fresh){
  var a = state.a;
  var vals = Array.isArray(a.q3)? a.q3 : [];
  var peakText;
  if(vals.length){ peakText = "わたしが大切にしてきたのは、" + vals.join("、") + "。"; }
  else if(v("q7")){ peakText = v("q7"); }
  else { peakText = "わたしの働き方のカルテ"; }

  var d = state.date? new Date(state.date) : new Date();
  var dateStr = d.getFullYear()+"年"+(d.getMonth()+1)+"月"+d.getDate()+"日";

  var root = el("article",{class:"karte"+(fresh?" reveal":"")});
  root.appendChild(el("p",{class:"meta",text:"きらめきカルテ　"+dateStr+" 作成"}));
  root.appendChild(el("h1",{class:"peak",text:peakText}));
  if(v("q3b")) root.appendChild(el("p",{class:"peak-note",text:"自分の言葉で言うと、「"+v("q3b")+"」"}));
  root.appendChild(el("div",{class:"lightline"}));

  // now
  var nowKids=[];
  if(v("q0")) nowKids.push(el("ul",{class:"tags"},[el("li",{text:v("q0")})]));
  if(typeof a.q1==="number") nowKids.push(el("p",{class:"score"},[String(a.q1),el("small",{text:"点 / 10点"})]));
  if(v("q1b")) nowKids.push(el("div",{class:"pair"},[el("div",null,[el("span",{text:"あと1点上がるとしたら"}),words(v("q1b"))])]));
  if(!nowKids.length) nowKids.push(words(""));
  root.appendChild(sec("いまの現在地", nowKids));

  root.appendChild(sec("心から「よかった」と思えた場面",[words(v("q2"))]));
  root.appendChild(sec("大切にしていること",[ vals.length? el("ul",{class:"tags"},vals.map(function(x){return el("li",{text:x});})) : words("") ]));
  root.appendChild(sec("力が湧くこと・減ること",[el("div",{class:"pair"},[
    el("div",null,[el("span",{text:"時間を忘れて打ち込めること"}),words(v("q4a"))]),
    el("div",null,[el("span",{text:"終わるとどっと疲れること"}),words(v("q4b"))])
  ])]));
  root.appendChild(sec("強み",[el("div",{class:"pair"},[
    el("div",null,[el("span",{text:"よく頼まれること"}),words(v("q5a"))]),
    el("div",null,[el("span",{text:"同僚が紹介するなら（自分の想像）"}),words(v("q5b"))])
  ])]));

  // gifts
  root.appendChild(giftPanel());

  root.appendChild(sec("本当に求めているもの",[el("div",{class:"pair"},[
    el("div",null,[el("span",{text:"違和感があった場面"}),words(v("q6a"))]),
    el("div",null,[el("span",{text:"本当は、こうあってほしかった"}),words(v("q6b"))])
  ])]));
  root.appendChild(sec("3年後の、いいなと思える一日",[words(v("q7"))]));

  var cond=a.q8||{}, condKids=[];
  LEVELS.forEach(function(l){
    var items=CONDS.filter(function(c){return cond[c]===l;});
    if(items.length) condKids.push(el("div",null,[el("b",{text:l}),el("span",{text:items.join("、")})]));
  });
  root.appendChild(sec("条件の優先順位",[condKids.length? el("div",{class:"cond"},condKids) : words("")]));

  var nx=v("q9");
  root.appendChild(sec("次の一歩",[ nx? el("ul",{class:"tags"},[el("li",{text:nx})]):null, nx? el("p",{text:NEXT[nx]}) : words("") ]));

  // document drafts
  root.appendChild(draftPanel(vals));

  // actions
  root.appendChild(el("section",{class:"panel share no-print"},[
    el("h3",{text:"カルテを手元に残す"}),
    el("p",{text:"このカルテは、この端末の中だけに保存されています。"}),
    el("div",{class:"row-actions"},[
      el("button",{class:"btn small",type:"button",text:"LINEで自分に送る",onclick:function(){ shareLine(karteText()); }}),
      el("button",{class:"btn small quiet",type:"button",text:"文章をコピー",onclick:function(){ copy(karteText()); }}),
      el("button",{class:"btn small quiet",type:"button",text:"印刷・PDFで保存",onclick:function(){ window.print(); }})
    ])
  ]));
  root.appendChild(el("section",{class:"panel share no-print"},[
    el("h3",{text:"このカルテをもとに話してみる"}),
    el("p",{text:"介護専門の転職エージェントのキャリアアドバイザーに、無料で話せます。転職を決めていなくても大丈夫です。"}),
    el("a",{class:"btn small",href:CONTACT_URL,target:"_blank",rel:"noopener",text:"無料で相談する"})
  ]));
  root.appendChild(el("div",{class:"row-actions no-print"},[
    el("button",{class:"textbtn",type:"button",text:"答えを書き直す",onclick:function(){ step=0; question(); }}),
    el("button",{class:"textbtn",type:"button",text:"この端末からすべて消す",onclick:function(){ if(confirmClear()){ clearAll(); intro(); toast("消しました"); } }})
  ]));

  render(el("div",{class:"wrap"},[root, footer()]));
}

function confirmClear(){ return window.confirm("この端末に保存したカルテと、届いたひとことをすべて消します。よろしいですか？"); }

function giftPanel(){
  var p = el("section",{class:"panel share"},[el("h3",{text:"同僚からのひとこと"})]);
  if(state.gifts.length){
    state.gifts.forEach(function(g){
      p.appendChild(el("div",{class:"gift"},[
        el("q",{text:g.s}),
        g.m? el("p",{class:"from",text:"助けられた場面："+g.m}):null,
        el("p",{class:"from",text:(g.f? g.f+"さんより" : "名前は書かれていません")})
      ]));
    });
  } else {
    p.appendChild(el("p",{text:"あなたの強みを、一緒に働く人に聞いてみませんか。答えはLINEであなたに届き、このカルテに加わります。私たちには届きません。"}));
  }
  var nameInput = el("input",{type:"text",id:"askname",placeholder:"例：みかさん",maxlength:"20",autocomplete:"off"});
  nameInput.value = state.nick || "";
  p.appendChild(el("div",{class:"field no-print"},[el("label",{for:"askname",text:"同僚からの呼ばれ方"}),nameInput]));
  p.appendChild(el("div",{class:"row-actions no-print"},[
    el("button",{class:"btn small",type:"button",text:"LINEで聞いてみる",onclick:function(){
      var n=clip(nameInput.value,20); if(!n){ toast("呼ばれ方を入れてください"); nameInput.focus(); return; }
      state.nick=n; save();
      shareLine(askText(n));
    }}),
    el("button",{class:"btn small quiet",type:"button",text:"リンクをコピー",onclick:function(){
      var n=clip(nameInput.value,20); if(!n){ toast("呼ばれ方を入れてください"); nameInput.focus(); return; }
      state.nick=n; save(); copy(askText(n));
    }})
  ]));
  return p;
}
function askText(n){
  return n+"です。いま、自分の働き方を振り返っています。わたしの強みを、一言で教えてもらえませんか？ 30秒で終わります。\n"+SITE+"#ask="+encodeURIComponent(n);
}

function draftPanel(vals){
  var a=state.a;
  var p = el("section",{class:"panel"},[
    el("h3",{text:"書類の材料"}),
    el("p",{text:"エントリーシートや職務経歴書を書くときの下書きです。そのまま使わず、あなたの言葉で仕上げてください。"})
  ]);
  var strength = v("q5a") || "〔よく頼まれること〕";
  var scene = v("q2") || "〔心から「よかった」と思えた場面〕";
  var val1 = vals[0] || "〔大切にしていること〕";
  p.appendChild(el("div",{class:"draft"},[el("span",{text:"自己PRの骨組み"}),"私の強みは、「"+trimEnd(strength)+"」ところです。「"+trimEnd(scene)+"」。この経験を通して、「"+val1+"」を大切に働いてきました。"]));
  var future = v("q7") || "〔3年後の、いいなと思える一日〕";
  p.appendChild(el("div",{class:"draft"},[el("span",{text:"志望動機の軸"}),"「"+(vals.length? vals.join("」「") : "〔大切にしていること〕")+"」を大切にできる職場で、「"+trimEnd(future)+"」という働き方を実現したいと考えています。"]));
  var want = v("q6b") || "〔本当は、こうあってほしかったこと〕";
  p.appendChild(el("div",{class:"draft"},[el("span",{text:"転職理由の前向きな芯"}),"「"+trimEnd(want)+"」を実現できる環境で働きたい、という気持ちが、前向きな理由の芯になります。"]));
  return p;
}

function karteText(){
  var a=state.a, vals=Array.isArray(a.q3)?a.q3:[], L=[];
  L.push("【きらめきカルテ】");
  if(vals.length) L.push("大切にしていること："+vals.join("、"));
  if(v("q3b")) L.push("自分の言葉で："+v("q3b"));
  if(v("q0")) L.push("いまの気持ち："+v("q0"));
  if(typeof a.q1==="number") L.push("いまの点数："+a.q1+"点 / 10点");
  if(v("q1b")) L.push("あと1点上がるとしたら："+v("q1b"));
  if(v("q2")) L.push("よかった場面："+v("q2"));
  if(v("q4a")) L.push("打ち込めること："+v("q4a"));
  if(v("q4b")) L.push("疲れること："+v("q4b"));
  if(v("q5a")) L.push("よく頼まれること："+v("q5a"));
  if(v("q5b")) L.push("同僚が紹介するなら："+v("q5b"));
  state.gifts.forEach(function(g){ L.push("同僚からのひとこと："+g.s+(g.f?"（"+g.f+"さん）":"")); });
  if(v("q6b")) L.push("本当は、こうあってほしかった："+v("q6b"));
  if(v("q7")) L.push("3年後の一日："+v("q7"));
  var cond=a.q8||{};
  LEVELS.forEach(function(l){ var it=CONDS.filter(function(c){return cond[c]===l;}); if(it.length) L.push(l+"："+it.join("、")); });
  if(v("q9")) L.push("次の一歩："+v("q9"));
  L.push(SITE);
  return L.join("\n");
}

/* ---------- peer: answering someone's request ---------- */
function peer(name){
  var s = el("textarea",{id:"ps",maxlength:"80",placeholder:"例：どんなときも、利用者さんの声を最後まで聴く人"});
  var m = el("textarea",{id:"pm",maxlength:"200",placeholder:"例：夜勤で急変があったとき、落ち着いて指示をくれた"});
  var f = el("input",{type:"text",id:"pf",maxlength:"20",placeholder:"例：たなか"});
  render(el("div",{class:"wrap"},[
    el("section",{class:"solo"},[
      el("div",{class:"lightline",style:"width:4.5rem;margin-bottom:1.8rem"}),
      el("h1",{text:name+"さんから、ひとことのお願いが届いています。"}),
      el("p",{text:name+"さんは、いま自分の働き方を振り返っています。一緒に働くあなたから見た「"+name+"さんの強み」を、一言で教えてください。"}),
      el("div",{class:"field"},[el("label",{for:"ps",text:name+"さんの強みを、一言で言うと？"}),s]),
      el("div",{class:"field"},[el("label",{for:"pm",text:name+"さんに助けられた場面（なくても大丈夫です）"}),m]),
      el("div",{class:"field"},[el("label",{for:"pf",text:"あなたのお名前（なくても大丈夫です）"}),f]),
      el("p",{class:"hint",style:"color:var(--sumi);font-size:.9rem",text:"書いた内容は、LINEで"+name+"さんにだけ届きます。私たちには届きません。"}),
      el("div",{class:"row-actions"},[
        el("button",{class:"btn",type:"button",text:"LINEで"+name+"さんに届ける",onclick:function(){
          var sv=clip(s.value,80); if(!sv){ toast("強みを一言、書いてください"); s.focus(); return; }
          var gift={t:name, s:sv, m:clip(m.value,200), f:clip(f.value,20)};
          var url = SITE+"#gift="+b64e(gift);
          shareLine(name+"さんへ。ひとことを書きました。開くと、"+name+"さんのカルテに加わります。\n"+url);
          peerThanks();
        }})
      ])
    ]),
    footer()
  ]));
}
function peerThanks(){
  render(el("div",{class:"wrap"},[
    el("section",{class:"solo"},[
      el("div",{class:"lightline",style:"width:4.5rem;margin-bottom:1.8rem"}),
      el("h1",{text:"書いてくれて、ありがとうございます。"}),
      el("p",{text:"あなたのひとことは、きっと長く残ります。"}),
      el("p",{text:"あなたも、自分の働き方を10分で振り返ってみませんか。無料・登録不要で、回答はどこにも送られません。"}),
      el("div",{class:"row-actions"},[
        el("button",{class:"btn",type:"button",text:"自分のカルテをつくる",onclick:function(){ history.replaceState(null,"",location.pathname); intro(); }})
      ])
    ]),
    footer()
  ]));
}

/* ---------- gift: receiving a colleague's words ---------- */
function receive(g){
  render(el("div",{class:"wrap"},[
    el("section",{class:"solo reveal"},[
      el("p",{class:"name",style:"color:var(--sumi)",text:(g.f? g.f+"さん" : "一緒に働く人")+"から、ひとことが届きました。"}),
      el("p",{class:"big peak",text:g.s}),
      g.m? el("p",{text:"助けられた場面："+g.m}) : null,
      el("div",{class:"lightline",style:"margin:2rem 0"}),
      el("div",{class:"row-actions"},[
        el("button",{class:"btn",type:"button",text:"カルテに加える",onclick:function(){
          var dup = state.gifts.some(function(x){return x.s===g.s && x.f===g.f;});
          if(!dup){ state.gifts.push({s:g.s,m:g.m||"",f:g.f||""}); save(); }
          history.replaceState(null,"",location.pathname);
          if(state.done){ karte(); toast("カルテに加えました"); } else { intro(); toast("ひとことを保存しました。カルテをつくると加わります"); }
        }})
      ]),
      el("p",{class:"hint",style:"color:var(--sumi);font-size:.9rem;margin-top:1.2rem",text:"ひとことは、この端末の中だけに保存されます。"})
    ]),
    footer()
  ]));
}

/* ---------- route ---------- */
function route(){
  var params = new URLSearchParams(location.hash.replace(/^#/,""));
  if(params.get("ask")){ peer(clip(params.get("ask"),20)); return; }
  if(params.get("gift")){
    var g=b64d(params.get("gift"));
    if(g && typeof g.s==="string" && g.s.trim()){ receive({s:clip(g.s,80), m:clip(g.m,200), f:clip(g.f,20)}); return; }
    history.replaceState(null,"",location.pathname);
    intro(); toast("ひとことを読み取れませんでした。届いたリンクをもう一度開いてください"); return;
  }
  intro();
}
window.addEventListener("hashchange", route);
route();
})();
