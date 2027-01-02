/* 小ネタ集：中身と表示。
   小ネタを足すときは TIPS に1行足す。
   書式: [分野, 題, 説明（文字だけ）, 実例のHTML, [参考の名前, URL]（省略可）]
   実例は P(ありがち, おすすめ)、O(ひとつだけ)、Q(言葉の前後) で作る。 */
(()=>{
const $=i=>document.getElementById(i);
const B=(t,c='')=>`<span class="b ${c}">${t}</span>`;
const P=(a,b)=>`<div class="pr"><div class="ex"><small>△ ありがち</small>${a}</div><div class="ex o"><small>◎ おすすめ</small>${b}</div></div>`;
const O=h=>`<div class="ex">${h}</div>`;
const Q=(a,b)=>P(...[a,b].map(x=>[].concat(x).map(t=>`<p>${t}</p>`).join('')));
const F=(...r)=>r.map(([l,v='',w])=>`<b class="lb">${l}</b><i class="in"${w?` style="width:${w}"`:''}>${v}</i>`).join('');
const C=s=>`<pre class="cd">${s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre>`;
const H=t=>`<p class="try">${t}</p>`;
const I=p=>`<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="${p}"/></svg>`;

const CATS=[
['layout','レイアウトと余白','M2 3h16v14H2zM2 8h16M8 8v9'],
['type','文字','M4 5h12M10 5v11M7 16h6'],
['color','色','M10 2c4 5 6 7 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10z'],
['action','ボタンと操作','M3 6h14v8H3zM7 10h6'],
['form','入力フォーム','M3 4h14v4H3zM3 12h14v4H3z'],
['table','表とグラフ','M2 3h16v14H2zM2 8h16M2 12.5h16M8 3v14'],
['state','状態と反応','M10 2v4M10 14v4M2 10h4M14 10h4M4.5 4.5l2.8 2.8M12.7 12.7l2.8 2.8'],
['word','言葉','M3 3h14v10H9l-4 4v-4H3z'],
['phone','スマホ','M6 2h8v16H6zM9 15h2'],
['game','ゲーム','M2 7h16v7H2zM6 9v3M4.5 10.5h3M14 10.5h1'],
['a11y','誰でも使えるように','M10 4.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM4 7h12M10 7v5M10 12l-3 5M10 12l3 5'],
['ai','AIに頼むとき','M10 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z']];

/* 実例で使い回す絵 */
const LONG='株式会社みなと食品ホールディングス東日本営業本部';
const tb=h=>`<table class="tt${h?' hv':''}"><tr><th>番号<th>取引先<th class="r">金額</tr>${[['J-2480','青葉商事','437,000'],['J-2479','東山電機','130,000'],['J-2478','白樺物流','386,000']].map((r,i)=>`<tr${h&&i==1?' class="hl"':''}><td>${r[0]}<td>${r[1]}<td class="r">${r[2]}</tr>`).join('')}</table>`;
const te=d=>`<table class="tt"><tr><th>取引先<th>担当<th class="r">残高</tr><tr><td>青葉商事<td>佐藤<td class="r">437,000</tr><tr><td>東山電機<td>${d?'—':''}<td class="r">${d?'0':''}</tr><tr><td>白樺物流<td>田中<td class="r">${d?'—':''}</tr></table>`;
const ch=g=>`<b>${g?'12月まで3か月続けて増加':'月別の売上'}</b><div class="bc">${[40,52,48,58,70,86].map((v,i)=>`<i style="height:${v}%;background:${g?(i==5?'var(--main)':'var(--line)'):['#e4572e','#17bebb','#ffc914','#76b041','#9b5de5','#f15bb5'][i]}"></i>`).join('')}</div><div class="bl">${[7,8,9,10,11,12].map(m=>`<span>${m}月</span>`).join('')}</div>`;
const gs=s=>`<svg class="gsv" viewBox="0 0 320 180" role="img" aria-label="${s?'表示を端から内側に収めたゲーム画面の例':'見る頻度で置き場所を分けたゲーム画面の例'}"><rect width="320" height="180" fill="#3a2c7a"/><circle cx="236" cy="72" r="22" fill="#ffd9a8"/><path d="M0 124q50-50 104-18t96-14 120 18v70H0z" fill="#5b3a86"/><path d="M0 152q80-24 160-7t160-9v44H0z" fill="#221640"/><rect x="22" y="18" width="84" height="10" rx="5" fill="#0007"/><rect x="22" y="18" width="58" height="10" rx="5" fill="#ff5a1f"/><text x="298" y="28" text-anchor="end" font-size="13" font-weight="700" fill="#fff">1:24</text><rect x="118" y="140" width="84" height="24" rx="12" fill="#fff"/><text x="160" y="157" text-anchor="middle" font-size="13" fill="#14161c">Aで話す</text>${s?'<rect x="16" y="9" width="288" height="162" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 5"/><text x="160" y="104" text-anchor="middle" font-size="13" fill="#fff">点線より内側に収める</text>':'<text x="22" y="46" font-size="13" fill="#fff">いつも見る</text><text x="160" y="132" text-anchor="middle" font-size="13" fill="#fff">必要なときだけ出す</text><text x="298" y="150" text-anchor="end" font-size="13" fill="#fff">たまに見る</text><text x="298" y="167" text-anchor="end" font-size="13" fill="#ffd9a8">所持金 1,250</text>'}</svg>`;
const shp=g=>`<svg class="shp" viewBox="0 0 120 36" role="img" aria-label="${g?'色も形も違う3つの印':'色だけが違う3つの丸'}">${g?'<path d="M18 4l14 28H4z" fill="#e4572e"/><path d="M60 3l15 15-15 15-15-15z" fill="#4f9d2d"/>':'<circle cx="18" cy="18" r="14" fill="#e4572e"/><circle cx="60" cy="18" r="14" fill="#4f9d2d"/>'}<circle cx="102" cy="18" r="14" fill="#3d7be0"/></svg>`;
const IC=[['在庫','M3 7l7-4 7 4v8l-7 3-7-3zM3 7l7 3 7-3M10 10v8'],['請求','M5 2h10v16l-2-2-3 2-3-2-2 2zM8 7h4M8 11h4'],['設定','M3 6h9M16 6h1M3 14h2M9 14h8M12 4v4M7 12v4']];
const W='https://www.w3.org/WAI/WCAG22/Understanding/';

const TIPS=[
/* ---------- レイアウトと余白 ---------- */
['layout','余白は4か8の倍数にそろえる','4・8・12・16・24・32のように段階を決めておくと、迷いが減り、画面ごとのずれも出にくくなります。',
 O(`<div class="sc">${[4,8,12,16,24,32,48].map(n=>`<span><i style="width:${n}px;height:${n}px"></i>${n}</span>`).join('')}</div>`)],
['layout','近いものは、仲間に見える','関係のある項目は近づけ、別のグループとは離します。枠線を足す前に、まず間隔で分けてみます。',
 P(`<div class="fm ev">${F(['氏名'],['メール'])}</div>`,`<div class="fm gp">${F(['氏名'],['メール'])}</div>`)],
['layout','左端をそろえる','見出し、本文、ボタンの左端が一本の線に乗ると、整って見えます。中央ぞろえは、短い見出しや空の画面に向いています。',
 P(`<b style="text-align:center">受注の詳細</b><i class="br" style="width:74%;margin-left:10px"></i><i class="br" style="width:56%;margin-left:26px"></i><span style="margin-left:44px">${B('保存する','p')}</span>`,`<b>受注の詳細</b><i class="br" style="width:74%"></i><i class="br" style="width:56%"></i><span>${B('保存する','p')}</span>`)],
['layout','主役を一つ決める','画面ごとにいちばん大事なものを一つ決め、大きさ・太さ・色のどれかで目立たせます。全部を強調すると、何も目立たなくなります。',
 P(`<b>今月の売上</b><b>1,284万円</b><b>前月より8%増</b>`,`<span class="sb">今月の売上</span><span class="big">1,284<small>万円</small></span><span class="sb">前月より8%増</span>`)],
['layout','枠線より、間隔と文字の濃さで区切る','枠や罫線が重なると、画面がうるさくなります。間隔や薄い背景で足りるなら、線は省けます。',
 P(`<div class="bx">取引先<div class="bx">青葉商事</div></div><div class="bx">金額<div class="bx">437,000円</div></div>`,`<div class="kv"><span>取引先</span><b>青葉商事</b><span>金額</span><b>437,000円</b></div>`)],
['layout','本文の1行は、40字ほどまで','1行が長すぎると、次の行の頭を見失います。広い画面では、本文の最大幅を決めておきます。',
 O(C('p { max-width: 40em; }')),['WCAG 2.2 達成基準 1.4.8',W+'visual-presentation']],
['layout','重ねる画面（モーダル）は控えめに','画面全体を止めるダイアログは、作業の流れを切ります。横から出るパネルや、その場での編集で済むなら、そちらを先に考えます。',
 P(`<div class="mn"><i class="dim"></i><i class="dg"></i></div><span class="sb">下の一覧が見えなくなる</span>`,`<div class="mn"><i class="sd"></i></div><span class="sb">一覧を見ながら編集できる</span>`)],

/* ---------- 文字 ---------- */
['type','文字の大きさは、4〜5段階に絞る','中間の大きさを増やすと、違いが伝わらなくなります。先に段階を決め、その中から選びます。',
 O(`<div class="ty">${[[28,'画面の題'],[20,'見出し'],[16,'本文'],[14,'表・補足'],[13,'注記']].map(([n,t])=>`<span style="font-size:${n}px">${n}　${t}</span>`).join('')}</div>`)],
['type','強弱は、太さと濃さでも付けられる','大きさを変える前に、太字と薄い色を試します。補足は小さくするより、色を一段薄くするほうが読みやすいままです。',
 P(`<span style="font-size:20px">青葉商事</span><span style="font-size:11px">最終受注 12/25 ・ 残高 437,000円</span>`,`<b>青葉商事</b><span class="sb">最終受注 12/25 ・ 残高 437,000円</span>`)],
['type','数字は等幅にして、桁をそろえる','金額や数量の列は、右ぞろえと等幅の数字（tabular-nums）にすると、桁の違いが一目でわかります。',
 P(...['','r'].map(c=>`<div class="nm ${c}"><span>437,000</span><span>32,000</span><span>1,170,000</span><span>8,500</span></div>`))],
['type','本文の行間は広めに、見出しは詰める','日本語の本文は、行間1.5〜1.8ほどが読みやすくなります。大きな見出しは1.2〜1.4に詰めると締まります。',
 P(...[1.15,1.75].map(h=>`<p style="line-height:${h}">行間が狭いと文字がつながって見え、次の行の頭を探しにくくなります。</p>`))],
['type','長い文字の切り方を決めておく','名前や住所は、想定より長くなります。「…」で省略するか折り返すかを決め、省略したら全文を見る手段も用意します。',
 P(`<div class="rw nw"><span>${LONG}</span>${B('開く')}</div><span class="sb">ボタンが枠の外に押し出される</span>`,`<div class="rw"><span class="el" title="${LONG}">${LONG}</span>${B('開く')}</div>`)],
['type','日付や数の書き方を、一つに決める','書き方が混ざると、読むたびに考えることになります。3桁区切りや単位も同じです。',
 Q('2027/1/2　1月3日　27-01-04','2027/01/02　2027/01/03　2027/01/04')],
['type','書体は1〜2種類に絞る','日本語の書体はファイルが大きいので、Webでは端末に入っている書体を基本にすると、表示が速くなります。',
 O(C('font-family: "Hiragino Sans", "Yu Gothic UI",\n  "Noto Sans JP", sans-serif;'))],

/* ---------- 色 ---------- */
['color','色には、役割で名前を付ける','「青」ではなく「主な操作の色」。役割で名前を付けておくと、あとで色を変えても、使いどころがぶれません。',
 O(`<div class="rl">${[['--color-main','主な操作','var(--main)'],['--color-text','文字','var(--ink)'],['--color-sub','補足の文字','var(--sub)'],['--color-line','線','var(--line)'],['--color-danger','危険・エラー','var(--bad)'],['--color-ok','成功','var(--ok)']].map(([n,t,c])=>`<span><i style="background:${c}"></i><code>${n}</code>${t}</span>`).join('')}</div>`)],
['color','目立つ色は、少しだけ使う','ベース（背景）70%、メイン（そのソフトの色）25%、アクセント（目立たせる色）5%が目安とされています。アクセントは使いすぎると、目が慣れて効かなくなります。',
 O(`<div class="pb"><i style="flex:70;background:var(--pane)">ベース 70</i><i style="flex:25;background:var(--field);color:#fff">メイン 25</i><i style="flex:5;background:var(--hot)"></i></div><span class="sb">右端の細い帯が、アクセントの5です。</span>`),['エックスサーバー「ホームページの配色」','https://www.xserver.ne.jp/bizhp/homepage-color-scheme/']],
['color','色だけで伝えない','色の見え方は人によって違います。状態は、色に加えて、言葉や形でも示します。',
 P(`<div class="rw"><i class="dt" style="background:var(--bad)"></i>J-2480</div><div class="rw"><i class="dt" style="background:var(--ok)"></i>J-2479</div>`,`<div class="rw"><i class="dt" style="background:var(--bad)"></i>J-2480<b class="sp" style="color:var(--bad)">承認待ち</b></div><div class="rw"><i class="dt sq" style="background:var(--ok)"></i>J-2479<span class="sp" style="color:var(--ok)">出荷済み</span></div>`),['WCAG 2.2 達成基準 1.4.1',W+'use-of-color']],
['color','文字と背景の明るさの差は、4.5対1以上','本文の目安です。大きな文字は3対1以上。薄いグレーの文字は、思ったより読めません。',
 O(`<div class="ct"><p id="cttx">この文字は読みやすいですか</p></div><label class="rw" for="ct">文字の明るさ<input type="range" id="ct" min="0" max="255" value="153"></label><b id="ctout" aria-live="polite"></b>`)+H('つまみを動かすと、差が何対1かを確かめられます。'),['WCAG 2.2 達成基準 1.4.3',W+'contrast-minimum.html']],
['color','グレーにも、少し色を混ぜる','真っ黒や色味のないグレーより、主な色に寄せたグレーのほうが、全体がなじみます。',
 P(`<div class="cd2" style="background:#f0f0f0;color:#000"><b>青葉商事</b><span style="color:#767676">最終受注 12/25</span></div>`,`<div class="cd2" style="background:#edf0f8;color:#141a2e"><b>青葉商事</b><span style="color:#56607c">最終受注 12/25</span></div>`)],
['color','暗い画面は、白黒を反転するだけにしない','真っ黒に真っ白の文字は、まぶしく感じます。背景は濃いグレー、文字は少し落とした白にし、鮮やかな色は明るく淡くします。',
 P(`<div class="cd2" style="background:#000;color:#fff"><b>今月の売上</b><span>1,284万円</span><span class="b" style="background:#0000e0;color:#fff;border:0">詳しく見る</span></div>`,`<div class="cd2" style="background:#16181f;color:#e4e7ee"><b>今月の売上</b><span>1,284万円</span><span class="b" style="background:#9db0ff;color:#0d1230;border:0">詳しく見る</span></div>`)],
['color','赤は、危険とエラーに取っておく','飾りや強調に赤を使うと、本当の警告が埋もれます。',
 P(`<b style="color:var(--bad)">新着のお知らせ</b><span style="color:var(--bad)">残り3件</span><span class="b" style="background:var(--bad);color:var(--bg);border:0">登録する</span>`,`<b>新着のお知らせ</b><span>残り3件</span><span class="er">支払い期限を過ぎています</span>${B('登録する','p')}`)],

/* ---------- ボタンと操作 ---------- */
['action','目立つボタンは、1画面に1つ','いちばん進んでほしい操作だけを塗りつぶし、ほかは枠線か文字だけにします。',
 P(`<div class="row">${B('保存','p')}${B('下書き','p')}${B('やめる','p')}</div>`,`<div class="row">${B('保存する','p')}${B('下書きにする')}<span class="lk">やめる</span></div>`)],
['action','ボタンの言葉は、押すと起きること','「はい」「OK」より「削除する」「保存する」。確認の文に対象の名前を入れると、ボタンだけ読んでも間違えません。',
 P(`<b>削除しますか？</b><div class="row">${B('いいえ')}${B('はい','p')}</div>`,`<b>「12月分の請求書」を削除しますか？</b><div class="row">${B('やめる')}${B('削除する','d')}</div>`)],
['action','ボタンの並び順を、全画面でそろえる','「進む操作は右、やめる操作は左」のように決めたら、どの画面でも同じにします。画面ごとに逆だと、押し間違いが起きます。',
 P(`<div class="row">${B('やめる')}${B('保存する','p')}</div><div class="row">${B('送信する','p')}${B('やめる')}</div>`,`<div class="row">${B('やめる')}${B('保存する','p')}</div><div class="row">${B('やめる')}${B('送信する','p')}</div>`)],
['action','取り消せる操作は、確認より「元に戻す」','毎回出る確認は、読まれなくなります。すぐ実行して「元に戻す」を出すほうが、速くて安全です。確認は、取り消せない操作にだけ使います。',
 O(`<div id="ud"></div>`)+H('削除を押して、元に戻せることを試せます。')],
['action','危ない操作は、離して置く','「削除」が「保存」の隣に同じ見た目で並ぶと、押し間違いが起きます。離す、見た目を変える、メニューの奥に入れる、のどれかを。',
 P(`<div class="row">${B('保存する','p')}${B('削除する','p')}</div>`,`<div class="row">${B('保存する','p')}${B('削除する','d sp')}</div>`)],
['action','押せるものは、押せるように見せる','リンクには色か下線、ボタンには形を。マウスを乗せたときや押したときの変化も付けます。',
 P(`<span>詳細を見る</span><span>保存</span>`,`<span class="lk">詳細を見る</span><span>${B('保存する','p')}</span>`)],
['action','押せないときは、理由を添える','ボタンを押せなくするなら、なぜ押せないかを近くに書きます。理由がわからないと、使う人はそこで止まってしまいます。',
 P(`<span>${B('登録する','p off')}</span>`,`<span>${B('登録する','p off')}</span><span class="sb">必須の項目が、あと2つ残っています。</span>`)],
['action','押す場所は大きく','指で押す場所は44〜48px四方ほど、マウスでも24px以上が目安です。見た目が小さいアイコンも、押せる範囲だけ広げられます。',
 P(`<div class="rw"><span class="ht" style="width:18px;height:18px">×</span>押せる範囲 18px</div>`,`<div class="rw"><span class="ht" style="width:44px;height:44px">×</span>押せる範囲 44px</div>`),['WCAG 2.2 達成基準 2.5.8',W+'target-size-minimum.html']],
['action','よく使う操作に、キーボードの近道を','業務用では、Enterで確定、Escで閉じる、/ で検索などがあると速くなります。ボタンのそばに小さく書いておくと、覚えてもらえます。',
 O(`<div class="row">${B('保存する<kbd>Ctrl</kbd><kbd>S</kbd>','p')}<i class="in" style="flex:1;min-height:36px">検索<kbd class="sp">/</kbd></i></div>`)],

/* ---------- 入力フォーム ---------- */
['form','ラベルは入力欄の上に、消えない形で','欄の中の薄い文字だけだと、打ち始めたとたんに何の欄かわからなくなります。',
 P(`<input id="f1a" placeholder="メールアドレス" aria-label="メールアドレス（ラベルのない例）" autocomplete="off">`,`<label class="lb" for="f1b">メールアドレス</label><input id="f1b" placeholder="例: name@example.com" autocomplete="off">`)+H('両方の欄に打ってみると、違いがわかります。')],
['form','入力欄の幅で、入れる長さを伝える','郵便番号は短く、住所は長く。幅がすべて同じだと、何を入れる欄かを想像しにくくなります。',
 P(`<div class="fm">${F(['郵便番号'],['都道府県'],['住所'])}</div>`,`<div class="fm">${F(['郵便番号','','7em'],['都道府県','','9em'],['住所'])}</div>`)],
['form','選択肢が少なければ、並べて見せる','2〜5個なら、並べたボタンやラジオボタンのほうが速く選べます。プルダウンは、開くまで中身が見えません。',
 P(`<b class="lb">支払い方法</b><i class="in">選んでください<span class="sp">▾</span></i>`,`<b class="lb">支払い方法</b><div class="row">${B('振込','p')}${B('カード')}${B('請求書')}</div>`)],
['form','エラーは、その欄のすぐ下に、直し方と一緒に','画面の上にまとめて出すだけだと、どの欄のことかを探す手間がかかります。',
 P(`<span class="er">入力内容に誤りがあります。</span><div class="fm">${F(['郵便番号','123-45'])}</div>`,`<div class="fm"><b class="lb">郵便番号</b><i class="in bad" style="margin-bottom:4px">123-45</i><span class="er">7桁の数字で入力してください。例: 1234567</span></div>`)],
['form','確かめるのは、打ち終わってから','1文字目で「形式が違います」と出ると、せかされます。欄を離れたときに確かめ、直している間はすぐに消します。',
 O(`<label class="lb" for="f5">メールアドレス</label><input id="f5" inputmode="email" autocomplete="off" placeholder="例: name@example.com"><span id="f5e" class="er" role="status"></span>`)+H('途中まで打って、欄の外を押してみてください。')],
['form','スマホでは、キーボードの種類を合わせる','電話番号は数字のキー、メールは@付きのキー。type や inputmode を指定するだけで切り替わります。',
 O(`<div class="fm"><label class="lb" for="f6a">電話番号（type="tel"）</label><input id="f6a" type="tel" autocomplete="off"><label class="lb" for="f6b">数量（inputmode="numeric"）</label><input id="f6b" inputmode="numeric" autocomplete="off"><label class="lb" for="f6c">メール（type="email"）</label><input id="f6c" type="email" autocomplete="off"></div>`)+H('スマホで欄を押すと、キーボードが変わります。')],
['form','必須か任意かを、言葉で書く','「*」だけでは伝わらないことがあります。任意の欄のほうが少なければ、そちらに「任意」と書くのが楽です。',
 P(`<div class="fm">${F(['氏名 *'],['会社名'],['電話番号 *'])}</div>`,`<div class="fm">${F(['氏名'],['会社名<span class="tg">任意</span>'],['電話番号'])}</div>`)],
['form','いちばん選ばれる値を、最初から入れておく','日付は今日、数量は1。初期値が合っていれば、大半の人は何も触らずに済みます。',
 P(`<div class="fm">${F(['納品日','<span class="sb">年/月/日</span>','9em'],['数量','','5em'])}</div>`,`<div class="fm">${F(['納品日','2027/01/05','9em'],['数量','1','5em'])}</div>`)],
['form','入力した内容は、なくさない','戻る、エラー、再読み込みで消えると、最初からやり直しになります。下書きを自動で残しておくと安心です。',
 P(`<span class="er">送信できませんでした。</span><div class="fm">${F(['件名'],['本文'])}</div>`,`<span class="er">送信できませんでした。入力は残っています。</span><div class="fm">${F(['件名','1月の納品について'],['本文','お世話になっております…'])}</div><span class="sb">下書きを保存しました（14:02）</span>`)],
['form','全角・半角やハイフンは、受け取る側で直す','「半角で入力してください」と突き返すより、どちらで入れても通るようにします。',
 O(`<label class="lb" for="f10">郵便番号</label><input id="f10" value="１２３－４５６７" autocomplete="off"><b id="f10o" aria-live="polite"></b>`)+H('全角や半角、ハイフンのあり・なしで打ち替えてみてください。')],
['form','聞かなくて済むことは、聞かない','項目が減るほど、入力は楽になります。調べればわかること、あとで聞けることは外します。',
 P(`<div class="fm">${F(['氏名'],['郵便番号'],['都道府県'],['市区町村'])}</div>`,`<div class="fm">${F(['氏名'],['郵便番号','','7em'])}<span class="sb">住所は、郵便番号から自動で入ります。</span></div>`)],

/* ---------- 表とグラフ ---------- */
['table','今見ている行を、見失わないように','横に長い表では、目で追ううちに行がずれます。マウスを乗せた行や選んだ行に、薄い色を付けます。',
 P(tb(0),tb(1))],
['table','列は、使う順に左から','行を見分ける列（番号や名前）を左に、操作を右に。めったに見ない列は隠しておき、選んで出せるようにします。',
 P(`<div class="hd4">${['備考','金額','取引先','番号'].map(t=>`<span>${t}</span>`).join('')}</div>`,`<div class="hd4">${['番号','取引先','金額','操作'].map(t=>`<span>${t}</span>`).join('')}</div><span class="sb">備考は「列を選ぶ」から出す。</span>`)],
['table','空欄は「—」で埋める','空白のままだと、データがないのか、読み込めていないのかがわかりません。0と空も区別します。',
 P(te(0),te(1))],
['table','行ごとの操作は、1つだけ見せる','各行にボタンを3つ並べると、表がボタンだらけになります。よく使う1つだけ出し、残りは「…」にまとめます。',
 P(`<div class="rw"><span class="el">青葉商事</span>${B('編集')}${B('複製')}${B('削除')}</div>`,`<div class="rw"><span class="el">青葉商事</span>${B('編集')}${B('…')}</div>`)],
['table','スマホでは、表をカードに組み替える','列の多い表を横にスクロールさせるより、1件を1枚にして、大事な2〜3項目を見せます。',
 P(`<div class="cut"><table class="tt"><tr><th>番号<th>日付<th>取引先<th>部門<th>状態<th class="r">金額</tr><tr><td>J-2480<td>12/25<td>青葉商事<td>営業二課<td>承認待ち<td class="r">437,000</tr><tr><td>J-2479<td>12/25<td>東山電機<td>営業一課<td>出荷済み<td class="r">130,000</tr></table></div><span class="sb">右側が画面の外に切れる</span>`,`<div class="cdr"><b>青葉商事</b><b class="sp">437,000円</b><span class="sb">J-2480 ・ 12/25 ・ 承認待ち</span></div><div class="cdr"><b>東山電機</b><b class="sp">130,000円</b><span class="sb">J-2479 ・ 12/25 ・ 出荷済み</span></div>`)],
['table','グラフの題は、言いたいことにする','「月別の売上」より「3か月続けて増加」。色は強調したい所だけに付け、ほかはグレーにします。',
 P(ch(0),ch(1))],
['table','グラフの種類は、比べたいもので選ぶ','時間の変化は折れ線、項目の比較は横棒、内訳は積み上げ棒。名前は凡例にせず、線や棒のそばに直接書きます。',
 O(`<div class="g3"><span><svg viewBox="0 0 64 40"><path d="M4 32l14-8 14 4 14-14 14-8" stroke="var(--main)" stroke-width="3"/></svg>時間の変化は折れ線</span><span><svg viewBox="0 0 64 40"><path d="M4 8h52M4 20h36M4 32h22" stroke="var(--main)" stroke-width="7"/></svg>項目の比較は横棒</span><span><svg viewBox="0 0 64 40"><path d="M4 20h26" stroke="var(--main)" stroke-width="12"/><path d="M30 20h20" stroke="var(--sub)" stroke-width="12"/><path d="M50 20h10" stroke="var(--line)" stroke-width="12"/></svg>内訳は積み上げ棒</span></div>`)],
['table','件数が多いときの見せ方を、用途で選ぶ','探す・比べる画面は、位置がわかるページ送り。眺める画面は、続きを読み込む形が向いています。',
 O(`<div class="rw">${B('‹')}${B('1')}${B('2','p')}${B('3')}${B('›')}<span class="sb">探す・比べる</span></div><div class="rw">${B('続きを表示（あと60件）')}<span class="sb">眺める</span></div>`)],

/* ---------- 状態と反応 ---------- */
['state','待ち時間は、0.1秒・1秒・10秒が境目','0.1秒までなら「すぐ」に感じ、1秒までなら考えの流れが切れず、10秒を超えると待っていられなくなります。1秒を超えるなら読み込み中の表示を、10秒を超えるなら進み具合を出します。',
 O(`<div class="row">${[['0.1秒',100],['1秒',1000],['3秒',3000]].map(([t,ms],i)=>`<button class="b" id="wt${i}" data-d="wait" data-v="${ms}">${t}待つ</button>`).join('')}</div><div class="pg"><i id="wtbar"></i></div><b id="wtout" aria-live="polite">押すと、待ち時間を体験できます。</b>`),['NN/g「Response Times: The 3 Important Limits」','https://www.nngroup.com/alertbox/response-times.html']],
['state','読み込み中は、先に形を見せる','回る印だけより、これから出る内容の形を先に出すと、速く感じられます。',
 P(`<i class="spn" role="img" aria-label="回る印"></i>`,`<i class="br" style="width:50%"></i><i class="br"></i><i class="br" style="width:80%"></i><i class="br" style="width:64%"></i>`)],
['state','空の画面では、次の一歩を案内する','「データがありません」で終わらせず、何をすれば埋まるのかと、そのためのボタンを置きます。',
 P(`<p class="ct0">データがありません</p>`,`<b>まだ受注がありません</b><span class="sb">最初の1件を登録すると、ここに並びます。</span><span>${B('受注を登録する','p')}</span>`)],
['state','エラーには、起きたことと直し方を書く','番号や専門用語だけでは、使う人は動けません。何が起きたか、どうすればよいか、入力は無事かを伝えます。',
 Q('エラーが発生しました（E-5012）','保存できませんでした。通信が切れています。つながったら「もう一度保存」を押してください。入力は残っています。')],
['state','成功は控えめに、失敗ははっきり','保存できたら小さな知らせで十分です。失敗は、消えない形でその場に出します。自動で消える知らせに、大事なことは書きません。',
 P(`<div class="dl"><b>保存が完了しました</b>${B('OK','p')}</div>`,`<span class="ts">保存しました</span><span class="er">送信できませんでした。</span><span>${B('もう一度送る')}</span>`)],
['state','押したら、すぐ反応を返す','結果が出る前でも、ボタンの見た目を変え、二重に押せないようにします。反応がないと、もう一度押されます。',
 P(...[0,1].map(v=>`<button class="b p" id="bz${v}" data-d="busy" data-v="${v}">保存する</button><span class="sb" id="bz${v}o" aria-live="polite"></span>`))+H('両方のボタンを押して、比べられます。')],
['state','進み具合は、残りがわかる形で','「処理中です」だけでは、待つべきかやめるべきかを決められません。件数か時間で、残りを伝えます。',
 P(`<span>処理中です…</span>`,`<div class="pg"><i style="width:67%"></i></div><span>128件のうち86件を取り込みました。あと20秒ほどです。</span>`)],
['state','今どこにいるかを、いつも示す','メニューの現在地、画面の題、上の階層への道筋。この3つがあれば、どこから来ても迷いません。',
 O(`<span class="sb">受注 › J-2480 › 編集</span><b style="font-size:18px">J-2480 を編集</b>`)],

/* ---------- 言葉 ---------- */
['word','使う人の言葉で書く','開発や社内の用語は、画面に出す前に言い換えます。使う人が普段口にする言葉が正解です。',
 Q(['レコードを新規作成','認証に失敗しました'],['受注を登録する','メールアドレスかパスワードが違います'])],
['word','同じものは、いつも同じ名前で呼ぶ','言葉が混ざると、別々の操作に見えます。用語の一覧をモックに入れておくと、AIもそろえてくれます。',
 Q('削除 ／ 消去 ／ クリア ／ 取り消し',['削除：データを消す','取り消し：操作をやめる'])],
['word','文は短く、結論から','1文に1つのこと。読まれない長文より、読まれる一言。',
 Q('ご入力いただいた内容を確認いたしましたところ、一部に不備が見つかりましたので、お手数ですが再度ご確認ください。','電話番号が入っていません。')],
['word','数字で言えることは、数字で','「しばらく」「多数」は、人によって受け取り方が違います。',
 Q(['しばらくお待ちください','未処理が多数あります'],['あと2分ほどで終わります','未処理が128件あります'])],
['word','敬語は軽く','ていねいすぎる文は長くなり、大事な所が埋もれます。「〜してください」で十分です。',
 Q('ご入力いただけますよう、お願い申し上げます。','入力してください。')],
['word','ボタンの言葉と、結果の言葉をそろえる','押したボタンと同じ言葉で結果を知らせると、うまくいったことがすぐ伝わります。',
 Q('「登録」を押す →「送信が完了しました」','「登録する」を押す →「登録しました」')],
['word','新しいものは「3分前」、古いものは日付で','秒まで並んだ日時は、読むのに時間がかかります。正確な日時は、押したり乗せたりしたときに見せます。',
 Q('2027/01/02 23:38:12','3分前　／　昨日 21:40　／　2026/12/25')],

/* ---------- スマホ ---------- */
['phone','よく使う操作は、親指の届く下側に','片手で持つと、画面の上の端には指が届きにくくなります。主なボタンやタブは下に置きます。',
 O(`<svg class="tz" viewBox="0 0 200 170" role="img" aria-label="片手で持ったとき、画面の下ほど指が届きやすいことを示す図" font-size="13" text-anchor="middle"><rect x="50" y="4" width="100" height="162" rx="12" fill="var(--pane)" stroke="var(--line)" stroke-width="2"/><rect x="56" y="112" width="88" height="48" rx="6" fill="var(--main)"/><rect x="56" y="60" width="88" height="48" rx="6" fill="var(--fix)"/><text x="100" y="141" fill="var(--on)" font-weight="700">楽に届く</text><text x="100" y="89" fill="var(--ink)">届く</text><text x="100" y="38" fill="var(--sub)">届きにくい</text></svg>`)],
['phone','入力欄の文字は、16px以上に','iPhoneでは、文字が16pxより小さい入力欄を押すと、画面が勝手に拡大されます。',
 O(C('input, select, textarea { font-size: 16px; }')),['CSS-Tricks「16px or Larger Text Prevents iOS Form Zoom」','https://css-tricks.com/?p=339455']],
['phone','マウスを乗せる操作や、スワイプだけに頼らない','指では「乗せる」ができず、スワイプや長押しは気づかれないことがあります。同じ操作を、見えるボタンからもできるようにします。',
 P(`<div class="rw"><span class="el">12月分の請求書</span></div><span class="sb">左にスワイプすると削除（気づけない）</span>`,`<div class="rw"><span class="el">12月分の請求書</span>${B('…')}</div><span class="sb">「…」から削除できる。スワイプでも同じ。</span>`)],
['phone','選択肢は、下から出す','スマホでは、画面の中央に出るダイアログより、下から出るシートのほうが指が届きます。',
 O(`<div class="mp"><div class="rw"><b>受注</b><button class="b sp" id="mpb" data-d="sheet" aria-expanded="false">並び替え</button></div><i class="br"></i><i class="br" style="width:70%"></i><i class="br" style="width:85%"></i><div class="sh" id="mps" hidden>${['新しい順','金額の大きい順','取引先の名前順'].map((t,i)=>`<button id="mps${i}" data-d="sheet" data-v="${t}">${t}</button>`).join('')}</div></div>`)+H('「並び替え」を押すと、下から選択肢が出ます。')],
['phone','画面の端と切り欠きを避ける','角の丸み、カメラの切り欠き、下のバーにボタンが重ならないよう、端末が教えてくれる余白（safe-area）を足します。',
 O(C('padding-bottom: env(safe-area-inset-bottom);'))],
['phone','文字を大きくしても、崩れないように','文字を大きく設定している人は少なくありません。高さを固定せず、中身に合わせて伸びるようにします。',
 P(`<span class="b" style="height:24px;min-height:0;font-size:22px;overflow:hidden;align-items:flex-start">予定を追加する</span>`,`<span class="b" style="font-size:22px;padding:8px 14px;white-space:normal">予定を追加する</span>`)],
['phone','通信は、切れるものとして作る','送信中に切れても入力が残る、もう一度試せる、読み込み済みの内容は見られる。電波の悪い場所でも使えます。',
 O(`<span class="er">オフラインです。</span><span>入力は端末に保存しました。つながったら自動で送ります。</span>`)],

/* ---------- ゲーム ---------- */
['game','大事な表示は、端から少し内側に','テレビや端末によっては、画面の端が切れます。体力や残り時間は、端から5%ほど内側に収めておくと安心です。',
 O(gs(1))],
['game','表示の置き場所は、見る頻度で決める','いつも見る体力や残り時間は視線の近くに、たまに見る所持金は隅に。プレイ中に読ませる文字は、最小限にします。',
 O(gs(0))],
['game','操作の手ごたえは、動きや音を重ねて返す','押した瞬間に何かが返ると、気持ちよさが出ます。ただし、揺れや点滅は設定で弱められるようにします。',
 P(...[0,1].map(v=>`<button class="b${v?' p':''}" id="jc${v}" data-d="hit" data-v="${v}">こうげき</button><b id="jc${v}o" class="jo">敵の体力 100</b>`))+H('両方のボタンを押して、比べられます（見本は動きだけです）。')],
['game','色だけでなく、形でも見分けられるように','敵と味方、属性、レア度。色に加えて形や模様を変えると、色の見え方が違う人にも、小さい画面でも伝わります。',
 P(shp(0),shp(1))],
['game','設定に入れておくと、遊べる人が増えるもの','字幕の大きさ、音楽・効果音・声の音量、操作の割り当て、ゲームの速さや難しさ。揺れや点滅を減らす切り替えもあると安心です。',
 O(`<div class="kv"><span>字幕の大きさ</span><b>大</b><span>音楽 / 効果音 / 声</span><b>60 / 80 / 100</b><span>操作の割り当て</span><b>変更できる</b><span>難しさ</span><b>やさしい</b><span>画面の揺れ</span><b>オフ</b></div>`),['Game accessibility guidelines','https://gameaccessibilityguidelines.com/basic/']],
['game','操作は、遊びながら一つずつ教える','最初に長い説明を読ませるより、必要になった場面で一つずつ。飛ばせるように、あとから見直せるようにもします。',
 P(`<b>操作説明（1/12）</b><span>左スティックで移動します。Aでジャンプ、Bで回避、Xで攻撃、Yで道具を…</span><span>${B('次へ')}</span>`,`<span class="ts">Aでジャンプ</span><span class="sb">初めて崖の前に来たときに、一言だけ出す。</span>`)],
['game','いつでも中断でき、すぐ再開できるように','スマホのゲームは、電話や乗り換えでいつでも中断されます。自動で保存し、再開したときに「何をしていたか」を一言添えます。',
 O(`<b>つづきから：第3章 港の町</b><span class="sb">昨日 21:40 に自動保存 ・ 次の目的：灯台で船長と話す</span><span>${B('つづける','p')}</span>`)],
['game','数字は、増えていく様子を見せる','報酬や経験値は、結果だけを出すより、増えていく動きを見せると達成感が出ます。',
 O(`<button class="b p" id="cn" data-d="count">報酬を受け取る</button><b class="big" id="cno">0<small>コイン</small></b>`)+H('ボタンを押すと、数字が増えていきます。')],
['game','ボタンの案内は、入力方法に合わせて切り替える','コントローラー、キーボード、タッチ。今使っている入力方法の言葉や絵で案内します。',
 O(`<div class="row" role="group" aria-label="入力方法">${['コントローラー','キーボード','タッチ'].map((t,i)=>`<button class="b" id="pd${i}" data-d="pad" data-v="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div><span class="ts" id="pdo">Aボタンでジャンプ</span>`)+H('入力方法を選ぶと、案内の言葉が変わります。')],

/* ---------- 誰でも使えるように ---------- */
['a11y','キーボードだけでも、一通り操作できるように','Tabキーで順に移動でき、今どこにいるかが枠で見えること。枠は消さずに、デザインに合う色や太さに整えます。',
 P(`<div class="row nof">${['前へ','次へ','保存'].map((t,i)=>`<button class="b" id="kf${i}">${t}</button>`).join('')}</div><span class="sb">枠を消した例</span>`,`<div class="row">${['前へ','次へ','保存'].map((t,i)=>`<button class="b" id="kf${i+3}">${t}</button>`).join('')}</div>`)+H('PCでは、Tabキーで移動して比べられます。')],
['a11y','動きは控えめに、止められるように','大きな動きで気分が悪くなる人がいます。端末の「動きを減らす」設定に従うようにしておきます。',
 O(C('@media (prefers-reduced-motion: reduce) {\n  * { animation: none; transition: none; }\n}'))],
['a11y','アイコンには、言葉を添える','アイコンだけで通じるのは、検索・閉じる・メニューなど、ごく一部です。言葉があれば、誰でもわかります。',
 P(`<div class="row">${IC.map(x=>B(I(x[1]))).join('')}</div>`,`<div class="row">${IC.map(x=>B(I(x[1])+x[0])).join('')}</div>`)],
['a11y','絵やアイコンに、代わりの言葉を付ける','画面を読み上げて使う人には、絵は見えません。アイコンだけのボタンや、意味のある画像には、内容を表す言葉を付けます。',
 O(C('<button aria-label="閉じる">×</button>\n<img src="sales.png"\n  alt="12月の売上。前月より8%増">'))],
['a11y','拡大を止めない','小さい文字を、指で広げて読む人がいます。拡大を禁止する指定（user-scalable=no）は入れません。',
 O(C('<meta name="viewport"\n  content="width=device-width, initial-scale=1">'))],

/* ---------- AIに頼むとき ---------- */
['ai','色や余白は、数値ではなく名前で書いてもらう','数値を直接書くと、画面ごとに少しずつ違う色や余白が増えていきます。モックで決めた名前（変数）だけを使うよう頼みます。',
 Q('color: #1f3fbf; padding: 13px;','color: var(--color-main); padding: var(--space-3);')],
['ai','言葉で説明するより、見本を指す','「いい感じに」は人によって違います。モックの部品や、すでにある画面を名指しすると、ぶれません。',
 Q('いい感じの請求一覧を作って','mock.html の「一覧」と同じ構成で、請求の一覧を作って。上の固定部分には、期間と状態の条件を出して')],
['ai','うまくいかない場合の画面も、一緒に頼む','頼まないと、データがちょうどよく入った画面だけができあがります。',
 Q('受注の一覧を作って','受注の一覧を作って。読み込み中、0件、エラー、長い取引先名、1,000件あるときの表示も作って')],
['ai','スマホとPCの両方の幅で、確かめてもらう','画面を自分で開いて見直せるAIなら、幅を指定すると、崩れに気づいて直してくれます。',
 Q('スマホ対応もお願い','幅390pxと1280pxで開き、スクリーンショットを見て、崩れている所を直して')],
['ai','見本のデータは、実物に近づける','きれいなデータばかりだと、長い名前や桁の多い金額で崩れることに気づけません。長い・短い・空を混ぜます。',
 Q('山田太郎 ／ テスト ／ 100円',LONG+' ／（空欄）／ 12,345,678円')],
['ai','一度に頼むのは、一画面ずつ','まとめて頼むと、画面ごとに少しずつ違うデザインになりがちです。1画面を仕上げてモックに反映し、それを見本に次へ進みます。',
 Q('管理画面を全部作って','まず受注の一覧だけ作って。決まったらモックに反映して、次に編集画面を作る')],
['ai','何も決めずに頼むと、どこかで見た画面になる','紫のグラデーション、角丸のカードの並び、絵文字のアイコン。色と書体を先に決めて伝えると、そのソフトらしい画面になります。',
 P(`<div class="cd2" style="background:linear-gradient(135deg,#7b5cff,#c86dd7);color:#fff;border-radius:16px;box-shadow:0 8px 18px #7b5cff55"><b>✨ ダッシュボード</b><span>ようこそ！</span></div>`,`<div class="cd2" style="background:var(--pane);border:1px solid var(--line)"><b>受注の状況</b><span>承認待ち 29件 ・ 今週の出荷 41件</span></div>`)],
['ai','直してほしい所は、場所と理由を伝える','「なんか違う」では、AIは全体を作り直してしまいます。どこが、なぜ困るのかを伝えます。',
 Q('なんか違う。もっといい感じにして','表の行が高すぎて10件しか見えない。20件見えるように詰めて')],
['ai','変えないでほしい所も伝える','直す範囲を言わないと、気に入っていた所まで変わることがあります。',
 Q('この画面を直して','メニューと上の固定部分はそのまま。表の部分だけ直して')],
['ai','決めたことは、モックに書き戻してもらう','会話の中で決めた色やルールは、次の会話には引き継がれません。モックに残しておけば、次も同じ前提から始められます。',
 Q('（決めたことが、会話の中にしか残っていない）','今決めた色と余白を mock.html に反映して。外したコツがあれば、理由も一行書いて')],
];

/* ---------- 表示 ---------- */
$('tlist').innerHTML=CATS.map(([k,n])=>`<section class="band" id="t-${k}"><h2>${n}</h2>${TIPS.filter(t=>t[0]===k).map(t=>`<article class="tip"><div><h3>${t[1]}</h3><p>${t[2]}</p>${t[4]?`<p class="src">参考：<a href="${t[4][1]}">${t[4][0]}</a></p>`:''}</div><div class="dm">${t[3]}</div></article>`).join('')}</section>`).join('');
$('nv-tips').innerHTML=CATS.map(([k,n,p])=>`<a href="#t-${k}" title="${n}">${I(p)}<span>${n}</span></a>`).join('');
$('tcats').innerHTML=CATS.map(([k,n])=>`<a href="#t-${k}">${n}</a>`).join('');
const rows=[];CATS.forEach(([k,n])=>{const els=$('t-'+k).querySelectorAll('.tip');TIPS.filter(t=>t[0]===k).forEach((t,i)=>rows.push({c:k,t:t[1],b:t[2],el:els[i],s:(n+' '+t[1]+' '+t[2]).toLowerCase()}))});

/* 言葉で探す */
const filter=()=>{const q=$('tq').value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;
 rows.forEach(r=>{const ok=q.every(w=>r.s.includes(w));r.el.hidden=!ok;n+=ok});
 CATS.forEach(([k],i)=>{const none=!rows.some(r=>r.c===k&&!r.el.hidden);$('t-'+k).hidden=$('nv-tips').children[i].hidden=$('tcats').children[i].hidden=none});
 $('tn').textContent=q.length?`${rows.length}件のうち${n}件`:`${rows.length}件`;$('tnone').hidden=n>0;$('tclr').hidden=!q.length};
/* AIに渡す文章（表示中の小ネタだけ） */
const text=()=>'# UI/UXの小ネタ集\n以下は推奨です。合わない場面では外してかまいません。\n'+CATS.map(([k,n])=>{const a=rows.filter(r=>r.c===k&&!r.el.hidden);return a.length?`\n## ${n}\n`+a.map(r=>`- ${r.t}：${r.b}`).join('\n')+'\n':''}).join('');
window.Tips={filter,text,count:()=>rows.length};

/* ---------- 触れる実例の動き ---------- */
const ct=()=>{const v=+$('ct').value,c=v/255,l=c<=.03928?c/12.92:((c+.055)/1.055)**2.4,r=Math.floor(1.05/(l+.05)*10)/10;$('cttx').style.color=`rgb(${v},${v},${v})`;$('ctout').textContent=`明るさの差は ${r.toFixed(1)}対1。`+(r>=4.5?'本文に使えます。':r>=3?'大きな文字になら使えます。':'文字には薄すぎます。')};
const docs=['12月分の請求書','11月分の請求書','見積書（下書き）'];let gone=[],last=-1;
const ud=()=>{$('ud').innerHTML=docs.map((t,i)=>gone.includes(i)?'':`<div class="rw li2"><span class="el">${t}</span><button class="b" id="udd${i}" data-d="del" data-v="${i}">削除</button></div>`).join('')+(last>=0?`<div class="rw ts" role="status" style="margin-top:8px"><span class="el">「${docs[last]}」を削除しました</span><button class="b" id="udu" data-d="undo">元に戻す</button></div>`:'')+(gone.length===3?`<p style="margin-top:8px"><button class="b" id="udr" data-d="reset">見本を最初に戻す</button></p>`:'')};
const mail=out=>{const el=$('f5'),v=el.value.trim(),ok=!v||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v),e=$('f5e');if(out)e.textContent=ok?'':v.includes('@')?'「@」のあとが途中のようです。例: name@example.com':'「@」が入っていません。例: name@example.com';else if(ok)e.textContent='';el.classList.toggle('bad',!!e.textContent)};
const zip=()=>{const d=$('f10').value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\D/g,'');$('f10o').textContent=d.length===7?`「${d.slice(0,3)}-${d.slice(3)}」として受け取ります。`:d?`数字が${d.length}桁です。7桁になると受け取れます。`:'数字を入れてください。'};
const hp=[100,100];
const D={
 clr(){const q=$('tq');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));q.focus()},
 del(v){gone.push(+v);last=+v;ud();$('udu').focus()},
 undo(){gone=gone.filter(i=>i!==last);const i=last;last=-1;ud();$('udd'+i).focus()},
 reset(){gone=[];last=-1;ud();$('udd0').focus()},
 wait(ms,b){ms=+ms;const bar=$('wtbar'),out=$('wtout'),bs=[0,1,2].map(i=>$('wt'+i));bs.forEach(x=>x.disabled=true);bar.style.transition='none';bar.style.width='0';out.textContent=ms>=1000?'処理しています…':'';
  if(ms>=1000)requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.transition=`width ${ms}ms linear`;bar.style.width='100%'}));
  setTimeout(()=>{bs.forEach(x=>x.disabled=false);out.textContent=ms<=100?'終わりました。0.1秒なら、待った気がしません。':ms<=1000?'終わりました。1秒は、流れが切れないぎりぎりです。':'終わりました。3秒待つなら、進み具合が見えないと不安になります。';b.focus()},ms)},
 busy(v,b){if(b.dataset.w)return;b.dataset.w=1;const o=$('bz'+v+'o');o.textContent='';if(v==1){b.disabled=true;b.textContent='保存しています…'}
  setTimeout(()=>{delete b.dataset.w;if(v==1){b.disabled=false;b.textContent='保存する';b.focus()}o.textContent=v==1?'保存しました。':'保存しました。押してから1.5秒、何も起きませんでした。'},1500)},
 sheet(v,b){const s=$('mps'),m=$('mpb');if(v)m.textContent='並び替え：'+v;const open=!v&&s.hidden;s.hidden=!open;m.setAttribute('aria-expanded',open);open?$('mps0').focus():m.focus()},
 hit(v,b){hp[v]=hp[v]>12?hp[v]-12:100;const o=$('jc'+v+'o');o.textContent='敵の体力 '+hp[v];if(v==1){b.classList.remove('pop');o.classList.remove('fl');void b.offsetWidth;o.dataset.n='-12';b.classList.add('pop');o.classList.add('fl')}},
 count(v,b){const o=$('cno').firstChild,end=1250,t0=performance.now(),dur=matchMedia('(prefers-reduced-motion:reduce)').matches?0:900;b.disabled=true;
  const step=t=>{const p=dur?Math.min(1,Math.max(0,(t-t0)/dur)):1;o.textContent=Math.round(end*(1-(1-p)**3)).toLocaleString('ja-JP');if(p<1)requestAnimationFrame(step);else{b.disabled=false;b.textContent='もう一度受け取る';b.focus()}};requestAnimationFrame(step)},
 pad(v){[0,1,2].forEach(i=>$('pd'+i).setAttribute('aria-pressed',i==v));$('pdo').textContent=['Aボタンでジャンプ','スペースキーでジャンプ','画面をタップしてジャンプ'][v]}};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(b)D[b.dataset.d](b.dataset.v,b)});
document.addEventListener('input',e=>{const i=e.target.id;i==='tq'?filter():i==='ct'?ct():i==='f10'?zip():i==='f5'&&mail(false)});
document.addEventListener('focusout',e=>{e.target.id==='f5'&&mail(true)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('mps').hidden)D.sheet()});
ct();ud();zip();filter();
})();
