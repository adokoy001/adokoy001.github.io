/* 「デザインシステム」タブ：製品ごとのモックHTMLの組み方。中身と表示。
   章の一覧は CH、各章の本文は SECS、触れる見本の動きは下の関数にある。
   見本の部品は tips.css の小物（.in .lb .tg .sb .er .tt .kv など）を使い回している。 */
(()=>{
const $=i=>document.getElementById(i);
const put=(i,h)=>{const f=document.activeElement?.id;$(i).innerHTML=h;if(f&&document.activeElement?.id!==f)$(f)?.focus({preventScroll:true})};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),yen=n=>n.toLocaleString('ja-JP');
const B=(t,c='')=>`<span class="b ${c}">${t}</span>`;
const I=p=>`<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="${p}"/></svg>`;
const M=n=>`<i class="mkr">${n}</i>`;
const N=(...g)=>`<div class="notes">${g.map(([t,l])=>`<div><h3>${t}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`;
const T=(h,rows)=>`<table class="cmp stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th>${r[0]}</th>${r.slice(1).map((c,i)=>`<td data-l="${h[i+1]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const seg=(label,k,o,v,p=k)=>`<div class="seg" role="group" aria-label="${label}">${o.map((t,i)=>`<button class="b" id="${p}${i}" data-s="${k}" data-v="${i}" aria-pressed="${v===i}">${t}</button>`).join('')}</div>`;
const cell=(h,t)=>`<span class="c">${h}<small>${t}</small></span>`;

/* 覚えておく状態（切り替えの位置、点検表、指示文の条件） */
const X={kind:0,shell:0,scr:0,open:0,chk:[],an:'',ap:'docs/design/mock.html',ad:2,am:0};

/* ---------- 章の一覧：[id, 名前, [業務用, 一般向け, ゲーム] の中身, 作る時期] ---------- */
const KN=['業務用','一般向け','ゲーム'],STG=['最初に作る','最初の画面の前に','必要になったら'];
const CH=[
['d-base','前提',['誰が、どこで、何のために使うか。外したコツ','誰が、どんなときに使うか。外したコツ','誰が、どの機器で遊ぶか。世界観。外したコツ'],0],
['d-token','土台',['色、文字、余白、行の高さなどの値','色、文字、余白、角の丸みなどの値','色、文字、枠の飾り、動きの速さなどの値'],0],
['d-parts','部品',['ボタン、入力欄、表、状態ラベル','ボタン、入力欄、カード、一覧の行','ボタン、ゲージ、アイコンの枠、ふきだし'],0],
['d-shell','枠とメニュー',['左メニュー、ハンバーガー、ヘッダー','ハンバーガー、ヘッダー。項目は少なめに','タイトル、ポーズ画面、プレイ中の表示'],0],
['d-screens','基本画面',['一覧、詳細、登録・編集、ホーム','ホーム、一覧、詳細、入力','拠点、編成、ショップ、結果'],1],
['d-master','設定・マスター',['マスターの一覧と編集、設定','アカウント、通知、表示の設定','オプション（音量、操作、表示）'],2],
['d-wizard','ウィザード',['縛りのある設定、初期導入','会員登録、初期設定、申し込み','キャラクター作成、はじめての操作説明'],2],
['d-data','一覧と閲覧',['絞り込み、並べ替え、開き方、掘り下げ','履歴、検索結果、お気に入り','持ち物、図鑑、ランキング'],1],
['d-notice','通知',['保存の結果、エラー、承認の依頼、お知らせ','操作の結果、プッシュ通知、お知らせ','報酬、実績、接続切れ、メンテナンス'],1],
['d-state','状態',['読み込み中、0件、エラー、権限なし','読み込み中、0件、エラー、通信なし','読み込み中、通信待ち、エラー、未解放'],1],
['d-words','言葉と書式',['用語、ボタンの言葉、日付と金額','用語、口調、日付と金額','用語、口調、数値の表し方'],1],
['d-more','そのほか',['ログイン、印刷、取り込み、ヘルプ','ログイン、支払い、ヘルプ、はじめての案内','課金、年齢の確認、操作説明、クレジット'],2]];
const sec=(id,no,h2,lead,body)=>`<section class="band" id="${id}">${no}<h2>${h2}</h2><p class="lead">${lead}</p>${body}</section>`;
const chap=(i,h2,lead,body)=>sec(CH[i][0],`<p class="no">${i}章　${CH[i][1]}</p>`,h2,lead,`<p class="knd" data-i="${i}" hidden></p>`+body);

/* ---------- 見本で使い回すデータ（すべて架空） ---------- */
const OD=[['J-2480','12/25','青葉商事','営業一課','承認待ち',437000,'佐藤'],['J-2479','12/25','東山電機','営業二課','承認済み',130000,'田中'],['J-2478','12/24','白樺物流','海外','出荷済み',386000,'鈴木'],['J-2477','12/24','みなと食品','営業一課','承認待ち',92000,'佐藤'],['J-2476','12/23','北浜製作所','営業二課','承認済み',254000,'高橋']];
const LONG='株式会社みなと食品ホールディングス東日本営業本部',BELL='M5 14V9a5 5 0 0 1 10 0v5l2 2H3zM8 18h4';
const otbl=`<table class="tt"><tr><th>番号<th>取引先<th>状態<th class="r">金額</tr>${OD.map(o=>`<tr><td>${o[0]}<td>${o[2]}<td>${o[4]}<td class="r">${yen(o[5])}</tr>`).join('')}</table>`;

/* ---------- 各章の本文 ---------- */
const SKELETON=`<!-- 受注管理のモック。画面を作る前に読む -->
<style>
  /* 1章 土台 */
  :root { --color-main: #1f3fbf; }
  /* 2章 部品 */
  .btn { … }
</style>

<nav>目次。各章へのリンク</nav>

<section id="premise">0章 前提</section>
<section id="tokens">1章 土台</section>
<section id="parts">2章 部品
  <article id="btn-primary">見本1件</article>
</section>
<section id="shell">3章 枠とメニュー</section>
<section id="screens">4章 基本画面</section>
…
<section id="log">更新の記録</section>`;

const TC=[['--color-main','var(--main)','主な操作、選択中'],['--color-on-main','var(--on)','主な色の上に載せる文字'],['--color-bg','var(--bg)','画面の地'],['--color-surface','var(--soft)','一段下げた面'],['--color-fixed','var(--fix)','固定する帯、表の見出し'],['--color-text','var(--ink)','本文'],['--color-sub','var(--sub)','補足の文字'],['--color-line','var(--line)','罫線、枠'],['--color-danger','var(--bad)','エラー、取り消せない操作'],['--color-ok','var(--ok)','完了、正常'],['--color-warn','var(--warn)','注意、期限が近い']];
const TT=[['--text-xl',28,'画面の主役になる数字'],['--text-l',20,'ページの見出し'],['--text-m',16,'本文、入力欄'],['--text-s',14,'表、補足'],['--text-xs',13,'注記。これより小さくしない']];

const SECS=[
['d-shape','組み方','M4 2h9l3 3v13H4zM7 9h6M7 13h6',sec('d-shape','','1枚のHTMLを、本のように組む','目次があり、章があり、どの見本にも名前が付いている。人にもAIにも、探しやすく、写しやすい形にします。',
`<div class="two"><div><p class="ttl">全体の骨組み</p><pre>${esc(SKELETON)}</pre><p class="cap">章の番号と名前は、あとから変えないようにします。「7章の、右に開く形で」のように、会話や指示の中で呼べます。</p></div>
<div><p class="ttl">見本1件の形</p><div class="scr an"><div>${M(1)}<div><b>主ボタン</b>　<code>.btn.primary</code></div></div>
<div>${M(2)}<div class="kv"><span>使うとき</span><b>その画面でいちばん進めたい操作に。1画面に1つ。</b><span>使わないとき</span><b>取り消しや戻る操作。ふつうのボタンを使う。</b></div></div>
<div>${M(3)}<div class="row">${cell(B('保存する','p'),'通常')}${cell(B('保存する','p fc'),'フォーカス')}${cell(B('保存する','p off'),'無効')}</div></div>
<div>${M(4)}<pre class="cd">${esc('<button class="btn primary">保存する</button>')}</pre></div></div>
<ol class="lg"><li>${M(1)}<span>名前。実装で使うクラス名も並べます。</span></li><li>${M(2)}<span>使うときと、使わないとき。一行ずつ。</span></li><li>${M(3)}<span>動く見本。状態も並べます。</span></li><li>${M(4)}<span>そのまま写せるコード。</span></li></ol></div></div>`+
N(['形のコツ',['HTML1枚で、ブラウザで開くだけで見られるようにする。ビルドや外部の読み込みに頼らない。','先頭に値（CSS変数）を置き、その下に章を順に並べる。章には id を付け、目次から飛べるようにする。','見本1件ごとに、名前、使い分け、動く見本、コードをそろえる。','クラス名は実装と同じにする。モックから写せば、そのまま動く。','データは本物に近づける。長い名前、大きい金額、0件も混ぜる。','スマホの幅とPCの幅の両方で見られるようにする。モック自身のメニューが、メニューの見本になる。']],
['大きくなってきたら',['探すのに時間がかかるようになったら、画面の型（3章より後ろ）だけ別のファイルに分ける。土台と部品は、1枚にまとめたままにする。','分けても、入口は1つ。最初に読むファイルを決め、そこから全部へ飛べるようにする。','使わなくなった見本は消す。古い形が残っていると、AIがそちらを写すことがある。']]))],

['d-base','0 前提','M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c0-3 3-5 6-5s6 2 6 5',chap(0,'誰が、どこで使うかを、最初に書く','部品の見本だけでは、詰め込むのか、ゆったり作るのかが伝わりません。モックの先頭に、製品の前提を10行ほどで書いておきます。',
`<div class="scr pm"><b>この製品について</b><div class="kv"><span>製品</span><b>受注管理システム（例）</b><span>使う人</span><b>営業事務の担当者、約30人。毎日、長い時間使う</b><span>使う場面</span><b>社内のPCで入力と確認。外出先では、スマホで承認だけ</b><span>情報量</span><b>詰め込む。1画面で30行以上を見渡したい</b><span>口調</span><b>ていねい語で、短く言い切る</b><span>色</span><b>主な色は青。赤は、エラーと承認待ちだけに使う</b><span>外したコツ</span><b>スマホは承認だけなので、メニューは下に3つ並べる</b></div></div>
<p class="cap">前提の見本。モックの先頭に、このまま置きます。</p>`+
N(['書いておくもの',['使う人と、使う頻度。毎日使う人か、たまに使う人か。','使う場面と端末。机のPCか、立ったまま片手で持つスマホか。','情報量の方針。詰め込むか、絞るか。','口調。ていねい語か、くだけた言い方か。','憲法や小ネタから外した点と、その理由。']],
['先に書いておくと',['AIは、前提がないと、一般向けの広い余白で作りがちです。「業務用で、詰め込む」と一言あるだけで、出てくる画面が変わります。','見本に答えがない場面でも、前提から決められます。','長く書くと読まれません。10行ほどに収めます。']]))],

['d-token','1 土台','M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z',chap(1,'色や余白は、名前を付けた値にする','色、文字、余白などの値に名前を付け、部品はその名前だけを使います。値を1か所変えれば、全体が一緒に変わります。デザイントークンとも呼ばれます。',
`<div class="scr tks"><div><h4>色</h4><div class="tkc">${TC.map(([n,v,u])=>`<div><i style="background:${v}"></i><code>${n}</code><span>${u}</span></div>`).join('')}</div></div>
<div><h4>文字の大きさ</h4><div class="tkt">${TT.map(([n,s,u])=>`<div><code>${n}</code><b style="font-size:${s}px">あ${s}</b><span>${u}</span></div>`).join('')}</div></div>
<div class="tkv"><div><h4>余白</h4><div class="sc">${[4,8,12,16,24,32].map(n=>`<span><i style="width:${n}px;height:${n}px"></i>${n}</span>`).join('')}</div></div>
<div><h4>行の高さ</h4><div class="rh">${[[28,'詰める'],[36,'標準'],[44,'指で使う']].map(([n,t])=>`<i style="height:${n}px">${n}　${t}</i>`).join('')}</div></div>
<div><h4>角の丸み</h4><div class="rd">${[0,4,8].map(n=>`<i style="border-radius:${n}px">${n}</i>`).join('')}</div></div>
<div><h4>重なりの順</h4><p>本文 ＜ 固定の帯 ＜ メニュー ＜ ダイアログ ＜ トースト</p><h4 style="margin-top:12px">動きの速さ</h4><p>押した反応は120ミリ秒、開閉は200ミリ秒</p></div></div></div>
<p class="cap">土台の見本。色は、このページ自身の値で表示しています。</p>
<h3 class="sub">名前は、色ではなく役割で付ける</h3>
<div class="dm" style="max-width:760px"><div class="pr"><div class="ex"><small>△ ありがち</small><pre class="cd">--blue: #1f3fbf;
--red-2: #b3210b;
--gray-light: #f1f3f8;</pre><span class="sb">主な色を緑に変えると、名前がうそになる。</span></div>
<div class="ex o"><small>◎ おすすめ</small><pre class="cd">--color-main: #1f3fbf;
--color-danger: #b3210b;
--color-surface: #f1f3f8;</pre><span class="sb">色を変えても、名前はそのまま通じる。</span></div></div></div>`+
N(['入れておくもの',['色。役割ごとに10個前後。主な色、地、面、文字、補足、線、エラー、完了、注意。','文字の大きさ。5段階ほど。太さは2種類。','余白。4か8の倍数で、6段階ほど。','行の高さ、角の丸み、影、重なりの順、動きの速さ。','暗い表示を使う製品なら、明るい版と暗い版の値を対で。']],
['組み方のコツ',['部品の中に、色や寸法を直接書かない。足りなければ、先に土台へ足す。','数を増やしすぎない。似た値が2つあったら、1つにまとめる。','文字と背景の組み合わせが読める濃さ（4.5対1以上）かを、土台の段階で確かめる。','値の横に、使いどころを一言添える。AIは、その一言で選び分けます。']]))],

['d-parts','2 部品','M3 6h14v8H3zM7 10h6',chap(2,'部品は、すべての状態を並べる','部品ごとに、種類と状態を全部並べます。人もAIも、ここにある形をそのまま写して使います。無効やエラーの形が見本にないと、画面ごとに違う形が生まれます。',
`<p class="ttl">ボタンの見本</p><div class="scr mx">${[['主ボタン','保存する','p','保存しています…'],['ふつう','キャンセル','','処理しています…'],['控えめ','詳しく見る','t','読み込んでいます…'],['危険','削除する','d','削除しています…']].map(([n,t,c,w])=>`<div><b>${n}</b>${cell(B(t,c),'通常')}${cell(B(t,c+' fc'),'フォーカス')}${cell(B(t,c+' off'),'無効')}${cell(B(w,c+' off'),'処理中')}</div>`).join('')}</div>
<div class="two" style="margin-top:20px"><div><p class="ttl">入力欄の見本</p><div class="scr fs">${[['通常','','青葉商事',''],['入力中','fc','青葉',''],['エラー','bad','43万','数字で入力してください'],['無効','dis','—','今は入力できません'],['読み取り専用','ro','J-2480','']].map(([n,c,v,h])=>`<div><b class="lb">${n}</b><i class="in ${c}">${v}</i><small${c==='bad'?' class="er"':''}>${h}</small></div>`).join('')}</div></div>
<div><p class="ttl">状態ラベルの見本</p><div class="scr fs" style="display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:10px"><span class="sl">○ 下書き</span><span class="sl w">● 承認待ち</span><span class="sl">✓ 承認済み</span><span class="sl k">✓ 出荷済み</span><span class="sl x">取消</span></div><p class="cap">色だけでなく、印と言葉でも見分けられるようにします。</p></div></div>
<h3 class="sub">入れておきたい部品</h3>`+
T(['分類','部品'],[['操作','ボタン、リンク、アイコンだけのボタン、メニューを開くボタン、タブ、切り替えボタン'],['入力','文字、数値、日付、選択（プルダウン）、チェックボックス、ラジオボタン、スイッチ、検索、ファイル'],['表示','表、一覧の行、状態ラベル、大きな数字、グラフ、0件のときの表示'],['重ねるもの','ダイアログ、横から出るパネル、トースト、小さなメニュー、補足（ツールチップ）'],['案内','パンくず、ページ送り、手順の表示、進み具合']])+
`<h3 class="sub">似た部品は、使い分けを一行で書く</h3>`+
T(['迷いやすい組','使い分け'],[['チェックボックスとスイッチ','保存ボタンで確定するならチェックボックス。押した瞬間に反映するならスイッチ。'],['ラジオボタンとプルダウン','5個までなら、全部見えるラジオボタン。それより多ければプルダウン。'],['タブと切り替えボタン','中身が別のものならタブ。同じデータの見せ方を変えるなら切り替えボタン。'],['ダイアログと横から出るパネル','答えを求めるならダイアログ。一覧を見ながら作業するならパネル。'],['トーストと画面内のメッセージ','消えてよい知らせはトースト。読まないと困る知らせは、画面の中に残す。']])+
N(['見本に入れておくもの',['種類。主、ふつう、控えめ、危険など。増やしすぎない。','状態。通常、カーソルを乗せたとき、フォーカス、無効、処理中、エラー。','大きさ。2〜3段階。詰めた表の中で使う形と、指で押す形。','長い文字のとき、アイコンつきのとき、アイコンだけのときの形。']],
['組み方のコツ',['組み合わせた部品も、1つの部品として載せる。たとえば、ラベルと入力欄とエラー文の組。検索欄とボタンの組。','新しい部品が必要になったら、画面に直接作らず、先にここへ足す。','使わない部品も書いておく。例：この製品では、カード型の一覧は使わない。','部品の名前は、会話で使う呼び名にする。「主ボタン」「状態ラベル」のように。']]))],

['d-shell','3 枠とメニュー','M2 3h16v14H2zM8 3v14M8 8h10',chap(3,'どの画面にも共通の枠を、先に決める','メニュー、ヘッダー、ページの見出し。どの画面にも出てくる枠を先に決めておくと、残りは中身を入れるだけになります。',
`<div id="dshell"></div><ol class="lg"><li>${M(1)}<span><b>メニュー：</b>行き先。毎日使う業務の項目を上に、管理の項目（マスター、設定）を下にまとめます。スマホでは、ハンバーガーの中に同じ並びで入れます。</span></li><li>${M(2)}<span><b>ヘッダー：</b>全体の検索、通知、利用者。どの画面でも同じです。</span></li><li>${M(3)}<span><b>見出しの行：</b>今いる画面の名前と、その画面の主ボタン。位置を毎回そろえます。</span></li><li>${M(4)}<span><b>中身：</b>基本画面の型（4章）が入ります。</span></li><li>${M(5)}<span><b>下の帯：</b>件数、合計、保存ボタンなど。必要な画面だけに出します。スマホでは、よく使う操作をここに置きます。</span></li></ol>`+
N(['見本に入れておくもの',['PCの左メニュー。開いた形と、たたんだ形。','スマホのハンバーガーメニュー。閉じた形と、開いた形。','メニューの項目の全リスト。名前、アイコン、並び順、グループ。','今いる場所の示し方。メニューの色と、ページの見出し。','ヘッダーに置くもの。検索、通知、利用者のメニュー。','権限によって出ない項目があるなら、その一覧。']],
['組み方のコツ',['項目の名前は、名詞でそろえる（受注、在庫、請求）。動詞と混ぜない。','階層は2段まで。3段目が欲しくなったら、画面の中のタブで分ける。','使えない項目は、薄く出すより、出さない。','たたんだときはアイコンだけにし、カーソルを乗せると名前が出るようにする。','メニューを全部書き出しておく。画面を足すときに、どこへ入れるかで迷わない。','メニューの出し方そのものは、憲法の<a href="#menu">コツ1</a>に合わせる。']]))],

['d-screens','4 基本画面','M2 4h16v10H2zM7 17h6M10 14v3',chap(4,'画面は、数種類の型から選ぶ','画面を作るたびに一から考えず、型を選んで中身を入れます。業務用なら、次の4つで大半の画面をまかなえます。',
`<div id="dscr"></div>`+
N(['見本に入れておくもの',['型ごとに1枚。PCの幅とスマホの幅の両方。','型の名前。「一覧型」「詳細型」のように呼べるようにする。','型ごとの決まり。主ボタン、戻る、保存、件数の置き場所。','型どうしのつながり。一覧から詳細へ、詳細から編集へ。保存したらどこへ戻るか。']],
['組み方のコツ',['型は4〜6種類に絞る。新しい画面は、まず今ある型に当てはめてみる。','同じ型なら、同じ場所に同じものを置く。主ボタンの位置が画面ごとに違うと、毎回探すことになる。','画面を頼むときは、「受注の一覧を、一覧型で」のように型の名前で頼む。','型に収まらない画面が出てきたら、無理に合わせず、新しい型として足す。','そのほかの型の候補：検索結果、カレンダー、進み具合を並べるボード、帳票のプレビュー。']]))],

['d-master','5 設定・マスター','M3 6h9M16 6h1M3 14h2M9 14h8M12 4v4M7 12v4',chap(5,'設定とマスターは、同じ形にそろえる','マスター（部門や取引先など、元になるデータ）の管理画面と設定画面は、数が多く、作りが似ています。形を1つ決めて、すべて同じにそろえます。',
`<p class="ttl">マスター画面の見本（部門マスター）</p><div class="scr"><div class="ms"><div class="ms-l"><div class="row"><input type="search" id="msq" placeholder="部門を探す" aria-label="部門を探す"><button class="b" id="msn" data-s="msnew">新規</button></div><label class="ck2"><input type="checkbox" id="msoff">無効も表示</label><div class="ms-rows" id="msrows"></div></div><div class="ms-r" id="msform"></div><div class="ms-f" id="msfoot"></div></div></div>
<p class="cap">名前を変えると、下の帯に「未保存の変更があります」と出ます。保存せずに別の行を押すと、止めて知らせます。見本なので、ページを読み直すと元に戻ります。</p>
<p class="ttl" style="margin-top:28px">設定画面の見本</p><div class="scr"><div class="st2" id="dset"></div></div>
<p class="cap">この見本は「すぐ反映」の形です。何が変わったかを、下に一文で返します。</p>`+
N(['マスター画面のコツ',['一覧と編集の組で作り、どのマスターも同じ配置にする。','削除ではなく「無効にする」を基本にする。過去のデータが使っている値を消すと、記録が読めなくなる。','コードは、登録したあとは変えられないものとして、読み取り専用で見せる。','未保存の変更があるまま離れようとしたら、止めて知らせる。','並び順、検索、無効の表示の切り替えを付ける。','件数が多いマスターには、CSVの取り込みと書き出し、複製して登録を用意する。','誰がいつ変えたかを残す。']],
['設定画面のコツ',['分類して並べる。PCは左に分類、スマホは分類の一覧から中へ進む。','設定ごとに、何が変わるかを一文で添える。','「すぐ反映」か「保存ボタンで反映」かを、製品全体でどちらかに決める。','影響が大きい設定は、変える前に確かめる。誰に影響するかも書く。','既定に戻せるようにする。','権限がなくて変えられない設定は、理由を添えて、読み取り専用で見せる。']]))],

['d-wizard','6 ウィザード','M2 16h5v-5h5V6h6',chap(6,'ウィザードは、枠と4つの場面を用意する','ウィザードは画面の数が多いぶん、作るたびに形がぶれやすいところです。枠と、4つの場面（途中、エラー、確認、完了）を見本にしておきます。どんなときに使うかは、憲法の<a href="#wizard">コツ3</a>を見てください。',
`<p class="ttl">手順の表示の、4つの状態</p><ol class="stp lgd nar" aria-label="手順の表示の状態の見本"><li class="dn"><i>✓</i><span>済んだ</span></li><li class="cu"><i>2</i><span>今ここ</span></li><li><i>3</i><span>これから</span></li><li class="ng"><i>!</i><span>エラーあり</span></li></ol>
<p class="ttl">ウィザードの見本（利用者を追加する）</p><div class="scr nar"><ol class="stp" id="zstp" aria-label="手順"></ol><div class="wz-b" id="zbody"></div><div class="wz-f" id="zfoot"></div></div>
<p class="cap">氏名を空のまま「次へ」を押すと、エラーの場面になります。最後まで進むと、確認と完了の場面が見られます。</p>`+
N(['見本に入れておくもの',['枠。手順の表示、中身、下に固定した「戻る」と「次へ」。','手順の表示の4つの状態。済んだ、今ここ、これから、エラーあり。','エラーの場面。どの手順の、どの欄かが分かる形。','確認の場面。選んだ内容の一覧と、各項目へ戻る「直す」。','完了の場面。できたことと、次の行き先を2つまで。','途中でやめるときの確認。']],
['組み方のコツ',['手順は3〜5個。1つの手順で決めることは1つ。','手順の名前は短い名詞にし、ボタンには行き先も書く（次へ：権限）。','戻っても、入力は消さない。','最後のボタンは「次へ」ではなく、起きることを書く（追加する）。','完了のあとは、結果が見える場所へ戻す。追加した行が分かるようにする。','長くなる手続きは、途中の内容を下書きとして残せるようにする。']]))],

['d-data','7 一覧と閲覧','M2 3h16v14H2zM2 7h16M2 13h16',chap(7,'一覧は、開き方と掘り下げ方まで決める','一覧は業務用の中心です。上下の固定（憲法の<a href="#table">コツ4</a>）に加えて、行を押したあとの開き方と、集計から明細への掘り下げ方まで決めておくと、画面ごとの差が出ません。',
`<p class="ttl">行を押したときの開き方</p><div id="dopen"></div>
<p class="ttl" style="margin-top:28px">集計から明細への掘り下げ</p><div class="scr dr2 nar" id="ddrill"></div>
<p class="cap">棒を押すと、月、取引先、明細の順に掘り下げます。上の帯で今の場所が分かり、どの段にも1回で戻れます。</p>`+
N(['見本に入れておくもの',['上に固定する帯（条件、検索、主ボタン、列名）と、下に固定する帯（件数、合計、一括の操作）。','絞り込みの形。よく使う条件は出しておき、細かい条件は開いて設定する。','並べ替え、表示する列の切り替え、条件の保存。','行を選んで、まとめて操作する形。','行を押したときの開き方。','集計から明細への掘り下げと、今どこを見ているかの表示。','表とグラフの切り替え、CSVなどへの書き出し。']],
['組み方のコツ',['開き方は、製品の中で1つを基本にする。例外は、理由を書いておく。','詳細から戻ったとき、条件、並び順、スクロールの位置を元のまま残す。','掘り下げるたびに、今の位置をパンくずで見せる。','件数が多いときの進み方（ページ送りか、続きを読み込むか）を1つに決める。業務用は、件数と位置が分かるページ送りが向く。','絞り込みの条件は、URLにも持たせる。同じ画面を人に渡せる。','書き出しは、今表示している条件と列のままで出す。']]))],

['d-notice','8 通知',BELL,chap(8,'出来事ごとに、知らせ方を決めておく','保存できた。失敗した。依頼が届いた。出来事のたびに知らせ方を考えると、画面ごとにばらばらになります。出来事の種類と知らせ方の対応を、先に表にしておきます。',
`<p class="ttl">出来事を起こしてみる</p><div class="seg" role="group" aria-label="出来事を起こす">${['保存できた','入力に誤りがある','通信に失敗した','削除を押した','依頼が届いた','書き出しが終わった','メンテナンスの予定がある'].map((t,i)=>`<button class="b" id="ev${i}" data-s="ev" data-v="${i}">${t}</button>`).join('')}</div>
<div class="scr nt nar" id="dnt"></div><p class="cap" id="dwhy" aria-live="polite"></p>
<h3 class="sub">出来事と知らせ方の対応表（例）</h3>`+
T(['出来事','例','知らせ方','消え方'],[['うまくいった','保存した、送信した','トースト。画面の端に小さく','数秒で、自動で消える'],['元に戻せる操作をした','一覧から外した、しまった','トーストに「元に戻す」を付ける','数秒で、自動で消える'],['入力に誤りがある','必須が空、形式が違う','その欄のすぐ下に、直し方と一緒に','直したら消える'],['操作が失敗した','通信エラー、保存できない','画面の中のメッセージ。やり直すボタンつき','自動では消さない'],['取り消せない操作をする','完全に削除、送信の確定','確認のダイアログ','選ぶまで閉じない'],['自分あての出来事が起きた','承認の依頼、コメント','ベルの数と、通知の一覧','読むまで残る'],['長い処理が終わった','書き出し、取り込み','トーストと、通知の一覧の両方','一覧には残る'],['全員に知らせたい','メンテナンス、障害','画面の上の帯','期間が終わるか、閉じるまで'],['画面を見ていない人に知らせたい','期限が近い、依頼が届いた','メール、プッシュ通知','受け取るかどうかを設定で選べる']])+
N(['見本に入れておくもの',['知らせ方の部品。トースト、画面内のメッセージ、上の帯、確認のダイアログ、通知の一覧とベルの数。','強さの段階。お知らせ、成功、注意、エラーの4つ。色だけでなく、印と言葉でも区別する。','出来事と知らせ方の対応表。','通知1件の形。誰が、何を、いつ。未読の印。押すと、その画面へ移る。','メールやプッシュ通知の文面の型と、受け取るかどうかの設定画面。']],
['組み方のコツ',['文面は「何が起きたか。どうすればよいか。」の順で書く。','成功は控えめに。エラーは消さずに残し、直し方を添える。','読まないと困ることを、自動で消えるトーストに載せない。','取り消せない操作は、事前に確認する。取り消せる操作は、確認より「元に戻す」。','作業中の人を止めない。届いた依頼は数で知らせ、開くかどうかは本人が決める。','同じ種類が続いたら、「ほか3件」のようにまとめる。','通知の多さは、設定で選べるようにする。多すぎる通知は、読まれなくなる。']]))],

['d-state','9 状態','M10 2v4M10 14v4M2 10h4M14 10h4M4.5 4.5l2.8 2.8M12.7 12.7l2.8 2.8',chap(9,'うまくいかないときの見た目も、並べておく','データがあって、うまく動いている画面だけを見本にすると、それ以外の場面は作る人まかせになります。どの画面にも起こる状態を、並べて見せておきます。',
`<div class="sg">${[['読み込み中','<i class="br" style="width:90%"></i><i class="br" style="width:70%"></i><i class="br" style="width:82%"></i><i class="br" style="width:64%"></i>','1秒をこえそうなら、枠だけ先に出す。'],
['はじめての0件',`<div class="c"><b>まだ受注がありません</b><span class="sb">最初の受注を登録すると、ここに並びます。</span>${B('受注を登録','p')}</div>`,'次にやることを、1つ置く。'],
['絞り込んだ結果の0件',`<div class="c"><b>条件に合う受注がありません</b><span class="sb">部門：海外　状態：承認待ち</span>${B('条件を消す')}</div>`,'今の条件を見せ、消せるようにする。'],
['エラー',`<div class="c"><b class="er">読み込めませんでした</b><span class="sb">通信を確かめて、もう一度試してください。</span>${B('もう一度試す','p')}</div>`,'何が起きたかと、次にできること。'],
['権限がない','<div class="c"><b>この画面を見る権限がありません</b><span class="sb">必要なときは、管理者に依頼してください。</span></div>','理由と、頼む相手を書く。'],
['極端なデータ',`<table class="tt"><tr><th>取引先<th class="r" style="width:9.5em">金額</tr><tr><td>${LONG}<td class="r">1,234,567,890</tr><tr><td>—<td class="r">0</tr></table>`,'長い名前、大きい数、空の値でも崩れない。']].map(([t,h,c])=>`<div><div class="scr"><small>${t}</small>${h}</div><p class="cap">${c}</p></div>`).join('')}</div>`+
N(['見本に入れておくもの',['読み込み中。短いなら何も出さず、長いなら枠や進み具合を出す。','0件を2種類。はじめての0件と、絞り込んだ結果の0件。','エラー。何が起きたかと、次にできること。','権限がないとき。通信がないとき。','極端なデータ。長い名前、桁の多い金額、空の値、1件だけ、数千件。']],
['組み方のコツ',['状態は、画面の型ごとに見せる。一覧型の0件、詳細型のエラー、のように。','0件の画面には、次にやることを1つ置く。','モックに、状態を切り替えるボタンを付けておくと、確かめやすい。','画面ができたら、この章の状態を順に当てはめて点検する。']]))],

['d-words','10 言葉と書式','M3 3h14v10H9l-4 4v-4H3z',chap(10,'同じものは、同じ言葉で呼ぶ','見た目がそろっていても、画面ごとに「顧客」「得意先」「取引先」と呼び名が違うと、使う人は別のものだと受け取ります。言葉と数字の書き方も、デザインシステムの一部です。',
`<h3 class="sub" style="margin-top:0">用語集（例）</h3>`+
T(['使う言葉','使わない言葉','意味'],[['取引先','顧客、得意先、お客様','受注の相手の会社'],['登録する','追加する、作成する、新規','新しく作る'],['保存する','更新する、確定する、OK','変更を残す'],['無効にする','削除する（マスターの場合）','使えなくするが、記録は残す'],['承認待ち','未承認、申請中','承認を待っている状態']])+
`<h3 class="sub">書式（例）</h3>`+
T(['種類','書き方','決まり'],[['日付','2026/12/25（金）','年は4桁。曜日は、必要な画面だけ'],['時刻','14:05','24時間で書く'],['金額','437,000円','3桁ごとに区切り、右にそろえる'],['件数','12件','単位を付ける'],['割合','8.5%','小数は1桁まで'],['期間','12/01〜12/31','始まりと終わりを「〜」でつなぐ'],['値がない','—','空白のままにしない']])+
N(['入れておくもの',['用語集。使う言葉、使わない言葉、意味。','ボタンの言葉。登録する、保存する、削除するなど、動詞の一覧。','メッセージの型。成功、エラー、確認の書き出し方。','日付、時刻、金額、数の書式。値がないときの表し方。','口調。ていねい語か、くだけた言い方か。']],
['組み方のコツ',['現場で使われている言葉を選ぶ。作る側の呼び名（レコード、フラグなど）は画面に出さない。','状態の名前は、一覧、詳細、通知のどこでも同じにする。','用語集は、画面に出てくる言葉だけにする。増やしすぎると読まれない。','AIに画面を頼むと、言い換えが混ざりやすい。用語集があると、そろえてもらえる。']]))],

['d-more','11 そのほか','M4 10h1M9.5 10h1M15 10h1',chap(11,'必要になったら足す章','最初から全部そろえる必要はありません。その機能を作ることになったら、画面より先にモックへ章を足します。',
T(['章','入れておくもの','足すとき'],[['ログインと権限','ログイン、パスワードの再設定、権限ごとの見え方','最初に人へ見せる前'],['取り込みと書き出し','ファイルの選択、中身の確認、結果（成功と失敗の件数）','CSVやExcelを扱うとき'],['印刷と帳票','用紙の向き、余白、ページの区切り、見出しのくり返し','紙やPDFで出すとき'],['ヘルプとはじめての案内','補足の出し方、使い方への入口、はじめての画面','使う人が増えるとき'],['キーボード操作','ショートカットの一覧、フォーカスの順','入力の多い業務用'],['アイコン','使うアイコンの一覧と意味','アイコンが10個をこえたら'],['グラフの色','系列の色の順、強調の色、単位の書き方','グラフを2枚以上作るとき'],['暗い表示','土台の色の暗い版と、部品の見え方','暗い表示に対応するとき'],['メールの文面','件名の型、本文の型、差出人','システムからメールを送るとき'],['更新の記録','いつ、何を足したか、変えたか','最初から']]))],

['d-grow','育て方','M4 10l4 4 8-9',sec('d-grow','','小さく作って、使いながら育てる','最初から完成させようとすると、モック作りで止まってしまいます。最初の画面に必要な分だけ作り、画面を足すたびにモックも足していきます。',
`<div class="stg"><div><p class="no">1　${STG[0]}</p><ul><li>0章 前提</li><li>1章 土台</li><li>2章 部品（ボタン、入力欄、表、状態ラベルから）</li><li>3章 枠とメニュー</li></ul></div>
<div><p class="no">2　${STG[1]}</p><ul><li>4章 基本画面（最初に作る画面の型から）</li><li>7章 一覧と閲覧（業務用なら早めに）</li><li>8章 通知（トーストとエラーから）</li><li>9章 状態</li><li>10章 言葉と書式</li></ul></div>
<div><p class="no">3　${STG[2]}</p><ul><li>5章 設定・マスター</li><li>6章 ウィザード</li><li>8章の続き（通知の一覧、メール）</li><li>11章 そのほか</li></ul></div></div>
<h3 class="sub">モックの点検表</h3><p style="margin-bottom:10px" id="ckn" aria-live="polite"></p><ul class="chk" id="dchk"></ul>`+
N(['運用のコツ',['置き場所を1つに決め、AIへの指示に書く。','画面より先にモックを直す。新しい部品や型は、モックに足してから使う。','実装とずれたら、その場でどちらかに合わせる。','変えたら、更新の記録に一行残す。']],
['AIと一緒に育てるとき',['画面を作ってもらったあと、モックにない形が出てきたら、採用するか直すかを決める。採用するなら、モックに足す。','「モックと違うところを挙げて」と頼むと、ずれを見つけやすい。','章を足すときも、最初に見本を1件だけ作ってもらい、形を確かめてから数を増やす。']]))],

['d-ai','AIに渡す指示文','M10 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',sec('d-ai','','AIに渡す指示文','条件を入れると、モックを作ってもらうための指示文ができます。できたモックを使って画面を作るときの指示文は、憲法の<a href="#ai">「AIに渡す指示文」</a>にあります。',
`<div class="pf"><div><label for="ain">製品の名前</label><input type="text" id="ain" placeholder="例: 受注管理システム" autocomplete="off"></div><div><label for="aip">モックの置き場所</label><input type="text" id="aip" autocomplete="off" spellcheck="false"></div>
<div><span class="lbx">製品の種類</span><div id="dpk"></div></div><div><span class="lbx">主に使う端末</span><div id="dpd"></div></div><div><span class="lbx">頼むこと</span><div id="dpm"></div></div></div>
<p style="margin-bottom:12px"><button class="b p" data-a="copy" data-t="dprompt">指示文をコピー</button></p><pre id="dprompt"></pre>
<p class="cap">見本に出てくる名前や数字は、すべて架空のものです。</p>`)]];

/* ---------- 組み立て ---------- */
$('v-ds').innerHTML=`<div class="band" id="ds"><h1>デザインシステムの組み方</h1>
<p class="lead">製品ごとに用意するモックHTMLに、何を、どんな形で入れておくとよいかの指針です。「憲法」の<a href="#mock">コツ5</a>を、章立てまで具体的にしました。どれも推奨なので、製品に合わせて足し引きしてください。</p>
<div class="two"><div><p class="ttl">下から順に、3つの層で組む</p><div class="lay"><div><b>画面の型</b><span>枠とメニュー、基本画面、設定・マスター、ウィザード、一覧、通知</span><small>3〜8章</small></div><div><b>部品</b><span>ボタン、入力欄、表、状態ラベルなど</span><small>2章</small></div><div><b>土台</b><span>色、文字、余白などの値</span><small>1章</small></div></div>
<p class="cap">上の層は、下の層にあるものだけで組みます。前提（0章）、状態（9章）、言葉と書式（10章）は、すべての層に関わります。</p></div>
<div><p class="ttl">おすすめの章立て</p><div id="dmap"></div><p class="cap">製品の種類を選ぶと、各章に入れるものの例が変わります。</p></div></div></div>
<div id="dlist">${SECS.map(s=>s[3]).join('')}</div>`;
$('nv-ds').innerHTML=`<a href="#ds" title="はじめに">${I('M3 9l7-6 7 6v8H3z')}<span>はじめに</span></a>`+SECS.map(([id,n,p])=>`<a href="#${id}" title="${n}">${I(p)}<span>${n}</span></a>`).join('');

/* ---------- はじめに：章立て ---------- */
const map=()=>{put('dmap',seg('製品の種類','kind',KN,X.kind)+`<ol class="chs">${CH.map(([id,n,c,s],i)=>`<li><a href="#${id}"><b>${i}</b>${n}</a><span>${c[X.kind]}</span><small class="s${s}">${STG[s]}</small></li>`).join('')}</ol>`);
 document.querySelectorAll('.knd').forEach(p=>{p.hidden=!X.kind;p.textContent=X.kind?`${KN[X.kind]}の製品では、この章に「${CH[p.dataset.i][2][X.kind]}」を入れます。下の見本は業務用の例です。`:''})};

/* ---------- 3章：枠 ---------- */
const NAV=[['受注','M3 3h14v14H3zM6 8h8M6 12h5',1],['在庫','M3 7l7-4 7 4v8l-7 3-7-3zM3 7l7 3 7-3M10 10v8'],['請求','M5 2h10v16l-2-2-3 2-3-2-2 2zM8 7h4M8 11h4']],ADM=[['マスター','M3 4h14v4H3zM3 12h14v4H3z'],['設定','M3 6h9M16 6h1M3 14h2M9 14h8M12 4v4M7 12v4']];
const shell=()=>{const m=X.shell,ph=m>1,it=a=>a.map(([t,p,on])=>`<div${on?' class="on"':''}>${I(p)}<span>${t}</span></div>`).join('');
 put('dshell',seg('枠の見本の切り替え','shell',['PC：開いた形','PC：たたんだ形','スマホ','スマホ：メニューを開いた形'],m)+
 `<div class="scr ap${m===1?' f1':''}${ph?' ph':''}${m===3?' op':''}"><div class="ap-nav">${M(1)}<b>受注管理</b><small>業務</small>${it(NAV)}<small>管理</small>${it(ADM)}${ph?'':`<div class="fo">${I(m?'M8 4l6 6-6 6':'M12 4l-6 6 6 6')}<span>たたむ</span></div>`}</div>
 <div class="ap-m"><div class="ap-hd">${ph?(m===2?M(1):'')+I(m===3?'M4 4l12 12M16 4L4 16':'M2 5h16M2 10h16M2 15h16')+'<b>受注</b>':'<i class="in">検索</i>'}<span class="sp">${M(2)}${I(BELL)}<span class="u">佐</span></span></div>
 <div class="ap-tt">${M(3)}<b>受注一覧</b>${ph?'':`<span class="sp">${B('新規登録','p')}</span>`}</div>
 <div class="ap-bd">${M(4)}${[92,78,86,60,88,72].map(w=>`<i class="br" style="width:${w}%"></i>`).join('')}</div>
 <div class="ap-ft">${M(5)}${ph?B('新規登録','p'):'<span>80件</span><span class="sp">合計 12,480,000円</span>'}</div></div></div>`)};

/* ---------- 4章：画面の型 ---------- */
const SCR=[
['一覧型',`<div class="ap-tt"><b>受注一覧</b><span class="sp">${B('新規登録','p')}</span></div><div class="row fx"><i class="in">部門：すべて</i><i class="in">状態：すべて</i><i class="in sb">検索</i></div>${otbl}<div class="ap-ft"><span>12件</span><span>合計 2,340,000円</span><span class="sp">‹　1 / 3　›</span></div>`,
 ['主ボタンは、右上に1つ。','条件は、表のすぐ上。','件数と合計は、下の帯。','行を押すと、詳細へ。']],
['詳細型',`<div class="pad"><span class="lk">‹ 受注一覧</span><div class="ap-tt" style="padding:0"><b>J-2480　青葉商事</b><span class="sl w">● 承認待ち</span><span class="sp row">${B('編集')}${B('承認する','p')}</span></div><div class="kv2"><span>受注日</span><b>2026/12/25</b><span>部門</span><b>営業一課</b><span>担当</span><b>佐藤</b><span>金額</span><b>437,000円</b></div><div class="tabs2"><span class="on">明細</span><span>履歴</span><span>添付</span></div><table class="tt"><tr><th>品名<th class="r">数量<th class="r">金額</tr><tr><td>部品A<td class="r">120<td class="r">312,000</tr><tr><td>部品B<td class="r">50<td class="r">125,000</tr></table></div>`,
 ['戻る先は、左上。','名前と状態を、見出しに。','操作は右上。主ボタンは1つ。','関連する情報は、タブで分ける。']],
['登録・編集型',`<div class="ap-tt"><b>受注の登録</b></div><div class="pad fm" style="padding-top:0;gap:0"><p class="grp">基本情報</p><b class="lb">取引先<i class="tg">必須</i></b><i class="in" style="width:220px">青葉商事</i><b class="lb">受注日<i class="tg">必須</i></b><i class="in" style="width:140px">2026/12/25</i><p class="grp" style="margin-top:6px!important">金額</p><b class="lb">金額（円）</b><i class="in bad" style="width:140px;margin-bottom:2px">43万</i><p class="er" style="font-size:13px">数字で入力してください。例: 430000</p></div><div class="ap-ft"><span class="sp row">${B('キャンセル')}${B('保存する','p')}</span></div>`,
 ['項目はグループに分け、入力する順に上から。','必須には「必須」と書く。','エラーは、欄のすぐ下。','保存ボタンは、下に固定。']],
['ホーム型',`<div class="ap-tt"><b>ホーム</b></div><div class="pad" style="padding-top:0;gap:14px"><div><p class="grp">対応が必要なもの</p><div class="til"><div class="w"><b>3<small>件</small></b>承認待ち</div><div><b>5<small>件</small></b>納期が近い</div><div><b>1<small>件</small></b>差し戻し</div></div></div><div><p class="grp">最近の受注</p>${OD.slice(0,3).map(o=>`<div class="rw li2"><span>${o[0]}</span><span class="el">${o[2]}</span><span>${yen(o[5])}</span></div>`).join('')}</div><div><p class="grp">お知らせ</p><p>12月28日（月）の22時から、メンテナンスを行います。</p></div></div>`,
 ['やることを最初に、件数つきで。','数字を押すと、絞り込んだ一覧へ。','飾りのグラフより、次の行動につながる数字を。']]];
const screens=()=>{const [n,h,r]=SCR[X.scr];put('dscr',seg('画面の型の切り替え','scr',SCR.map(s=>s[0]),X.scr)+`<div class="two"><div class="scr sc4">${h}</div><div><h3>${n}の決まり</h3><ul style="padding-left:1.2em">${r.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`)};

/* ---------- 5章：マスターと設定 ---------- */
const MS={list:[['D01','営業一課',10,1],['D02','営業二課',20,1],['D03','海外',30,1],['D04','経理',40,1],['D05','企画室',50,0]],sel:0,d:null,q:'',off:false,msg:'',bad:false,nw:false};
const msPick=i=>{MS.nw=i<0;if(i>=0)MS.sel=i;const r=MS.list[i];MS.d=r?{n:r[1],o:String(r[2]),on:!!r[3]}:{n:'',o:String((MS.list.length+1)*10),on:true};MS.msg='';MS.bad=false};
const msDirty=()=>{const r=MS.list[MS.sel],d=MS.d;return MS.nw||d.n!==r[1]||d.o!==String(r[2])||d.on!==!!r[3]};
const msRows=()=>{const q=MS.q.trim().toLowerCase();put('msrows',MS.list.map((r,i)=>(r[3]||MS.off||(i===MS.sel&&!MS.nw))&&(!q||(r[0]+r[1]).toLowerCase().includes(q))?`<button id="msr${i}" data-s="mssel" data-v="${i}"${i===MS.sel&&!MS.nw?' aria-current="true"':''}><code>${r[0]}</code><span class="el">${esc(r[1])}</span>${r[3]?'':'<i class="tg">無効</i>'}</button>`:'').join('')||'<p class="sb">合う部門がありません。</p>')};
const msForm=()=>{const d=MS.d,r=MS.list[MS.sel];put('msform',`<p class="ttl">${MS.nw?'部門の登録':esc(r[1])+' の編集'}</p>
 <label class="lb" for="msc">コード</label><input type="text" id="msc" readonly value="${MS.nw?'保存すると自動で付きます':r[0]}" style="max-width:${MS.nw?260:120}px"><p class="sb fh">${MS.nw?'':'登録したあとは変えられません。'}</p>
 <label class="lb" for="msnm">名前<i class="tg">必須</i></label><input type="text" id="msnm" value="${esc(d.n)}" style="max-width:260px" aria-describedby="msne" autocomplete="off"><p class="er fh" id="msne"></p>
 <label class="lb" for="mso">並び順</label><input type="text" inputmode="numeric" id="mso" value="${esc(d.o)}" style="max-width:120px" autocomplete="off"><p class="sb fh">小さい数字ほど、上に並びます。</p>
 <span class="lb" id="msol">状態</span><button class="swt" role="switch" id="mson" data-s="mson" aria-checked="${d.on}" aria-labelledby="msol"><i></i><span>${d.on?'有効':'無効（新しい入力の選択肢に出ません）'}</span></button>
 ${MS.nw?'':'<p class="sb">最終更新：2026/12/20 14:05　田中</p>'}`)};
const msFoot=()=>{const dy=msDirty();put('msfoot',`<span role="status"${MS.bad?' class="er"':''}>${MS.msg||(dy?'未保存の変更があります。':'')}</span><span class="row"><button class="b" id="msu" data-s="msundo"${dy?'':' disabled'}>${MS.nw?'やめる':'変更を戻す'}</button><button class="b p" id="mss" data-s="mssave"${dy?'':' disabled'}>${MS.nw?'登録する':'保存する'}</button></span>`)};
const msAll=()=>{msRows();msForm();msFoot()};
const msStop=()=>{MS.msg='未保存の変更があります。保存するか、戻してから移ってください。';MS.bad=true;msFoot()};

const SET=[['通知',[['mail','承認の依頼を、メールでも受け取る','自分あての依頼が届いたときに、メールでも知らせます。'],['digest','毎朝のまとめを受け取る','前の日の受注を、朝8時にまとめて送ります。']]],
['表示',[['rows','1ページの行数','一覧で、一度に表示する行の数です。',['30','50','100']],['unit','金額の単位','一覧と集計での、金額の表し方です。',['円','千円']]]],
['帳票',[['dept','請求書のあて名に、部署名を入れる','取引先に部署名が登録されているとき、会社名の下に入ります。'],['seal','請求書に社印を入れる','管理者が登録した印の画像を、右上に入れます。']]]];
const SDEF={mail:1,digest:0,rows:1,unit:0,dept:1,seal:0},ST={cat:0,v:{...SDEF},msg:''};
const setting=()=>{const rows=SET[ST.cat][1];put('dset',`<div class="st2-c" role="group" aria-label="設定の分類">${SET.map(([n],i)=>`<button id="sc${i}" data-s="cat" data-v="${i}"${i===ST.cat?' aria-current="true"':''}>${n}</button>`).join('')}</div>
 <div class="st2-b">${rows.map(([k,t,d,o])=>`<div class="srow"><div><b id="sl-${k}">${t}</b><small>${d}</small></div>${o?`<div class="seg" role="group" aria-labelledby="sl-${k}">${o.map((x,i)=>`<button class="b" id="so-${k}${i}" data-s="sopt" data-k="${k}" data-v="${i}" aria-pressed="${ST.v[k]===i}">${x}</button>`).join('')}</div>`:`<button class="swt" role="switch" id="sw-${k}" data-s="sset" data-k="${k}" aria-checked="${!!ST.v[k]}" aria-labelledby="sl-${k}"><i></i><span>${ST.v[k]?'オン':'オフ'}</span></button>`}</div>`).join('')}</div>
 <div class="ms-f"><span role="status">${ST.msg||'変更は、すぐに保存されます。'}</span><button class="b" id="srs" data-s="sreset">この分類を既定に戻す</button></div>`)};
const sfind=k=>SET.flatMap(s=>s[1]).find(r=>r[0]===k);

/* ---------- 6章：ウィザード ---------- */
const ZS=['基本情報','権限','通知','確認'],ZR=[['見るだけ','受注や在庫を見られます。変更はできません。'],['入力できる','受注の登録と編集ができます。'],['管理者','利用者やマスターの管理もできます。']];
const Z={s:0,n:'',r:1,m:true,err:false,q:false,done:0};
const zstp=()=>put('zstp',ZS.map((t,i)=>{const k=Z.done||i<Z.s?'dn':i===Z.s?(Z.err?'ng':'cu'):'';return`<li class="${k}"${k==='cu'||k==='ng'?' aria-current="step"':''}><i>${k==='dn'?'✓':k==='ng'?'!':i+1}</i><span>${t}${k==='dn'?'<span class="vh">（済み）</span>':k==='ng'?'<span class="vh">（エラーあり）</span>':''}</span></li>`}).join(''));
const wiz=()=>{const s=Z.s;let b,f='';
 if(Z.done===1)b=`<p class="ok2" role="status">✓ ${esc(Z.n)}さんを追加しました</p><p>招待のメールを送りました。本人が初めてログインすると、使えるようになります。</p><div class="row"><button class="b p" id="zl" data-s="zlist">利用者の一覧へ</button><button class="b" id="za" data-s="zreset">続けて追加する</button></div>`;
 else if(Z.done===2)b=`<p class="ttl">利用者の一覧</p><div class="rw li2 hl2"><span class="el">${esc(Z.n)}</span><i class="tg">いま追加</i></div><div class="rw li2"><span class="el">佐藤（営業一課）</span></div><div class="rw li2"><span class="el">田中（経理）</span></div><p class="sb">完了のあとは、結果が見える場所へ戻します。追加した行が分かるようにしておきます。</p><button class="b" id="zr" data-s="zreset">見本を最初に戻す</button>`;
 else if(Z.q)b=`<div class="dl" role="alertdialog" aria-labelledby="zqt" aria-describedby="zqd" style="justify-items:start"><b id="zqt">追加をやめますか？</b><p id="zqd">入力した内容は消えます。</p><div class="row"><button class="b" id="zs" data-s="zstay">入力を続ける</button><button class="b d" id="zq2" data-s="zreset">やめる</button></div></div>`;
 else{b=[`<h3>基本情報</h3><label class="lb" for="zn">氏名<i class="tg">必須</i></label><input type="text" id="zn" value="${esc(Z.n)}" style="max-width:260px"${Z.err?' class="bad"':''} aria-describedby="zne" autocomplete="off" placeholder="例: 山田 花子"><p class="er fh" id="zne">${Z.err?'氏名を入力してください。':''}</p>`,
  `<h3>権限</h3>${ZR.map(([t,d],i)=>`<label class="opt"><input type="radio" name="zr" id="zr${i}" data-zr="${i}"${Z.r===i?' checked':''}><span>${t}<small>${d}</small></span></label>`).join('')}`,
  `<h3>通知</h3><label class="opt"><input type="checkbox" id="zm"${Z.m?' checked':''}><span>承認の依頼を、メールでも知らせる<small>あとから、本人が設定で変えられます。</small></span></label>`,
  `<h3>この内容で追加します</h3><dl>${[['氏名',esc(Z.n)],['権限',ZR[Z.r][0]],['通知',Z.m?'メールでも知らせる':'メールでは知らせない']].map(([k,v],i)=>`<dt>${k}</dt><dd>${v}<button class="lkb" id="zg${i}" data-s="zgo" data-v="${i}" aria-label="${k}を直す">直す</button></dd>`).join('')}</dl>`][s];
  f=`<button class="b" id="zq" data-s="zquit">やめる</button><span class="sp row">${s?`<button class="b" id="zb" data-s="zback">戻る：${ZS[s-1]}</button>`:''}<button class="b p" id="zx" data-s="znext">${s<3?'次へ：'+ZS[s+1]:'追加する'}</button></span>`}
 zstp();put('zbody',b);put('zfoot',f)};
const zfocus=()=>$(['zn','zr'+Z.r,'zm'][Z.s])?.focus();

/* ---------- 7章：開き方と掘り下げ ---------- */
let orow=-1,olast=-1;
const okv=r=>`<div class="kv"><span>日付</span><b>${r[1]}</b><span>部門</span><b>${r[3]}</b><span>担当</span><b>${r[6]}</b><span>状態</span><b>${r[4]}</b></div>`;
const opn=()=>{const m=X.open,r=OD[orow];let h;
 if(m===2&&r)h=`<div class="op-h"><button class="lkb" id="ob" data-s="oclose">‹ 受注一覧に戻る</button></div><div class="op-d"><b>${r[0]}　${r[2]}</b>${okv(r)}<div class="row">${B('編集')}${B('承認する','p')}</div><p class="sb">戻ると、見ていた行と絞り込みの条件が、そのまま残っています。</p></div>`;
 else h=`<div class="op-h"><span>受注一覧</span><span class="sb">状態：すべて　${OD.length}件</span></div><div class="op-2"><div class="op-l">${OD.map((o,j)=>`<button class="orow" id="or${j}" data-s="orow" data-v="${j}" ${m?(j===(m===1?orow:olast)?'aria-current="true"':''):`aria-expanded="${j===orow}"`}><span>${o[0]}</span><span class="el">${o[2]}</span><span class="r">${yen(o[5])}</span><span aria-hidden="true">${m?'›':j===orow?'▾':'▸'}</span></button>${!m&&j===orow?`<div class="op-x">${okv(o)}<span class="lk">詳細を開く</span></div>`:''}`).join('')}</div>
 ${m===1&&r?`<div class="op-p" role="region" aria-label="${r[0]}の内容"><div class="rw"><b class="el">${r[0]}　${r[2]}</b><button class="b" id="oc" data-s="oclose" aria-label="閉じる">×</button></div>${okv(r)}<b>${yen(r[5])}円</b></div>`:''}</div>`;
 put('dopen',seg('行を押したときの開き方','open',['その場で開く','右に開く','ページを移る'],m)+`<div class="scr op nar">${h}</div><p class="cap">${['<b>向いているとき：</b>中身が数項目で、確かめるだけのとき。前後の行と見比べられます。','<b>向いているとき：</b>一覧を見ながら、次々に確かめたり直したりするとき。行を押し替えるだけで、中身が変わります。','<b>向いているとき：</b>編集する項目や、関連する情報が多いとき。戻ったときに、一覧の位置と条件を残します。'][m]}</p>`)};

const DD=[['10月',[['青葉商事',[['J-2391','10/06',212000],['J-2402','10/19',98000]]],['東山電機',[['J-2395','10/09',130000]]],['白樺物流',[['J-2410','10/27',164000],['J-2412','10/30',72000]]]]],
['11月',[['青葉商事',[['J-2431','11/04',305000]]],['東山電機',[['J-2436','11/11',88000],['J-2440','11/18',146000]]],['みなと食品',[['J-2447','11/26',92000]]]]],
['12月',[['青葉商事',[['J-2468','12/08',254000],['J-2480','12/25',437000]]],['東山電機',[['J-2479','12/25',130000]]],['白樺物流',[['J-2478','12/24',386000]]],['みなと食品',[['J-2477','12/24',92000]]]]]];
const sum=a=>a.reduce((t,x)=>t+x,0),csum=c=>sum(c[1].map(o=>o[2])),msum=m=>sum(m[1].map(csum));
let dr=[];
const drill=()=>{const m=DD[dr[0]],c=m&&m[1][dr[1]],crumb=['売上',m&&m[0],c&&c[0]].filter(Boolean);let mid,tot,n;
 if(c){mid=`<table class="tt"><thead><tr><th>番号<th>日付<th class="r">金額（円）</tr></thead><tbody>${c[1].map(o=>`<tr><td>${o[0]}<td>${o[1]}<td class="r">${yen(o[2])}</tr>`).join('')}</tbody></table>`;tot=csum(c);n=c[1].length+'件'}
 else{const l=m?m[1].map(x=>[x[0],csum(x)]):DD.map(x=>[x[0],msum(x)]),mx=Math.max(...l.map(x=>x[1]));tot=sum(l.map(x=>x[1]));n=l.length+(m?'社':'か月');
  mid=l.map(([t,v],i)=>`<button class="g2" id="dg${i}" data-s="drin" data-v="${i}" aria-label="${t}、${yen(v/1000)}千円。内訳を見る"><span>${t}</span><i style="width:${v/mx*100}%"></i><span class="r">${yen(v/1000)}</span><span aria-hidden="true">›</span></button>`).join('')}
 put('ddrill',`<div class="dr-h">${crumb.map((t,i)=>i<crumb.length-1?`<button id="dc${i}" data-s="drto" data-v="${i}">${t}</button><span aria-hidden="true">›</span>`:`<b aria-current="location">${t}</b>`).join('')}<span class="sp sb">${c?'':'単位：千円'}</span></div><div class="dr-m">${mid}</div><div class="dr-f"><span>${n}</span><span class="sp">合計 <b>${yen(tot)}円</b></span></div>`)};

/* ---------- 8章：通知 ---------- */
const WHY=['うまくいった知らせは、控えめに出します。下に小さく出て、数秒で消えます。作業は止めません。','誤りは、その欄のすぐ下に、直し方と一緒に出します。直すまで消えません。上にも件数をまとめて出すと、長いフォームで見落としません。','失敗は、自動で消さずに画面の中に残します。入力した内容はそのままにして、やり直せるようにします。','取り消せない操作の前だけ、確認で止めます。ボタンには、起きることをそのまま書きます。','自分あての出来事は、作業を止めずに、ベルの数で知らせます。ベルを押すと一覧で読めます。','時間のかかる処理は、終わったときにトーストで知らせ、通知の一覧にも残します。見逃しても、あとで取りに行けます。','全員へのお知らせは、上の帯に出します。読んだら閉じられるようにします。'];
const V={bn:null,toast:null,dlg:false,ferr:false,open:false,n:0,list:[['田中さんが、J-2479を承認しました','1時間前',0]],why:'',from:null};
let tt;
const hideToast=()=>{clearTimeout(tt);tt=setTimeout(()=>{V.toast=null;notice()},4500)};
const notice=()=>{const u=V.n;put('dnt',`<div class="nt-hd"><b>受注の編集</b><button class="bell" id="ntb" data-s="ntbell" aria-expanded="${V.open}" aria-label="通知${u?`。未読が${u}件`:''}">${I(BELL)}${u?`<b>${u}</b>`:''}</button></div>
 ${V.bn?`<div class="bn ${V.bn[0]}" role="${V.bn[0]==='bad'?'alert':'status'}"><p><b${V.bn[0]==='bad'?' class="er"':''}>${V.bn[0]==='bad'?'エラー':'お知らせ'}</b>　${V.bn[1]}</p><button class="b" id="nba" data-s="ntact" data-v="${V.bn[3]}">${V.bn[2]}</button></div>`:''}
 <div class="nt-bd">${V.ferr?'<p class="er fh" role="alert">入力した内容を確かめてください（1件）。</p>':''}<b class="lb">取引先</b><i class="in">青葉商事</i><b class="lb">金額（円）</b><i class="in${V.ferr?' bad':''}"${V.ferr?' style="margin-bottom:0"':''}>${V.ferr?'43万7千':'437,000'}</i>${V.ferr?'<p class="er fh">数字で入力してください。例: 437000</p>':''}<div class="row">${B('保存する','p')}${B('削除する','d')}</div></div>
 ${V.open?`<div class="nt-p" role="region" aria-label="通知の一覧"><b>通知</b>${V.list.map(([t,w,un])=>`<div${un?' class="un"':''}><i></i><span>${t}<small>${w}${un?'　未読':''}</small></span></div>`).join('')}</div>`:''}
 ${V.toast?`<div class="nt-t"><div class="rw ts" role="status"><span>${V.toast[0]}</span>${V.toast[1]?`<button class="b" id="nta" data-s="ntact" data-v="dl">${V.toast[1]}</button>`:''}</div></div>`:''}
 ${V.dlg?`<div class="nt-d"><div class="dl" role="alertdialog" aria-labelledby="ndt" aria-describedby="ndd"><b id="ndt">受注 J-2480 を削除しますか？</b><p id="ndd">削除すると、元に戻せません。</p><div class="row"><button class="b" id="ndc" data-s="ntact" data-v="dno">キャンセル</button><button class="b d" id="ndy" data-s="ntact" data-v="dyes">削除する</button></div></div></div>`:''}`);
 $('dwhy').innerHTML=V.why?`<b>なぜこの形か：</b>${V.why}`:'上のボタンで出来事を起こすと、その出来事に合った知らせ方が出ます。'};
const nadd=t=>{V.n++;V.list=[[t,'たった今',1],...V.list].slice(0,4)};

/* ---------- 育て方：点検表 ---------- */
const CK=['先頭に、前提（誰が、どこで使うか）が書いてある','色や余白が、名前の付いた値になっている','部品に、無効、エラー、処理中の見本がある','PCの左メニューと、スマホのメニューの見本がある','画面の型に、名前が付いている','主ボタンと保存ボタンの位置が、型ごとに決まっている','マスター画面と設定画面の形が決まっている','一覧の行を押したときの開き方が、1つに決まっている','出来事と知らせ方の対応表がある','読み込み中、0件、エラーの見本がある','用語集と、日付や金額の書式がある','スマホの幅とPCの幅の両方で、崩れずに見られる'];
const ckn=()=>{$('ckn').textContent=`${CK.length}項目のうち、${X.chk.length}項目に印が付いています。印は、ページを開き直すと消えることがあります。`};
const check=()=>{$('dchk').innerHTML=CK.map((t,i)=>`<li><label><input type="checkbox" id="ck${i}" data-ck="${i}"${X.chk.includes(i)?' checked':''}><span>${t}</span></label></li>`).join('');ckn()};

/* ---------- AIに渡す指示文 ---------- */
const KP=['業務用。情報は詰め込み、揃えと文字の読みやすさは保つ','一般向け。一画面の目的を一つに絞り、余白を取る','ゲーム。プレイ中は今必要な情報だけを出す。見本はメニュー類を中心に作る'];
const DV=['PC。スマホでは、崩れなければよい','スマホ。PCでは、広がりすぎないように最大の幅を決める','PCとスマホの両方'];
const PD=['10行ほどで。分からない点は、決めつけずに質問として末尾に並べる','役割の名前を付けたCSS変数にする（例：--color-main）。値の横に、使いどころを一言添える','種類ごとに、通常、フォーカス、無効、処理中、エラーの状態を並べる。似た部品は、使い分けを一行で書く','メニューの項目の全リストと、今いる場所の示し方も入れる','型に名前を付け、主ボタン、戻る、保存の位置を型ごとに決める','どの画面も同じ配置にする。削除より「無効にする」を基本にする','枠、手順の表示の4つの状態、エラー、確認、完了の場面を入れる','上下に固定する帯、行を押したときの開き方、集計から明細への掘り下げ方を入れる','出来事と知らせ方の対応表を付ける','画面の型ごとに並べる。0件は、はじめての0件と、絞り込んだ結果の0件を分ける','使う言葉と使わない言葉を並べる','今は必要な章だけでよい。最後に「更新の記録」を置く'];
const text=()=>{const n=X.an.trim()||'（製品の名前）',p=X.ap.trim()||'docs/design/mock.html';
 if(X.am)return`${p} のモックHTMLを読み、次の${CK.length}項目を点検してください。
足りない項目には、足す内容の案を添えてください。こちらが確認するまで、モックは書き換えないでください。

${CK.map(t=>'- '+t+'。').join('\n')}

点検の結果は、項目ごとに「ある」「一部ある」「ない」で答え、最後に、先に直すとよい順に3つ挙げてください。`;
 return`「${n}」のデザインシステムとして、モックHTMLを ${p} に作ってください。

# 形
- HTML1枚で、ブラウザで開くだけで見られるようにする。外部のライブラリは読み込まない。
- 先頭のCSS変数に、色、文字、余白などの値をまとめる。部品は、その変数だけを使う。
- 章ごとに section と id を付け、目次から飛べるようにする。目次は、PCでは左側の折りたためるメニュー、スマホではハンバーガーメニューにする。
- 見本1件ごとに、名前、使うとき、使わないとき、動く見本をそろえる。
- クラス名は、実装でもそのまま使える名前にする。
- スマホの幅（360px）とPCの幅の両方で、崩れないようにする。

# 前提
- 種類：${KP[X.kind]}。
- 主に使う端末：${DV[X.ad]}。

# 章立て
${CH.map(([,c,d],i)=>`${i}. ${c}：${d[X.kind]}。${PD[i]}。`).join('\n')}

# 進め方
- まず0章から3章までを作り、そこで一度見せてください。形を確かめてから、残りの章を作ります。
- 見本のデータは架空のものにし、長い名前、大きい数、0件も混ぜてください。
- 以上は推奨です。この製品に合わないところは外し、外した点と理由を0章に一行残してください。`};
const prompt=()=>{put('dpk',seg('製品の種類','kind',KN,X.kind,'pk'));put('dpd',seg('主に使う端末','ad',['PC','スマホ','両方'],X.ad));put('dpm',seg('頼むこと','am',['新しく作る','今あるモックを点検する'],X.am));$('dprompt').textContent=text()};

/* ---------- 操作 ---------- */
const E={
 kind(v){X.kind=+v;map();prompt()},shell(v){X.shell=+v;shell()},scr(v){X.scr=+v;screens()},ad(v){X.ad=+v;prompt()},am(v){X.am=+v;prompt()},
 mssel(v){if(+v===MS.sel&&!MS.nw)return;if(msDirty())return msStop();msPick(+v);msAll()},
 msnew(){if(MS.nw)return $('msnm').focus();if(msDirty())return msStop();msPick(-1);msAll();$('msnm').focus()},
 mson(){MS.d.on=!MS.d.on;MS.msg='';MS.bad=false;msForm();msFoot()},
 mssave(){const d=MS.d,n=d.n.trim();if(!n){$('msne').textContent='名前を入力してください。';$('msnm').classList.add('bad');return $('msnm').focus()}
  const o=parseInt(d.o.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)),10)||0;let r,msg;
  if(MS.nw){r=['D'+String(MS.list.length+1).padStart(2,'0'),n,o,d.on?1:0];MS.list.push(r);msg=`「${esc(n)}」を登録しました。`}
  else{r=MS.list[MS.sel];msg=r[3]&&!d.on?'保存しました。無効にした部門は、新しい入力の選択肢に出なくなります。過去の受注には残ります。':'保存しました。';r[1]=n;r[2]=o;r[3]=d.on?1:0}
  MS.list.sort((a,b)=>a[2]-b[2]);msPick(MS.list.indexOf(r));MS.msg=msg;msAll();$('msr'+MS.sel)?.focus()},
 msundo(){msPick(MS.sel);msAll();$('msr'+MS.sel)?.focus()},
 cat(v){ST.cat=+v;ST.msg='';setting()},
 sset(v,b){const k=b.dataset.k;ST.v[k]=ST.v[k]?0:1;ST.msg=`「${sfind(k)[1]}」を${ST.v[k]?'オン':'オフ'}にしました。`;setting()},
 sopt(v,b){const k=b.dataset.k,r=sfind(k);ST.v[k]=+v;ST.msg=`「${r[1]}」を「${r[3][v]}」にしました。`;setting()},
 sreset(){SET[ST.cat][1].forEach(r=>ST.v[r[0]]=SDEF[r[0]]);ST.msg=`「${SET[ST.cat][0]}」の設定を、既定に戻しました。`;setting()},
 znext(){if(Z.s===0&&!Z.n.trim()){Z.err=true;wiz();return $('zn').focus()}Z.err=false;if(Z.s<3)Z.s++;else Z.done=1;wiz();if(Z.done)$('zl').focus()},
 zback(){Z.s--;wiz();if(!Z.s)$('zx').focus()},zgo(v){Z.s=+v;wiz();zfocus()},
 zquit(){Z.q=true;wiz();$('zs').focus()},zstay(){Z.q=false;wiz();$('zq').focus()},zlist(){Z.done=2;wiz();$('zr').focus()},
 zreset(){Object.assign(Z,{s:0,n:'',r:1,m:true,err:false,q:false,done:0});wiz();$('zx').focus()},
 open(v){X.open=+v;orow=olast=-1;opn()},
 orow(v){v=+v;orow=X.open?v:orow===v?-1:v;opn();if(X.open===2)$('ob').focus()},
 oclose(){const j=orow;olast=j;orow=-1;opn();$('or'+j)?.focus()},
 drin(v){dr=[...dr,+v];drill();($('dg0')||$('dc'+(dr.length-1)))?.focus()},drto(v){dr=dr.slice(0,+v);drill();$('dg0')?.focus()},
 ev(v,b){v=+v;clearTimeout(tt);Object.assign(V,{bn:null,toast:null,dlg:false,ferr:false,open:false,why:WHY[v],from:b});
  if(v===0){V.toast=['保存しました。'];hideToast()}else if(v===1)V.ferr=true;
  else if(v===2)V.bn=['bad','保存できませんでした。通信を確かめて、もう一度試してください。','もう一度試す','retry'];
  else if(v===3)V.dlg=true;else if(v===4)nadd('佐藤さんから、J-2481の承認の依頼が届きました');
  else if(v===5){V.toast=['書き出しが終わりました。','ダウンロード'];nadd('受注一覧（CSV）の書き出しが終わりました')}
  else V.bn=['info','12月28日（月）の22時から24時まで、メンテナンスのため使えません。','閉じる','close'];
  notice();if(v===3)$('ndc').focus()},
 ntbell(){V.open=!V.open;if(V.open)V.n=0;else V.list.forEach(r=>r[2]=0);notice()},
 ntact(v){clearTimeout(tt);const f=V.from;
  if(v==='retry'){V.bn=null;V.toast=['保存しました。'];V.why='やり直してうまくいったら、失敗の知らせを消して、成功を知らせます。';hideToast()}
  else if(v==='close')V.bn=null;else if(v==='dl'){V.toast=null;V.why='見本なので、ファイルは出てきません。通知の一覧には残っているので、あとからでも受け取れます。'}
  else if(v==='dno')V.dlg=false;else if(v==='dyes'){V.dlg=false;V.toast=['受注 J-2480 を削除しました。'];hideToast()}
  notice();if(!document.activeElement||document.activeElement===document.body)f?.focus()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b&&!b.disabled)E[b.dataset.s](b.dataset.v,b)});
