/* ===== 回：「March of the Dead」を、はじめから終わりまで見て、走る配信（長め。24分ほど） =====
   ゲームは games/march.html（元の作品を、手を入れずに写したもの）。報道ヘリの望遠カメラから、夜の大都市を見る。
   はじめの13分あまりは、操作がない（見て、無線を聞くだけ）。爆撃 → 墜落のあと、地上で目をさまして、自分で歩く。東の橋を渡りきれば助かる。目ざめてから10分で、あちら側になる。
   進行：あいさつ → はじめの画面の説明を読む → Play → 上空（無線の合間に、ひとこと。静かなうちは雑談も）→ 爆撃・墜落 → 地上（自動の遊び手）→ 渡りきる／あちら側 → 締めの雑談。
   ゲームの無線は英語の声で、字幕は日本語にしている。無線が鳴っているあいだは、しゃべらない（busy）。ひとことは、ゲームの時刻で決めた予定（CUES）を、無線の合間に入れる。
   ゲームの文字（はじめの画面、LIVE と時刻、字幕、NO SIGNAL、操作の手引き、終わりの画面）は HTML で出ていて、写す絵に入らないので、overlay で描き直す。
   ゲームの中身は window.__dbg（t・mode・pl・world・zom）と window.__snd（left：まだ作っていない音の数）から読む。
   アオイとレイの英語のセリフは、いちばん下（Jikkyo.english）。名前はすべて作りもの。声・間合いは、耳で確かめたものではない */
/* ---------- 地上の遊び手（MARCH_PILOT） ----------
   ゲームは window.__dbg に中身を出している：pl（x・z・yaw・pitch・grab・bites）、world（blocked・BR 橋・wx wz 燃える機体）、zom.list（ゾンビ）、mode、t。
   歩くのは、ゲームの入力そのまま：向き（pl.yaw）を回して、W（歩く）と Shift（走る）のキーを押す。
   道すじ：墜落した交差点 → アベニューを橋の通りまで → 通りを東へ → 橋 → 検問の障害物を縫って → 渡りきる。
   かじ：行きたい向きのまわりに扇形に候補を出し、先がふさがっていないか（world.blocked）、ゾンビに近づきすぎないかで点をつけて、いちばんよい向きへ。
   ゾンビは、前 120 度しか見えず、走る足音は 10〜22m で聞こえる。街の中は走って振りきり、検問の手前（みな向こうを向いている）は、時間がゆるすかぎり歩いて抜ける。
   人の手らしく：向きはゆっくり回す。しゃべっているあいだは手が遅れる（slow）。はじめは、見まわしてから歩きだす */
const MARCH_PILOT = (() => {
  'use strict';
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v, R = Math.random;
  const DELTAS = [0, .26, -.26, .52, -.52, .8, -.8, 1.1, -1.1, 1.45, -1.45, 1.9, -1.9, 2.5, -2.5, Math.PI];
  function make(win) {
    const D = win.__dbg, KE = win.KeyboardEvent, held = {};
    let reassert = 0;
    const key = (code, on) => {
      if (on) { if (!held[code] || reassert <= 0) win.dispatchEvent(new KE('keydown', { code, bubbles: true })); held[code] = 1; }
      else if (held[code]) { win.dispatchEvent(new KE('keyup', { code, bubbles: true })); held[code] = 0; }
    };
    const S = { route: null, wp: 0, head: null, decide: 0, esc: 0, escYaw: 0, prog: 0, px: 0, pz: 0, ev: [], look: null, lookT: 0, sneak: false, chased: 0, near: 99, left: 0, grabbed: false, bites: 0, run: false, on: {}, calmT: 0 };
    const ev = (n, d) => S.ev.push([n, d]);
    const once = (n, d) => { if (!S.on[n]) { S.on[n] = 1; ev(n, d); } };
    function plan() {
      const W = D.world, pl = D.pl; let b = null, bd = 1e9;
      for (const q of W.BR) { const d = Math.hypot(q.x1 - pl.x, q.z - pl.z); if (d < bd) { bd = d; b = q; } }
      const ax = Math.round(W.cx / 264) * 264, r = [];
      if (Math.abs(W.cz - b.z) > 12) r.push({ x: ax + 3.5, z: b.z + (W.cz > b.z ? 1.5 : -1.5), tag: 'corner', rad: 7 });
      r.push({ x: b.x0 - 8, z: b.z, tag: 'river', rad: 8 });
      r.push({ x: b.x0 + (b.x1 - b.x0) * .5, z: b.z, tag: 'half', rad: 8 });
      r.push({ x: b.x1 - 108, z: b.z, tag: 'checkpoint', rad: 8 });
      r.push({ x: b.x1 - 50, z: b.z + 3.6, tag: 'gate', rad: 2.5 });
      r.push({ x: b.x1 - 46, z: b.z + 3.6, rad: 1.6 }); r.push({ x: b.x1 - 38, z: b.z - 3.4, rad: 1.6 }); r.push({ x: b.x1 - 30, z: b.z + 3.4, rad: 1.6 });
      r.push({ x: b.x1 - 21, z: b.z, rad: 1.8 }); r.push({ x: b.x1 - 12, z: b.z, rad: 1.8 }); r.push({ x: b.x1 + 14, z: b.z, tag: 'goal', rad: 1 });
      S.route = r; S.b = b; S.wp = 0;
    }
    const free = (x, z, yaw, L) => {
      const W = D.world, sx = Math.sin(yaw), cz = Math.cos(yaw);
      for (let d = .6; d <= L; d += .6) { const px = x + sx * d, pz = z + cz * d; if (W.blocked(px, pz) || W.blocked(px + cz * .55, pz - sx * .55) || W.blocked(px - cz * .55, pz + sx * .55)) return d - .6; }
      return L;
    };
    // 残りの道のり（m）
    function remain() { const pl = D.pl, r = S.route; if (!r) return 0; let x = pl.x, z = pl.z, s = 0; for (let i = S.wp; i < r.length; i++) { s += Math.hypot(r[i].x - x, r[i].z - z); x = r[i].x; z = r[i].z; } return s; }
    // 近くのゾンビ：[z, 距離, こちらを向いているか, 追っているか]
    function scan() {
      const pl = D.pl, out = []; let near = 99, chase = 0, cnt = 0, front = 99;
      const fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw);
      for (const z of D.zom.list) { const dx = z.x - pl.x, dz = z.z - pl.z, d = Math.hypot(dx, dz); if (d > 34) continue;
        const stun = D.t < (z.stun || 0), ch = (z.st === 2 || z.st === 3) && !stun, facing = (Math.sin(z.yaw) * -dx + Math.cos(z.yaw) * -dz) / Math.max(.1, d);
        out.push({ z, d, dx, dz, ch, facing, stun }); if (d < near) near = d; if (ch && d < 22) chase++; if (d < 25) cnt++;
        if (d < front && (dx * fx + dz * fz) / Math.max(.1, d) > .55) front = d; }
      S.near = near; S.nChase = chase; S.cnt = cnt; S.front = front; return out;
    }
    function choose(want, zs, L) {
      const pl = D.pl; let best = want, bc = 1e9, bf = 0;
      for (const dl of DELTAS) {
        const yaw = want + dl, f = free(pl.x, pl.z, yaw, L), sx = Math.sin(yaw), cz = Math.cos(yaw), reach = Math.min(f, 11);
        let c = Math.abs(dl) * 4.2 + (f < 3.2 ? (3.2 - f) * 14 : 0) - Math.min(f, L) * .22 + (S.head != null ? Math.abs(wrap(yaw - S.head)) * 1.3 : 0);
        for (const q of zs) { if (q.d > 24 || q.stun) continue;
          const along = clamp(q.dx * sx + q.dz * cz, 0, reach), cx = q.dx - sx * along, cz2 = q.dz - cz * along, cl = Math.hypot(cx, cz2);
          const hearW = q.z.t.hearW || 0, Rd = q.ch ? 4.2 : q.facing > .45 && q.z.t.vis > 0 ? Math.min(q.z.t.vis * .55, 5.2) : hearW ? 4.2 : S.sneak ? 1.7 : 2.6;
          if (cl < Rd) c += (cl < 1.35 ? 34 : 0) + (Rd - cl) / Rd * (q.ch ? 22 : 13) * (1.2 - along / 14); }
        if (c < bc) { bc = c; best = yaw; bf = f; }
      }
      S.bf = bf; return best;
    }
    /* 1こま。o：{ dt, g（目ざめてからの秒）, phase 'look'|'walk'|'run', slow（しゃべっているときの手の遅れ 0〜1）, limit（残り時間の秒） } */
    function step(o) {
      const pl = D.pl, W = D.world, dt = o.dt; if (!W || !pl) return;
      reassert -= dt; const re = reassert <= 0;
      if (!S.route) plan();
      const mode = D.mode, g = o.g;
      if (mode !== 'play' || g < 6.6 || pl.dead) { key('KeyW', false); key('ShiftLeft', false); if (re) reassert = .5; S.grabbed = false; return; }
      const zs = scan();
      // つかまれた・かまれた
      if (pl.grab) { if (!S.grabbed) { S.grabbed = true; ev('grab'); } if ((pl.bites || 0) > S.bites) { S.bites = pl.bites; ev('bite', S.bites); } key('KeyW', false); key('ShiftLeft', false); if (re) reassert = .5; S.head = null; return; }
      if (S.grabbed) { S.grabbed = false; ev('free'); S.decide = 0; S.esc = 0; }
      if ((pl.bites || 0) > S.bites) { S.bites = pl.bites; ev('bite', S.bites); }
      // 追われている数の移りかわり
      if (S.nChase > 0) { if (!S.chased) ev('notice', S.nChase); S.chased = Math.max(S.chased, 2.5); S.calmT = 0; }
      else if (S.chased > 0) { S.chased -= dt; if (S.chased <= 0) { S.chased = 0; ev('lost'); } }
      if (S.near < 3.2) ev('close', S.near);
      if (S.front < 17) once('first');
      if (S.cnt >= 5) ev('many', S.cnt);
      S.calmT = S.near > 16 && !S.nChase ? S.calmT + dt : 0;
      const rate = 2.7 * (o.slow == null ? 1 : o.slow);
      // はじめ：見まわす（右 → 左 → 燃える機体 → 行く先）
      if (o.phase === 'look') {
        key('KeyW', false); key('ShiftLeft', false);
        if (!S.look) { const fy = Math.atan2(W.wx - pl.x, W.wz - pl.z), r0 = S.route[0], gy = Math.atan2(r0.x - pl.x, r0.z - pl.z); S.look = [[1.6, pl.yaw + .9, .08], [3.4, pl.yaw - .8, -.02], [5.6, fy, .1], [9, fy, .12], [11, gy, 0], [99, gy, 0]]; S.lookT = 0; }
        S.lookT += dt; let k = 0; while (S.look[k][0] < S.lookT) k++; const tg = S.look[k];
        pl.yaw += clamp(wrap(tg[1] - pl.yaw), -1.1 * dt, 1.1 * dt); pl.pitch += (tg[2] - pl.pitch) * Math.min(1, dt * 1.5);
        if (re) reassert = .5; return;
      }
      // ふり返る：立ち止まって、来たほうを見る
      if (S.lb) { S.lb.t -= dt; key('KeyW', false); key('ShiftLeft', false); const back = S.lb.t > .9 ? S.lb.yaw : S.lb.fwd; pl.yaw += clamp(wrap(back - pl.yaw), -1.5 * dt, 1.5 * dt); pl.pitch += ((S.lb.t > .9 ? .1 : 0) - pl.pitch) * Math.min(1, dt * 1.5); if (S.lb.t <= 0 || S.nChase > 0 || S.near < 9) { S.lb = null; S.head = null; S.decide = 0; } if (re) reassert = .5; return; }
      // 行く先
      let wp = S.route[S.wp];
      while (S.wp < S.route.length - 1 && (Math.hypot(wp.x - pl.x, wp.z - pl.z) < wp.rad || (S.wp > 0 && pl.x > wp.x + .5 && wp.tag !== 'corner'))) { if (wp.tag) ev('at_' + wp.tag); S.wp++; wp = S.route[S.wp]; }
      const b = S.b, inGate = pl.x > b.x1 - 112, left = S.left = remain(), limit = o.limit == null ? 999 : o.limit;
      // 走るか、歩くか
      let run = o.phase === 'run';
      const need = left / Math.max(1, limit - 6);
      if (o.phase === 'walk' && S.nChase > 0) { run = true; once('forced'); }
      const canSneak = inGate && pl.x < b.x1 - 44 && S.nChase === 0 && need < 1.25 && S.near < 30;
      if (canSneak) { run = false; if (!S.sneak) { S.sneak = true; ev('sneak'); } } else if (S.sneak && (S.nChase > 0 || !inGate || pl.x >= b.x1 - 44 || need >= 1.25)) { S.sneak = false; if (S.nChase > 0 || need >= 1.25) ev('sneak_end', S.nChase > 0 ? 'seen' : 'time'); }
      if (need > 2.9 && limit < 120) once('hurry');
      // かじ
      S.decide -= dt; S.prog -= dt;
      if (S.prog <= 0) { const mv = Math.hypot(pl.x - S.px, pl.z - S.pz); if (held.KeyW && mv < .3 && S.esc <= 0) { let by = 0, bfz = -1; for (let k = 0; k < 16; k++) { const y = k * Math.PI / 8, f = free(pl.x, pl.z, y, 8) - Math.abs(wrap(y - Math.atan2(wp.x - pl.x, wp.z - pl.z))) * .8; if (f > bfz) { bfz = f; by = y; } } S.esc = 1.1 + R() * .6; S.escYaw = by; } S.px = pl.x; S.pz = pl.z; S.prog = 1.1; }
      if (S.esc > 0) { S.esc -= dt; S.head = S.escYaw; }
      else if (S.decide <= 0) { S.decide = .16 + R() * .06; const want = Math.atan2(wp.x - pl.x, wp.z - pl.z); S.head = choose(want, zs, run ? 13 : 9); }
      const da = wrap(S.head - pl.yaw);
      pl.yaw += clamp(da, -rate * dt, rate * dt) + .012 * Math.sin(D.t * 1.7) * dt;
      const pt = -.02 + .035 * Math.sin(D.t * .37) + (S.near < 8 ? -.03 : 0); pl.pitch += (pt - pl.pitch) * Math.min(1, dt * 1.2);
      const go = Math.abs(da) < (S.bf < 2 ? .5 : 1.0);
      key('KeyW', go); key('ShiftLeft', go && run); S.run = go && run;
      if (re) reassert = .5;
    }
    function lookBack(sec) { const pl = D.pl; if (S.lb || S.nChase > 0 || S.near < 14) return false; S.lb = { t: sec, yaw: pl.yaw + Math.PI * .96, fwd: pl.yaw }; return true; }
    return { S, step, lookBack, take: () => S.ev.splice(0), release() { key('KeyW', false); key('ShiftLeft', false); } };
  }
  return { make };
})();

