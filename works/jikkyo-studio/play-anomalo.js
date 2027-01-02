/* ===== 回：「アノマロカリス生活」を、説明なしのまま遊ぶ配信 =====
   ゲームは games/anomalo.html。カンブリア紀の海を、アノマロカリスの複眼で見て、泳いで、捕って、食べる。画面にボタンもゲージもない。
   ゲームは window.__ano に窓口を出している：G（mode・en 空腹・t 生きた秒・eaten）、inp（sx・sy なぞる向き）、act()（ふれる＝始める・腕を出す・生まれなおす）、
   tune（grab 腕の届く広さ・flee 獲物の気づきやすさ）、swimmers、giant、cam、hgt、events（出来事）。
   遊び手：いちばん近い獲物を選んで、先まわりして向きを合わせ、届くところで腕を出す。大きな脚が近いと、よける。しゃべっているあいだは、手が遅れる。
   進行：あいさつ → タイトルだけの画面にとまどう → 始める → 暮らす（昼と夜）→ 早く死んだら生まれなおす → LATE 秒をすぎると、だんだん捕れなくなり、飢えて終わる → 締めの雑談。
   （終わりの時刻をそろえるために、飢えているあいだは少し捕りやすく、終盤は捕りにくくしている）
   ゲームの文字（タイトル・終わりの言葉）は canvas の外にあるので、overlay で、縦書きで写している。
   アオイとレイの英語のセリフは、いちばん下（Jikkyo.english）。読みは、ほかの回の読みから単語を拾って組んだもので、耳では確かめていない。名前はすべて作りもの */
const ANOKANA = (() => {
  const HK = ['ぜろひき', 'いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき', 'ななひき', 'はっぴき', 'きゅうひき', 'じゅっぴき'];
  const DK = ['', 'いちにちめ', 'ふつかめ', 'みっかめ', 'よっかめ', 'いつかめ', 'むいかめ', 'なのかめ', 'ようかめ', 'ここのかめ', 'とおかめ'];
  return {
    // 差しこむ値：['字幕', '読み', '英語の字幕', '英語の読み']
    hiki: n => [n + '匹', HK[n] || Jikkyo.kanaNum(n) + 'ひき', String(n), '[ ' + Jikkyo.enNum(n) + ' ]'],
    day: n => [n + '日目', DK[n] || Jikkyo.kanaNum(n) + 'にちめ', 'day ' + n, "[ 'deI " + Jikkyo.enNum(n) + ' ]'],
    kind: { nec: ['ネクトカリス', 'ねくとかりす', 'Nectocaris', "[ %nEkt@'kErIs ]"], opa: ['オパビニア', 'おぱびにあ', 'Opabinia', "[ %oUp@'bIni@ ]"], iso: ['イソキシス', 'いそきしす', 'Isoxys', "[ aI'sAksIs ]"], pik: ['ピカイア', 'ぴかいあ', 'Pikaia', "[ pI'kaI@ ]"] },
  };
})();