document.addEventListener('input',e=>{const t=e.target,i=t.id;
 if(i==='msq'){MS.q=t.value;msRows()}
 else if(i==='msnm'||i==='mso'){MS.d[i==='mso'?'o':'n']=t.value;if(i==='msnm'&&t.value.trim()){$('msne').textContent='';t.classList.remove('bad')}MS.msg='';MS.bad=false;msFoot()}
 else if(i==='zn'){Z.n=t.value;if(Z.err&&t.value.trim()){Z.err=false;$('zne').textContent='';t.classList.remove('bad');zstp()}}
 else if(i==='ain'||i==='aip'){X[i==='ain'?'an':'ap']=t.value;$('dprompt').textContent=text()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='msoff'){MS.off=t.checked;msRows()}else if(t.dataset.zr)Z.r=+t.dataset.zr;else if(t.id==='zm')Z.m=t.checked;
 else if(t.dataset.ck){const i=+t.dataset.ck;X.chk=t.checked?[...X.chk,i]:X.chk.filter(x=>x!==i);ckn()}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(V.dlg)E.ntact('dno');else if(V.open){E.ntbell();$('ntb').focus()}else if(Z.q)E.zstay()});

/* ---------- はじめの表示と、状態の出し入れ ---------- */
const all=()=>{map();shell();screens();opn();check();$('ain').value=X.an;$('aip').value=X.ap;prompt()};
msPick(0);msAll();setting();wiz();drill();notice();all();
window.Ds={text,get:()=>({...X}),set(d){if(!d)return;for(const k in X)if(k in d&&typeof d[k]===typeof X[k])X[k]=d[k];if(!Array.isArray(X.chk))X.chk=[];all()}};
})();