/* ---------- 差しこむ値：['字幕', '読み', '英語の字幕', '英語の読み'] ---------- */
const MARCHKANA = (() => {
  const FUN = ['', 'いっぷん', 'にふん', 'さんぷん', 'よんふん', 'ごふん', 'ろっぷん', 'ななふん', 'はっぷん', 'きゅうふん', 'じゅっぷん'];
  const KAI = ['', 'いっかい', 'にかい', 'さんかい', 'よんかい', 'ごかい'];
  return {
    min: n => { n = Math.max(1, Math.min(10, n)); return [n + '分', FUN[n], n + (n === 1 ? ' minute' : ' minutes'), '[ ' + Jikkyo.enNum(n) + (n === 1 ? " 'mIn@t ]" : " 'mIn@ts ]")]; },
    kai: n => { n = Math.max(1, Math.min(5, n)); return [n + '回', KAI[n], n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times', n === 1 ? "[ 'wVns ]" : n === 2 ? "[ 'twaIs ]" : '[ ' + Jikkyo.enNum(n) + " 'taImz ]"]; },
    m: n => { n = Math.max(10, Math.round(n / 10) * 10); return [n + 'メートル', Jikkyo.kanaNum(n) + 'めーとる', n + ' meters', '[ ' + Jikkyo.enNum(n) + " 'mit@rz ]"]; },
  };
})();

/* 雑談の話：上空で見ているあいだ（AIR）と、地上を逃げているあいだ（GROUND）。地上に降りたときに入れかえる */
const MARCH_BITS = {
  air: [
    { on: 'play', bit: [['c', 'この夜景ずっと見てられる'], ['s', { t: '{name}さん、わかる。何も起きなければ、ずっと見ていたいよね。', k: '{name}さん、わかる。なにも おきなければ、ずっと みて いたいよね。', m: 'smile', g: 'nod' }]] },
    { on: 'play', bit: [['c', 'ニュースの中継ってこんな感じなんだ'], ['s', { t: '{name}さん、ね。スタジオと無線で話しながら、撮るんだね。', k: '{name}さん、ね。すたじおと むせんで はなしながら、とるんだね。', m: 'smile', g: 'think' }]] },
    { on: 'play', bit: [['c', 'ヘリ乗ったことある？'], ['s', { t: '{name}さん、ないよ。高いところは、画面の中だけで十分かな。', k: '{name}さん、ないよ。たかい ところわ、がめんの なかだけで じゅうぶんかな。', m: 'smile', g: 'hesitate' }],
      ['c2', 'わかる'], ['s', { t: '{name2}さん、だよね。', k: '{name2}さん、だよね。', m: 'smile', g: 'nod' }]] },
    { on: 'play', bit: [['c', '見てるだけのゲームって珍しい'], ['s', { t: '{name}さん、ね。手を出せないぶん、じっと見ちゃう。', k: '{name}さん、ね。てを だせない ぶん、じっと みちゃう。', m: 'focus', g: 'think' }]] },
  ],
  ground: [
    { on: 'play', bit: [['c', '足音リアル'], ['s', { t: '{name}さん、ね。走ると、音で気づかれるみたい。', k: '{name}さん、ね。はしると、おとで きづかれる みたい。', m: 'focus', g: 'think' }]] },
    { on: 'play', bit: [['c', 'ゾンビ足おそいね'], ['s', { t: '{name}さん、うん。でも、正面から見つかると、こわいよ。', k: '{name}さん、うん。でも、しょうめんから みつかると、こわいよ。', m: 'focus', g: 'hesitate' }]] },
    { on: 'play', bit: [['c', '街に誰もいない…'], ['s', { t: '{name}さん、さっきまで、あんなに灯りがあったのにね。', k: '{name}さん、さっきまで、あんなに あかりが あったのにね。', m: 'sad', g: 'sigh' }]] },
  ],
};

Jikkyo.play({
  id: 'march',
  title: '【March of the Dead】報道ヘリから見る夜景。十三分は、見るだけ',
  short: 'March of the Dead',
  blurb: '夜の街を空から中継。十三分見て、そのあと走る。長め',
  minutes: 24,
  tags: ['自作ゲーム', '夜景', '長時間'],
  game: 'games/march.html',
  character: 'hibiki',
  endDelay: 14,
  // ゲームの時刻（T）。爆撃、衝撃波、暗転、地上で目をあける。無線の時刻（LINES の先頭）は、ゲームから読めなかったときの控え
  TB: 770, TS: 790.5, TC: 810, TG: 818,
  LT: [7, 15, 38, 61, 73, 98, 124, 136, 176, 212, 232, 246, 266, 296, 323, 328, 338, 347, 376, 384, 414, 425, 431, 438, 451, 458, 468, 482, 486.5, 493, 503, 518, 521.5, 528, 533, 562, 579, 588, 605, 610, 632, 641, 648, 660, 677, 708, 716, 727, 752.5,
    771.6, 775, 781.5, 784.5, 788.9, 791.4, 792.7, 795.3, 799.1, 800.5, 802.8, 804.7, 807.7, 808.8, 828, 838, 852, 876, 1068, 1238, 1363],
  canvases: g => [g.doc.getElementById('c')],
  setup(g) {
    this._g = g;
    // 字幕は日本語に（声は英語のまま）
    try { if (g.doc.body.dataset.lang !== 'ja') g.doc.getElementById('blang').click(); } catch (e) {}
    try { const v = g.win.eval('[LINES.map(function(L){return L[0]}),T_BOMB,T_SHOCK,T_CUT,T_G]'); if (v && v[0] && v[0].length > 20) { this.LT = v[0]; this.TB = v[1]; this.TS = v[2]; this.TC = v[3]; this.TG = v[4]; } } catch (e) {}
  },

  /* ---------- ゲームの文字（HTML で出ていて、写す絵には入らない）を、ここで描く：はじめの画面、左上と右上の中継の文字、無線の字幕、操作の手引き、終わりの画面 ---------- */
  overlay(ctx, x, y, w, h, s) {
    const g = this._g; if (!g || !g.doc) return; const d = g.doc, sc = w / 944, $ = id => d.getElementById(id), vis = e => !!e && !e.hidden;
    const FS = '"Helvetica Neue",Helvetica,Arial,"Zen Kaku Gothic New","Hiragino Sans",sans-serif', FM = '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace', FJ = '"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif';
    ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    const shadow = b => { ctx.shadowColor = 'rgba(0,0,0,.95)'; ctx.shadowBlur = b * sc; ctx.shadowOffsetY = 1 * sc; };
    // 字間をあけた文字を、まん中ぞろえで
    const spaced = (text, cx, yy, track) => { const ch = [...text]; let tw = 0; const ws = ch.map(c => { const m = ctx.measureText(c).width; tw += m + track; return m; }); tw -= track; let xx = cx - tw / 2; ch.forEach((c, i) => { ctx.fillText(c, xx, yy); xx += ws[i] + track; }); return tw; };
    const wrap = (text, maxW, byWord) => { const out = []; let cur = ''; const parts = byWord ? text.split(/(\s+)/) : [...text]; for (const p of parts) { if (cur && ctx.measureText(cur + p).width > maxW) { out.push(cur.trim()); cur = byWord ? p.trimStart() : p; } else cur += p; } if (cur.trim()) out.push(cur.trim()); return out; };
    const pill = (text, cx, cy, fs, track, padX, padY) => { ctx.font = `400 ${fs}px ${FS}`; const ch = [...text]; let tw = 0; for (const c of ch) tw += ctx.measureText(c).width + track; tw -= track; const bw = tw + padX * 2, bh = fs + padY * 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, bh / 2) : ctx.rect(cx - bw / 2, cy - bh / 2, bw, bh); ctx.fillStyle = 'rgba(20,22,20,.7)'; ctx.fill(); ctx.strokeStyle = 'rgba(216,216,204,.28)'; ctx.lineWidth = 1 * sc; ctx.stroke(); ctx.fillStyle = '#e9e7df'; spaced(text, cx, cy + fs * .36, track); };
    const st = $('start'), en = $('end'), cx = x + w / 2;
    if (vis(st)) {
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#e9e7df'; ctx.font = `600 ${20 * sc}px ${FS}`; spaced('MARCH OF THE DEAD', cx, y + h * .36, 4 * sc);
      const p = st.querySelector('p'); if (p) { ctx.font = `400 ${13 * sc}px ${FS}`; ctx.fillStyle = '#b9b6ab'; ctx.textAlign = 'center'; wrap(p.textContent, 345 * sc, true).forEach((l, i) => ctx.fillText(l, cx, y + h * .36 + (34 + i * 23) * sc)); ctx.textAlign = 'left'; }
      pill('Play', cx, y + h * .36 + 138 * sc, 15 * sc, 3 * sc, 30 * sc, 12 * sc);
      ctx.font = `400 ${12 * sc}px ${FS}`; ctx.fillStyle = '#8f8c82'; ctx.textAlign = 'center'; ctx.fillText('From the sirens      From the last minute', cx, y + h * .36 + 184 * sc); ctx.textAlign = 'left';
    } else if (vis(en)) {
      ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#e9e7df'; ctx.font = `600 ${20 * sc}px ${FS}`; spaced('MARCH OF THE DEAD', cx, y + h * .42, 4 * sc);
      const msg = ($('endmsg') || {}).textContent || ''; if (msg) { ctx.font = `400 ${14 * sc}px ${FJ}`; ctx.fillStyle = '#b9b6ab'; ctx.textAlign = 'center'; ctx.fillText(msg, cx, y + h * .42 + 36 * sc); ctx.textAlign = 'left'; }
      pill('Again', cx, y + h * .42 + 76 * sc, 14 * sc, 2.8 * sc, 26 * sc, 10 * sc);
    } else {
      // 中継の画面に重ねた文字：左上に LIVE と場所、右上に時刻
      if (vis($('osd'))) {
        shadow(2); ctx.font = `700 ${12 * sc}px ${FS}`; ctx.fillStyle = '#ff5a4a'; let xx = x + 14 * sc; const yy = y + 24 * sc;
        for (const c of 'LIVE') { ctx.fillText(c, xx, yy); xx += ctx.measureText(c).width + 1.7 * sc; }
        xx += 12 * sc; ctx.font = `400 ${12 * sc}px ${FS}`; ctx.fillStyle = 'rgba(238,238,230,.86)'; for (const c of 'SKY 6 · AERIAL') { ctx.fillText(c, xx, yy); xx += ctx.measureText(c).width + 1.5 * sc; }
        const clk = ($('clock') || {}).textContent || ''; ctx.font = `500 ${12 * sc}px ${FM}`; ctx.textAlign = 'right'; ctx.fillText(clk, x + w - 14 * sc, yy); ctx.textAlign = 'left';
      }
      if (vis($('nosig'))) { shadow(2); ctx.font = `500 ${12.5 * sc}px ${FM}`; ctx.fillStyle = 'rgba(238,238,230,.86)'; spaced('NO SIGNAL', cx, y + h * .47, 4 * sc); }
      if (vis($('hint'))) { shadow(4); ctx.font = `400 ${13 * sc}px ${FJ}`; ctx.fillStyle = 'rgba(233,231,223,.66)'; ctx.textAlign = 'center'; ctx.fillText('ドラッグで見まわす ・ W A S D で歩く ・ Shift で走る ・ F で灯り', cx, y + h * .2); ctx.textAlign = 'left'; }
      // 無線の字幕（話す人は、こはく色で小さく）
      const sub = $('sub');
      if (sub && sub.childElementCount) {
        shadow(5); const fs = 15 * sc, lh = fs * 1.5, rows = [];
        for (const p of sub.children) { const who = p.firstChild && p.firstChild.textContent || '', text = p.lastChild && p.lastChild.nodeType === 3 ? p.lastChild.textContent : '';
          ctx.font = `500 ${fs * .8}px ${FJ}`; const ww = who ? ctx.measureText(who).width + fs * .6 : 0; ctx.font = `500 ${fs}px ${FJ}`;
          const L = wrap(text, Math.min(w * .7, fs * 34) - ww, false); L.forEach((l, i) => rows.push({ who: i ? '' : who, ww: i ? 0 : ww, l })); }
        let yy = y + h - 20 * sc - (rows.length - 1) * lh;
        for (const r of rows) { ctx.font = `500 ${fs}px ${FJ}`; const tw = ctx.measureText(r.l).width, x0 = cx - w * .055 - (r.ww + tw) / 2;   // 右下に出演者が重なるので、少し左へ寄せる
          if (r.who) { ctx.font = `500 ${fs * .8}px ${FJ}`; ctx.fillStyle = '#e6b866'; ctx.fillText(r.who, x0, yy); }
          ctx.font = `500 ${fs}px ${FJ}`; ctx.fillStyle = 'rgba(233,231,223,.95)'; ctx.fillText(r.l, x0 + r.ww, yy); yy += lh; }
      }
    }
    ctx.restore();
  },

  start(g) {
    this._F = { over: false, ph: 'title', goAt: 19.5, cues: this.CUES.map(c => c.slice()), phase: null, walkAt: this.TG + 30, runAt: this.TG + 72, pilot: null, cd: {}, goal: false, turned: false, final: false, lookedBack: false, bridgeSaid: false };
    this.zatsu.bits = MARCH_BITS.air;
  },
  allLines() { return MARCH_BITS.ground.flatMap((b, i) => b.bit.filter(s => s[0] === 's').map(s => [`雑談(地上)#${i + 1}`, s[1]])); },
  _radio(g) { const e = g.doc.getElementById('sub'); return !!e && e.childElementCount > 0; },
  _next(T) { for (const v of this.LT) if (v > T) return v; return 1e9; },
  // 無線（ゲームの字幕）が出ているあいだは、間つなぎのひとこと・掛け合い・返事を待つ。爆撃から目ざめるまでと、終わりの場面も
  busy(g) { const D = g.win.__dbg, T = D ? D.t : 0; return this._radio(g) || (T > this.TB - 14 && T < this.TG + 4) || !!(D && D.mode !== 'play'); },
  end(g, t) { return !!(this._F && this._F.final) || t > 1800; },

  /* ---------- 見ているあいだのひとこと：[ゲームの時刻, 出来事, { need 言い終えるのに要る秒, late ここまで遅れてよい, force 無線に重なってもよい, play 逃げている最中だけ }] ----------
     無線の合間（次の無線まで need 秒あいている、いま無線が鳴っていない、自分がしゃべっていない）に言う。合間がなければ、言わない */
  CUES: [
    [1.2, 'c_city', { need: 2.6, late: 4 }], [21, 'c_live', { late: 9 }], [43, 'c_calm', { late: 9 }], [84, 'c_hospital', { late: 8 }], [104, 'c_flash', { late: 10 }], [132, 'c_blackout', { late: 22 }], [156, 'c_spread', { late: 12 }],
    [186, 'c_substation', { late: 14 }], [221, 'c_traffic', { need: 3, late: 6 }], [240, 'c_fire', { late: 14 }], [259, 'c_protest', { need: 3.5, late: 4 }], [282, 'c_wave', { late: 9 }], [309, 'c_ch2', { need: 3, late: 9 }],
    [356, 'c_link', { late: 14 }], [397, 'c_phones', { late: 10 }], [424, 'c_out', { need: 2.4, late: 4 }], [542, 'c_nowhere', { late: 10 }], [570, 'c_fewer', { need: 3, late: 5 }], [625, 'c_airstrike', { need: 3.4, late: 4 }],
    [652, 'c_climb', { need: 3.4, late: 4 }], [671, 'c_wife', { need: 2.8, late: 3 }], [684, 'c_rolling', { need: 3.6, late: 6 }], [695, 'c_wait', { need: 3.6, late: 8 }], [711, 'c_1min', { need: 1.8, late: 3 }], [735, 'c_dark', { need: 4, late: 9 }],
    [757.5, 'c_jets', { need: 2.4, late: 7 }], [770.4, 'c_bomb', { force: 1 }], [777.5, 'c_bomb2', { force: 1 }], [790.7, 'c_shock', { force: 1 }], [797, 'c_spin', { force: 1 }], [805.5, 'c_fall', { force: 1 }], [812.6, 'c_nosignal', { force: 1 }], [815.6, 'c_over', { force: 1 }],
    [821.5, 'g_wake', { need: 2.6, late: 3 }], [831.4, 'g_hint', { need: 3.6, late: 3 }], [843, 'g_alive', { need: 3.2, late: 6 }], [858.5, 'g_arm', { need: 4, late: 7, play: 1 }], [867, 'g_wreck', { need: 3.8, late: 5, play: 1 }],
    [884, 'g_bridge', { need: 4.4, late: 12, play: 1 }], [894, 'g_run', { need: 3, late: 12, play: 1 }], [1072, 'g_cold', { need: 3.6, late: 14, play: 1 }], [1242, 'g_hands', { need: 3.4, late: 14, play: 1 }], [1274, 'eyes', { need: 3.6, late: 30, play: 1 }], [1368, 'g_notme', { need: 3, late: 12, play: 1 }],
  ],
  _addCues(T0, list) { const F = this._F; for (const c of list) F.cues.push([T0 + c[0], c[1], c[2] || {}]); F.cues.sort((a, b) => a[0] - b[0]); },
  _cues(T, J, radio, mode) {
    const F = this._F, C = F.cues;
    while (C.length && C[0][0] <= T) {
      const c = C[0], o = c[2] || {};
      if (o.play && mode !== 'play') { C.shift(); continue; }
      if (o.force) { C.shift(); this._fire(c, J, T); continue; }
      if (T > c[0] + (o.late == null ? 9 : o.late)) { C.shift(); continue; }
      if (!radio && !J.speaking() && this._next(T) - T >= (o.need || 4.2) && (!J.zatsu.pending() || T > c[0] + (o.late == null ? 9 : o.late) * .6)) { C.shift(); this._fire(c, J, T); }
      break;
    }
  },
  _fire(c, J, T) {
    const F = this._F, n = c[1];
    if (n === 'g_alive') F.walkAt = Math.min(F.walkAt, T + 2.6);
    if (n === 'g_bridge') F.runAt = Math.min(F.runAt, T + 4.5);
    if (typeof n === 'function') n.call(this, J, T); else J.emit(n, c[2] && c[2].vars ? { vars: c[2].vars } : undefined);
  },
  _vars(g) { const D = g.win.__dbg, F = this._F, T = D ? D.t : 0, gt = Math.max(0, T - this.TG), P = F && F.pilot;
    return { min: MARCHKANA.min(Math.floor(gt / 60)), n: MARCHKANA.kai((D && D.pl.bites) || 1), m: MARCHKANA.m(P ? P.S.left : 100) }; },

  /* ---------- 毎こま：進行の見張りと、地上の遊び手 ---------- */
  step(g, dt, t, J) {
    const F = this._F, w = g.win, D = w.__dbg; if (!F || !D) return;
    if (F.ph === 'title') {
      // 無線の声（ゲームが裏で作っている）が、はじめのぶんだけでもできてから始める。できなくても、25秒より長くは待たない
      const left = w.__snd && w.__snd.left ? w.__snd.left() : 0;
      if (t > F.goAt && (left < 62 || t > F.goAt + 25)) { F.ph = 'air'; J.emit('begin'); J.later(1.6, () => { try { g.doc.getElementById('go').click(); } catch (e) {} }); }
      return;
    }
    const T = D.t, TG = this.TG, gt = T - TG, radio = this._radio(g), mode = D.mode;
    // 段階（間つなぎのひとことと、書き込みの言葉が変わる）
    const ph = F.over ? 'late' : mode === 'goal' ? 'goal' : mode === 'turned' ? 'turned' : T >= TG ? (F.atGate ? 'gate' : F.onBridge ? 'bridge' : 'ground') : T >= this.TB - 6 ? 'bomb' : T >= 430 ? 'air3' : T >= 124 ? 'air2' : 'air1';
    if (ph !== F.phase) { F.phase = ph; J.phase(ph); if (ph === 'ground') this.zatsu.bits = MARCH_BITS.ground; }
    this._cues(T, J, radio, mode);
    const cd = (n, sec, data) => { if (t - (F.cd[n] || -99) < sec) return; F.cd[n] = t; J.emit(n, data); };
    // 地上：遊び手
    if (D.world && T >= TG) {
      if (!F.pilot) F.pilot = MARCH_PILOT.make(w);
      const P = F.pilot;
      P.step({ dt, g: gt, phase: T < F.walkAt ? 'look' : T < F.runAt ? 'walk' : 'run', slow: J.talking() ? .5 : J.speaking() ? .85 : 1, limit: 600 - gt });
      for (const e of P.take()) {
        const k = e[0];
        if (k === 'close') cd('close', 32); else if (k === 'many') cd('many', 150); else if (k === 'notice') cd('notice', 24); else if (k === 'lost') cd('lost', 50);
        else if (k === 'bite') J.emit(e[1] <= 1 ? 'bite1' : 'bite', { vars: { n: MARCHKANA.kai(e[1]) } });
        else if (k === 'sneak_end') J.emit(e[1] === 'seen' ? 'sneak_seen' : 'hurry');
        else if (k === 'at_river') { F.onBridge = true; J.emit('at_river'); J.later(14, () => { if (D.mode === 'play' && P.S.nChase === 0) J.emit('bridge_cars'); }); }
        else if (k === 'at_half') { if (!F.lookedBack && P.S.left / Math.max(1, 600 - gt) < 2.2 && P.lookBack(5)) { F.lookedBack = true; J.emit('lookback'); } else J.emit('at_half'); }
        else if (k === 'at_checkpoint') { F.atGate = true; J.emit(k); }
        else J.emit(k);
      }
    }
    // 終わり：渡りきった／あちら側になった
    if (mode === 'goal' && !F.goal) {
      F.goal = true; const vars = this._vars(g), bites = D.pl.bites || 0;
      this._addCues(T, [[4.2, 'goal', { need: 3, late: 3 }], [8.6, 'again_jets', { need: 2.6, late: 3 }], [13, 'again_bomb', { need: 2.4, late: 1.5 }], [15.7, 'bridge_hit', { force: 1 }], [23, 'kneel', { need: 3, late: 4 }], [35.5, 'end_goal', { force: 1 }],
        [36, function () { this._F.over = true; }, { force: 1 }], [42.5, bites ? 'result_goal' : 'result_goal0', { force: 1, vars }], [50, function (J) { this._F.final = true; J.emit('bye'); }, { force: 1 }]]);
    }
    if (mode === 'turned' && !F.turned) {
      F.turned = true; const vars = this._vars(g);
      this._addCues(T, [[1.4, 'turned', { force: 1 }], [10.5, 'turned_eyes', { need: 4, late: 6 }], [22, 'turned_walk', { need: 4, late: 8 }], [42.5, 'end_turned', { force: 1 }],
        [43, function () { this._F.over = true; }, { force: 1 }], [49.5, 'result_turned', { force: 1, vars }], [56, function (J) { this._F.final = true; J.emit('bye'); }, { force: 1 }]]);
    }
  },

  script: [[1.2, 'hello'], [7.2, 'about'], [13.4, 'title_look']],

  lines: {
    hello: { p: 3, say: [
      { t: 'こんばんは。今夜は、ちょっと長い夜になるよ。', k: 'こんばんわ。こんやわ、ちょっと ながい よるに なるよ。', m: 'smile', g: 'nod', cam: true },
      { t: 'みんな、こんばんは。今夜は、長めの配信だよ。', k: 'みんな、こんばんわ。こんやわ、ながめの はいしんだよ。', m: 'smile', g: 'cheer', cam: true }] },
    about: { p: 2, say: [{ t: '今日は「マーチ・オブ・ザ・デッド」。報道ヘリから、夜の街を見るゲーム。', k: 'きょうわ まーち おぶ ざ でっど。ほうどうへりから、よるの まちを みる げーむ。', m: 'smile', g: 'declare', cam: true }] },
    title_look: { p: 2, say: [{ t: '説明に「十三分は見るだけ。そのあと、走る」って。…走る？', k: 'せつめいに、じゅうさんぷんわ みるだけ。そのあと、はしる って。 …はしる？', m: 'surprise', g: 'look' }] },
    begin: { p: 3, say: [{ t: 'じゃあ、始めるね。プレイ。', k: 'じゃあ、はじめるね。ぷれい。', m: 'focus', g: 'declare' }] },
    // 上空
    c_city: { p: 2, say: [{ t: 'わあ…夜景、きれい。', k: 'わあ… やけい、きれい。', m: 'smile', g: 'look' }] },
    c_live: { p: 2, say: [{ t: '左上に「LIVE」。ニュースの中継カメラ、っていう設定なんだね。', k: 'ひだりうえに らいぶ。にゅーすの ちゅうけい かめら、って いう せってい なんだね。', m: 'focus', g: 'think' }] },
    c_calm: { p: 2, say: [{ t: '風も弱くて、静かな夜。…このまま、何もないといいけど。', k: 'かぜも よわくて、しずかな よる。 …この まま、なにも ないと いいけど。', m: 'smile', g: 'settle' }] },
    c_hospital: { p: 2, say: [{ t: '病院のまわり、赤と青の灯りが集まってる。', k: 'びょういんの まわり、あかと あおの あかりが あつまってる。', m: 'focus', g: 'look' }] },
    c_flash: { p: 2, say: [{ t: 'ちかちか光ってるの、フラッシュ…にしては、多くない？', k: 'ちかちか ひかってるの、ふらっしゅ… に してわ、おおく ない？', m: 'focus', g: 'think' }] },
    c_blackout: { p: 2, say: [{ t: 'あ、消えた…。病院のあたりだけ、まっ暗。', k: 'あ、きえた…。びょういんの あたり だけ、まっくら。', m: 'surprise', g: 'look' }] },
    c_spread: { p: 2, say: [{ t: '暗いところ、じわじわ大きくなってない…？', k: 'くらい ところ、じわじわ おおきく なって ない…？', m: 'focus', g: 'hesitate' }] },
    c_substation: { p: 2, say: [{ t: '変電所の故障…って、こんな広がり方するのかな。', k: 'へんでんしょの こしょう… って、こんな ひろがりかた するのかな。', m: 'focus', g: 'think' }] },
    c_traffic: { p: 2, say: [{ t: '大通りの車、ぜんぜん動いてない。', k: 'おおどおりの くるま、ぜんぜん うごいて ない。', m: 'focus', g: 'look' }] },
    c_fire: { p: 2, say: [{ t: '火が出てる…。消防車、たどり着けるのかな。', k: 'ひが でてる…。しょうぼうしゃ、たどりつけるのかな。', m: 'sad', g: 'hesitate' }] },
    c_protest: { p: 2, say: [{ t: 'スタジオの外でデモ…？こんな夜中に？', k: 'すたじおの そとで でも…？ こんな よなかに？', m: 'surprise', g: 'think' }] },
    c_wave: { p: 2, say: [{ t: '屋上の人たち、ほんとに「手を振ってる」のかな…。', k: 'おくじょうの ひとたち、ほんとに てを ふってる のかな…。', m: 'focus', g: 'hesitate' }] },
    c_ch2: { p: 2, say: [{ t: 'チョッパー・ツー、返事がない…。', k: 'ちょっぱー つー、へんじが ない…。', m: 'sad', g: 'hesitate' }] },
    c_link: { p: 2, say: [{ t: 'スタジオとも切れた。機材のせいって言うけど…。', k: 'すたじおとも きれた。きざいの せい って いうけど…。', m: 'focus', g: 'think' }] },
    c_phones: { p: 2, say: [{ t: '屋上の小さい光、スマホなんだ。停電で上がってきた人たち。', k: 'おくじょうの ちいさい ひかり、すまほ なんだ。ていでんで あがって きた ひとたち。', m: 'focus', g: 'look' }] },
    c_out: { p: 2, say: [{ t: '…電池切れじゃ、ないよね。', k: '…でんちぎれじゃ、ないよね。', m: 'sad', g: 'hesitate' }] },
    c_nowhere: { p: 2, say: [{ t: '降りる場所がない…。燃料は、あと二十分。', k: 'おりる ばしょが ない…。ねんりょうわ、あと にじゅっぷん。', m: 'sad', g: 'hesitate' }] },
    c_fewer: { p: 2, say: [{ t: '灯り、さっきの半分もないよ…。', k: 'あかり、さっきの はんぶんも ないよ…。', m: 'sad', g: 'sigh' }] },
    c_airstrike: { p: 2, say: [{ t: '空爆…？まだ、人がいるのに。', k: 'くうばく…？ まだ、ひとが いるのに。', m: 'surprise', g: 'recoil' }] },
    c_climb: { p: 2, say: [{ t: '上がってる…。街が、どんどん小さくなる。', k: 'あがってる…。まちが、どんどん ちいさく なる。', m: 'focus', g: 'look' }] },
    c_wife: { p: 2, say: [{ t: '…奥さん、無事だといいね。', k: '…おくさん、ぶじだと いいね。', m: 'sad', g: 'sigh' }] },
    c_rolling: { p: 2, say: [{ t: '「まだ回してる」…。最後まで、記者なんだ。', k: 'まだ まわしてる…。さいごまで、きしゃ なんだ。', m: 'sad', g: 'nod' }] },
    c_wait: { p: 2, say: [{ t: '見てることしか、できないんだね…。', k: 'みてる ことしか、できないんだね…。', m: 'sad', g: 'hesitate' }] },
    c_1min: { p: 2, say: [{ t: '…あと一分。', k: '…あと いっぷん。', m: 'sad' }] },
    c_dark: { p: 2, say: [{ t: 'あんなに明るかったのに、もう、ほとんどまっ暗…。', k: 'あんなに あかるかったのに、もう、ほとんど まっくら…。', m: 'sad', g: 'sigh' }] },
    c_jets: { p: 3, say: [{ t: '下を飛んでる…！来る。', k: 'したを とんでる…！ くる。', m: 'surprise', g: 'recoil' }] },
    c_bomb: { p: 3, say: [{ t: 'うわっ…！', k: 'うわっ…！', m: 'surprise', g: 'recoil' }] },
    c_bomb2: { p: 3, say: [{ t: '北から、列になって…こっちに来る！', k: 'きたから、れつに なって… こっちに くる！', m: 'surprise', g: 'recoil' }] },
    c_shock: { p: 3, say: [{ t: 'わああっ！', k: 'わああっ！', m: 'surprise', g: 'recoil' }] },
    c_spin: { p: 3, say: [{ t: '回ってる、回ってる…！', k: 'まわってる、まわってる…！', m: 'surprise', g: 'recoil' }] },
    c_fall: { p: 3, say: [{ t: '落ちる、落ちる落ちる…！', k: 'おちる、おちる おちる…！', m: 'surprise', g: 'recoil' }] },
    c_nosignal: { p: 2, say: [{ t: '…ノー・シグナル。', k: '…のー しぐなる。', m: 'sad', g: 'hesitate' }] },
    c_over: { p: 2, say: [{ t: '…え。これで、終わり…？', k: '…え。これで、おわり…？', m: 'sad', g: 'look' }] },
    // 地上
    g_wake: { p: 3, say: [{ t: 'あ…目が開いた。', k: 'あ… めが あいた。', m: 'surprise', g: 'look' }] },
    g_alive: { p: 2, say: [{ t: '生きてた…！これ、記者さんの目線だ。', k: 'いきてた…！ これ、きしゃさんの めせんだ。', m: 'surprise', g: 'look' }] },
    g_hint: { p: 3, say: [{ t: '「W A S D で歩く」…ここから、自分で動かすんだ。', k: 'だぶりゅー えー えす でぃーで あるく… ここから、じぶんで うごかすんだ。', m: 'surprise', g: 'declare' }] },
    g_arm: { p: 2, say: [{ t: '「何でもない」って…腕、絶対けがしてるよね。', k: 'なんでも ない って… うで、ぜったい けが してるよね。', m: 'sad', g: 'hesitate' }] },
    g_wreck: { p: 2, say: [{ t: '後ろで、ヘリの燃える音…。パイロットさんは…。', k: 'うしろで、へりの もえる おと…。ぱいろっとさんわ…。', m: 'sad', g: 'sigh' }] },
    g_bridge: { p: 3, say: [{ t: '銃声のするほうに、橋。だれか、まだ戦ってる。行こう。', k: 'じゅうせいの する ほうに、はし。だれか、まだ たたかってる。いこう。', m: 'focus', g: 'declare' }] },
    g_run: { p: 2, say: [{ t: 'Shift で走れる。走るよ！', k: 'しふとで はしれる。はしるよ！', m: 'focus', g: 'declare' }] },
    g_cold: { p: 2, say: [{ t: '「寒い」って…。この人、大丈夫かな。', k: 'さむい って…。この ひと、だいじょうぶかな。', m: 'sad', g: 'hesitate' }] },
    g_hands: { p: 2, say: [{ t: '手の感覚がない…。急がなきゃ。', k: 'ての かんかくが ない…。いそがなきゃ。', m: 'sad', g: 'hesitate' }] },
    g_notme: { p: 3, say: [{ t: 'やだ…間に合って、おねがい。', k: 'やだ… まにあって、おねがい。', m: 'sad', g: 'hesitate' }] },
    eyes: { p: 2, say: [{ t: '…色がおかしい。目が、変になってきてる。', k: '…いろが おかしい。めが、へんに なって きてる。', m: 'surprise', g: 'hesitate' }] },
    first: { p: 2, say: [
      { t: '…人がいる。でも、歩き方がおかしい。', k: '…ひとが いる。でも、あるきかたが おかしい。', m: 'focus', g: 'look' },
      { t: 'だれかいる…。ううん、あれは、ちがう。', k: 'だれか いる…。ううん、あれわ、ちがう。', m: 'focus', g: 'hesitate' }] },
    forced: { p: 3, say: [{ t: '気づかれた、歩いてる場合じゃない！', k: 'きづかれた、あるいてる ばあいじゃ ない！', m: 'surprise', g: 'recoil' }] },
    notice: { p: 2, cd: 24, say: [
      { t: 'こっち見た…来る！', k: 'こっち みた… くる！', m: 'surprise', g: 'recoil' },
      { t: '気づかれた！走って振りきるよ。', k: 'きづかれた！ はしって ふりきるよ。', m: 'focus', g: 'declare' },
      { t: '追ってくる、追ってくる！', k: 'おって くる、おって くる！', m: 'surprise', g: 'recoil' }] },
    lost: { p: 1, cd: 50, ch: .7, say: [
      { t: '…ついてこない。まいたかな。', k: '…ついて こない。まいたかな。', m: 'focus', g: 'settle' },
      { t: 'ふう…。足は、こっちのほうが速い。', k: 'ふう…。あしわ、こっちの ほうが はやい。', m: 'smile', g: 'sigh' }] },
    close: { p: 2, cd: 32, say: [
      { t: '近い近い近い！', k: 'ちかい ちかい ちかい！', m: 'surprise', g: 'recoil' },
      { t: 'ひっ…すぐ横にいた！', k: 'ひっ… すぐ よこに いた！', m: 'surprise', g: 'recoil' }] },
    many: { p: 1, cd: 150, ch: .6, say: [{ t: '道に、何人もいる…。あいだを抜けるしかない。', k: 'みちに、なんにんも いる…。あいだを ぬける しか ない。', m: 'focus', g: 'hesitate' }] },
    grab: { p: 3, say: [
      { t: 'つかまれた！離して！', k: 'つかまれた！ はなして！', m: 'surprise', g: 'recoil' },
      { t: 'やっ…離して、離して！', k: 'やっ… はなして、はなして！', m: 'surprise', g: 'recoil' }] },
    bite1: { p: 3, say: [{ t: 'かまれた…！画面が、赤い…。', k: 'かまれた…！ がめんが、あかい…。', m: 'sad', g: 'recoil' }] },
    bite: { p: 3, cd: 5, say: [{ t: 'また、かまれた…。これで{n}。', k: 'また、かまれた…。これで {n}。', m: 'sad', g: 'hesitate' }] },
    free: { p: 3, say: [
      { t: 'ふりほどいた！今のうちに！', k: 'ふりほどいた！ いまの うちに！', m: 'focus', g: 'declare' },
      { t: '離れた…！走って！', k: 'はなれた…！ はしって！', m: 'focus', g: 'declare' }] },
    at_corner: { p: 2, say: [{ t: 'この通りを、まっすぐ東。銃声は、こっちから。', k: 'この とおりを、まっすぐ ひがし。じゅうせいわ、こっちから。', m: 'focus', g: 'look' }] },
    at_river: { p: 3, say: [{ t: '川だ…！橋が見える！', k: 'かわだ…！ はしが みえる！', m: 'proud', g: 'cheer' }] },
    bridge_cars: { p: 1, say: [{ t: '車が乗り捨ててある…。みんな、ここから逃げようとしたんだ。', k: 'くるまが のりすてて ある…。みんな、ここから にげようと したんだ。', m: 'sad', g: 'look' }] },
    at_half: { p: 2, say: [{ t: '半分まで来た。向こうで光ってるの、銃の火だ。', k: 'はんぶんまで きた。むこうで ひかってるの、じゅうの ひだ。', m: 'focus', g: 'look' }] },
    lookback: { p: 2, say: [{ t: '半分まで来た。ふり返ると…街が、燃えてる。', k: 'はんぶんまで きた。ふりかえると… まちが、もえてる。', m: 'sad', g: 'look' }] },
    at_checkpoint: { p: 2, say: [{ t: '検問の灯り…！でも手前に、たくさんいる。', k: 'けんもんの あかり…！ でも てまえに、たくさん いる。', m: 'surprise', g: 'hesitate' }] },
    sneak: { p: 3, say: [{ t: 'みんな向こうを向いてる。後ろを、歩いて抜けるよ…。', k: 'みんな むこうを むいてる。うしろを、あるいて ぬけるよ…。', m: 'focus', g: 'think' }] },
    sneak_seen: { p: 3, say: [{ t: '気づかれた！もう走る！', k: 'きづかれた！ もう はしる！', m: 'surprise', g: 'recoil' }] },
    hurry: { p: 3, cd: 60, say: [{ t: '時間がない、走る！', k: 'じかんが ない、はしる！', m: 'focus', g: 'declare' }] },
    at_gate: { p: 2, say: [{ t: '障害物のあいだを抜けて…あと少し！', k: 'しょうがいぶつの あいだを ぬけて… あと すこし！', m: 'focus', g: 'declare' }] },
    // 渡りきった
    goal: { p: 3, say: [{ t: '撃たれなかった…。渡りきった！', k: 'うたれなかった…。わたりきった！', m: 'proud', g: 'cheer' }] },
    again_jets: { p: 2, say: [{ t: '…待って。また、あの音。', k: '…まって。また、あの おと。', m: 'surprise', g: 'look' }] },
    again_bomb: { p: 2, say: [{ t: 'ふり返ったら…街に、また。', k: 'ふりかえったら… まちに、また。', m: 'sad', g: 'hesitate' }] },
    bridge_hit: { p: 3, say: [{ t: '橋が…！いま渡ってきた橋が！', k: 'はしが…！ いま わたって きた はしが！', m: 'surprise', g: 'recoil' }] },
    kneel: { p: 2, say: [{ t: '…ひざから、力が抜けた。', k: '…ひざから、ちからが ぬけた。', m: 'sad', g: 'sigh' }] },
    end_goal: { p: 2, say: [{ t: '渡りきったのに…ぜんぜん、喜べないね。', k: 'わたりきったのに… ぜんぜん、よろこべないね。', m: 'sad', g: 'sigh' }] },
    result_goal0: { p: 3, say: [{ t: '目がさめてから{min}。一度もかまれずに、橋を渡ったよ。', k: 'めが さめてから {min}。いちども かまれずに、はしを わたったよ。', m: 'smile', g: 'nod', cam: true }] },
    result_goal: { p: 3, say: [{ t: '目がさめてから{min}。{n}かまれたけど、橋を渡ったよ。', k: 'めが さめてから {min}。{n} かまれたけど、はしを わたったよ。', m: 'smile', g: 'nod', cam: true }] },
    // あちら側
    turned: { p: 3, say: [{ t: 'あ…倒れた。まっ暗…。', k: 'あ… たおれた。まっくら…。', m: 'sad', g: 'recoil' }] },
    turned_eyes: { p: 2, say: [{ t: '目は開いたけど…色がちがう。体が、勝手に歩いてる。', k: 'めわ あいたけど… いろが ちがう。からだが、かってに あるいてる。', m: 'sad', g: 'hesitate' }] },
    turned_walk: { p: 2, say: [{ t: '銃声のほうへ、歩いていく…。もう、止められない。', k: 'じゅうせいの ほうえ、あるいて いく…。もう、とめられない。', m: 'sad', g: 'sigh' }] },
    end_turned: { p: 2, say: [{ t: '「もう、あちら側だ」…。間に合わなかった。', k: 'もう、あちらがわだ…。まにあわなかった。', m: 'sad', g: 'sigh' }] },
    result_turned: { p: 3, say: [{ t: '橋の向こうまで、あと{m}だった…。', k: 'はしの むこうまで、あと {m} だった…。', m: 'sad', g: 'nod', cam: true }] },
    wrap: { p: 2, say: [{ t: 'それじゃあ、そろそろ、おしまいにしようか。', k: 'それじゃあ、そろそろ、おしまいに しようか。', m: 'smile', g: 'settle', cam: true }] },
    bye: { p: 3, say: [
      { t: '今日はここまで。長い時間、ありがとう。おやすみなさい。', k: 'きょうわ ここまで。ながい じかん、ありがとう。おやすみなさい。', m: 'smile', g: 'nod', cam: true },
      { t: 'それじゃあ、またね。今夜は、灯りをつけて寝てね。', k: 'それじゃあ、またね。こんやわ、あかりを つけて ねてね。', m: 'smile', g: 'cheer', cam: true }] },
  },

  idle: { after: 22,
    say: [{ t: 'どきどきしてきた。', k: 'どきどき して きた。', m: 'smile' }],
    air1: [
      { t: '灯りの一つ一つに、人がいるんだよね。', k: 'あかりの ひとつ ひとつに、ひとが いるんだよね。', m: 'smile' },
      { t: '橋の灯りが、きれいにならんでる。', k: 'はしの あかりが、きれいに ならんでる。', m: 'smile' },
      { t: '川の上を、船が動いてる。', k: 'かわの うえを、ふねが うごいてる。', m: 'focus' },
      { t: 'ヘリの音、ずっと聞いてると落ち着くかも。', k: 'へりの おと、ずっと きいてると おちつく かも。', m: 'smile' },
      { t: '看板がぎっしりの交差点、にぎやかだね。', k: 'かんばんが ぎっしりの こうさてん、にぎやかだね。', m: 'smile' }],
    air2: [
      { t: '暗いところ、また大きくなった…。', k: 'くらい ところ、また おおきく なった…。', m: 'sad' },
      { t: '遠くで、サイレンが鳴ってる。', k: 'とおくで、さいれんが なってる。', m: 'focus' },
      { t: '見てるだけって、もどかしいね。', k: 'みてる だけ って、もどかしいね。', m: 'sad' },
      { t: '火が、あちこちに増えてる…。', k: 'ひが、あちこちに ふえてる…。', m: 'sad' },
      { t: '赤と青の灯りが、暗いほうへ集まっていく。', k: 'あかと あおの あかりが、くらい ほうえ あつまって いく。', m: 'focus' },
      { t: '無線の人たち、まだ落ち着いてるね。', k: 'むせんの ひとたち、まだ おちついてるね。', m: 'focus' },
      { t: 'カメラが、ずっと何かを探してる。', k: 'かめらが、ずっと なにかを さがしてる。', m: 'focus' },
      { t: '…いやな感じがする。', k: '…いやな かんじが する。', m: 'sad' }],
    air3: [
      { t: '灯りが、どんどん減っていく。', k: 'あかりが、どんどん へって いく。', m: 'sad' },
      { t: 'あの下で、何が起きてるんだろう。', k: 'あの したで、なにが おきてるんだろう。', m: 'sad' },
      { t: 'こわい…。でも、目がはなせない。', k: 'こわい…。でも、めが はなせない。', m: 'sad' },
      { t: 'ヘリの音だけが、ずっと同じ…。', k: 'へりの おとだけが、ずっと おなじ…。', m: 'sad' },
      { t: '火の色ばっかりになってきた。', k: 'ひの いろ ばっかりに なって きた。', m: 'sad' },
      { t: '無線の声が、ふるえてる…。', k: 'むせんの こえが、ふるえてる…。', m: 'sad' }],
    bomb: [{ t: 'ああ…。', k: 'ああ…。', m: 'sad' }],
    ground: [
      { t: '灯りの届くところしか、見えない。', k: 'あかりの とどく ところ しか、みえない。', m: 'focus' },
      { t: '足音が、やけに大きく聞こえる…。', k: 'あしおとが、やけに おおきく きこえる…。', m: 'focus' },
      { t: '遠くで銃声。まだ、だれか戦ってる。', k: 'とおくで じゅうせい。まだ、だれか たたかってる。', m: 'focus' },
      { t: '窓が、みんな暗い…。', k: 'まどが、みんな くらい…。', m: 'sad' },
      { t: '立ち止まったら、だめな気がする。', k: 'たちどまったら、だめな きが する。', m: 'focus' }],
    bridge: [
      { t: '橋、長い…。', k: 'はし、ながい…。', m: 'focus' },
      { t: '川の向こうが、明るい。', k: 'かわの むこうが、あかるい。', m: 'focus' },
      { t: '車のあいだを、抜けていくよ。', k: 'くるまの あいだを、ぬけて いくよ。', m: 'focus' }],
    gate: [{ t: 'あと少し…。', k: 'あと すこし…。', m: 'focus' }, { t: '静かに、静かに…。', k: 'しずかに、しずかに…。', m: 'focus' }],
    goal: [{ t: '…言葉が、出ないね。', k: '…ことばが、でないね。', m: 'sad' }],
    turned: [{ t: '…見てるしか、ないね。', k: '…みてる しか、ないね。', m: 'sad' }],
    late: [{ t: 'ふう…。すごいゲームだったね。', k: 'ふう…。すごい げーむ だったね。', m: 'smile' }] },

  reply: [
    { t: '{name}さん、こんばんは。', k: '{name}さん、こんばんわ。', m: 'smile', g: 'nod', early: true, to: /こんばんは|わこつ|きたー|待ってた|初見/ },
    { t: '{name}さん、ありがとう。', k: '{name}さん、ありがとう。', m: 'smile', g: 'nod' },
    { t: '{name}さん、ね。きれいだよね。', k: '{name}さん、ね。きれいだよね。', m: 'smile', g: 'approve', to: /きれい|夜景|いい|すご/ },
    { t: '{name}さん、こわいこと言わないで…。', k: '{name}さん、こわい こと いわないで…。', m: 'sad', g: 'hesitate', to: /こわ|やば|ひえ|後ろ|来る|来た|予感|フラグ/ },
    { t: '{name}さん、がんばる。', k: '{name}さん、がんばる。', m: 'focus', g: 'nod', to: /がんば|いけ|走|間に合/ }],

  talk: {
    every: [44, 66],
    items: [
      { q: 'これ何のゲーム？', when(g) { const D = g.win.__dbg; return !!D && D.t > 30 && D.t < 380; },
        a: { t: '{name}さん、報道ヘリのカメラで、夜の街を見てるの。十三分は、見るだけなんだって。', k: '{name}さん、ほうどうへりの かめらで、よるの まちを みてるの。じゅうさんぷんわ、みるだけ なんだって。', m: 'smile', g: 'think' } },
      { q: '灯りって全部点なの？', when(g) { const D = g.win.__dbg; return !!D && D.t > 40 && D.t < 400; },
        a: { t: '{name}さん、そうみたい。十万個くらいの点で、街ができてるんだって。', k: '{name}さん、そう みたい。じゅうまんこ くらいの てんで、まちが できてるんだって。', m: 'focus', g: 'think' } },
      { q: 'ヘリの高さどれくらい？', when(g) { const D = g.win.__dbg; return !!D && D.t > 60 && D.t < 420; },
        a: { t: '{name}さん、無線で四千フィートって言ってた。千二百メートルくらいかな。', k: '{name}さん、むせんで よんせん ふぃーと って いってた。せんにひゃく めーとる くらいかな。', m: 'focus', g: 'think' } },
      { q: '声は英語なんだね', when(g) { const D = g.win.__dbg; return !!D && D.t > 80 && D.t < 420; },
        a: { t: '{name}さん、うん。無線は英語で、字幕が日本語。雰囲気あるよね。', k: '{name}さん、うん。むせんわ えいごで、じまくが にほんご。ふんいき あるよね。', m: 'smile', g: 'nod' } },
      { q: 'ライト消したほうがよくない？', when(g) { const F = this._F, D = g.win.__dbg; return !!(F && F.pilot && D.mode === 'play' && F.pilot.S.calmT > 3 && D.t > this.TG + 80); },
        a: { t: '{name}さん、消すと、ほんとに何も見えないの。つけたまま行くね。', k: '{name}さん、けすと、ほんとに なにも みえないの。つけた まま いくね。', m: 'focus', g: 'think' } },
      { q: '橋まであとどのくらい？', once: false, when(g) { const F = this._F, D = g.win.__dbg; return !!(F && F.pilot && D.mode === 'play' && F.pilot.S.calmT > 3 && D.t > this.TG + 100 && F.pilot.S.left > 150); }, vars(g) { return this._vars(g); },
        a: { t: '{name}さん、向こう岸まで、あと{m}くらい。', k: '{name}さん、むこうぎしまで、あと {m} くらい。', m: 'focus', g: 'nod' } },
      { q: 'かまれたらどうなるの？', when(g) { const F = this._F, D = g.win.__dbg; return !!(F && F.pilot && D.mode === 'play' && F.pilot.S.calmT > 3 && !(D.pl.bites > 0) && D.t > this.TG + 90); },
        a: { t: '{name}さん、わからない…。でも、ためしたくはないかな。', k: '{name}さん、わからない…。でも、ためしたくわ ないかな。', m: 'sad', g: 'hesitate' } },
    ],
  },

  zatsu: {
    introAt: 52, every: [50, 76], firstTip: [150, 210], tipEvery: [170, 260], outro: 42,
    // 上空：まだ静かなうち（7分まで）で、次の無線まで間があるとき。地上：近くにだれもいないとき。ひとことの予定が近いときは、始めない
    quiet(g) {
      const F = this._F, D = g.win.__dbg; if (!F || !D || F.ph === 'title') return false; const T = D.t;
      if (F.cues.length && F.cues[0][0] - T < 13) return false;
      if (this._radio(g) || this._next(T) - T < 11) return false;
      if (T < this.TG) return T > 24 && T < 410;
      return !!(F.pilot && D.mode === 'play' && F.pilot.S.calmT > 5 && T > this.TG + 90);
    },
    vars(g) { return this._vars(g); },
    bits: MARCH_BITS.air,
    after: [
      [['c', 'おつかれ、心臓に悪かった'], ['s', { t: '{name}さん、ほんとに…。前半の、見てるだけの時間が、いちばんこわかった。', k: '{name}さん、ほんとに…。ぜんはんの、みてる だけの じかんが、いちばん こわかった。', m: 'smile', g: 'sigh' }]],
      [['c', '十三分見てるだけって新しい'], ['s', { t: '{name}さん、ね。何もできないって、こんなにこわいんだね。', k: '{name}さん、ね。なにも できない って、こんなに こわいんだね。', m: 'focus', g: 'think' }]],
      [['c', '結局あの街どうなったの'], ['s', { t: '{name}さん、わからないまま…。それが、いちばん残るね。', k: '{name}さん、わからない まま…。それが、いちばん のこるね。', m: 'sad', g: 'settle' }]],
    ],
  },

  chat: {
    rate: 1,
    names: [['よふかし', 'よふかし'], ['まよなか', 'まよなか'], ['ねぼすけ', 'ねぼすけ'], ['かんづめ', 'かんづめ'], ['ゆうやけ', 'ゆうやけ'], ['こもれび', 'こもれび'], ['あまやどり', 'あまやどり'], ['ひつじぐも', 'ひつじぐも'],
      ['おにぎり', 'おにぎり'], ['たまごやき', 'たまごやき'], ['むぎちゃ', 'むぎちゃ'], ['ほうじちゃ', 'ほうじちゃ'], ['かきのたね', 'かきのたね'], ['しおこんぶ', 'しおこんぶ'], ['ゆずこしょう', 'ゆずこしょう'], ['まめだいふく', 'まめだいふく'],
      ['つきあかり', 'つきあかり'], ['ながれぼし', 'ながれぼし'], ['よつば', 'よつば'], ['どんぐり', 'どんぐり'], ['こたつ', 'こたつ'], ['やきいも', 'やきいも'], ['ふうりん', 'ふうりん'], ['かざぐるま', 'かざぐるま']],
    base: ['こんばんは', 'わこつ', 'きたー', '待ってた', '初見です', '英語タイトルだ', '夜景のゲーム？', 'ゾンビもの？', 'タイトルこわい', 'ヘッドホン推奨', '十三分見るだけw', '長丁場', '飲み物用意した', '走るって何'],
    air1: ['夜景きれい', 'ヘリの音いい', '中継っぽい', 'LIVEって出てる', '無線かっこいい', '平和だ', '点が全部灯りか', '橋きれい', 'ズームした', '望遠だ', '画面ゆれてる', 'ピント合うのリアル', '何も起きない', '嵐の前の…', 'このまま終わって'],
    air2: ['消えた', '停電？', '広がってる', 'また消えた', '火事だ', '渋滞してる', '変電所じゃないよね', 'デモ…？', 'いやな予感', 'チョッパー2…', '返事して', '手を振ってた（意味深）', 'パトカー集まってる', '暗いとこ増えてる', 'これ絶対あれ', 'タイトル回収くる'],
    air3: ['やばい', '銃声…', '降りるなって', '空港もだめ', '燃料…', '灯りが減ってく', 'もう半分暗い', 'サイレン', '空爆！？', 'あと3分', '上がれ上がれ', '奥さん…', 'まだ撮ってる', '記者魂', '見てるしかない', 'こわい', '息できない'],
    bomb: ['うわああ', 'きた', '光った', '列で来る', '逃げて', '衝撃波', '回ってる', '墜ちる！', 'メーデー', 'ああ…', 'NO SIGNAL', 'え…', '終わり？'],
    ground: ['生きてた', '操作できる！', 'ここからか', '暗い', 'ライトだけが頼り', '後ろ後ろ', 'いる…', '足音立てないで', '走れ！', '右にいる', '車の影こわい', '声がする', '息づかいリアル', 'がんばれ'],
    bridge: ['橋だ！', '長い', '車だらけ', 'あと少し', '向こう光ってる', '検問？', '撃たれない？', 'ふり返るな', '走れ走れ', '間に合え', '静かに…', '後ろからなら見えないのか'],
    gate: ['検問だ', '静かに…', 'そーっと', 'あと少し', '撃たれない？', '後ろからなら見えないのか', '間に合え', '息止めてる'],
    goal: ['渡った！', '助かった？', 'また爆撃…', '橋が…', 'うそでしょ', 'なんてこった', 'ひざついた', '…', '言葉が出ない'],
    turned: ['ああ…', '間に合わなかった', '色が…', '勝手に歩いてる', 'あちら側…', 'つらい', 'そんな…'],
    late: ['おつかれさま', 'すごかった', '長時間おつ', 'おやすみ', '灯りつけて寝る', 'また見に来る', 'ありがとう', 'いいもの見た'],
    on: {
      begin: ['始まった', 'プレイ！', 'わくわく'], c_blackout: ['消えた！', 'え', '停電だ'], c_jets: ['戦闘機…', '来る', 'やめて'], c_bomb: ['うわ', 'きた…', '光った！'], c_shock: ['ぎゃあ', '衝撃波！', 'つかまって！'],
      c_nosignal: ['NO SIGNAL', '…', 'え？'], g_wake: ['生きてる！', '目あいた', '続くの！？'], g_hint: ['操作きた', 'ここから本番', '走るってこれか'], g_bridge: ['橋へ！', '行こう', '銃声のほう'],
      first: ['いた…', '人？', 'ちがう、あれは'], notice: ['気づかれた', '逃げて！', '来てる来てる'], close: ['近い！', 'あぶな', 'ひえっ'], grab: ['つかまった！', '離せ！', 'ああ！'],
      bite1: ['かまれた…', 'やばい', '感染する？'], bite: ['また…', 'もうだめかも'], free: ['ふりほどいた', '今だ！', '走れ'], lost: ['まいた', 'ナイス', '足速い'], at_river: ['橋！', '見えた', '行け行け'],
      at_half: ['半分！', 'いける', 'あと半分'], lookback: ['燃えてる…', 'ふり返るな', '街が…'], eyes: ['色が変', '目が…', '感染してる？'], sneak: ['静かに…', 'そーっと', '息止めて見てる'], sneak_seen: ['ばれた！', '走れ！'],
      at_gate: ['あと少し！', '抜けろ！'], goal: ['渡った！！', 'やった！', '888', '撃たないで'], bridge_hit: ['橋が！', 'うそ…', 'また爆撃'], end_goal: ['おつかれ…', '生きのびた', '重い…'],
      turned: ['ああ…', '倒れた', 'だめか…'], end_turned: ['あちら側…', 'おつかれ…', '切ない'],
    },
  },
});

/* ---------- 英語（アオイ・レイ）：日本語の字幕 → ['英語の字幕', '英語の読み']。読みは、ほかの回の読みに合わせて組んだもので、耳では確かめていない ---------- */
Jikkyo.english({ lines: {
  "こんばんは。今夜は、ちょっと長い夜になるよ。": ["Good evening. Tonight is going to be a long night.", "[ gUd 'ivnIN. t@'naIt Iz 'goUIN t@ bi @ 'lON 'naIt. ]"],
  "みんな、こんばんは。今夜は、長めの配信だよ。": ["Good evening, everyone. Tonight is a long stream.", "[ gUd 'ivnIN, 'Evri%wVn. t@'naIt Iz @ 'lON 'strim. ]"],
  "今日は「マーチ・オブ・ザ・デッド」。報道ヘリから、夜の街を見るゲーム。": ["Today is March of the Dead. You watch a city at night from a news helicopter.", "[ t@'deI Iz 'mArtS @v D@ 'dEd. ju 'wAtS @ 'sIti @t 'naIt fr@m @ 'nuz 'hEl@%kApt@r. ]"],
  "説明に「十三分は見るだけ。そのあと、走る」って。…走る？": ["It says, for thirteen minutes you only watch. After that, you run. …Run?", "[ It 'sEz, fOr T3'tin 'mIn@ts ju 'oUnli 'wAtS. '{ft@r 'D{t, ju 'rVn.… 'rVn? ]"],
  "じゃあ、始めるね。プレイ。": ["Okay, I'll start. Play.", "[ oU'keI, aIL 'stArt. 'pleI. ]"],
  "わあ…夜景、きれい。": ["Wow… the night view is beautiful.", "[ 'waU… D@ 'naIt 'vju Iz 'bjut@f@L. ]"],
  "左上に「LIVE」。ニュースの中継カメラ、っていう設定なんだね。": ["It says LIVE in the corner. So we are the live news camera.", "[ It 'sEz 'laIv In D@ 'kOrn@r. soU wi Ar D@ 'laIv 'nuz 'k{m@r@. ]"],
  "風も弱くて、静かな夜。…このまま、何もないといいけど。": ["Light wind, a quiet night. …I hope nothing happens.", "[ 'laIt 'wInd, @ 'kwaI@t 'naIt.… aI 'hoUp 'nVTIN 'h{p@nz. ]"],
  "病院のまわり、赤と青の灯りが集まってる。": ["Red and blue lights are gathering around the hospital.", "[ 'rEd @nd 'blu 'laIts Ar 'g{D@rIN @'raUnd D@ 'hAspIt@L. ]"],
  "ちかちか光ってるの、フラッシュ…にしては、多くない？": ["Those flashes… isn't that too many for cameras?", "[ 'DoUz 'fl{SIz… 'Iz@nt 'D{t 'tu 'mEni fOr 'k{m@r@z? ]"],
  "あ、消えた…。病院のあたりだけ、まっ暗。": ["Oh, they went out… It's all dark, just around the hospital.", "[ 'oU, DeI 'wEnt 'aUt… Its 'OL 'dArk, 'dZVst @'raUnd D@ 'hAspIt@L. ]"],
  "暗いところ、じわじわ大きくなってない…？": ["Isn't the dark part slowly getting bigger…?", "[ 'Iz@nt D@ 'dArk 'pArt 'sloUli 'gEtIN 'bIg@r…? ]"],
  "変電所の故障…って、こんな広がり方するのかな。": ["A substation… does a power cut spread like this?", "[ @ 'sVb%steIS@n… dVz @ 'paU@r 'kVt 'sprEd laIk 'DIs? ]"],
  "大通りの車、ぜんぜん動いてない。": ["The cars on the avenue are not moving at all.", "[ D@ 'kArz An Di '{v@nu Ar 'nAt 'muvIN @t 'OL. ]"],
  "火が出てる…。消防車、たどり着けるのかな。": ["There's a fire… Can the fire trucks even get there?", "[ DErz @ 'faI@r… k@n D@ 'faI@r 'trVks 'iv@n 'gEt 'DEr? ]"],
  "スタジオの外でデモ…？こんな夜中に？": ["A protest outside the studio…? At this time of night?", "[ @ 'proUtEst aUt'saId D@ 'studioU…? @t 'DIs 'taIm @v 'naIt? ]"],
  "屋上の人たち、ほんとに「手を振ってる」のかな…。": ["Those people on the roof… are they really waving?", "[ 'DoUz 'pip@L An D@ 'ruf… Ar DeI 'rili 'weIvIN? ]"],
  "チョッパー・ツー、返事がない…。": ["Chopper Two is not answering…", "[ 'tSAp@r 'tu Iz 'nAt '{ns@rIN… ]"],
  "スタジオとも切れた。機材のせいって言うけど…。": ["We lost the studio too. He says it's the equipment, but…", "[ wi 'lOst D@ 'studioU 'tu. hi 'sEz Its Di I'kwIpm@nt, bVt… ]"],
  "屋上の小さい光、スマホなんだ。停電で上がってきた人たち。": ["Those tiny lights on the roof are phones. People who came up in the blackout.", "[ 'DoUz 'taIni 'laIts An D@ 'ruf Ar 'foUnz. 'pip@L hu 'keIm 'Vp In D@ 'bl{k%aUt. ]"],
  "…電池切れじゃ、ないよね。": ["…That's not batteries, is it.", "[ … D{ts 'nAt 'b{t@riz, 'Iz It. ]"],
  "降りる場所がない…。燃料は、あと二十分。": ["Nowhere to land… and twenty minutes of fuel.", "[ 'noU%wEr t@ 'l{nd… @nd 'twEnti 'mIn@ts @v 'fju@L. ]"],
  "灯り、さっきの半分もないよ…。": ["There are not even half the lights now…", "[ 'DEr Ar 'nAt 'iv@n 'h{f D@ 'laIts 'naU… ]"],
  "空爆…？まだ、人がいるのに。": ["Air strikes…? There are still people down there.", "[ 'Er 'straIks…? 'DEr Ar 'stIL 'pip@L 'daUn 'DEr. ]"],
  "上がってる…。街が、どんどん小さくなる。": ["We're climbing… The city keeps getting smaller.", "[ wIr 'klaImIN… D@ 'sIti 'kips 'gEtIN 'smOl@r. ]"],
  "…奥さん、無事だといいね。": ["…I hope his wife is safe.", "[ … aI 'hoUp hIz 'waIf Iz 'seIf. ]"],
  "「まだ回してる」…。最後まで、記者なんだ。": ["Still rolling… He's a reporter to the end.", "[ 'stIL 'roUlIN… hiz @ rI'pOrt@r t@ Di 'End. ]"],
  "見てることしか、できないんだね…。": ["All we can do is watch…", "[ 'OL wi k@n 'du Iz 'wAtS… ]"],
  "…あと一分。": ["…One minute left.", "[ … 'wVn 'mIn@t 'lEft. ]"],
  "あんなに明るかったのに、もう、ほとんどまっ暗…。": ["It was so bright before. Now it's almost all dark…", "[ It w@z soU 'braIt bI'fOr. 'naU Its 'OLmoUst 'OL 'dArk… ]"],
  "下を飛んでる…！来る。": ["They're flying below us…! Here it comes.", "[ DEr 'flaIIN bI'loU Vs…! 'hIr It 'kVmz. ]"],
  "うわっ…！": ["Whoa…!", "[ 'woU…! ]"],
  "北から、列になって…こっちに来る！": ["From the north, in a row… it's coming this way!", "[ fr@m D@ 'nOrT, In @ 'roU… Its 'kVmIN 'DIs 'weI! ]"],
  "わああっ！": ["Aaah!", "[ 'A! ]"],
  "回ってる、回ってる…！": ["We're spinning, we're spinning…!", "[ wIr 'spInIN, wIr 'spInIN…! ]"],
  "落ちる、落ちる落ちる…！": ["We're falling, falling, falling…!", "[ wIr 'fOlIN, 'fOlIN, 'fOlIN…! ]"],
  "…ノー・シグナル。": ["…No signal.", "[ … 'noU 'sIgn@L. ]"],
  "…え。これで、終わり…？": ["…What? Is that the end…?", "[ … 'wVt? Iz 'D{t Di 'End…? ]"],
  "あ…目が開いた。": ["Oh… my eyes opened.", "[ 'oU… maI 'aIz 'oUp@nd. ]"],
  "生きてた…！これ、記者さんの目線だ。": ["He's alive…! We're seeing through the reporter's eyes.", "[ hiz @'laIv…! wIr 'siIN Tru D@ rI'pOrt@rz 'aIz. ]"],
  "「W A S D で歩く」…ここから、自分で動かすんだ。": ["W, A, S, D to walk… So from here, I'm in control.", "[ 'dVb@Lju, 'eI, 'Es, 'di t@ 'wOk… soU fr@m 'hIr, aIm In k@n'troUL. ]"],
  "「何でもない」って…腕、絶対けがしてるよね。": ["He says it's nothing… but that arm is hurt for sure.", "[ hi 'sEz Its 'nVTIN… bVt 'D{t 'Arm Iz 'h3t fOr 'SUr. ]"],
  "後ろで、ヘリの燃える音…。パイロットさんは…。": ["I can hear the helicopter burning behind me… And the pilot…", "[ aI k@n 'hIr D@ 'hEl@%kApt@r 'b3nIN bI'haInd mi… @nd D@ 'paIl@t… ]"],
  "銃声のするほうに、橋。だれか、まだ戦ってる。行こう。": ["The bridge is toward the gunfire. Someone is still fighting. Let's go.", "[ D@ 'brIdZ Iz 'tOrd D@ 'gVn%faI@r. 'sVm%wVn Iz 'stIL 'faItIN. 'lEts 'goU. ]"],
  "Shift で走れる。走るよ！": ["Shift to run. I'm running!", "[ 'SIft t@ 'rVn. aIm 'rVnIN! ]"],
  "「寒い」って…。この人、大丈夫かな。": ["He says he's cold… Is he going to be okay?", "[ hi 'sEz hiz 'koULd… Iz hi 'goUIN t@ bi oU'keI? ]"],
  "手の感覚がない…。急がなきゃ。": ["He can't feel his hands… I have to hurry.", "[ hi 'k{nt 'fiL hIz 'h{ndz… aI 'h{v t@ 'h3ri. ]"],
  "やだ…間に合って、おねがい。": ["No… please, let me make it.", "[ 'noU… 'pliz, 'lEt mi 'meIk It. ]"],
  "…色がおかしい。目が、変になってきてる。": ["…The colors are wrong. Something is happening to my eyes.", "[ … D@ 'kVl@rz Ar 'rON. 'sVmTIN Iz 'h{p@nIN t@ maI 'aIz. ]"],
  "…人がいる。でも、歩き方がおかしい。": ["…There's a person. But the walk is wrong.", "[ … DErz @ 'p3s@n. bVt D@ 'wOk Iz 'rON. ]"],
  "だれかいる…。ううん、あれは、ちがう。": ["Someone is there… No. That's not a person.", "[ 'sVm%wVn Iz 'DEr… 'noU. D{ts 'nAt @ 'p3s@n. ]"],
  "気づかれた、歩いてる場合じゃない！": ["It saw me. No time to walk!", "[ It 'sO mi. 'noU 'taIm t@ 'wOk! ]"],
  "こっち見た…来る！": ["It looked at me… it's coming!", "[ It 'lUkt @t mi… Its 'kVmIN! ]"],
  "気づかれた！走って振りきるよ。": ["It noticed me! I'll outrun it.", "[ It 'noUtIst mi! aIL 'aUt'rVn It. ]"],
  "追ってくる、追ってくる！": ["It's chasing me, it's chasing me!", "[ Its 'tSeIsIN mi, Its 'tSeIsIN mi! ]"],
  "…ついてこない。まいたかな。": ["…It's not following. Did I lose it?", "[ … Its 'nAt 'fAloUIN. dId aI 'luz It? ]"],
  "ふう…。足は、こっちのほうが速い。": ["Phew… I'm faster than they are.", "[ 'fju… aIm 'f{st@r D@n DeI 'Ar. ]"],
  "近い近い近い！": ["Too close, too close!", "[ 'tu 'kloUs, 'tu 'kloUs! ]"],
  "ひっ…すぐ横にいた！": ["Eek… it was right next to me!", "[ 'ik… It w@z 'raIt 'nEkst t@ mi! ]"],
  "道に、何人もいる…。あいだを抜けるしかない。": ["So many in the street… I have to go between them.", "[ soU 'mEni In D@ 'strit… aI 'h{v t@ 'goU bI'twin D@m. ]"],
  "つかまれた！離して！": ["It grabbed me! Let go!", "[ It 'gr{bd mi! 'lEt 'goU! ]"],
  "やっ…離して、離して！": ["No… let go, let go!", "[ 'noU… 'lEt 'goU, 'lEt 'goU! ]"],
  "かまれた…！画面が、赤い…。": ["It bit me…! The screen is red…", "[ It 'bIt mi…! D@ 'skrin Iz 'rEd… ]"],
  "また、かまれた…。これで{n}。": ["Bitten again… That's {n}.", "[ 'bIt@n @'gEn… D{ts ] {n}。"],
  "ふりほどいた！今のうちに！": ["I shook it off! Now, go!", "[ aI 'SUk It 'Of! 'naU, 'goU! ]"],
  "離れた…！走って！": ["I'm free…! Run!", "[ aIm 'fri…! 'rVn! ]"],
  "この通りを、まっすぐ東。銃声は、こっちから。": ["Straight east on this street. The gunfire is this way.", "[ 'streIt 'ist An 'DIs 'strit. D@ 'gVn%faI@r Iz 'DIs 'weI. ]"],
  "川だ…！橋が見える！": ["The river…! I can see the bridge!", "[ D@ 'rIv@r…! aI k@n 'si D@ 'brIdZ! ]"],
  "車が乗り捨ててある…。みんな、ここから逃げようとしたんだ。": ["Abandoned cars… Everyone tried to get out this way.", "[ @'b{nd@nd 'kArz… 'Evri%wVn 'traId t@ 'gEt 'aUt 'DIs 'weI. ]"],
  "半分まで来た。向こうで光ってるの、銃の火だ。": ["Halfway. Those flashes ahead are gunfire.", "[ 'h{f'weI. 'DoUz 'fl{SIz @'hEd Ar 'gVn%faI@r. ]"],
  "半分まで来た。ふり返ると…街が、燃えてる。": ["Halfway. When I look back… the city is burning.", "[ 'h{f'weI. wEn aI 'lUk 'b{k… D@ 'sIti Iz 'b3nIN. ]"],
  "検問の灯り…！でも手前に、たくさんいる。": ["Checkpoint lights…! But there are so many in front of it.", "[ 'tSEk%pOInt 'laIts…! bVt 'DEr Ar soU 'mEni In 'frVnt @v It. ]"],
  "みんな向こうを向いてる。後ろを、歩いて抜けるよ…。": ["They're all facing away. I'll walk past behind them…", "[ DEr 'OL 'feIsIN @'weI. aIL 'wOk 'p{st bI'haInd D@m… ]"],
  "気づかれた！もう走る！": ["They saw me! I'm running!", "[ DeI 'sO mi! aIm 'rVnIN! ]"],
  "時間がない、走る！": ["No time. Run!", "[ 'noU 'taIm. 'rVn! ]"],
  "障害物のあいだを抜けて…あと少し！": ["Through the barriers… almost there!", "[ Tru D@ 'bEri@rz… 'OLmoUst 'DEr! ]"],
  "撃たれなかった…。渡りきった！": ["They didn't shoot… I made it across!", "[ DeI 'dId@nt 'Sut… aI 'meId It @'krOs! ]"],
  "…待って。また、あの音。": ["…Wait. That sound again.", "[ … 'weIt. 'D{t 'saUnd @'gEn. ]"],
  "ふり返ったら…街に、また。": ["I look back… and the city, again.", "[ aI 'lUk 'b{k… @nd D@ 'sIti, @'gEn. ]"],
  "橋が…！いま渡ってきた橋が！": ["The bridge…! The bridge I just crossed!", "[ D@ 'brIdZ…! D@ 'brIdZ aI 'dZVst 'krOst! ]"],
  "…ひざから、力が抜けた。": ["…My knees gave out.", "[ … maI 'niz 'geIv 'aUt. ]"],
  "渡りきったのに…ぜんぜん、喜べないね。": ["I made it across… but I can't feel happy at all.", "[ aI 'meId It @'krOs… bVt aI 'k{nt 'fiL 'h{pi @t 'OL. ]"],
  "目がさめてから{min}。一度もかまれずに、橋を渡ったよ。": ["{min} after waking up. I crossed the bridge without one bite.", "{min}。[ '{ft@r 'weIkIN 'Vp. aI 'krOst D@ 'brIdZ wI'DaUt 'wVn 'baIt. ]"],
  "目がさめてから{min}。{n}かまれたけど、橋を渡ったよ。": ["{min} after waking up. I was bitten {n}, but I crossed the bridge.", "{min}。[ '{ft@r 'weIkIN 'Vp. aI w@z 'bIt@n ] {n}、[ bVt aI 'krOst D@ 'brIdZ. ]"],
  "あ…倒れた。まっ暗…。": ["Oh… I fell. It's all dark…", "[ 'oU… aI 'fEL. Its 'OL 'dArk… ]"],
  "目は開いたけど…色がちがう。体が、勝手に歩いてる。": ["My eyes opened… but the colors are different. My body is walking on its own.", "[ maI 'aIz 'oUp@nd… bVt D@ 'kVl@rz Ar 'dIfr@nt. maI 'bAdi Iz 'wOkIN An Its 'oUn. ]"],
  "銃声のほうへ、歩いていく…。もう、止められない。": ["Walking toward the gunfire… I can't stop it now.", "[ 'wOkIN 'tOrd D@ 'gVn%faI@r… aI 'k{nt 'stAp It 'naU. ]"],
  "「もう、あちら側だ」…。間に合わなかった。": ["You are one of them now… I was too late.", "[ ju Ar 'wVn @v D@m 'naU… aI w@z 'tu 'leIt. ]"],
  "橋の向こうまで、あと{m}だった…。": ["I was {m} from the other side…", "[ aI w@z ] {m} [ fr@m Di 'VD@r 'saId… ]"],
  "それじゃあ、そろそろ、おしまいにしようか。": ["Well then, let's wrap it up.", "[ 'wEL 'DEn, 'lEts 'r{p It 'Vp. ]"],
  "今日はここまで。長い時間、ありがとう。おやすみなさい。": ["That's all for today. Thank you for staying so long. Good night.", "[ D{ts 'OL fOr t@'deI. 'T{Nk ju fOr 'steIIN soU 'lON. gUd 'naIt. ]"],
  "それじゃあ、またね。今夜は、灯りをつけて寝てね。": ["See you next time. Sleep with the lights on tonight.", "[ 'si ju 'nEkst 'taIm. 'slip wID D@ 'laIts 'An t@'naIt. ]"],
  "どきどきしてきた。": ["My heart is starting to race.", "[ maI 'hArt Iz 'stArtIN t@ 'reIs. ]"],
  "灯りの一つ一つに、人がいるんだよね。": ["Every one of those lights is a person.", "[ 'Evri 'wVn @v 'DoUz 'laIts Iz @ 'p3s@n. ]"],
  "橋の灯りが、きれいにならんでる。": ["The bridge lights are in a pretty line.", "[ D@ 'brIdZ 'laIts Ar In @ 'prIti 'laIn. ]"],
  "川の上を、船が動いてる。": ["A boat is moving on the river.", "[ @ 'boUt Iz 'muvIN An D@ 'rIv@r. ]"],
  "ヘリの音、ずっと聞いてると落ち着くかも。": ["The helicopter sound is kind of calming.", "[ D@ 'hEl@%kApt@r 'saUnd Iz 'kaInd @v 'kAmIN. ]"],
  "看板がぎっしりの交差点、にぎやかだね。": ["That crossing full of signs looks lively.", "[ 'D{t 'krOsIN 'fUL @v 'saInz 'lUks 'laIvli. ]"],
  "暗いところ、また大きくなった…。": ["The dark part got bigger again…", "[ D@ 'dArk 'pArt 'gAt 'bIg@r @'gEn… ]"],
  "遠くで、サイレンが鳴ってる。": ["Sirens, far away.", "[ 'saIr@nz, 'fAr @'weI. ]"],
  "見てるだけって、もどかしいね。": ["It's hard to only watch.", "[ Its 'hArd t@ 'oUnli 'wAtS. ]"],
  "火が、あちこちに増えてる…。": ["More and more fires…", "[ 'mOr @nd 'mOr 'faI@rz… ]"],
  "灯りが、どんどん減っていく。": ["The lights keep going out.", "[ D@ 'laIts 'kip 'goUIN 'aUt. ]"],
  "あの下で、何が起きてるんだろう。": ["What is happening down there?", "[ 'wVt Iz 'h{p@nIN 'daUn 'DEr? ]"],
  "こわい…。でも、目がはなせない。": ["It's scary… but I can't look away.", "[ Its 'skEri… bVt aI 'k{nt 'lUk @'weI. ]"],
  "ああ…。": ["Oh…", "[ 'oU… ]"],
  "灯りの届くところしか、見えない。": ["I can only see where the light reaches.", "[ aI k@n 'oUnli 'si wEr D@ 'laIt 'ritSIz. ]"],
  "足音が、やけに大きく聞こえる…。": ["My footsteps sound so loud…", "[ maI 'fUt%stEps 'saUnd soU 'laUd… ]"],
  "遠くで銃声。まだ、だれか戦ってる。": ["Gunfire, far away. Someone is still fighting.", "[ 'gVn%faI@r, 'fAr @'weI. 'sVm%wVn Iz 'stIL 'faItIN. ]"],
  "窓が、みんな暗い…。": ["All the windows are dark…", "[ 'OL D@ 'wIndoUz Ar 'dArk… ]"],
  "立ち止まったら、だめな気がする。": ["I feel like I must not stop.", "[ aI 'fiL laIk aI 'mVst 'nAt 'stAp. ]"],
  "赤と青の灯りが、暗いほうへ集まっていく。": ["The red and blue lights are moving toward the dark.", "[ D@ 'rEd @nd 'blu 'laIts Ar 'muvIN 'tOrd D@ 'dArk. ]"],
  "無線の人たち、まだ落ち着いてるね。": ["The people on the radio are still calm.", "[ D@ 'pip@L An D@ 'reIdioU Ar 'stIL 'kAm. ]"],
  "カメラが、ずっと何かを探してる。": ["The camera keeps looking for something.", "[ D@ 'k{m@r@ 'kips 'lUkIN fOr 'sVmTIN. ]"],
  "…いやな感じがする。": ["…I have a bad feeling.", "[ … aI 'h{v @ 'b{d 'filIN. ]"],
  "ヘリの音だけが、ずっと同じ…。": ["Only the helicopter sounds the same…", "[ 'oUnli D@ 'hEl@%kApt@r 'saUndz D@ 'seIm… ]"],
  "火の色ばっかりになってきた。": ["It's almost all the color of fire now.", "[ Its 'OLmoUst 'OL D@ 'kVl@r @v 'faI@r 'naU. ]"],
  "無線の声が、ふるえてる…。": ["The voices on the radio are shaking…", "[ D@ 'vOIsIz An D@ 'reIdioU Ar 'SeIkIN… ]"],
  "あと少し…。": ["Almost there…", "[ 'OLmoUst 'DEr… ]"],
  "静かに、静かに…。": ["Quiet, quiet…", "[ 'kwaI@t, 'kwaI@t… ]"],
  "橋、長い…。": ["This bridge is long…", "[ 'DIs 'brIdZ Iz 'lON… ]"],
  "川の向こうが、明るい。": ["It's bright across the river.", "[ Its 'braIt @'krOs D@ 'rIv@r. ]"],
  "車のあいだを、抜けていくよ。": ["I'm going between the cars.", "[ aIm 'goUIN bI'twin D@ 'kArz. ]"],
  "…言葉が、出ないね。": ["…I have no words.", "[ … aI 'h{v 'noU 'w3dz. ]"],
  "…見てるしか、ないね。": ["…All I can do is watch.", "[ … 'OL aI k@n 'du Iz 'wAtS. ]"],
  "ふう…。すごいゲームだったね。": ["Phew… That was quite a game.", "[ 'fju… 'D{t w@z 'kwaIt @ 'geIm. ]"],
  "{name}さん、こんばんは。": ["{name}-san, good evening.", "{name}さん、[ gUd 'ivnIN. ]"],
  "{name}さん、ありがとう。": ["{name}-san, thank you.", "{name}さん、[ 'T{Nk ju. ]"],
  "{name}さん、ね。きれいだよね。": ["{name}-san, right? It's beautiful.", "{name}さん、[ 'raIt? Its 'bjut@f@L. ]"],
  "{name}さん、こわいこと言わないで…。": ["{name}-san, don't say scary things…", "{name}さん、[ 'doUnt 'seI 'skEri 'TINz… ]"],
  "{name}さん、がんばる。": ["{name}-san, I'll do my best.", "{name}さん、[ aIL 'du maI 'bEst. ]"],
  "{name}さん、報道ヘリのカメラで、夜の街を見てるの。十三分は、見るだけなんだって。": ["{name}-san, we watch the city from a news helicopter camera. For thirteen minutes, we only watch.", "{name}さん、[ wi 'wAtS D@ 'sIti fr@m @ 'nuz 'hEl@%kApt@r 'k{m@r@. fOr T3'tin 'mIn@ts, wi 'oUnli 'wAtS. ]"],
  "{name}さん、そうみたい。十万個くらいの点で、街ができてるんだって。": ["{name}-san, it seems so. The city is made of about a hundred thousand dots.", "{name}さん、[ It 'simz 'soU. D@ 'sIti Iz 'meId @v @'baUt @ 'hVndr@d 'TaUz@nd 'dAts. ]"],
  "{name}さん、無線で四千フィートって言ってた。千二百メートルくらいかな。": ["{name}-san, the radio said four thousand feet. About twelve hundred meters.", "{name}さん、[ D@ 'reIdioU 'sEd 'fOr 'TaUz@nd 'fit. @'baUt 'twElv 'hVndr@d 'mit@rz. ]"],
  "{name}さん、うん。無線は英語で、字幕が日本語。雰囲気あるよね。": ["{name}-san, yes. The radio is in English, with subtitles. It sets the mood.", "{name}さん、[ 'jEs. D@ 'reIdioU Iz In 'INglIS, wID 'sVb%taIt@Lz. It 'sEts D@ 'mud. ]"],
  "{name}さん、消すと、ほんとに何も見えないの。つけたまま行くね。": ["{name}-san, with the light off I really can't see. I'll keep it on.", "{name}さん、[ wID D@ 'laIt 'Of aI 'rili 'k{nt 'si. aIL 'kip It 'An. ]"],
  "{name}さん、向こう岸まで、あと{m}くらい。": ["{name}-san, about {m} to the other side.", "{name}さん、[ @'baUt ] {m} [ t@ Di 'VD@r 'saId. ]"],
  "{name}さん、わからない…。でも、ためしたくはないかな。": ["{name}-san, I don't know… and I don't want to find out.", "{name}さん、[ aI 'doUnt 'noU… @nd aI 'doUnt 'wAnt t@ 'faInd 'aUt. ]"],
  "{name}さん、わかる。何も起きなければ、ずっと見ていたいよね。": ["{name}-san, I know. If nothing happened, I could watch forever.", "{name}さん、[ aI 'noU. If 'nVTIN 'h{p@nd, aI kUd 'wAtS fOr'Ev@r. ]"],
  "{name}さん、ね。スタジオと無線で話しながら、撮るんだね。": ["{name}-san, right? They talk to the studio by radio while they shoot.", "{name}さん、[ 'raIt? DeI 'tOk t@ D@ 'studioU baI 'reIdioU waIL DeI 'Sut. ]"],
  "{name}さん、ないよ。高いところは、画面の中だけで十分かな。": ["{name}-san, never. High places are fine on a screen only.", "{name}さん、[ 'nEv@r. 'haI 'pleIsIz Ar 'faIn An @ 'skrin 'oUnli. ]"],
  "{name2}さん、だよね。": ["{name2}-san, right?", "{name2}さん、[ 'raIt? ]"],
  "{name}さん、ね。手を出せないぶん、じっと見ちゃう。": ["{name}-san, right? You can't do anything, so you just stare.", "{name}さん、[ 'raIt? ju 'k{nt 'du 'EniTIN, soU ju 'dZVst 'stEr. ]"],
  "{name}さん、ね。走ると、音で気づかれるみたい。": ["{name}-san, right? When I run, they hear me.", "{name}さん、[ 'raIt? wEn aI 'rVn, DeI 'hIr mi. ]"],
  "{name}さん、うん。でも、正面から見つかると、こわいよ。": ["{name}-san, yes. But it's scary when they see you from the front.", "{name}さん、[ 'jEs. bVt Its 'skEri wEn DeI 'si ju fr@m D@ 'frVnt. ]"],
  "{name}さん、さっきまで、あんなに灯りがあったのにね。": ["{name}-san, there were so many lights just a while ago.", "{name}さん、[ 'DEr w3 soU 'mEni 'laIts 'dZVst @ 'waIL @'goU. ]"],
  "{name}さん、ほんとに…。前半の、見てるだけの時間が、いちばんこわかった。": ["{name}-san, really… The first half, only watching, was the scariest.", "{name}さん、[ 'rili… D@ 'f3st 'h{f, 'oUnli 'wAtSIN, w@z D@ 'skEriIst. ]"],
  "{name}さん、ね。何もできないって、こんなにこわいんだね。": ["{name}-san, right? Not being able to do anything is this scary.", "{name}さん、[ 'raIt? 'nAt 'biIN 'eIb@L t@ 'du 'EniTIN Iz 'DIs 'skEri. ]"],
  "{name}さん、わからないまま…。それが、いちばん残るね。": ["{name}-san, we never find out… That stays with me the most.", "{name}さん、[ wi 'nEv@r 'faInd 'aUt… 'D{t 'steIz wID mi D@ 'moUst. ]"],
} });