Jikkyo.play({
  id: 'anomalo',
  title: '【アノマロカリス生活】説明なしで、五億年前の海を生きのびる',
  short: 'アノマロカリス生活',
  blurb: '複眼で見る海。泳いで、捕って、食べる。ボタンもゲージもない',
  minutes: 10,
  tags: ['自作ゲーム', 'カンブリア紀', '説明なし'],
  game: 'games/anomalo.html',
  character: 'mio',
  endDelay: 14,
  LATE: 400,
  // ゲームが、土台の音の時計に手を出さないようにする（ファイルそのものは元のまま）
  source: html => html.replace('ac.onstatechange=', 'ac._osc='),
  canvases: g => [g.doc.getElementById('c')],
  setup(g) {
    this._g = g; this._A = g.win.__ano;
    try { document.fonts && document.fonts.load('500 20px "Shippori Mincho"', 'アノマロカリス生活日目の昼夜、飢えて沈んだ。大きな脚に踏まれた食べたもの体長センチいちばん長い生は空腹で、目がかすむ〇一二三四五六七八九十百'); } catch (e) {}
  },
  // ゲームの文字を、縦書きで写す（タイトル、終わりの言葉、空腹のひとこと）
  overlay(ctx, x, y, w, h, s) {
    const A = this._A; if (!A) return;
    const G = A.G, now = performance.now(), dt = Math.min(.1, (now - (this._on || now)) / 1000); this._on = now;
    const O = this._O || (this._O = { title: 1, end: 0, say: 0 }), d = this._g.doc, sayEl = d.getElementById('say');
    const to = (k, on, rate) => { O[k] += ((on ? 1 : 0) - O[k]) * Math.min(1, dt * rate); };
    to('title', G.mode === 'title', .9); to('end', G.mode === 'dead' && !!G.shown, .9); to('say', !!(sayEl && sayEl.classList.contains('on')), 1);
    const FF = '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif';
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const ink = a => { ctx.fillStyle = `rgba(190,215,200,${a})`; ctx.shadowColor = `rgba(150,215,190,${.4 * a})`; ctx.shadowBlur = 18 * s; };
    const vert = (text, cx, fs, a, sp) => {
      if (a < .01 || !text) return; const ch = [...text], pitch = fs * sp; let yy = y + (h - ch.length * pitch) / 2 + pitch / 2;
      ctx.font = `500 ${fs}px ${FF}`; ink(a);
      for (const c of ch) { if (c === '、' || c === '。') ctx.fillText(c, cx + fs * .62, yy - fs * .55); else if (c !== '　') ctx.fillText(c, cx, yy); yy += pitch; }
    };
    vert('アノマロカリス生活', x + w / 2, h * .06, .86 * O.title, 1.42);
    if (O.end > .01) {
      const f1 = h * .042, f2 = h * .026, t1 = d.getElementById('e1').textContent, t2 = d.getElementById('e2').textContent.split('。').filter(Boolean).map(v => v + '。');
      let cx = x + w / 2 + (t2.length * f2 * 2.2) / 2;
      vert(t1, cx, f1, .86 * O.end, 1.25); cx -= f1 * 1.9;
      for (const v of t2) { vert(v, cx, f2, .55 * O.end, 1.36); cx -= f2 * 2.2; }
    }
    if (O.say > .01 && sayEl) { ctx.font = `400 ${h * .03}px ${FF}`; ink(.6 * O.say); ctx.fillText(sayEl.textContent, x + w / 2, y + h * .85); }
    ctx.restore();
  },
  start(g) {
    const A = this._A = g.win.__ano; if (A) { A.events.length = 0; A.tune.grab = .5; A.tune.flee = 1; A.inp.sx = A.inp.sy = 0; }
    this._F = { ph: 'title', lives: 0, caught: 0, tg: null, pick: 0, react: .15, night: false, starved: false, legsSaid: false, calm: false, final: false };
  },
  end(g, t) { return !!(this._F && this._F.final) || t > 900; },
  _vars(A) { const G = A.G; return { day: ANOKANA.day(Math.floor(G.t / A.DAY + .5) + 1), n: ANOKANA.hiki(G.eaten) }; },

  /* ---------- 毎こま：自動の遊び手と、出来事の見張り ---------- */
  step(g, dt, t, J) {
    const A = g.win.__ano, F = this._F; if (!A || !F) return;
    for (const e of A.events.splice(0)) this._onEv(e, J, t, A);
    const G = A.G, I = A.inp, cam = A.cam.position, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    if (F.ph === 'title') { I.sx = I.sy = 0; if (t > 17) { F.ph = 'live'; A.act(); } return; }
    if (G.mode !== 'live') { I.sx = I.sy = 0; F.calm = false; return; }
    // 昼と夜
    const dk = Math.cos(G.t / A.DAY * Math.PI * 2);
    if (!F.night && dk < -.25) { F.night = true; J.phase('night'); J.emit('night'); }
    else if (F.night && dk > .1) { F.night = false; J.phase('day'); J.emit('dawn', { vars: this._vars(A) }); }
    // 飢え
    if (G.en < .12 && !F.starved) { F.starved = true; J.emit('starving'); } else if (G.en > .4) F.starved = false;
    // さじ加減：飢えているあいだは少し捕りやすく。終盤（LATE から）は、だんだん捕れなくなる
    const need = clamp((.32 - G.en) / .32, 0, 1);
    if (t > this.LATE) { const k = Math.min(1, (t - this.LATE) / 60); A.tune.grab = .5 * (1 - k); A.tune.flee = 1 + .6 * k; }
    else { A.tune.grab = .5 + .4 * need; A.tune.flee = 1 - .45 * need; }
    // しゃべっているあいだは、手が遅れる（視聴者に向いて話しているときは、もっと）
    const slow = J.talking() ? .45 : J.speaking() ? .8 : 1;
    const yaw = A.yaw, cy = Math.cos(yaw), sn = Math.sin(yaw), fx = -sn, fz = -cy;
    const angTo = (dx, dz) => Math.atan2(-(dx * cy - dz * sn), dx * fx + dz * fz);   // 正なら左
    // 獲物を選ぶ（近くて、前にいるもの。いま追っているものを、少しひいきする）
    F.pick -= dt;
    if (A.held) F.tg = null;
    else if (F.pick <= 0 || !F.tg || F.tg.held) {
      F.pick = .6; let best = null, bs = 1e9, bd = 0;
      for (const e of A.swimmers) { if (e.kind === 'ano' || e.held) continue; const dx = e.x - cam.x, dz = e.z - cam.z, d = Math.hypot(dx, dz, e.y - cam.y); if (d > 13) continue;
        const sc = d * (1.6 - .6 * (dx * fx + dz * fz) / (Math.hypot(dx, dz) + 1e-6)) * (e === F.tg ? .75 : 1); if (sc < bs) { bs = sc; best = e; bd = d; } }
      if (best && best !== F.tg && bd < 6) J.emit('spot', { vars: { kind: ANOKANA.kind[best.kind] } });
      F.tg = best;
    }
    let sx = 0, sy = 0, calm = true, leg = null, ld = 1e9;
    if (A.giant.on) for (const L of A.giant.legs) { const p = L.m.position, d = Math.hypot(p.x - cam.x, p.z - cam.z); if (d < ld) { ld = d; leg = p; } }
    if (leg && ld < 6) {                       // 大きな脚：いちばん近い脚から、顔をそむける
      const a = angTo(leg.x - cam.x, leg.z - cam.z); sx = Math.abs(a) > 2 ? 0 : a >= 0 ? 1 : -1; calm = false;
      if (!F.legsSaid) { F.legsSaid = true; J.emit('legs'); }
    } else if (A.held) calm = false;
    else if (F.tg) {
      const e = F.tg, d3 = Math.hypot(e.x - cam.x, e.y - cam.y, e.z - cam.z), lead = Math.min(.9, d3 / 2.6);
      const a = angTo(e.x + Math.cos(e.yaw) * e.v * lead - cam.x, e.z - Math.sin(e.yaw) * e.v * lead - cam.z), err = e.y + .07 - cam.y;
      sx = -clamp(a * 1.8, -1, 1) * slow; sy = -clamp(err, -1, 1); if (d3 < 3) calm = false;
      if (d3 < 1.45 && Math.abs(a) < .24 && Math.abs(err) < .32 && A.cool <= 0 && A.lungeT <= 0) { F.react -= dt * slow; if (F.react <= 0) { A.act(); F.react = .08 + Math.random() * .2; } }
      else F.react = .08 + Math.random() * .18;
    } else {                                   // だれもいない：ゆらゆら流す
      sx = Math.sin(t * .23) * .35 + Math.sin(t * .071 + 2) * .25; sy = -clamp((A.hgt(cam.x, cam.z) + 1.3 - cam.y) * .5, -1, 1);
    }
    I.sx += (sx - I.sx) * Math.min(1, dt * 6); I.sy += (sy - I.sy) * Math.min(1, dt * 6);
    F.calm = calm && G.en > .25;
  },
  _onEv(ev, J, t, A) {
    const F = this._F, k = ev[0], d = ev[1];
    if (k === 'begin') { F.night = false; F.starved = false; F.tg = null; J.phase('day'); if (!F.lives) { J.emit('begin'); J.later(11, () => J.emit('eyes')); J.later(26, () => J.emit('arms')); } }
    else if (k === 'catch') J.emit(F.caught++ ? 'catch' : 'first_catch', { vars: { kind: ANOKANA.kind[d] || ['何か', 'なにか', 'something', "[ 'sVmTIN ]"] } });
    else if (k === 'ate') J.emit('ate', { vars: this._vars(A) });
    else if (k === 'miss') J.emit('miss');
    else if (k === 'hungry') J.emit('hungry');
    else if (k === 'giant') { F.legsSaid = false; J.emit('giant'); }
    else if (k === 'stomp') { if (d < 3) J.emit('stomp_near'); }
    else if (k === 'gone') { if (F.legsSaid) J.emit('giant_gone'); }
    else if (k === 'dark') J.emit('dark');
    else if (k === 'stare') J.emit('stare');
    else if (k === 'stolen') J.emit('stolen');
    else if (k === 'die') {
      const vars = this._vars(A); J.emit(d === 'stomp' ? 'dead_stomp' : 'dead_hunger');
      if (t < this.LATE - 40) { F.lives++; J.later(8, () => J.emit('retry')); J.later(11.5, () => A.act()); }   // 早すぎたら、生まれなおす
      else { F.final = true; J.phase('late'); J.later(7, () => J.emit('result', { vars })); J.later(13, () => J.emit('bye')); }
    }
  },

  script: [[1.2, 'hello'], [7.5, 'about'], [12.5, 'title_look']],

  lines: {
    hello: { p: 3, say: [
      { t: 'こんばんは〜。今夜は、海の底からお送りします。', k: 'こんばんわ〜。こんやわ、うみの そこから おおくり します。', m: 'smile', g: 'nod', cam: true },
      { t: 'みんな、こんばんは。今日は、ちょっと変わったゲームだよ。', k: 'みんな、こんばんわ。きょうわ、ちょっと かわった げーむだよ。', m: 'smile', g: 'cheer', cam: true }] },
    about: { p: 2, say: [{ t: '今日は「アノマロカリス生活」。五億年前の海で、暮らすんだって。', k: 'きょうわ あのまろかりす せいかつ。ごおくねん まえの うみで、くらすんだって。', m: 'smile', g: 'declare', cam: true }] },
    title_look: { p: 2, say: [{ t: 'タイトルしか出てない…。説明、どこにもないよ？', k: 'たいとるしか でてない…。せつめい、どこにも ないよ？', m: 'surprise', g: 'look' }] },
    begin: { p: 3, say: [
      { t: 'とりあえず、押してみるね。…あ、動いた。', k: 'とりあえず、おして みるね。 …あ、うごいた。', m: 'focus', g: 'look' },
      { t: 'えいっ。…始まった、のかな。', k: 'えいっ。 …はじまった、のかな。', m: 'surprise', g: 'look' }] },
    eyes: { p: 2, say: [{ t: '画面のつぶつぶ、複眼なんだって。虫の目で見てるんだね。', k: 'がめんの つぶつぶ、ふくがん なんだって。むしの めで みてるんだね。', m: 'focus', g: 'think' }] },
    arms: { p: 1, say: [{ t: '下に見えてるトゲトゲ、これ、自分の腕だ。', k: 'したに みえてる とげとげ、これ、じぶんの うでだ。', m: 'surprise', g: 'look' }] },
    spot: { p: 1, cd: 28, ch: .6, say: [
      { t: 'あ、{kind}がいる。そーっと近づくよ。', k: 'あ、{kind}が いる。そーっと ちかづくよ。', m: 'focus', g: 'look' },
      { t: 'いた。…あれ、食べられるかな。', k: 'いた。 …あれ、たべられるかな。', m: 'focus' },
      { t: '前に何か泳いでる。追いかけてみるね。', k: 'まえに なにか およいでる。おいかけて みるね。', m: 'focus', g: 'look' }] },
    miss: { p: 2, cd: 14, ch: .7, say: [
      { t: 'あっ、逃げられた…。', k: 'あっ、にげられた…。', m: 'sad', g: 'sigh' },
      { t: '速い！腕が空ぶりしちゃった。', k: 'はやい！ うでが からぶり しちゃった。', m: 'surprise', g: 'recoil' },
      { t: 'うう、あとちょっとだったのに。', k: 'うう、あと ちょっと だったのに。', m: 'sad', g: 'hesitate' },
      { t: '近づくと気づかれるんだね…。むずかしい。', k: 'ちかづくと きづかれるんだね…。むずかしい。', m: 'focus', g: 'think' }] },
    first_catch: { p: 3, say: [{ t: 'とれた！はじめてのごはんだ〜。', k: 'とれた！ はじめての ごはんだ〜。', m: 'proud', g: 'cheer' }] },
    catch: { p: 3, cd: 6, say: [
      { t: 'つかまえた！{kind}！', k: 'つかまえた！ {kind}！', m: 'proud', g: 'cheer' },
      { t: 'とれた！…すごい暴れてる。', k: 'とれた！ …すごい あばれてる。', m: 'surprise', g: 'recoil' },
      { t: 'やった、腕にかかった！', k: 'やった、うでに かかった！', m: 'proud', g: 'approve' }] },
    ate: { p: 2, cd: 20, ch: .75, say: [
      { t: 'ごちそうさま。これで{n}め。', k: 'ごちそうさま。これで {n}め。', m: 'smile', g: 'nod' },
      { t: '…食べる音、けっこう生々しいね。', k: '…たべる おと、けっこう なまなましいね。', m: 'sad', g: 'hesitate' },
      { t: 'ふう、おなかが落ち着いた。視界も明るくなったよ。', k: 'ふう、おなかが おちついた。しかいも あかるく なったよ。', m: 'smile', g: 'settle' }] },
    hungry: { p: 2, cd: 60, say: [
      { t: '画面が暗くなってきた…。おなかがすくと、目がかすむんだ。', k: 'がめんが くらく なって きた…。おなかが すくと、めが かすむんだ。', m: 'focus', g: 'think' },
      { t: '心臓の音が速い…。早く何か食べないと。', k: 'しんぞうの おとが はやい…。はやく なにか たべないと。', m: 'sad', g: 'hesitate' }] },
    starving: { p: 2, cd: 60, say: [
      { t: '腕がふるえてる…。ほんとに危ないかも。', k: 'うでが ふるえてる…。ほんとに あぶないかも。', m: 'sad', g: 'hesitate' },
      { t: 'だれか、だれか泳いでて…。おねがい。', k: 'だれか、だれか およいでて…。おねがい。', m: 'sad', g: 'look' }] },
    night: { p: 2, cd: 60, say: [
      { t: '暗くなってきた。夜が来るんだね。', k: 'くらく なって きた。よるが くるんだね。', m: 'focus', g: 'look' },
      { t: '夜だ…。ざらざらして、よく見えない。', k: 'よるだ…。ざらざら して、よく みえない。', m: 'sad', g: 'hesitate' }] },
    dawn: { p: 2, cd: 60, say: [
      { t: '明るくなってきた。{day}の朝だよ。', k: 'あかるく なって きた。{day}の あさだよ。', m: 'smile', g: 'nod' },
      { t: '朝だ〜。{day}まで生きのびたよ。', k: 'あさだ〜。{day}まで いきのびたよ。', m: 'proud', g: 'cheer' }] },
    giant: { p: 3, say: [
      { t: '…なに、この音。地面がゆれてる。', k: '…なに、この おと。じめんが ゆれてる。', m: 'surprise', g: 'look' },
      { t: '何か、大きいのが来る…。', k: 'なにか、おおきいのが くる…。', m: 'surprise', g: 'hesitate' }] },
    legs: { p: 3, say: [
      { t: '脚！？上から脚が降ってきてる！', k: 'あし！？ うえから あしが ふって きてる！', m: 'surprise', g: 'recoil' },
      { t: '大きすぎて、脚しか見えない…。逃げるね。', k: 'おおきすぎて、あししか みえない…。にげるね。', m: 'surprise', g: 'recoil' }] },
    stomp_near: { p: 3, cd: 15, say: [
      { t: 'ひゃっ！すぐそばに落ちた！', k: 'ひゃっ！ すぐ そばに おちた！', m: 'surprise', g: 'recoil' },
      { t: 'あぶない、踏まれるところだった…。', k: 'あぶない、ふまれる ところだった…。', m: 'sad', g: 'sigh' }] },
    giant_gone: { p: 2, say: [{ t: '行っちゃった…。あれ、何だったんだろう。', k: 'いっちゃった…。あれ、なんだったんだろう。', m: 'focus', g: 'think' }] },
    dark: { p: 2, say: [{ t: '…あれ、急に静かになった。', k: '…あれ、きゅうに しずかに なった。', m: 'surprise', g: 'look' }] },
    stare: { p: 3, say: [{ t: 'わっ、目の前に大きいのがいる…。こっち見てる。', k: 'わっ、めの まえに おおきいのが いる…。こっち みてる。', m: 'surprise', g: 'recoil' }] },
    stolen: { p: 2, cd: 40, say: [
      { t: 'あっ、大きいのに横取りされた！', k: 'あっ、おおきいのに よこどり された！', m: 'surprise', g: 'recoil' },
      { t: '同じアノマロカリスかな。あっちのほうが上手…。', k: 'おなじ あのまろかりす かな。あっちの ほうが じょうず…。', m: 'sad', g: 'sigh' }] },
    dead_hunger: { p: 3, say: [
      { t: '…沈んでいく。おなか、すいたなあ…。', k: '…しずんで いく。おなか、すいたなあ…。', m: 'sad', g: 'sigh' },
      { t: 'ああ…真っ暗になっちゃった。', k: 'ああ… まっくらに なっちゃった。', m: 'sad', g: 'sigh' }] },
    dead_stomp: { p: 3, say: [{ t: 'あっ…！踏まれた…。一瞬だった。', k: 'あっ…！ ふまれた…。いっしゅんだった。', m: 'surprise', g: 'recoil' }] },
    retry: { p: 3, say: [
      { t: 'もう一回、生まれなおすね。', k: 'もう いっかい、うまれなおすね。', m: 'focus', g: 'declare' },
      { t: 'くやしい。もう一度いくよ。', k: 'くやしい。もう いちど いくよ。', m: 'focus', g: 'declare' }] },
    result: { p: 3, say: [{ t: '{day}まで生きて、{n}食べたよ。', k: '{day}まで いきて、{n} たべたよ。', m: 'smile', g: 'nod', cam: true }] },
    bye: { p: 3, say: [
      { t: '今日はここまで。見てくれて、ありがとう。おやすみ〜。', k: 'きょうわ ここまで。みて くれて、ありがとう。おやすみ〜。', m: 'smile', g: 'nod', cam: true },
      { t: 'それじゃあ、またね。海の底から、おやすみなさい。', k: 'それじゃあ、またね。うみの そこから、おやすみなさい。', m: 'smile', g: 'cheer', cam: true }] },
  },

  idle: { after: 15,
    say: [
      { t: '静かだね…。水の音しかしない。', k: 'しずかだね…。みずの おとしか しない。', m: 'focus' },
      { t: '海の底って、こんなに広いんだ。', k: 'うみの そこって、こんなに ひろいんだ。', m: 'smile' },
      { t: '光の帯がきれい…。', k: 'ひかりの おびが きれい…。', m: 'smile' },
      { t: '下を歩いてるの、三葉虫かな。かわいい。', k: 'したを あるいてるの、さんようちゅう かな。かわいい。', m: 'smile' },
      { t: 'ゲージも何もないの、逆にこわいね。', k: 'げーじも なにも ないの、ぎゃくに こわいね。', m: 'focus' },
      { t: 'あの光ってるの、クシクラゲかな。', k: 'あの ひかってるの、くしくらげ かな。', m: 'focus' }],
    night: [
      { t: '暗いと、光る子だけ見えるね。', k: 'くらいと、ひかる こだけ みえるね。', m: 'focus' },
      { t: '夜の海、ちょっとこわい…。', k: 'よるの うみ、ちょっと こわい…。', m: 'sad' },
      { t: '早く朝にならないかな。', k: 'はやく あさに ならないかな。', m: 'sad' }],
    late: [{ t: 'ふう…。静かなゲームだったね。', k: 'ふう…。しずかな げーむ だったね。', m: 'smile' }] },

  reply: [
    { t: '{name}さん、こんばんは〜。', k: '{name}さん、こんばんわ〜。', m: 'smile', g: 'nod', early: true, to: /こんばんは|わこつ|きたー|待ってた|初見/ },
    { t: '{name}さん、ありがとう。', k: '{name}さん、ありがとう。', m: 'smile', g: 'nod' },
    { t: '{name}さん、わかる〜。', k: '{name}さん、わかる〜。', m: 'smile', g: 'approve', to: /きれい|いい|すき|かわいい|すご|うまい/ },
    { t: '{name}さん、こわいこと言わないで〜。', k: '{name}さん、こわい こと いわないで〜。', m: 'sad', g: 'hesitate', to: /こわ|来る|来た|やば|ひえ|後ろ/ },
    { t: '{name}さん、がんばるね。', k: '{name}さん、がんばるね。', m: 'focus', g: 'nod', to: /がんば|いけ|食べ/ }],

  talk: {
    every: [40, 62],
    items: [
      { q: 'いま何匹食べた？', once: false, when() { const A = this._A; return !!A && A.G.mode === 'live' && A.G.eaten > 0; }, vars() { return this._vars(this._A); },
        a: { t: '{name}さん、いま{n}だよ。', k: '{name}さん、いま {n}だよ。', m: 'smile', g: 'nod' } },
      { q: '今何日目？', once: false, when() { const A = this._A; return !!A && A.G.mode === 'live' && A.G.t > 60; }, vars() { return this._vars(this._A); },
        a: { t: '{name}さん、{day}。夜を越えるたびに、どきどきする。', k: '{name}さん、{day}。よるを こえる たびに、どきどき する。', m: 'focus', g: 'nod' } },
      { q: 'どうやって操作してるの？', when() { const A = this._A; return !!A && A.G.mode === 'live'; },
        a: { t: '{name}さん、なぞると向きが変わって、ふれると腕が出るの。説明はなかったけど。', k: '{name}さん、なぞると むきが かわって、ふれると うでが でるの。せつめいわ なかったけど。', m: 'smile', g: 'think' } },
      { q: 'おなかのゲージないの？', when() { const A = this._A; return !!A && A.G.mode === 'live'; },
        a: { t: '{name}さん、ないの。暗くなってきたら、おなかがすいた合図みたい。', k: '{name}さん、ないの。くらく なって きたら、おなかが すいた あいず みたい。', m: 'focus', g: 'think' } },
      { q: 'アノマロカリスってどのくらい大きいの？', when() { const A = this._A; return !!A && A.G.mode === 'live'; },
        a: { t: '{name}さん、昔は一メートルって言われてたけど、最近は四十センチくらいって説もあるみたい。', k: '{name}さん、むかしわ いちめーとるって いわれてたけど、さいきんわ よんじゅっせんち くらいって せつも ある みたい。', m: 'focus', g: 'think' } },
    ],
  },

  zatsu: {
    introAt: 30, every: [48, 72], firstTip: [90, 140], tipEvery: [120, 180], outro: 40,
    // 追いかけている最中、食べている最中、脚が近いとき、飢えているときは、雑談を始めない
    quiet() { const F = this._F; return !!F && F.calm; },
    vars() { return this._A ? this._vars(this._A) : {}; },
    bits: [
      { on: 'play', bit: [['c', '複眼ってこう見えるの？'], ['s', { t: '{name}さん、どうなんだろう。でも、六角形のつぶつぶ、それっぽいよね。', k: '{name}さん、どうなんだろう。でも、ろっかっけいの つぶつぶ、それっぽいよね。', m: 'focus', g: 'think' }]] },
      { on: 'play', bit: [['c', 'UIが何もないのすごい'], ['s', { t: '{name}さん、ね。おなかも時間も、ぜんぶ画面の様子で察するの。', k: '{name}さん、ね。おなかも じかんも、ぜんぶ がめんの ようすで さっするの。', m: 'smile', g: 'nod' }]] },
      { on: 'play', bit: [['c', 'カンブリア紀って何年前？'], ['s', { t: '{name}さん、五億年くらい前だって。想像つかないね。', k: '{name}さん、ごおくねん くらい まえ だって。そうぞう つかないね。', m: 'focus', g: 'think' }],
        ['c2', '人類まだいない'], ['s', { t: '{name2}さん、魚もまだ、ほとんどいないんだよ。', k: '{name2}さん、さかなも まだ、ほとんど いないんだよ。', m: 'smile', g: 'nod' }]] },
      { on: 'play', bit: [['c', '音がこわい'], ['s', { t: '{name}さん、わかる…。遠くで何か鳴いてるの、やめてほしい。', k: '{name}さん、わかる…。とおくで なにか ないてるの、やめて ほしい。', m: 'sad', g: 'hesitate' }]] },
    ],
    after: [
      [['c', 'おつかれさま、何日生きた？'], ['s', { t: '{name}さん、{day}まで。{n}食べたよ。', k: '{name}さん、{day}まで。{n} たべたよ。', m: 'proud', g: 'nod' }]],
      [['c', '終わり方が渋い'], ['s', { t: '{name}さん、ね…。終わり方まで、静かなゲームだったね。', k: '{name}さん、ね…。おわりかたまで、しずかな げーむ だったね。', m: 'smile', g: 'settle' }]],
    ],
  },

  chat: {
    rate: 1,
    names: [['しらす', 'しらす'], ['あおさ', 'あおさ'], ['もずく', 'もずく'], ['うみぶどう', 'うみぶどう'], ['ほしくず', 'ほしくず'], ['さざなみ', 'さざなみ'], ['かぼす', 'かぼす'], ['のりたま', 'のりたま'],
      ['こんぺいとう', 'こんぺいとう'], ['ねこじた', 'ねこじた'], ['つきみ', 'つきみ'], ['はなまる', 'はなまる'], ['くるみ', 'くるみ'], ['いりこ', 'いりこ'], ['おこげ', 'おこげ'], ['ひだまり', 'ひだまり'],
      ['なめこ', 'なめこ'], ['きなこ', 'きなこ'], ['すあま', 'すあま'], ['しろくま', 'しろくま'], ['あまぐり', 'あまぐり'], ['はるさめ', 'はるさめ'], ['まるた', 'まるた'], ['ちくわぶ', 'ちくわぶ']],
    base: ['こんばんは', 'わこつ', 'きたー', '待ってた', '初見です', 'タイトルだけw', '説明ゼロ', '不親切で好き', '雰囲気すごい', '音いいね', 'ヘッドホン推奨', 'アノマロカリス！', '画面つぶつぶ'],
    day: ['複眼だ', '海きれい', '三葉虫いる', '腕かっこいい', 'がんばれ', 'そーっと', '右にいるよ', '光の帯きれい', 'ゲージないの渋い', 'いけるいける', 'おなか大丈夫？', '酔いそうw', 'カンブリア紀いいな', '下に何かいる', '泳ぎ方かわいい'],
    night: ['暗い…', '夜こわい', '何も見えん', 'クシクラゲ光ってる', 'ざらざらしてる', '朝まで耐えて', '音だけ聞こえる', '心臓の音…', 'ひえっ', '目が慣れてきた'],
    late: ['おつかれさま', 'おやすみ〜', '楽しかった', 'いい雰囲気だった', 'また見に来る', 'ありがとう', '成仏して', '次は三日目まで'],
    on: {
      begin: ['動いた', '始まったw', '押したら始まるのか'], spot: ['いた！', 'そっち！', 'ごはんだ'], miss: ['おしい', 'ドンマイ', '速いなあ', 'あー'], first_catch: ['おお！', '初ごはん', '888'],
      catch: ['ナイス！', 'とれた！', 'うまい', '888'], ate: ['ごちそうさま', '音w', 'もぐもぐ'], hungry: ['暗くなってきた', '食べて〜', 'やばい'], starving: ['腕ふるえてる', '死んじゃう', 'だれか来て'],
      night: ['夜だ', '暗っ'], dawn: ['おはよう', '朝だ！', '生きのびた'], giant: ['なにこの音', '地震？', 'なんか来る'], legs: ['脚！？', 'でかすぎ', '逃げて！', 'なにあれ'],
      stomp_near: ['あぶな！', 'セーフ', 'ひえっ'], stare: ['こっち見てる', 'こわいこわい', '近い近い'], stolen: ['とられたw', '横取り！'], dead_hunger: ['ああ…', '沈んでいく', 'おつかれ…'],
      dead_stomp: ['あっ', '踏まれた…', '一瞬'], retry: ['もう一回！', '次こそ', 'がんばれ'], result: ['おつかれ！', 'よく生きた', '888'],
    },
  },
});

