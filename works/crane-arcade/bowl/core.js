/* ================================================================
 * ゲームセンター 3階ボウリング — 物理の進め役（core.js）
 *  物理そのものは sim.js（横田さんの「ボウリングラボ」のシミュレーション部分を、そのまま写したもの）。
 *  ここは、店の画面とのやりとりだけを受け持つ。Worker の中でも、画面と同じ糸の中でも動く（post に渡し口を差す）。
 *  座標はラボと同じレーンの座標（原点 = ファウルライン中央・レーン面、x = 右、y = 上、z = ピンの方向）。
 *  画面へ送るもの:
 *    info  寸法（はじめに1回）
 *    f     動く物の位置（Float32Array。並びは下の pack を参照）
 *    sc    スコア表（変わったときだけ）
 *    res   投球の結果（自分のレーン）
 *    st    自分のレーンの状態（投げられるか・機械の状態）
 *    au    音のきっかけ（自分のレーン）
 *    pr    投球の予測の軌道
 * ================================================================ */
(function (root) {
'use strict';
const BL = root.BL, DB = BL.DB, P = DB.pinsetter, L = DB.lane;
const HANDS = { straight: [0, 0], hookS: [30, 25], hook: [45, 15], hookL: [60, 10] };
const SKILLS = { pro: [0.1, 0.3, 0.01, 0.02], league: [0.3, 0.6, 0.02, 0.04], casual: [0.8, 1.5, 0.04, 0.08] };
const MAT = { ball: 1, pin: 2, lane: 3, deck: 3, kick: 4, gutter: 5, cushion: 6, band: 6, sweep: 7, bumper: 4, table: 7 };
const NAMES = ['さくら', 'ゆうと', 'はると', 'みお', 'りく', 'あおい', 'そうた', 'ひなた', 'かいと', 'いちか', 'れん', 'めい', 'たくみ', 'ゆい', 'こうき', 'あかり', 'Ken', 'Mai', 'Sho', 'Rin', 'Dai', 'Nao', 'Yu', 'Emi'];
root.bowlCore = function (post) {
  let C = null, npc = [], pl = -1, paused = false, last = 0, tickN = 0, ni = 0;
  const seen = [], reseat = [], tmpOil = new BL.OilGrid(), qs = { x: 0, y: 0, z: 0, w: 1 };
  /* グリッパーの新ピンの姿勢（ラボの描画と同じ: swing 0 = 垂直 … 1 = 水平） */
  const swingQ = s => { const th = s * Math.PI / 2 * (P.storedHeadForward ? 1 : -1), h = -th / 2; qs.x = Math.sin(h); qs.y = 0; qs.z = 0; qs.w = Math.cos(h); return qs; };
  const stateCode = ls => ({ ready: 0, rolling: 1, machine: 2, stopped: 3 })[ls.state] || 0;
  /* レーン1本ぶんの、動く物の位置を並べる。[番号, 状態, ピンの数, 球あり, スイープ y, z, テーブル y, 振り, トング] [球 x y z qx qy qz qw] [ピン × 7] */
  function pack(i, out) {
    const ls = C.lanes[i], ps = ls.pinsetter, hcg = ls.pinShape.hCg, at = out.length; out.push(i, stateCode(ls), 0, ls.ball ? 1 : 0, ps.sweepPos.y, ps.sweepPos.z, ps.tableY, ps.holderSwing || 0, ps.tongsClosed ? 1 : 0);
    if (ls.ball) { const b = ls.ball; out.push(b.pos.x, b.pos.y, b.pos.z, b.q.x, b.q.y, b.q.z, b.q.w); } else out.push(0, -9, 0, 0, 0, 0, 1);
    let n = 0;
    for (const r of ps.pins) {
      if (r.body) { const b = r.body; if (!b.enabled || b.pos.y < -0.2) continue; out.push(b.pos.x, b.pos.y, b.pos.z, b.q.x, b.q.y, b.q.z, b.q.w); n++; }
      else if (r.state === 'held') {
        if (r.holdSpot !== undefined) { const sp = DB.pinSpots[r.holdSpot]; out.push(sp.x, ps.tableY - P.tongsBelowFrame - P.gripHeight + hcg, sp.z, 0, 0, 0, 1); n++; }
        else {
          const sp = DB.pinSpots[r.holder !== undefined ? r.holder : Math.max(0, ps.holders.indexOf(r))], q = swingQ(ps.holderSwing), d = P.gripHeight - hcg;
          const ax = BL.Q.rotate ? BL.Q.rotate(q, { x: 0, y: 1, z: 0 }) : { x: 0, y: 1 - 2 * q.x * q.x, z: 2 * q.x * q.w };
          out.push(sp.x - ax.x * d, ps.tableY + P.gripperPivotAboveFrame - ax.y * d, sp.z - ax.z * d, q.x, q.y, q.z, q.w); n++;
        }
      }
    }
    out[at + 2] = n;
  }
  function score(i) {
    const ls = C.lanes[i]; return { t: 'sc', lane: i, turn: ls.turn, game: ls.gameNumber, bw: ls.bowlers.map(b => ({ name: b.name, npc: !!b.npc, marks: b.game.marks(), scores: b.game.scores(), total: b.game.total(), cur: b.game.current, done: b.game.finished, last: b.games.length ? b.games[b.games.length - 1].total() : null })) };
  }
  function seatNpc(i) {
    const r = C.rng.next(), m = [], n = r < 0.3 ? 2 + C.rng.int(3) : 1 + C.rng.int(3);
    for (let k = 0; k < n; k++) m.push({ type: r < 0.25 ? (C.rng.next() < 0.4 ? 'kid' : 'casual') : r < 0.7 ? 'casual' : ['stroker', 'cranker', 'twohand'][C.rng.int(3)], name: NAMES[(ni++) % NAMES.length] });
    C.seatGroup(i, { members: m, games: 1 + C.rng.int(2) }); C.lanes[i].npcWait = C.rng.range(-12, 0); post(score(i));
  }
  function throwParams(p) {
    const hand = HANDS[p.style] || HANDS.hook, sk = SKILLS[p.skill] || SKILLS.league, sign = p.handed === 'L' ? -1 : 1;
    const ang = Math.atan2(DB.boardX(p.target) - DB.boardX(p.board), L.arrowsZ) * 180 / Math.PI * sign;
    return { board: p.board, angleDeg: ang, speed: p.speed, rpm: p.style === 'straight' ? Math.min(p.rpm, 60) : p.rpm, rotDeg: hand[0], tiltDeg: hand[1], loft: 0.35, hand: p.handed === 'L' ? 'L' : 'R', ball: DB.houseBalls[Math.max(0, Math.min(10, p.ball | 0))],
      sigTheta: sk[0], sigBoard: sk[1], cvSpeed: sk[2], cvRev: sk[3], bumper: !!p.bumper };
  }
  function playerState() { const ls = C.lanes[pl]; if (!ls) return; post({ t: 'st', lane: pl, state: ls.state, ps: ls.pinsetter.state, can: ls.canThrow(), ball: ls.pinsetter.ballNumber }); }
  function msg(m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'init') {
      C = new BL.Center({ lanes: m.n, seed: m.seed, playerLane: m.free[0], budgetMs: m.budget || 6, ledger: false, mechanicResponse: 15 });
      npc = m.npc.slice(); for (let i = 0; i < m.n; i++) { seen[i] = ''; reseat[i] = 0; }
      for (const i of npc) seatNpc(i);
      last = 0; paused = false;
      post({ t: 'info', n: m.n, pinsPer: P.pinsPerMachine, sweepH: P.sweepHeight, sweepT: P.sweepThickness, sweepW: L.kickbackSpacing - 0.02, tableHome: P.tableHomeY, zTable: L.foulToHeadPin + DB.pinRowSpacing * 1.5, kick: L.kickbackSpacing, spots: DB.pinSpots, R: DB.ball.radius, colors: DB.houseBalls.map(b => b.color), lbs: DB.houseBalls.map(b => b.lb) });
    } else if (!C) return;
    else if (m.t === 'seat') {
      const i = m.lane | 0, ls = C.lanes[i]; if (!ls || npc.indexOf(i) >= 0) return; pl = i; C.playerLane = i;
      ls.bowlers.length = 0; ls.turn = 0; ls.gameNumber = 1; ls.gamesToPlay = 999; ls.sessionDone = false; ls.closed = false; ls.addPlayer(String(m.name || 'あなた').slice(0, 12), DB.houseBalls[Math.max(0, Math.min(10, m.ball | 0))]);
      post(score(i)); playerState();
    } else if (m.t === 'unseat') { const ls = C.lanes[pl]; if (ls) { ls.bowlers.length = 0; ls.turn = 0; post(score(pl)); } pl = -1; }
    else if (m.t === 'newgame') { const ls = C.lanes[pl]; if (ls) { for (const b of ls.bowlers) { if (b.game.frames[0].rolls.length) b.games.push(b.game); b.game = new BL.Game(b.name); } ls.turn = 0; post(score(pl)); } }
    else if (m.t === 'throw') { const ls = C.lanes[pl]; if (!ls) return; const ok = ls.throwBall(throwParams(m.p), {}); post({ t: 'thr', ok }); playerState(); }
    else if (m.t === 'predict') {
      const ls = C.lanes[pl >= 0 ? pl : 0], p = throwParams(m.p); let r = null; try { r = BL.predictRun(p, ls.oil, tmpOil, ls.pinShape, null); } catch (e) { r = null; }
      if (!r) { post({ t: 'pr', id: m.id, path: [], entry: null, gutter: true }); return; }
      const path = [], st = Math.max(1, Math.floor(r.path.length / 70)); for (let k = 0; k < r.path.length; k += st) path.push(+r.path[k].x.toFixed(4), +r.path[k].z.toFixed(3));
      const e = r.path[r.path.length - 1]; if (e) path.push(+e.x.toFixed(4), +e.z.toFixed(3));
      post({ t: 'pr', id: m.id, path, entry: r.entry ? +r.entry.board.toFixed(2) : null, gutter: !!r.gutter });
    }
    else if (m.t === 'pause') paused = true;
    else if (m.t === 'resume') { paused = false; last = 0; }
    else if (m.t === 'bumper') { const ls = C.lanes[pl]; if (ls && ls.bowlers[0]) ls.bowlers[0].bumper = !!m.on; }
  }
  function tick(now) {
    if (!C || paused) return; now = now || Date.now(); let dt = last ? (now - last) / 1000 : 0.016; last = now; if (dt > 0.1) dt = 0.1; if (dt <= 0) return;
    C.step(dt); tickN++;
    for (let i = 0; i < C.lanes.length; i++) {
      const ls = C.lanes[i];
      if (ls.state === 'stopped' && (i === pl ? ls.time - (ls.stopAt || (ls.stopAt = ls.time)) > 2.5 : false)) { ls.mechanicFix(); ls.stopAt = 0; if (i === pl) post({ t: 'fix' }); }
      if (npc.indexOf(i) >= 0 && ls.sessionDone) { reseat[i] += dt; if (reseat[i] > 9) { reseat[i] = 0; seatNpc(i); } }
      if (ls.events.length) {
        let changed = false;
        for (const e of ls.events) {
          if (e.kind === 'result') { changed = true; if (i === pl) { const r = e.result; let dn = 0; for (let k = 0; k < 10; k++) if (!r.standing[k]) dn++; post({ t: 'res', lane: i, down: r.pinsDown, strike: r.strike, foul: r.foul, ball: r.ballNumber, standing: r.standing, left: 10 - dn, split: !!(BL.isSplit && BL.isSplit(r.standing) && r.ballNumber === 1), speed: r.speed, entry: r.entry ? +r.entry.board.toFixed(1) : null }); } }
          else if (e.kind === 'gameEnd') { changed = true; if (i === pl) post({ t: 'end', lane: i }); }
          else if (e.kind === 'stop' && i === pl) post({ t: 'stop', code: e.error && e.error.code });
        }
        ls.events.length = 0; if (changed) post(score(i));
      }
    }
    if (pl >= 0) {
      const ls = C.lanes[pl], key = ls.state + '|' + ls.pinsetter.state + '|' + ls.canThrow();
      if (key !== seen[pl]) { seen[pl] = key; playerState(); }
      const a = []; for (const e of ls.audioEvents) { if (a.length >= 96) break; if (e.kind === 'impact') a.push(MAT[e.a] || 0, MAT[e.b] || 0, +e.J.toFixed(3), +(-e.vn).toFixed(2), +(e.p ? e.p.z : 0).toFixed(2)); else if (e.kind === 'release') a.push(9, 0, 0, 0, 0); }
      ls.audioEvents.length = 0; if (a.length) post({ t: 'au', a });
    }
    for (let i = 0; i < C.lanes.length; i++) if (i !== pl) C.lanes[i].audioEvents.length = 0;
    // 動く物の位置: 自分のレーンは毎回、ほかは2回に1回
    const out = [];
    for (let i = 0; i < C.lanes.length; i++) if (i === pl || (tickN + i) % 2 === 0) pack(i, out);
    if (out.length) { const f = new Float32Array(out); post({ t: 'f', d: f }, [f.buffer]); }
  }
  return { msg, tick, get C() { return C; } };
};
})(typeof self !== 'undefined' ? self : this);