/* ---------- 英語（アオイ・レイ）：日本語の字幕 → ['英語の字幕', '英語の読み'] ---------- */
Jikkyo.english({ lines: {
  "こんばんは〜。今夜は、海の底からお送りします。": ["Good evening! Tonight we're coming to you from the bottom of the sea.", "[ gUd 'ivnIN! t@'naIt wIr 'kVmIN t@ ju fr@m D@ 'bAt@m @v D@ 'si. ]"],
  "みんな、こんばんは。今日は、ちょっと変わったゲームだよ。": ["Good evening, everyone. Today's game is a little unusual.", "[ gUd 'ivnIN, 'Evri%wVn. t@'deIz 'geIm Iz @ 'lIt@L Vn'juZu@L. ]"],
  "今日は「アノマロカリス生活」。五億年前の海で、暮らすんだって。": ["Today is Anomalocaris Life. You live in the sea, five hundred million years ago.", "[ t@'deI Iz @%nAm@loU'kErIs 'laIf. ju 'lIv In D@ 'si, 'faIv 'hVndr@d 'mIlj@n 'jIrz @'goU. ]"],
  "タイトルしか出てない…。説明、どこにもないよ？": ["It's only the title… There's no explanation anywhere?", "[ Its 'oUnli D@ 'taIt@L… DErz 'noU %Ekspl@'neIS@n 'Eni%wEr? ]"],
  "とりあえず、押してみるね。…あ、動いた。": ["I'll just press it. …Oh, it moved.", "[ aIL 'dZVst 'prEs It.… 'oU, It 'muvd. ]"],
  "えいっ。…始まった、のかな。": ["Here goes. …Did it start, maybe?", "[ 'hIr 'goUz.… dId It 'stArt, 'meIbi? ]"],
  "画面のつぶつぶ、複眼なんだって。虫の目で見てるんだね。": ["These dots on the screen are a compound eye. We're seeing through a bug's eyes.", "[ 'Diz 'dAts An D@ 'skrin Ar @ 'kAmpaUnd 'aI. wIr 'siIN Tru @ 'bVgz 'aIz. ]"],
  "下に見えてるトゲトゲ、これ、自分の腕だ。": ["Those spiky things down there… those are my own arms.", "[ 'DoUz 'spaIki 'TINz 'daUn 'DEr… 'DoUz Ar maI 'oUn 'Armz. ]"],
  "あ、{kind}がいる。そーっと近づくよ。": ["Oh, there's a {kind}. I'll sneak up slowly.", "[ 'oU, DErz @ ] {kind}。[ aIL 'snik 'Vp 'sloUli. ]"],
  "いた。…あれ、食べられるかな。": ["Found one. …Can I eat that?", "[ 'faUnd 'wVn.… k@n aI 'it 'D{t? ]"],
  "前に何か泳いでる。追いかけてみるね。": ["Something is swimming ahead. I'll chase it.", "[ 'sVmTIN Iz 'swImIN @'hEd. aIL 'tSeIs It. ]"],
  "あっ、逃げられた…。": ["Ah, it got away…", "[ 'A, It 'gAt @'weI… ]"],
  "速い！腕が空ぶりしちゃった。": ["So fast! My arms grabbed nothing.", "[ soU 'f{st! maI 'Armz 'gr{bd 'nVTIN. ]"],
  "うう、あとちょっとだったのに。": ["Aw, I was so close.", "[ 'O, aI w@z soU 'kloUs. ]"],
  "近づくと気づかれるんだね…。むずかしい。": ["They notice when you get close… This is hard.", "[ DeI 'noUtIs wEn ju gEt 'kloUs… 'DIs Iz 'hArd. ]"],
  "とれた！はじめてのごはんだ〜。": ["Got it! My first meal!", "[ 'gAt It! maI 'f3st 'miL! ]"],
  "つかまえた！{kind}！": ["Caught a {kind}!", "[ 'kOt @ ] {kind}！"],
  "とれた！…すごい暴れてる。": ["Got it! …It's struggling so much.", "[ 'gAt It!… Its 'strVglIN soU 'mVtS. ]"],
  "やった、腕にかかった！": ["Yes, it's in my arms!", "[ 'jEs, Its In maI 'Armz! ]"],
  "ごちそうさま。これで{n}め。": ["Thanks for the meal. That makes {n}.", "[ 'T{Nks fOr D@ 'miL. 'D{t 'meIks ] {n}。"],
  "…食べる音、けっこう生々しいね。": ["…The eating sound is pretty real.", "[ … D@ 'itIN 'saUnd Iz 'prIti 'riL. ]"],
  "ふう、おなかが落ち着いた。視界も明るくなったよ。": ["Phew, my tummy is calm now. I can see better too.", "[ 'fju, maI 'tVmi Iz 'kAm 'naU. aI k@n 'si 'bEt@r 'tu. ]"],
  "画面が暗くなってきた…。おなかがすくと、目がかすむんだ。": ["The screen is getting dark… When you're hungry, your eyes go dim.", "[ D@ 'skrin Iz 'gEtIN 'dArk… wEn jOr 'hVNgri, jOr 'aIz 'goU 'dIm. ]"],
  "心臓の音が速い…。早く何か食べないと。": ["My heartbeat is fast… I need to eat something soon.", "[ maI 'hArt%bit Iz 'f{st… aI 'nid t@ 'it 'sVmTIN 'sun. ]"],
  "腕がふるえてる…。ほんとに危ないかも。": ["My arms are shaking… This might be really bad.", "[ maI 'Armz Ar 'SeIkIN… 'DIs maIt bi 'rili 'b{d. ]"],
  "だれか、だれか泳いでて…。おねがい。": ["Someone, please swim by… Please.", "[ 'sVm%wVn, 'pliz 'swIm baI… 'pliz. ]"],
  "暗くなってきた。夜が来るんだね。": ["It's getting dark. Night is coming.", "[ Its 'gEtIN 'dArk. 'naIt Iz 'kVmIN. ]"],
  "夜だ…。ざらざらして、よく見えない。": ["It's night… It's grainy, and I can't see well.", "[ Its 'naIt… Its 'greIni, @nd aI 'k{nt 'si 'wEL. ]"],
  "明るくなってきた。{day}の朝だよ。": ["It's getting bright. It's the morning of {day}.", "[ Its 'gEtIN 'braIt. Its D@ 'mOrnIN @v ] {day}。"],
  "朝だ〜。{day}まで生きのびたよ。": ["Morning! I made it to {day}.", "[ 'mOrnIN! aI 'meId It t@ ] {day}。"],
  "…なに、この音。地面がゆれてる。": ["…What is that sound? The ground is shaking.", "[ … 'wVt Iz 'D{t 'saUnd? D@ 'graUnd Iz 'SeIkIN. ]"],
  "何か、大きいのが来る…。": ["Something big is coming…", "[ 'sVmTIN 'bIg Iz 'kVmIN… ]"],
  "脚！？上から脚が降ってきてる！": ["Legs?! Legs are coming down from above!", "[ 'lEgz?! 'lEgz Ar 'kVmIN 'daUn fr@m @'bVv! ]"],
  "大きすぎて、脚しか見えない…。逃げるね。": ["It's so big, I can only see legs… I'm running away.", "[ Its soU 'bIg, aI k@n 'oUnli 'si 'lEgz… aIm 'rVnIN @'weI. ]"],
  "ひゃっ！すぐそばに落ちた！": ["Eek! It landed right next to me!", "[ 'ik! It 'l{ndId 'raIt 'nEkst t@ mi! ]"],
  "あぶない、踏まれるところだった…。": ["That was close. I almost got stepped on…", "[ 'D{t w@z 'kloUs. aI 'OLmoUst 'gAt 'stEpt An… ]"],
  "行っちゃった…。あれ、何だったんだろう。": ["It's gone… What was that?", "[ Its 'gOn… 'wVt w@z 'D{t? ]"],
  "…あれ、急に静かになった。": ["…Huh, it suddenly got quiet.", "[ … 'hV, It 'sVd@nli 'gAt 'kwaI@t. ]"],
  "わっ、目の前に大きいのがいる…。こっち見てる。": ["Whoa, there's a big one right in front of me… It's looking at me.", "[ 'woU, DErz @ 'bIg 'wVn 'raIt In 'frVnt @v mi… Its 'lUkIN @t mi. ]"],
  "あっ、大きいのに横取りされた！": ["Ah, the big one took it from me!", "[ 'A, D@ 'bIg 'wVn 'tUk It fr@m mi! ]"],
  "同じアノマロカリスかな。あっちのほうが上手…。": ["Is that another Anomalocaris? It's better than me…", "[ Iz 'D{t @'nVD@r @%nAm@loU'kErIs? Its 'bEt@r D@n mi… ]"],
  "…沈んでいく。おなか、すいたなあ…。": ["…I'm sinking. I'm so hungry…", "[ … aIm 'sINkIN. aIm soU 'hVNgri… ]"],
  "ああ…真っ暗になっちゃった。": ["Ah… it all went dark.", "[ 'A… It 'OL 'wEnt 'dArk. ]"],
  "あっ…！踏まれた…。一瞬だった。": ["Ah…! I got stepped on… It was over in a moment.", "[ 'A…! aI 'gAt 'stEpt An… It w@z 'oUv@r In @ 'moUm@nt. ]"],
  "もう一回、生まれなおすね。": ["I'll be born one more time.", "[ aIL bi 'bOrn 'wVn 'mOr 'taIm. ]"],
  "くやしい。もう一度いくよ。": ["So close. One more time.", "[ soU 'kloUs. 'wVn 'mOr 'taIm. ]"],
  "{day}まで生きて、{n}食べたよ。": ["I lived to {day} and ate {n}.", "[ aI 'lIvd t@ ] {day} [ @nd 'eIt ] {n}。"],
  "今日はここまで。見てくれて、ありがとう。おやすみ〜。": ["That's all for today. Thanks for watching. Good night!", "[ D{ts 'OL fOr t@'deI. 'T{Nks fOr 'wAtSIN. gUd 'naIt! ]"],
  "それじゃあ、またね。海の底から、おやすみなさい。": ["See you next time. Good night from the bottom of the sea.", "[ 'si ju 'nEkst 'taIm. gUd 'naIt fr@m D@ 'bAt@m @v D@ 'si. ]"],
  "静かだね…。水の音しかしない。": ["It's quiet… Only the sound of water.", "[ Its 'kwaI@t… 'oUnli D@ 'saUnd @v 'wOt@r. ]"],
  "海の底って、こんなに広いんだ。": ["The bottom of the sea is so wide.", "[ D@ 'bAt@m @v D@ 'si Iz soU 'waId. ]"],
  "光の帯がきれい…。": ["The beams of light are pretty…", "[ D@ 'bimz @v 'laIt Ar 'prIti… ]"],
  "下を歩いてるの、三葉虫かな。かわいい。": ["Is that a trilobite walking down there? Cute.", "[ Iz 'D{t @ 'traIl@%baIt 'wOkIN 'daUn 'DEr? 'kjut. ]"],
  "ゲージも何もないの、逆にこわいね。": ["No gauge, nothing. That's scary in its own way.", "[ 'noU 'geIdZ, 'nVTIN. D{ts 'skEri In Its 'oUn 'weI. ]"],
  "あの光ってるの、クシクラゲかな。": ["Is that glowing thing a comb jelly?", "[ Iz 'D{t 'gloUIN 'TIN @ 'koUm 'dZEli? ]"],
  "暗いと、光る子だけ見えるね。": ["In the dark, you can only see the glowing ones.", "[ In D@ 'dArk, ju k@n 'oUnli 'si D@ 'gloUIN 'wVnz. ]"],
  "夜の海、ちょっとこわい…。": ["The sea at night is a little scary…", "[ D@ 'si @t 'naIt Iz @ 'lIt@L 'skEri… ]"],
  "早く朝にならないかな。": ["I hope morning comes soon.", "[ aI 'hoUp 'mOrnIN 'kVmz 'sun. ]"],
  "ふう…。静かなゲームだったね。": ["Phew… That was a quiet game.", "[ 'fju… 'D{t w@z @ 'kwaI@t 'geIm. ]"],
  "{name}さん、こんばんは〜。": ["{name}-san, good evening!", "{name}さん、[ gUd 'ivnIN! ]"],
  "{name}さん、ありがとう。": ["{name}-san, thank you.", "{name}さん、[ 'T{Nk ju. ]"],
  "{name}さん、わかる〜。": ["{name}-san, I know, right?", "{name}さん、[ aI 'noU, 'raIt? ]"],
  "{name}さん、こわいこと言わないで〜。": ["{name}-san, don't say scary things!", "{name}さん、[ 'doUnt 'seI 'skEri 'TINz! ]"],
  "{name}さん、がんばるね。": ["{name}-san, I'll do my best.", "{name}さん、[ aIL 'du maI 'bEst. ]"],
  "{name}さん、いま{n}だよ。": ["{name}-san, {n} so far.", "{name}さん、{n} [ soU 'fAr. ]"],
  "{name}さん、{day}。夜を越えるたびに、どきどきする。": ["{name}-san, {day}. My heart races every time night passes.", "{name}さん、{day}。[ maI 'hArt 'reIsIz 'Evri 'taIm 'naIt 'p{sIz. ]"],
  "{name}さん、なぞると向きが変わって、ふれると腕が出るの。説明はなかったけど。": ["{name}-san, drag to turn, and touch to reach out. Nothing told me, though.", "{name}さん、[ 'dr{g t@ 't3n, @nd 'tVtS t@ 'ritS 'aUt. 'nVTIN 'toULd mi, 'DoU. ]"],
  "{name}さん、ないの。暗くなってきたら、おなかがすいた合図みたい。": ["{name}-san, no. When it gets dark, that means you're hungry.", "{name}さん、[ 'noU. wEn It 'gEts 'dArk, 'D{t 'minz jOr 'hVNgri. ]"],
  "{name}さん、昔は一メートルって言われてたけど、最近は四十センチくらいって説もあるみたい。": ["{name}-san, people used to say one meter, but now some say about forty centimeters.", "{name}さん、[ 'pip@L 'just t@ 'seI 'wVn 'mit@r, bVt 'naU 'sVm 'seI @'baUt 'fOrti 'sEnt@%mit@rz. ]"],
  "{name}さん、どうなんだろう。でも、六角形のつぶつぶ、それっぽいよね。": ["{name}-san, I wonder. But the little hexagons look right.", "{name}さん、[ aI 'wVnd@r. bVt D@ 'lIt@L 'hEks@%gAnz 'lUk 'raIt. ]"],
  "{name}さん、ね。おなかも時間も、ぜんぶ画面の様子で察するの。": ["{name}-san, right? Hunger, time, you read it all from the screen.", "{name}さん、[ 'raIt? 'hVNg@r, 'taIm, ju 'rid It 'OL fr@m D@ 'skrin. ]"],
  "{name}さん、五億年くらい前だって。想像つかないね。": ["{name}-san, about five hundred million years ago. Hard to imagine.", "{name}さん、[ @'baUt 'faIv 'hVndr@d 'mIlj@n 'jIrz @'goU. 'hArd t@ I'm{dZIn. ]"],
  "{name2}さん、魚もまだ、ほとんどいないんだよ。": ["{name2}-san, there are almost no fish yet, either.", "{name2}さん、[ 'DEr Ar 'OLmoUst 'noU 'fIS 'jEt, 'iD@r. ]"],
  "{name}さん、わかる…。遠くで何か鳴いてるの、やめてほしい。": ["{name}-san, I know… I wish that far away call would stop.", "{name}さん、[ aI 'noU… aI 'wIS 'D{t 'fAr @'weI 'kOL wUd 'stAp. ]"],
  "{name}さん、{day}まで。{n}食べたよ。": ["{name}-san, until {day}. I ate {n}.", "{name}さん、[ @n'tIL ] {day}。[ aI 'eIt ] {n}。"],
  "{name}さん、ね…。終わり方まで、静かなゲームだったね。": ["{name}-san, right? It was a quiet game, even at the end.", "{name}さん、[ 'raIt? It w@z @ 'kwaI@t 'geIm, 'iv@n @t D@ 'End. ]"],
} });
