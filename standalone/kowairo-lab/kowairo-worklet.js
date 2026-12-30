/* 声色ラボ 変換エンジン 0.1.0（依存なし・外部通信なし）
   マイクの声を、その場で別の声に写す。ブラウザの AudioWorklet・ScriptProcessor と、Node の試験で、同じこのファイルを使う。
   経路A：声を1周期ごとに切り出して並べ直す（高さ＝並べる間隔、共鳴＝粒の伸び縮み）
   経路B：入力から口の形（線形予測）だけを取り、作りものの声帯の波で鳴らし直す
   声帯の波と無線・こだまは、OtoStudio（otostudio.js の OtoSing と RADIO、otofx.js の echo）の式を、1標本ずつ進める形に書き直したもの */
(function (root) {
'use strict';
const TAU = 6.283185307179586;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

/* ---- 2次のフィルタ（係数は RBJ の式） ---- */
function bq() { return { b0: 1, b1: 0, b2: 0, a1: 0, a2: 0, z1: 0, z2: 0 }; }
function bqRun(f, x) {
  const y = f.b0 * x + f.z1;
  f.z1 = f.b1 * x - f.a1 * y + f.z2;
  f.z2 = f.b2 * x - f.a2 * y;
  return y;
}
function bqLP(f, fs, fc, q) {
  const w = TAU * Math.min(fc, fs * 0.45) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
  f.b0 = (1 - c) / 2 / a0; f.b1 = (1 - c) / a0; f.b2 = f.b0; f.a1 = -2 * c / a0; f.a2 = (1 - al) / a0;
}
function bqHP(f, fs, fc, q) {
  const w = TAU * fc / fs, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
  f.b0 = (1 + c) / 2 / a0; f.b1 = -(1 + c) / a0; f.b2 = f.b0; f.a1 = -2 * c / a0; f.a2 = (1 - al) / a0;
}
function bqBP(f, fs, fc, q) {
  const w = TAU * Math.min(fc, fs * 0.45) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
  f.b0 = al / a0; f.b1 = 0; f.b2 = -al / a0; f.a1 = -2 * c / a0; f.a2 = (1 - al) / a0;
}
function bqPeak(f, fs, fc, q, dB) {
  const A = Math.pow(10, dB / 40), w = TAU * Math.min(fc, fs * 0.45) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al / A;
  f.b0 = (1 + al * A) / a0; f.b1 = -2 * c / a0; f.b2 = (1 - al * A) / a0; f.a1 = -2 * c / a0; f.a2 = (1 - al / A) / a0;
}

/* ---- 線形予測：自己相関 → 反射係数 k[1..p]。返り値は残差のエネルギー ---- */
function levinson(r, p, k, a, tmp) {
  let E = r[0];
  for (let i = 0; i <= p; i++) { k[i] = 0; a[i] = 0; }
  a[0] = 1;
  if (!(E > 0)) return 0;
  for (let i = 1; i <= p; i++) {
    let acc = r[i];
    for (let j = 1; j < i; j++) acc += a[j] * r[i - j];
    let ki = -acc / E;
    if (ki > 0.9995) ki = 0.9995; else if (ki < -0.9995) ki = -0.9995;
    k[i] = ki;
    for (let j = 1; j < i; j++) tmp[j] = a[j] + ki * a[i - j];
    for (let j = 1; j < i; j++) a[j] = tmp[j];
    a[i] = ki;
    E *= 1 - ki * ki;
    if (!(E > 0)) { E = 0; break; }
  }
  return E;
}
/* 反射係数 → 予測係数 a[0..p]（a[0]=1） */
function stepUp(k, p, a, tmp) {
  a[0] = 1;
  for (let i = 1; i <= p; i++) {
    for (let j = 1; j < i; j++) tmp[j] = a[j] + k[i] * a[i - j];
    for (let j = 1; j < i; j++) a[j] = tmp[j];
    a[i] = k[i];
  }
}

const BREATH_B = 11;
/* 自分の声の高さを数える目盛りの下端（50Hz）。1オクターブを24に分け、5オクターブぶん */
const AUTO_LG0 = Math.log2(50);
const DEFAULTS = {
  bypass: 0,
  // 高さ：0 追従／1 平ら／2 音階に寄せる
  pitchMode: 0, srcF0: 0, tgtF0: 0, range: 1, shift: 0, smooth: 8,
  scaleMask: 4095, scaleKey: 0, snap: 1, glide: 40,
  // 共鳴
  alpha: 1, cs: 0.7,
  // 経路Aの音づくり
  tilt: 0, h1: 0, breath: 0, rough: 0, creak: 0, shake: 0, jit: 0,
  // 経路B（声帯の差し替え）
  swap: 0, whisper: 0,
  oq: 0.58, sk: 0.7, tiltHz: 3200, bBreath: 0.08, bAmp: 1, bRough: 0, ring: 0, ringHz: 3000,
  // 出口
  gate: -52, gain: 1,
  fx: 0, fxAmount: 0.5, fxSize: 1, fxTail: 1, fxFb: 0.62, fxDamp: 1300,
  latency: 1,
  wantForm: 0
};

class VCEngine {
  constructor(fs, params) {
    this.fs = fs;
    this.p = Object.assign({}, DEFAULTS);
    this.S = 32;
    this.seed = 0x2545F491;
    this._alloc();
    this.setParams(params || {});
    this._config();
  }
  rnd() {
    // 軽い乱数（xorshift32）。0〜1
    let s = this.seed;
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    this.seed = s;
    return (s >>> 0) / 4294967296;
  }
  _alloc() {
    const fs = this.fs;
    const RB = 1 << 15;
    this.RB = RB; this.mask = RB - 1;
    this.x = new Float32Array(RB);
    this.xl = new Float32Array(RB);
    this.en = new Float32Array(RB);
    this.ob = new Float32Array(RB);
    // 高さの検出用（約12kHz）
    this.Md = Math.max(1, Math.round(fs / 12000));
    this.fd = fs / this.Md;
    this.RBd = 1 << 13; this.maskD = this.RBd - 1;
    this.xd = new Float32Array(this.RBd);
    // 線形予測用（約22〜24kHz）
    this.Ma = Math.max(1, Math.round(fs / 22050));
    this.fa = fs / this.Ma;
    // 口の形の手がかり：入ってきた声を3つの帯に分けて、強さを見る（第1の共鳴が低いか高いか、高いほうに響きがあるか）
    this.lb0 = bq(); this.lb1 = bq(); this.lb2 = bq();
    bqBP(this.lb0, this.fa, 330, 1.1); bqBP(this.lb1, this.fa, 850, 1.2); bqBP(this.lb2, this.fa, 2500, 1.4);
    this.klip = 1 - Math.exp(-1 / (this.fa * 0.012));
    this.le0 = 0; this.le1 = 0; this.le2 = 0; this.lEnv = 0;
    this.RBa = 1 << 12; this.maskA = this.RBa - 1;
    this.xa = new Float32Array(this.RBa);
    this.P = Math.min(30, Math.round(this.fa / 1000) + 2);
    const P = this.P;
    this.NF = 32;
    this.fT = new Float64Array(this.NF);
    this.fG = new Float32Array(this.NF);
    this.fK = new Float32Array(this.NF * (P + 1));
    this.kc = new Float32Array(P + 1);
    this.bs = new Float64Array(P + 1);
    this.r = new Float64Array(P + 1);
    this.ka = new Float64Array(P + 1);
    this.aa = new Float64Array(P + 1);
    this.at = new Float64Array(P + 1);
    // 印（声の1周期ごとの位置）
    this.NM = 512;
    this.mPos = new Float64Array(this.NM);
    this.mT = new Float32Array(this.NM);
    this.mC = new Float32Array(this.NM);
    this.mF = new Float32Array(this.NM);
    // 粒の予定（出力の時間軸）
    this.NE = 256;
    this.eC = new Float64Array(this.NE);
    this.eN = new Float64Array(this.NE);
    this.eV = new Float32Array(this.NE);
    this.eFi = new Float32Array(this.NE);
    this.eFo = new Float32Array(this.NE);
    this.eG = new Float32Array(this.NE);
    // フィルタ
    this.lp1 = bq(); this.lp2 = bq();
    bqLP(this.lp1, fs, 1500, 0.5412); bqLP(this.lp2, fs, 1500, 1.3066);
    // 電源のうなり（50・60Hz）で高さを読みちがえないように、読むための波だけ 62Hz より下を切る
    this.hpA = bq(); bqHP(this.hpA, fs, 62, 0.707);
    this.al1 = bq(); this.al2 = bq();
    bqLP(this.al1, fs, 0.42 * this.fa, 0.5412); bqLP(this.al2, fs, 0.42 * this.fa, 1.3066);
    this.ringF = bq();
    this.Le = Math.max(8, Math.round(fs * 0.0015));
    this.kdc = 1 - Math.exp(-TAU * 30 / fs);
    this.ke = 1 - Math.exp(-1 / (fs * 0.01));
    // 仮想の標本 → 出力の標本への補間（8点、64相）
    const PH = 64;
    this.PH = PH;
    this.ik = new Float32Array((PH + 1) * 8);
    for (let ph = 0; ph <= PH; ph++) {
      const fr = ph / PH;
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        const d = 4 - fr - k;
        const sinc = Math.abs(d) < 1e-9 ? 1 : Math.sin(Math.PI * d) / (Math.PI * d);
        const w = Math.abs(d) >= 4 ? 0 : 0.42 + 0.5 * Math.cos(Math.PI * d / 4) + 0.08 * Math.cos(TAU * d / 4);
        const v = sinc * w;
        this.ik[ph * 8 + k] = v; sum += v;
      }
      for (let k = 0; k < 8; k++) this.ik[ph * 8 + k] /= sum;
    }
    this.hv = new Float32Array(8);
    this.lv = new Float32Array(4096);
    this.trace = new Float32Array(4 * 256);
    this.traceN = 0;
    this.form = new Float32Array(16);
    this.formN = 0;
    // こだま
    this.ech = null;
    this.radio = null;
  }
  /* 遅れの設定に合わせて、検出の窓などを決めなおす（音はいったん切れる） */
  _config() {
    const fs = this.fs, p = this.p;
    const mode = p.latency | 0;
    const f0min = mode <= 0 ? 100 : mode === 1 ? 70 : 60;
    const Dms = mode <= 0 ? 20 : mode === 1 ? 30 : 45;
    this.mode = mode;
    this.f0min = f0min; this.f0max = 620;
    this.Tmax = fs / f0min; this.Tmin = fs / this.f0max;
    this.D = Math.round(fs * Dms / 1000);
    this.Lu = fs * 0.0025;
    this.minLag = Math.max(4, Math.floor(this.fd / this.f0max));
    this.maxLag = Math.ceil(this.fd / f0min);
    this.detN = 2 * this.maxLag + 16;
    this.Hd = Math.max(8, Math.round(this.fd * 0.004));
    this.detBuf = new Float32Array(this.detN);
    this.detPre = new Float64Array(this.detN + 1);
    this.nsdf = new Float32Array(this.maxLag + 3);
    // 線形予測の窓：遅れが短いときは、窓も短くする
    const winMs = Math.min(25, Dms - 7);
    this.Na = Math.round(this.fa * winMs / 1000);
    this.Ha = Math.max(8, Math.round(this.fa * 0.005));
    this.win = new Float32Array(this.Na);
    let ws = 0;
    for (let i = 0; i < this.Na; i++) { const w = 0.54 - 0.46 * Math.cos(TAU * i / (this.Na - 1)); this.win[i] = w; ws += w * w; }
    this.winE = ws;
    this.wb = new Float32Array(this.Na);
    this.lagw = new Float64Array(this.P + 1);
    for (let i = 0; i <= this.P; i++) { const t = TAU * 60 * i / this.fa; this.lagw[i] = Math.exp(-0.5 * t * t); }
    this.reset();
  }
  reset() {
    this.x.fill(0); this.xl.fill(0); this.en.fill(0); this.ob.fill(0); this.xd.fill(0); this.xa.fill(0);
    this.W = 0; this.Wd = 0; this.Wa = 0; this.E = -this.D;
    this.cd = 0; this.ca = 0; this.es = 0; this.esN = 0;
    this.dc = 0; this.pre = 0; this.eF = 0; this.eL = 0;
    for (const f of [this.lp1, this.lp2, this.hpA, this.al1, this.al2, this.ringF]) { f.z1 = 0; f.z2 = 0; }
    this.detAt = 0; this.lpcAt = 0;
    this.det = { voiced: 0, T: 0, c: 0, rms: 0 };
    this.detF = 0; this.detStable = 0; this.detUnv = 0; this.detOct = 0;
    this.mN = 0; this.chain = 0; this.pend = 0; this.hold = 0; this.trackN = 0; this.endW = -1e12; this.endT = 0; this.nE = 0; this.lastPos = 0; this.lastT = 0; this.low = 0; this.prevLag = 0;
    this.eCount = 0; this.eCur = -1; this.inV = 0; this.prevC = -1;
    this.nextC = this.Lu;
    this.fN = 0;
    this.bs.fill(0); this.hv.fill(0);
    this.vt = 0; this.kcG = 0; this.kcAt = -1e9;
    this.venv = 0; this.dl = 0; this.eprev = 0; this.shB = 0;
    if (this.refR2) { this.r2 = this.refR2; this.r2inc = this.refInc; }
    this.sp = 0; this.rn = 0;
    this.cyc = 0; this.jw = 0; this.lf = 0; this.tune = 0;
    this.resetAuto(this.autoN > 0 ? Math.pow(2, this.autoLog) : 0);
    this.s1 = 0; this.s2 = 0; this.s3 = 0; this.ic1 = 0; this.ic2 = 0;
    this.gateG = 0; this.gateHold = 0; this.gateOpen = 0; this.gateExt = 0;
    this.limG = 1;
    this.lv.fill(0); this.sb = 0;
    this.inPk = 0; this.outPk = 0; this.traceAcc = 0; this.traceN = 0;
    this.curFi = 0; this.curFo = 0;
    this.txOn = 0; this.txT = 0; this.txEnd = -1;
    if (this.ech) this._echoInit(this.ech.sc);
    this.radio = null;
  }
  setParams(q) {
    const p = this.p;
    let re = false;
    for (const k in q) {
      if (!(k in DEFAULTS)) continue;
      const v = +q[k];
      if (!(v === v)) continue;
      if (k === 'latency' && (v | 0) !== (p.latency | 0)) re = true;
      p[k] = v;
    }
    if (re && this.W !== undefined) this._config();
    this._derive();
  }
  _derive() {
    const p = this.p, fs = this.fs;
    // 明るさの傾き：3つの棚を 300・1200・4800Hz に置き、600Hz の大きさをそろえる
    const g = Math.pow(10, clamp(p.tilt, -6, 6) * 2 / 20);
    this.shG = g - 1;
    this.shC1 = 1 - Math.exp(-TAU * 300 / fs); this.shC2 = 1 - Math.exp(-TAU * 1200 / fs); this.shC3 = 1 - Math.exp(-TAU * 4800 / fs);
    let n = 1;
    for (const fc of [300, 1200, 4800]) { const r = 600 / fc, re = 1 + (g - 1) * r * r / (1 + r * r), im = (g - 1) * r / (1 + r * r); n *= Math.sqrt(re * re + im * im); }
    this.shN = 1 / n;
    this.h1G = Math.pow(10, clamp(p.h1, -12, 9) / 20) - 1;
    this.alpha = clamp(p.alpha, 0.5, 2.2);
    this.alphaU = Math.pow(this.alpha, clamp(p.cs, 0, 1));
    this.sB = clamp(Math.max(p.swap, p.whisper), 0, 1);
    this.vstep = Math.min(1, this.fa * this.alpha / fs);
    this.fv = this.vstep * fs;
    this.kt = 1 - Math.exp(-TAU * clamp(p.tiltHz, 200, 12000) / this.fv);
    this.kr = 1 - Math.exp(-1 / (this.fv * 0.03));
    this.kshB = 1 - Math.exp(-TAU * 1500 / this.fv);
    this.kv = 1 - Math.exp(-1 / (fs * 0.004));
    this.gateLin = Math.pow(10, clamp(p.gate, -90, -10) / 20);
    bqPeak(this.ringF, fs, clamp(p.ringHz, 1500, 6000), 4, 10 * clamp(p.ring, 0, 1.5));
    this._calibSource();
    if (p.fx >= 2) {
      const sc = clamp(p.fxSize, 0.04, 1.6);
      if (!this.ech || Math.abs(this.ech.sc - sc) > 1e-3) this._echoInit(sc);
      this.ech.kd = 1 - Math.exp(-TAU * clamp(p.fxDamp, 300, 9000) / fs);
      this.ech.fb = clamp(p.fxFb, 0, 0.9); this.ech.tl = clamp(p.fxTail, 0, 6) * 0.16;
    }
  }
  get latencySamples() { return this.D; }
  /* 声帯の波の大きさ（高い側を持ち上げたあとの実効値）を、150Hz で数周期ぶん回して測っておく。
     はじめての声の出だしで、大きさの見積もりが育つのを待たなくてすむ */
  _calibSource() {
    const p = this.p, oq = p.oq, tp = oq * p.sk, tn = oq - tp, inc = 150 / this.fv, N = Math.round(6 / inc);
    let dl = 0, prev = 0, s = 0, n = 0, ph = 0;
    for (let i = 0; i < N; i++) {
      ph += inc; if (ph >= 1) ph -= 1;
      let d = 0;
      if (ph < tp) d = Math.sin(Math.PI * ph / tp) * tn / tp;
      else if (ph < oq) d = -Math.sin(Math.PI * (ph - tp) / (2 * tn));
      const td = (ph - oq) / inc;
      if (td >= 0 && td < 1) d -= (1 - td) * (1 - td) * 0.5; else if (td < 0 && td > -1) d += (td + 1) * (td + 1) * 0.5;
      dl += (d - dl) * this.kt;
      const pe = dl - 0.94 * prev;
      prev = dl;
      if (i >= N / 3) { s += pe * pe; n++; }
    }
    this.refR2 = Math.max(1e-9, s / n); this.refInc = inc;
    if (!(this.r2 > 0) || this.calibKey !== (this.calibKey = oq + '|' + p.sk + '|' + this.kt)) { this.r2 = this.refR2; this.r2inc = inc; }
  }

  /* ---- 高さの検出（正規化した差の関数。McLeod の方法） ---- */
  _detect() {
    const N = this.detN, b = this.detBuf, P = this.detPre, xd = this.xd, m = this.maskD, end = this.Wd;
    let e0 = 0;
    P[0] = 0;
    for (let i = 0; i < N; i++) { const v = xd[(end - N + i) & m]; b[i] = v; e0 += v * v; P[i + 1] = e0; }
    const d = this.det;
    d.rms = Math.sqrt(e0 / N);
    // 摩擦音（さ行・は行など）は、1.5kHz より下にほとんど力がない。声とまちがえないように、ここで落とす
    if (d.rms < this.gateLin * 0.25 || d.rms < 1e-6 || this.eL < 0.07 * this.eF) { d.voiced = 0; d.c = 0; this.detF = 0; this.detStable = 0; return; }
    const hi = this.maxLag + 1, ns = this.nsdf;
    for (let tau = 1; tau <= hi; tau++) {
      let acc = 0;
      const L = N - tau;
      for (let j = 0; j < L; j++) acc += b[j] * b[j + tau];
      const mm = P[L] + P[N] - P[tau];
      ns[tau] = 2 * acc / (mm + 1e-12);
    }
    ns[0] = 1;
    // はじめの山（遅れ0のまわり）を抜けてから、正の山ごとの頂きを集める
    let t = 1;
    while (t <= hi && ns[t] > 0) t++;
    let best = 0, bestT = 0, firstT = 0;
    const cand = this._cand || (this._cand = []);
    cand.length = 0;
    while (t <= hi) {
      while (t <= hi && ns[t] <= 0) t++;
      let pk = 0, pt = 0;
      while (t <= hi && ns[t] > 0) { if (ns[t] > pk) { pk = ns[t]; pt = t; } t++; }
      if (pt >= this.minLag && pt <= this.maxLag && pt > 1 && pt < hi && ns[pt] >= ns[pt - 1] && ns[pt] >= ns[pt + 1]) {
        cand.push(pt);
        if (pk > best) { best = pk; bestT = pt; }
      }
    }
    if (!bestT) { d.voiced = 0; d.c = 0; this.detF = 0; this.detStable = 0; return; }
    // いちばん高い山と、ほぼ同じ高さ（差 0.025 以内）の山のうち、遅れのいちばん短いものを周期とする。
    // 周期のある音は、倍の遅れでも同じだけ似るので、短いほうが本当の周期。第2倍音の強い声では、半分の遅れの山は一段低くなるので選ばれない
    firstT = bestT;
    for (const c of cand) if (ns[c] >= best - 0.025) { firstT = c; break; }
    const y0 = ns[firstT - 1], y1 = ns[firstT], y2 = ns[firstT + 1], den = y0 - 2 * y1 + y2;
    const off = Math.abs(den) > 1e-12 ? clamp(0.5 * (y0 - y2) / den, -0.5, 0.5) : 0;
    const lag = firstT + off;
    let c = y1 - 0.25 * (y0 - y2) * off;
    // 周期のある音なら、倍の遅れでも似ている。狭い帯域の雑音は、そこで似なくなる
    const l2 = Math.round(2 * lag), l3 = Math.round(3 * lag);
    d.h2 = 1; d.h3 = 1;
    if (l2 + 1 <= hi) { const v2 = Math.max(ns[l2 - 1], ns[l2], ns[l2 + 1]); d.h2 = v2 / (c + 1e-9); if (v2 < 0.5 * c) c = 0; }
    if (l3 + 1 <= hi && c > 0) d.h3 = Math.max(ns[l3 - 1], ns[l3], ns[l3 + 1]) / c;
    d.c = c;
    const thr = d.voiced ? 0.42 : 0.55;
    if (c >= thr) {
      const T = lag * this.Md;
      this.detStable = d.voiced && Math.abs(T / d.T - 1) < 0.08 ? this.detStable + 1 : 1;
      d.voiced = 1; d.T = T; this.detF = this.fd / lag;
    } else { d.voiced = 0; this.detF = 0; this.detStable = 0; }
  }

  /* ---- 印をたどる：ひとつ前の周期といちばん似ている場所を、次の印にする ---- */
  _ncc(pos, T, dir, Tref) {
    // dir=+1 先へ／-1 手前へ。返り値は this.nL（遅れ。標本）と this.nC（似かた 0〜1）
    const Md = this.Md, xd = this.xd, m = this.maskD;
    const ad = Math.round(pos / Md), h = Math.max(4, Math.round(T / (2 * Md)));
    const l0 = Math.max(2, Math.floor((dir > 0 ? 0.85 : 0.8) * T / Md)), l1 = Math.ceil((dir > 0 ? 1.18 : 1.25) * T / Md);
    let ea = 0;
    for (let j = -h; j <= h; j++) { const v = xd[(ad + j) & m]; ea += v * v; }
    let bc = -2, bl = 0, bw = -2;
    const cv = this._cv || (this._cv = new Float32Array(1024));
    const tc = T / Md, td = Tref > 0 ? Tref / Md : 0;
    for (let l = l0; l <= l1; l++) {
      let ab = 0, eb = 0;
      const o = dir * l;
      for (let j = -h; j <= h; j++) { const u = xd[(ad + j) & m], v = xd[(ad + j + o) & m]; ab += u * v; eb += v * v; }
      const c = ab / Math.sqrt(ea * eb + 1e-18);
      cv[l - l0] = c;
      // 前の周期に近い遅れを、わずかにひいきする
      let w = c - 0.25 * Math.abs(l - tc) / tc;
      if (td) { const dv = Math.abs(l - td) / td; w -= dv > 0.15 ? 1 : dv; }
      if (w > bw) { bw = w; bc = c; bl = l; }
    }
    let off = 0;
    if (bl > l0 && bl < l1) {
      const y0 = cv[bl - 1 - l0], y1 = cv[bl - l0], y2 = cv[bl + 1 - l0], den = y0 - 2 * y1 + y2;
      if (Math.abs(den) > 1e-12) off = clamp(0.5 * (y0 - y2) / den, -0.5, 0.5);
    }
    let lag = (bl + off) * Md;
    if (Md > 1 && bc > 0.3) {
      // 間引く前の波で、前後 Md 標本ぶんを調べなおす
      const xl = this.xl, mk = this.mask, p0 = Math.round(pos), hh = Math.max(8, Math.round(T * 0.5)), st = hh > 160 ? 2 : 1, L0 = Math.round(lag);
      let e1 = 0;
      for (let j = -hh; j <= hh; j += st) { const v = xl[(p0 + j) & mk]; e1 += v * v; }
      const R = Md + 1, cc = this._cf || (this._cf = new Float32Array(2 * 8 + 3));
      let fb = -2, fl = 0;
      for (let q = -R; q <= R; q++) {
        const o = dir * (L0 + q);
        let ab = 0, eb = 0;
        for (let j = -hh; j <= hh; j += st) { const u = xl[(p0 + j) & mk], v = xl[(p0 + j + o) & mk]; ab += u * v; eb += v * v; }
        const c = ab / Math.sqrt(e1 * eb + 1e-18);
        cc[q + R] = c;
        if (c > fb) { fb = c; fl = q; }
      }
      let fo = 0;
      if (fl > -R && fl < R) { const y0 = cc[fl - 1 + R], y1 = cc[fl + R], y2 = cc[fl + 1 + R], den = y0 - 2 * y1 + y2; if (Math.abs(den) > 1e-12) fo = clamp(0.5 * (y0 - y2) / den, -0.5, 0.5); }
      lag = L0 + fl + fo; bc = fb;
    }
    this.nL = lag; this.nC = bc; this.nE = ea / (2 * h + 1);
  }
  _pushMark(pos, T, c) {
    const i = this.mN & (this.NM - 1);
    this.mPos[i] = pos; this.mT[i] = T; this.mC[i] = c;
    const f = this.fs / T;
    // 高さは、直前の周期とならして使う
    this.mF[i] = this.prevLag > 0 && Math.abs(this.prevLag / T - 1) < 0.2 ? this.fs / (0.5 * (T + this.prevLag)) : f;
    this.prevLag = T;
    this.mN++;
    // 自分の声の高さ（自動）：高さごとに「声のあった時間」を数え、古いぶんは忘れながら、その中央値をとる。
    // 読みちがいや、ほかの音がまじっても引きずられにくく、ずれた見当からも数秒で戻る
    const H = this.autoH, w = T / this.fs, dk = 1 - w / 4;
    for (let k = 0; k < 120; k++) H[k] *= dk;
    let b = Math.round((Math.log2(this.mF[i]) - AUTO_LG0) * 24);
    b = b < 0 ? 0 : b > 119 ? 119 : b;
    H[b] += w; this.autoW = this.autoW * dk + w;
    // 手がかりとして置いた値（前に使ったときの高さ）は、本物の声が入ったぶんだけ取りのぞく
    if (this.autoPw > 0) {
      const pb = this.autoPb, d = Math.min(H[pb], this.autoPw, 2 * w);
      H[pb] -= d; this.autoW -= d; this.autoPw -= d;
      // 手がかりがなくなったら、そこからは本物の声だけの中央値に、いちど合わせなおす
      if (d <= 0 || this.autoPw <= 1e-6) { this.autoPw = 0; this.autoSnap = 1; }
    }
    if (this.autoN < 12 || (this.mN & 3) === 0) {
      const half = this.autoW * 0.5;
      let acc = 0, k = 0;
      for (; k < 119; k++) { if (acc + H[k] >= half) break; acc += H[k]; }
      const med = AUTO_LG0 + (k - 0.5 + (H[k] > 0 ? (half - acc) / H[k] : 0.5)) / 24;
      // 数がたまるまでは中央値そのもの。そのあとは、なめらかに寄せる（大きく離れているときは、速く）
      const dl = med - this.autoLog;
      if (this.autoN < 12 || this.autoW < 0.25 || this.autoSnap) { this.autoLog = med; this.autoSnap = 0; } else this.autoLog += dl * (dl > 0.2 || dl < -0.2 ? 0.18 : 0.06);
    }
    this.autoN++;
  }
  /* 自分の声の高さの見当を、やり直す。f0 を渡すと、それを軽い手がかりとして始める（前に使ったときの値など） */
  resetAuto(f0) {
    if (!this.autoH) this.autoH = new Float32Array(120);
    this.autoH.fill(0); this.autoW = 0; this.autoN = 0; this.autoLog = 0; this.autoPw = 0; this.autoPb = 0; this.autoSnap = 0;
    if (f0 > 30 && f0 < 1600) {
      let b = Math.round((Math.log2(f0) - AUTO_LG0) * 24);
      b = b < 0 ? 0 : b > 119 ? 119 : b;
      this.autoH[b] = 0.3; this.autoW = 0.3; this.autoLog = Math.log2(f0); this.autoN = 12; this.autoPw = 0.3; this.autoPb = b;
    }
  }
  _argmaxEn(a, b) {
    const en = this.en, m = this.mask;
    let bi = a, bv = -1;
    for (let n = a; n <= b; n++) { const v = en[n & m]; if (v > bv) { bv = v; bi = n; } }
    this.amV = bv;
    return bi;
  }
  _seed(T) {
    const W = this.W, Le = this.Le;
    T = clamp(T, this.Tmin, this.Tmax);
    const end = W - 2, start = Math.max(end - Math.ceil(T * 1.1), W - this.RB + 8);
    const pk = this._argmaxEn(start, end);
    const e0 = this.amV;
    let pos = pk - Le * 0.5;
    if (2 * T <= this.Tmax * 1.05 && pos - 5 * T > W - this.RBd * this.Md + 64) {
      this._ncc(pos - 0.5 * T, T, -1);
      const c1 = this.nC;
      this._ncc(pos - T, 2 * T, -1);
      if (this.nC > c1 + 0.05) { T = clamp(this.nL, this.Tmin, this.Tmax); const p2 = this._argmaxEn(Math.max(end - Math.ceil(T * 1.1), W - this.RB + 8), end); pos = p2 - Le * 0.5; }
    }
    const oldest = this.mN > 0 ? this.mPos[(this.mN - 1) & (this.NM - 1)] : -1e18;
    if (pos <= oldest + 0.5 * T) return;
    // 手前へさかのぼって、まだ出していない時刻の印も作る
    const bp = this._bp || (this._bp = new Float64Array(24));
    let n = 0, p = pos, t = T;
    const floor = Math.max(this.E - t, oldest + 0.6 * t, W - this.RB * 0.5);
    while (n < 7) {
      if (p - 1.25 * t - 0.5 * t - 2 * this.Md < W - this.RBd * this.Md + 64) break;
      this._ncc(p, t, -1);
      if (this.nC < 0.5) break;
      const q = p - this.nL;
      if (q < floor) break;
      if (this.en[Math.round(q + Le * 0.5) & this.mask] < 0.03 * e0) break;
      bp[n * 3] = q; bp[n * 3 + 1] = this.nL; bp[n * 3 + 2] = this.nC;
      p = q; t = clamp(this.nL, this.Tmin, this.Tmax); n++;
    }
    this.prevLag = 0;
    for (let i = n - 1; i >= 0; i--) this._pushMark(bp[i * 3], bp[i * 3 + 1], bp[i * 3 + 2]);
    this._pushMark(pos, n > 0 ? bp[1] : T, 1);
    this.chain = 1; this.lastPos = pos; this.lastT = T; this.low = 0; this.detUnv = 0; this.detOct = 0; this.trackN = 0;
  }
  _track() {
    const W = this.W, d = this.det;
    if (!this.chain) {
      if (!d.voiced) this.hold = 0;
      const up = W - this.endW < 0.08 * this.fs && this.endT > 0 && d.T < 0.62 * this.endT;
      if (d.voiced && W >= this.hold && (up ? this.detStable >= 8 && d.c >= 0.9 : d.c >= 0.85 || (this.detStable >= 3 && d.c >= 0.75))) this._seed(d.T);
      if (!this.chain) return;
    }
    for (let g = 0; g < 64; g++) {
      const pos = this.lastPos, T = this.lastT;
      if (pos + 1.75 * T + 3 * this.Md > W) break;
      const eprev = this.nE;
      this._ncc(pos, T, 1, d.voiced && d.c > 0.7 && this.detStable >= 2 ? d.T : 0);
      const quiet = Math.sqrt(this.nE) < this.gateLin * 0.2 || this.eL < 0.04 * this.eF || (this.trackN > 2 && this.nE < 0.16 * eprev);
      this.trackN++;
      if (this.nC < 0.35 || quiet) {
        this.low++;
        if (this.low >= 2 || this.nC < 0.12 || quiet) { this.chain = 0; this.pend = 0; this.hold = W + 0.8 * this.detN * this.Md; this.endW = W; this.endT = T; break; }
      } else {
        // 前の周期が怪しかったが、続きがあった：取っておいた印を、いま足す
        if (this.pend) { this._pushMark(this.pendPos, this.pendT, this.pendC); this.pend = 0; }
        this.low = 0;
      }
      let np = pos + this.nL;
      // エネルギーの山へ、少しだけ引き寄せる（印が波の同じ場所に居つづけるように）
      const w = Math.max(2, Math.round(0.1 * T)), c0 = Math.round(np + this.Le * 0.5);
      if (c0 + w < W) { const pk = this._argmaxEn(c0 - w, c0 + w); np += 0.08 * (pk - c0); }
      const Tn = clamp(this.nL, this.Tmin, this.Tmax);
      if (this.low) { this.pend = 1; this.pendPos = np; this.pendT = Tn; this.pendC = this.nC; }
      else this._pushMark(np, Tn, this.nC);
      this.lastPos = np; this.lastT = Tn;
    }
    if (!this.chain) return;
    // 検出器（少し遅れて届く）と、くいちがっていないかを見る
    if (!d.voiced) { if (++this.detUnv >= 6 && this.mC[(this.mN - 1) & (this.NM - 1)] < 0.6) { this.chain = 0; this.pend = 0; } }
    else {
      this.detUnv = 0;
      const r = Math.abs(Math.log2(this.lastT / d.T));
      if (r > 0.42 && d.c > 0.8) {
        // 上のオクターブへは、よほど続かないかぎり移らない（声の消えぎわに、第2倍音だけが残ることがある）
        const need = d.T < this.lastT ? 8 : 3;
        if (++this.detOct >= need && this.detStable >= need && (d.T > this.lastT || d.c >= 0.9)) { this.chain = 0; this.pend = 0; this._seed(d.T); }
      } else this.detOct = 0;
    }
  }

  /* ---- 高さの写し方 ---- */
  _mapF0(fin, c) {
    const p = this.p;
    const Fs = p.srcF0 > 0 ? p.srcF0 : (this.autoN > 0 ? Math.pow(2, this.autoLog) : fin);
    const Ft = p.tgtF0 > 0 ? p.tgtF0 : Fs;
    const st = 12 * Math.log2(fin / Fs);
    let o = (p.pitchMode === 1 ? 0 : st * p.range) + p.shift;
    let lf = Math.log2(Ft) + o / 12;
    if (p.pitchMode === 2) {
      // いちばん近い、使ってよい音へ寄せる
      const midi = 69 + 12 * (lf - Math.log2(440));
      let bd = 99, bn = midi;
      const base = Math.round(midi);
      for (let k = -6; k <= 6; k++) {
        const nn = base + k, pc = (((nn - p.scaleKey) % 12) + 12) % 12;
        if (!((p.scaleMask >> pc) & 1)) continue;
        const dd = Math.abs(nn - midi);
        if (dd < bd) { bd = dd; bn = nn; }
      }
      const want = (bn - midi) * clamp(p.snap, 0, 1);
      const kg = p.glide > 0 ? 1 - Math.exp(-(this.fs / Math.pow(2, lf)) / (this.fs * p.glide * 0.001)) : 1;
      this.tune += (want - this.tune) * kg;
      lf += this.tune / 12;
    }
    // なめらかに
    if (this.lf === 0 || p.smooth <= 0) this.lf = lf;
    else { const per = 1 / Math.pow(2, lf); this.lf += (lf - this.lf) * (1 - Math.exp(-per / (p.smooth * 0.001))); }
    let f = Math.pow(2, this.lf);
    if (p.shake > 0) f *= 1 + 0.045 * p.shake * Math.sin(TAU * 7.32 * c / this.fs);
    if (p.jit > 0) { this.jw += ((this.rnd() - 0.5) - this.jw) * 0.5; f *= 1 + p.jit * 1.4 * this.jw; }
    return clamp(f, 40, 1400);
  }

  /* ---- 粒を並べる ---- */
  _findMark(c) {
    const W = this.W, M = this.NM - 1;
    const lo = Math.max(0, this.mN - 48);
    for (let id = this.mN - 1; id >= lo; id--) {
      const i = id & M, pos = this.mPos[i], T = this.mT[i];
      if (pos + T + 3 > W) continue;
      if (pos > c + 0.5 * T) continue;
      if (c - pos > (id === this.mN - 1 && !this.chain ? 0.55 : 1.15) * T) return -1;
      return i;
    }
    return -1;
  }
  _pushEv(c, next, v, fi, fo, g) {
    const i = this.eCount & (this.NE - 1);
    this.eC[i] = c; this.eN[i] = next; this.eV[i] = v; this.eFi[i] = fi; this.eFo[i] = fo; this.eG[i] = g;
    this.eCount++;
  }
  _schedule() {
    const p = this.p, limit = this.W - this.D, x = this.x, ob = this.ob, m = this.mask, E = this.E;
    for (let guard = 0; guard < 96; guard++) {
      let c = this.nextC;
      const mi = this._findMark(c);
      if (mi >= 0) {
        const T = this.mT[mi], pos = this.mPos[mi], a = this.alpha;
        // 声の出はじめは、粒のまん中を印に合わせる（出だしの時刻と高さがずれない）
        if (!this.inV && pos > c) c = pos;
        this.inV = 1;
        const Lo = Math.max(8, Math.min(T / a, this.D - T - this.S - 3));
        if (c - Lo >= limit) break;
        let fin = this.mF[mi];
        const nid = (mi + 1) & (this.NM - 1);
        if (((this.mN - 1) & (this.NM - 1)) !== mi && this.mPos[nid] > pos && this.mPos[nid] - pos < 1.3 * T) fin = this.fs / (0.5 * (T + this.mT[nid]));
        let fo = this._mapF0(fin, c);
        let Tout = this.fs / fo, ga = 1;
        if (p.rough > 0 || p.creak > 0) {
          this.cyc ^= 1;
          if (this.rnd() < 0.055) this.cyc ^= 1;
          const sg = this.cyc ? 1 : -1, r1 = this.rnd() - 0.5, r2 = this.rnd() - 0.5;
          Tout *= 1 + p.rough * (0.045 * sg + 0.05 * r1) + p.creak * (0.28 * sg + 0.25 * r1);
          ga = Math.max(0.1, 1 + p.rough * (0.42 * sg + 0.3 * r2) + p.creak * (0.35 * sg + 0.3 * r2));
        }
        const beta = T / Tout;
        // 1秒あたりの力をそろえる（粒が増える・縮むぶんを打ち消す）
        const g = ga * Math.sqrt(clamp(a / beta, 0.2, 5));
        let next = c + Tout, Ll = Lo, Lr = Lo;
        // 高さを変えないときは、粒を印に重ねて、印の間隔のまま並べる。共鳴も変えないなら、窓を前後の粒までの長さにして、元の波形に戻す
        if (Math.abs(beta - 1) < 0.02 && ga === 1) {
          if (((this.mN - 1) & (this.NM - 1)) !== mi && this.mPos[nid] > pos && this.mPos[nid] - pos < 1.3 * T) {
            next = this.mPos[nid];
            if (a === 1 && Math.abs(c - pos) < 1 && next - c <= this.D - T - this.S - 3) { Lr = next - c; if (this.prevC > 0 && c - this.prevC < 1.3 * T) Ll = c - this.prevC; }
          } else next = pos + Tout;
          // 印が粒より手前にあるときは、戻らずに1周期ぶん進む（次の粒で印に乗る）
          if (next < c + 0.5 * Tout) next = c + Tout;
        }
        const k0 = Math.max(Math.ceil(c - Ll), E), k1 = Math.floor(c + Lr), iwl = Math.PI / Ll, iwr = Math.PI / Lr;
        for (let k = k0; k <= k1; k++) {
          const u = k - c, sp = pos + a * u, i0 = Math.floor(sp), t = sp - i0;
          const s0 = x[(i0 - 1) & m], s1 = x[i0 & m], s2 = x[(i0 + 1) & m], s3 = x[(i0 + 2) & m];
          const v = s1 + 0.5 * t * (s2 - s0 + t * (2 * s0 - 5 * s1 + 4 * s2 - s3 + t * (3 * (s1 - s2) + s3 - s0)));
          ob[k & m] += g * (0.5 + 0.5 * Math.cos((u < 0 ? iwl : iwr) * u)) * v;
        }
        this.prevC = Lr === next - c ? c : -1;
        this._pushEv(c, next, 1, fin, this.fs / Tout, ga);
        this.nextC = next;
      } else {
        const Lo = this.Lu, a = this.alphaU;
        if (c - Lo >= limit) break;
        const j = a === 1 ? 0 : (this.rnd() - 0.5) * Math.min(1, Math.abs(a - 1) * 4) * Lo * 0.6;
        const pos = c + j;
        const k0 = Math.max(Math.ceil(c - Lo), E), k1 = Math.floor(c + Lo), iw = Math.PI / Lo;
        for (let k = k0; k <= k1; k++) {
          const u = k - c, sp = pos + a * u, i0 = Math.floor(sp), t = sp - i0;
          const s0 = x[(i0 - 1) & m], s1 = x[i0 & m], s2 = x[(i0 + 1) & m], s3 = x[(i0 + 2) & m];
          const v = s1 + 0.5 * t * (s2 - s0 + t * (2 * s0 - 5 * s1 + 4 * s2 - s3 + t * (3 * (s1 - s2) + s3 - s0)));
          ob[k & m] += (0.5 + 0.5 * Math.cos(iw * u)) * v;
        }
        this._pushEv(c, c + Lo, 0, 0, 0, 1);
        this.nextC = c + Lo;
        this.lf = 0; this.inV = 0; this.prevC = -1;
      }
    }
  }

  /* ---- 線形予測の1コマ ---- */
  _lpc() {
    const N = this.Na, P = this.P, xa = this.xa, m = this.maskA, end = this.Wa, wb = this.wb, win = this.win, r = this.r;
    for (let i = 0; i < N; i++) wb[i] = xa[(end - N + i) & m] * win[i];
    for (let l = 0; l <= P; l++) { let acc = 0; for (let i = l; i < N; i++) acc += wb[i] * wb[i - l]; r[l] = acc * this.lagw[l]; }
    const r0 = r[0];
    r[0] = r0 * 1.0001 + 1e-12;
    const Ee = levinson(r, P, this.ka, this.aa, this.at);
    const fi = this.fN % this.NF, o = fi * (P + 1);
    for (let i = 0; i <= P; i++) this.fK[o + i] = this.ka[i];
    this.fG[fi] = Math.sqrt(Math.max(0, Ee) / this.winE);
    this.fT[fi] = (end - N * 0.5) * this.Ma;
    this.fN++;
    if (this.p.wantForm && this.venv > 0.6) this._formants();
  }
  /* 共鳴の山を探す（自分の声の大きさを測るとき用）。form に [Hz, 鋭さ] を並べる */
  _formants() {
    const P = this.P, a = this.aa, G = 96, fmax = 5600;
    const sp = this._sp || (this._sp = new Float32Array(G));
    for (let g = 0; g < G; g++) {
      const w = TAU * (fmax * (g + 0.5) / G) / this.fa;
      let re = 1, im = 0;
      for (let i = 1; i <= P; i++) { re += a[i] * Math.cos(w * i); im -= a[i] * Math.sin(w * i); }
      sp[g] = -Math.log(re * re + im * im + 1e-20);
    }
    let n = 0;
    for (let g = 1; g < G - 1 && n < 7; g++) {
      if (sp[g] > sp[g - 1] && sp[g] >= sp[g + 1]) {
        const den = sp[g - 1] - 2 * sp[g] + sp[g + 1];
        const off = Math.abs(den) > 1e-9 ? clamp(0.5 * (sp[g - 1] - sp[g + 1]) / den, -0.5, 0.5) : 0;
        this.form[n * 2] = fmax * (g + 0.5 + off) / G;
        this.form[n * 2 + 1] = -den;
        n++;
      }
    }
    this.formN = n;
    this.formAt = this.W;
  }

  /* ---- 声帯の波を1つ作って、口の形に通す（仮想の標本1つぶん） ---- */
  _virtual(t, ei) {
    const p = this.p, P = this.P;
    // 口の形：コマのあいだを、なめらかにつなぐ
    if (t - this.kcAt >= 24 || t < this.kcAt) {
      this.kcAt = t;
      const NF = this.NF, n = this.fN;
      if (n > 0) {
        let b = n - 1;
        while (b > 0 && b > n - NF + 1 && this.fT[(b - 1) % NF] >= t) b--;
        const ib = b % NF, tb = this.fT[ib];
        let ia = ib, u = 1;
        if (b > 0 && b > n - NF + 1 && tb > t) { ia = (b - 1) % NF; const ta = this.fT[ia]; u = clamp((t - ta) / (tb - ta || 1), 0, 1); }
        const oa = ia * (P + 1), obx = ib * (P + 1), kc = this.kc, fK = this.fK;
        for (let i = 1; i <= P; i++) kc[i] = fK[oa + i] + (fK[obx + i] - fK[oa + i]) * u;
        this.kcG = this.fG[ia] + (this.fG[ib] - this.fG[ia]) * u;
      }
    }
    // 声帯の波：ゆっくり開いて、すばやく閉じる。閉じる瞬間を、粒のまん中に合わせる
    let d = 0, gl = 0, ga = 1, inc = this.r2inc;
    const oq = p.oq, tp = oq * p.sk, tn = oq - tp;
    if (ei >= 0) {
      const c = this.eC[ei], nx = this.eN[ei], per = nx - c;
      let ph = oq + (t - c) / per;
      ph -= Math.floor(ph);
      inc = 1 / (per * this.vstep);
      ga = this.eG[ei];
      if (ph < tp) { const a = Math.PI * ph / tp; d = Math.sin(a) * tn / tp; gl = 0.5 - 0.5 * Math.cos(a); }
      else if (ph < oq) { const a = Math.PI * (ph - tp) / (2 * tn); d = -Math.sin(a); gl = Math.cos(a); }
      const td = (ph - oq) / inc;
      if (td >= 0 && td < 1) d -= (1 - td) * (1 - td) * 0.5; else if (td < 0 && td > -1) d += (td + 1) * (td + 1) * 0.5;
    }
    this.dl += (d - this.dl) * this.kt;
    d = this.dl * ga;
    const w = (this.rnd() * 2 - 1) * 1.7320508;
    // 上のひだのふるえ（荒れ）：声の高さの半分あたりで、定まらない
    let nr = 0;
    if (p.bRough > 0.002 && ei >= 0) {
      this.rn += ((this.rnd() - 0.5) - this.rn) * 0.06;
      this.sp += inc * (0.5 + 0.6 * this.rn);
      if (this.sp >= 1) this.sp -= 1;
      const u = 2 * this.sp - 1, b = (1 - u * u) * (1 - u * u);
      d *= 1 - 0.5 * p.bRough * b;
      nr = 0.5 * p.bRough * b;
    }
    // 大きさのそろえ方：高い側を持ち上げた波（解析と同じ下ごしらえ）の実効値が 1 になるように
    const pe = d - 0.94 * this.eprev;
    this.eprev = d;
    if (ei >= 0 && this.venv > 0.3) { this.r2 += (pe * pe - this.r2) * this.kr; this.r2inc = inc; }
    const sc = inc / this.r2inc, rs = inc / this.refInc, ref = this.refR2 * rs * rs;
    const norm = 1 / Math.sqrt(clamp(this.r2 * sc * sc, ref / 6, ref * 6) + 1e-12);
    const v = this.venv, sB = this.sB, wh = p.whisper;
    // 口の形のほうに、もとの声の声帯の傾きが残っている。重ねると低い側が 9dB ほど持ち上がるので、作りものの声帯のほうを
    // 1.5kHz から上で 9dB 持ち上げ、全体を下げて打ち消す（OtoVoice の母音 20個で、差し替え前後の帯域の強さをくらべて決めた）
    let pu = Math.min(norm, 400) * d;
    this.shB += (pu - this.shB) * this.kshB;
    pu = (pu + 1.82 * (pu - this.shB)) * 0.33;
    const wP = sB * (1 - wh) * p.bAmp;
    const wN = ((1 - sB) * p.breath * 8 + sB * (1 - wh) * (p.bBreath * BREATH_B + nr)) * (0.3 + 1.4 * gl) + sB * wh * 1.7;
    let f = v * this.kcG * (wP * pu + wN * w) + 1e-18;
    // 格子型のフィルタ（反射係数のまま回すので、口の形が動いても安定）
    const kc = this.kc, bs = this.bs;
    for (let i = P; i >= 1; i--) {
      f -= kc[i] * bs[i - 1];
      if (i < P) bs[i] = bs[i - 1] + kc[i] * f;
    }
    bs[0] = f;
    return f;
  }

  /* ---- こだま（OtoFX.echo を、流しながら計算する形に） ---- */
  _echoInit(sc) {
    const fs = this.fs;
    const TAPS = [[0.36, 0.3, 2000, -0.5], [0.74, 0.2, 1200, 0.55], [1.25, 0.13, 800, -0.35], [1.9, 0.08, 550, 0.45], [2.8, 0.05, 400, -0.2]];
    const n = Math.ceil(2.9 * sc * fs) + 8;
    const e = { sc, buf: new Float32Array(n), n, w: 0, taps: [], D: [], B: [], Q: [0, 0, 0, 0], l4: [0, 0, 0, 0], PG: [] };
    for (const [tm, gn, fc, pn] of TAPS) e.taps.push({ of: Math.round(tm * sc * fs), gn, k: 1 - Math.exp(-TAU * fc / fs), gl: Math.cos((pn + 1) * Math.PI / 4), gr: Math.sin((pn + 1) * Math.PI / 4), lp: 0 });
    for (const t of [0.353, 0.467, 0.613, 0.769]) { const d = Math.max(1, Math.round(t * sc * fs)); e.D.push(d); e.B.push(new Float32Array(d)); }
    e.kd = 1 - Math.exp(-TAU * 1300 / fs); e.fb = 0.62; e.tl = 0.16;
    for (const pn of [-0.6, 0.6, -0.6, 0.6]) e.PG.push([Math.cos((pn + 1) * Math.PI / 4), Math.sin((pn + 1) * Math.PI / 4)]);
    this.ech = e;
  }

  /* ---- 1かたまり進める。inp は1チャンネル、outL・outR に書く ---- */
  process(inp, outL, outR, len) {
    const n = len == null ? outL.length : len;
    const p = this.p, S = this.S, m = this.mask, x = this.x, xl = this.xl, en = this.en, ob = this.ob;
    const fs = this.fs, Le = this.Le;
    let i = 0;
    while (i < n) {
      const cnt = Math.min(S, n - i);
      // 1) 入力を受けとる
      let pk = 0;
      for (let j = 0; j < cnt; j++) {
        let v = inp ? inp[i + j] : 0;
        if (!(v === v) || v > 8 || v < -8) v = 0;
        this.dc += (v - this.dc) * this.kdc;
        v -= this.dc;
        const W = this.W, wi = W & m;
        x[wi] = v;
        const a = v < 0 ? -v : v;
        if (a > pk) pk = a;
        const l = bqRun(this.hpA, bqRun(this.lp2, bqRun(this.lp1, v)));
        xl[wi] = l;
        this.eF += (v * v - this.eF) * this.ke; this.eL += (l * l - this.eL) * this.ke;
        const old = xl[(W - Le) & m];
        this.es += l * l - old * old;
        if (this.es < 0) this.es = 0;
        en[wi] = this.es / Le;
        if (--this.cd <= 0) { this.cd = this.Md; this.xd[this.Wd & this.maskD] = l; this.Wd++; }
        const al = this.Ma > 1 ? bqRun(this.al2, bqRun(this.al1, v)) : v;
        if (--this.ca <= 0) {
          this.ca = this.Ma; this.xa[this.Wa & this.maskA] = al - 0.94 * this.pre; this.pre = al; this.Wa++;
          const q0 = bqRun(this.lb0, al), q1 = bqRun(this.lb1, al), q2 = bqRun(this.lb2, al);
          this.le0 += (q0 * q0 - this.le0) * this.klip; this.le1 += (q1 * q1 - this.le1) * this.klip; this.le2 += (q2 * q2 - this.le2) * this.klip;
        }
        this.W = W + 1;
      }
      // 口の動きのための、入ってきた声の大きさ（上がるのは速く、下がるのは 20 ミリ秒ほどで）
      this.lEnv += (pk - this.lEnv) * (pk > this.lEnv ? 0.5 : 0.03);
      // 丸めの誤差がたまらないように、ときどき計算しなおす
      if (++this.esN >= 512) { this.esN = 0; let s = 0; for (let k = 1; k <= Le; k++) { const q = xl[(this.W - k) & m]; s += q * q; } this.es = s; }
      this.lv[this.sb & 4095] = pk;
      if (pk > this.inPk) this.inPk = pk;
      // 2) 解析
      while (this.Wd - this.detAt >= this.Hd) { this.detAt += this.Hd; this._detect(); }
      while (this.Wa - this.lpcAt >= this.Ha) { this.lpcAt += this.Ha; this._lpc(); }
      this._track();
      this._schedule();
      // 3) 出す
      const useB = this.sB > 0 || p.breath > 0;
      const NEm = this.NE - 1;
      for (let j = 0; j < cnt; j++) {
        const t = this.E, ti = t & m;
        let yA = ob[ti];
        ob[ti] = 0;
        // いまの粒
        while (this.eCur + 1 < this.eCount && this.eC[(this.eCur + 1) & NEm] <= t) this.eCur++;
        let ei = -1, vt = 0;
        if (this.eCur >= 0) {
          const k = this.eCur & NEm;
          if (this.eV[k] > 0 && t < this.eN[k] + 0.25 * (this.eN[k] - this.eC[k])) { ei = k; vt = 1; this.curFi = this.eFi[k]; this.curFo = this.eFo[k]; }
        }
        this.venv += (vt - this.venv) * this.kv;
        const v = this.venv;
        let out;
        if (p.bypass) out = t >= 0 ? x[ti] : 0;
        else {
          // 経路A の音づくり（声のあるところだけ）
          if (this.shG !== 0 || this.h1G !== 0) {
            let z = yA;
            if (this.shG !== 0) {
              this.s1 += (z - this.s1) * this.shC1; z += this.shG * (z - this.s1);
              this.s2 += (z - this.s2) * this.shC2; z += this.shG * (z - this.s2);
              this.s3 += (z - this.s3) * this.shC3; z += this.shG * (z - this.s3);
              z *= this.shN;
            }
            if (this.h1G !== 0) {
              // 基音のあたりだけを上げ下げする（高さについていく山）
              const g = Math.tan(Math.PI * clamp(this.curFo * 1.15, 50, 1200) / fs), kq = 1.1, a1 = 1 / (1 + g * (g + kq)), a2 = g * a1, a3 = g * a2;
              const v3 = z - this.ic2, v1 = a1 * this.ic1 + a2 * v3, v2 = this.ic2 + a2 * this.ic1 + a3 * v3;
              this.ic1 = 2 * v1 - this.ic1; this.ic2 = 2 * v2 - this.ic2;
              z += this.h1G * kq * v1;
            }
            yA += v * (z - yA);
          }
          // 経路B と息
          let yL = 0;
          if (useB) {
            const step = 1 / this.vstep;
            if (this.vt > t) this.vt = t;
            while (this.vt + step <= t) {
              this.vt += step;
              if (t - this.vt > 64 * step) this.vt = t - step;
              const s = this._virtual(this.vt, ei);
              const hv = this.hv;
              hv[7] = hv[6]; hv[6] = hv[5]; hv[5] = hv[4]; hv[4] = hv[3]; hv[3] = hv[2]; hv[2] = hv[1]; hv[1] = hv[0]; hv[0] = s;
            }
            const fr = (t - this.vt) * this.vstep * this.PH, f0 = Math.min(this.PH - 1, fr | 0), fu = fr - f0, ik = this.ik, hv = this.hv, o0 = f0 * 8, o1 = o0 + 8;
            for (let k = 0; k < 8; k++) yL += hv[k] * (ik[o0 + k] + (ik[o1 + k] - ik[o0 + k]) * fu);
            if (p.ring > 0) yL = bqRun(this.ringF, yL);
          } else this.vt = t;
          // 半々にまぜると、二つの声帯の波が少し打ち消しあう。そのぶん（まん中で 3.5dB）を補う
          const sv = this.sB * v;
          out = (yA * (1 - sv) + yL) * (1 + 2 * sv * (1 - sv) * (1 - p.whisper));
        }
        // 数でない値が出たら、その場で捨てて、フィルタの中身を空にする
        if (!(out === out) || out > 64 || out < -64) { out = 0; this.bs.fill(0); this.hv.fill(0); this.dl = 0; this.eprev = 0; this.shB = 0; this.s1 = this.s2 = this.s3 = this.ic1 = this.ic2 = 0; this.ringF.z1 = this.ringF.z2 = 0; }
        // 門（小さい音は通さない）。入力のほうが先に進んでいるので、開けるのが間に合う
        if ((t & 31) === 0) {
          const sbE = this.sb - ((this.W - t) >> 5);
          let mx = 0;
          for (let k = 0; k <= 8; k++) { const q = this.lv[(sbE + k) & 4095]; if (q > mx) mx = q; }
          const gl = this.gateExt > this.gateLin ? this.gateExt : this.gateLin;
          if (mx > gl * (this.gateOpen ? 0.6 : 1)) { this.gateOpen = 1; this.gateHold = fs * 0.14; }
          else if (this.gateHold <= 0) this.gateOpen = 0;
        }
        if (this.gateHold > 0) this.gateHold--;
        this.gateG += ((this.gateOpen ? 1 : 0) - this.gateG) * (this.gateOpen ? 0.02 : 0.0006);
        out *= p.bypass ? 1 : this.gateG * p.gain;
        // 場
        let L = out, R = out;
        if (p.fx === 1 && !p.bypass) { L = R = this._radio(out, t); }
        else if (p.fx >= 2 && !p.bypass && this.ech) {
          const e = this.ech, am = p.fxAmount;
          e.buf[e.w] = out;
          let T = 0;
          for (let k = 0; k < 5; k++) { const tp = e.taps[k]; let ri = e.w - tp.of; if (ri < 0) ri += e.n; tp.lp += (e.buf[ri] - tp.lp) * tp.k; const q = tp.gn * am * tp.lp; L += q * tp.gl; R += q * tp.gr; T += q; }
          if (++e.w >= e.n) e.w = 0;
          const xi = out * am + 0.3 * T + 1e-18;
          let sm = 0;
          for (let k = 0; k < 4; k++) { e.l4[k] += (e.B[k][e.Q[k]] - e.l4[k]) * e.kd; sm += e.fb * e.l4[k]; }
          for (let k = 0; k < 4; k++) { e.B[k][e.Q[k]] = xi + e.fb * e.l4[k] - 0.5 * sm; if (++e.Q[k] >= e.D[k]) e.Q[k] = 0; L += e.l4[k] * e.tl * e.PG[k][0]; R += e.l4[k] * e.tl * e.PG[k][1]; }
        }
        // 頭打ち
        const pkO = Math.max(L < 0 ? -L : L, R < 0 ? -R : R);
        if (pkO * this.limG > 0.95) this.limG = 0.95 / pkO; else this.limG += (1 - this.limG) * 0.00015;
        L *= this.limG; R *= this.limG;
        outL[i + j] = L;
        if (outR) outR[i + j] = R;
        if (pkO > this.outPk) this.outPk = pkO;
        this.E = t + 1;
        // 画面用の記録（約4ミリ秒ごと）
        if (++this.traceAcc >= this.Hd * this.Md) {
          this.traceAcc = 0;
          if (this.traceN < 256) { const o = this.traceN * 4; this.trace[o] = vt ? this.curFi : 0; this.trace[o + 1] = vt ? this.curFo : 0; this.trace[o + 2] = this.inPk; this.trace[o + 3] = this.outPk; this.traceN++; }
          this.inPk = 0; this.outPk = 0;
        }
      }
      this.sb++;
      i += cnt;
    }
  }

  /* ---- 無線機（otostudio.js の triRadio を、流しながら計算する形に） ---- */
  _radio(xin, t) {
    const fs = this.fs;
    let r = this.radio;
    if (!r) {
      const op = fc => 1 - Math.exp(-TAU * fc / fs);
      r = this.radio = { k1: op(350), k2: op(3000), kn1: op(500), kn2: op(3200), h1: 0, h2: 0, l1: 0, l2: 0, n1: 0, n2: 0, env: 0.05, qv: 0, cr: 0, ck: 1e9, hold: Math.max(1, Math.round(fs / 6000)), i: 0,
        fp: this.rnd() * TAU, fr: 0.4 + 0.7 * this.rnd(), ke: 1 - Math.exp(-1 / (fs * 0.03)), dec: Math.exp(-1 / (fs * 0.0833)), atk: 1 - Math.pow(0.8, 24000 / fs), on: 0, sq: 0, tEnd: -1, quiet: 0 };
    }
    const ts = t / fs;
    // 送信の始まりと終わり（門の開け閉めから決める）
    if (this.gateOpen) { if (!r.on) { r.on = 1; r.sq = fs * 0.05; } r.quiet = 0; r.tEnd = -1; }
    else if (r.on) { r.quiet++; if (r.quiet > fs * 0.35 && r.tEnd < 0) r.tEnd = 0; }
    let beep = 0, sq = 0;
    if (r.sq > 0) { r.sq--; sq = 1; }
    if (r.tEnd >= 0) {
      const te = r.tEnd / fs;
      if (te > 0.015 && te < 0.06) beep = 0.2 * Math.sin(TAU * 1760 * ts);
      if (te > 0.06 && te < 0.15) sq = 1;
      r.tEnd++;
      if (te > 0.16) { r.on = 0; r.tEnd = -1; r.quiet = 0; }
    }
    if (!r.on && !sq) { r.qv = 0; r.h1 = r.h2 = r.l1 = r.l2 = 0; return 0; }
    const fade = 0.8 + 0.2 * Math.sin(TAU * r.fr * ts + r.fp);
    r.h1 += (xin - r.h1) * r.k1; const a = xin - r.h1;
    r.h2 += (a - r.h2) * r.k1; const b = a - r.h2;
    r.l1 += (b - r.l1) * r.k2; r.l2 += (r.l1 - r.l2) * r.k2;
    const w = this.rnd() * 2 - 1;
    r.n1 += (w - r.n1) * r.kn1; r.n2 += (w - r.n2) * r.kn2;
    const hiss = r.n2 - r.n1, s = r.l2 * fade + hiss * 0.03, as = s < 0 ? -s : s;
    r.env += ((as > r.env ? as : r.env * r.dec) - r.env) * (as > r.env ? r.atk : r.ke);
    if (r.i++ % r.hold === 0) {
      const th = Math.max(0.004, r.env * 0.05), top = Math.max(r.env * 0.54, th * 1.5, 0.02);
      if (as <= th) r.qv = 0;
      else { const q = Math.min(4, 1 + Math.floor((as - th) / (top - th) * 3)) / 4; r.qv = (s < 0 ? -q : q) * Math.min(1, 0.25 + r.env * 3.2); }
    }
    let y = r.qv * 1.24;
    if (this.rnd() < 5 / fs) { r.cr = (0.2 + 0.4 * this.rnd()) * (this.rnd() < 0.5 ? -1 : 1); r.ck = 0; }
    const pop = r.cr * Math.exp(-r.ck / fs * 900);
    r.ck++;
    const on = r.on ? 1 : 0, am = this.p.fxAmount * 2;
    y += (hiss * (0.045 + 0.135 * (1 - fade)) * on + hiss * 0.5 * sq + pop * 0.14 * on) * am + beep;
    return y * 0.55;
  }

  /* 画面用：たまった記録を取り出す */
  drain() {
    const n = this.traceN, out = this.trace.slice(0, n * 4);
    this.traceN = 0;
    return out;
  }
  /* 口や体を動かすための、いまの声のようす（入ってきた側。変換を待たない）。
     [大きさ, 低い帯, 中の帯, 高い帯, 息や摩擦の多さ, 声ありか, 高さHz, 門の下限] を a に書く */
  lip(a) {
    a[0] = this.lEnv; a[1] = this.le0; a[2] = this.le1; a[3] = this.le2;
    a[4] = this.eF > 1e-12 ? 1 - Math.min(1, this.eL / this.eF) : 0;
    a[5] = this.chain ? 1 : 0; a[6] = this.chain && this.lastT > 0 ? this.fs / this.lastT : 0;
    a[7] = this.gateExt > this.gateLin ? this.gateExt : this.gateLin;
    return a;
  }
  status() {
    return { autoF0: this.autoN > 0 ? Math.pow(2, this.autoLog) : 0, latency: this.latencySamples / this.fs, gate: this.gateOpen, formN: this.formN, form: this.form.slice(0, this.formN * 2), formAt: this.formAt || 0 };
  }
}
VCEngine.DEFAULTS = DEFAULTS;
VCEngine.VERSION = '0.1.0';
VCEngine._levinson = levinson;
VCEngine._stepUp = stepUp;

if (typeof module === 'object' && module.exports) module.exports = VCEngine;
else root.VCEngine = VCEngine;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* 声色ラボ：回りこみ消し（エコーキャンセラー）と、それをエンジンの前につなぐ鎖。

   出している音は、自分で分かっている。それがスピーカー → 部屋 → マイクと回ってくる道すじを、
   周波数ごとの適応フィルタ（ブロックを区切って並べる形。歩幅はカルマンフィルタ流）で写しとり、
   マイクの音から引く。

   回りこみは、かならず1ブロック（256標本）より遅れて届く。だから、次のブロックの見積もりを、
   マイクの音が来る前に作っておける。引き算は標本ごとにその場ででき、遅れは増えない。

   声を変える道具では、話しているあいだ、ずっと「自分の声」と「回りこみ」が重なる。
   歩幅を、誤差の大きさ（＝自分の声の大きさ）で割って小さくするので、話している最中はほとんど学ばず、
   言い終わりや、測る音を鳴らしているあいだに、よく学ぶ。 */
(function (root) {
'use strict';

const B = 256, M = 512, LOGM = 9;
const COS = new Float64Array(M >> 1), SIN = new Float64Array(M >> 1), REV = new Uint16Array(M);
for (let i = 0; i < M >> 1; i++) { COS[i] = Math.cos(2 * Math.PI * i / M); SIN[i] = Math.sin(2 * Math.PI * i / M); }
for (let i = 0; i < M; i++) { let r = 0; for (let b = 0; b < LOGM; b++) r |= ((i >> b) & 1) << (LOGM - 1 - b); REV[i] = r; }
/* 512点の複素FFT（その場で書きかえる） */
function fft(re, im) {
  for (let i = 0; i < M; i++) {
    const j = REV[i];
    if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let size = 2, step = M >> 1; size <= M; size <<= 1, step >>= 1) {
    const half = size >> 1;
    for (let s = 0; s < M; s += size) {
      for (let k = 0, w = 0; k < half; k++, w += step) {
        const c = COS[w], sn = -SIN[w], a = s + k, b = a + half;
        const xr = re[b] * c - im[b] * sn, xi = re[b] * sn + im[b] * c;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
}

/* 長さが 2 のべきなら何でもよいFFT（響きを測るときだけ使う。表は長さごとに一度だけ作る） */
const TABS = {};
function fftN(re, im, n) {
  let t = TABS[n];
  if (!t) {
    t = TABS[n] = { c: new Float64Array(n >> 1), s: new Float64Array(n >> 1) };
    for (let i = 0; i < n >> 1; i++) { t.c[i] = Math.cos(2 * Math.PI * i / n); t.s[i] = Math.sin(2 * Math.PI * i / n); }
  }
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { let q = re[i]; re[i] = re[j]; re[j] = q; q = im[i]; im[i] = im[j]; im[j] = q; }
  }
  for (let size = 2, step = n >> 1; size <= n; size <<= 1, step >>= 1) {
    const half = size >> 1;
    for (let s0 = 0; s0 < n; s0 += size) {
      for (let k = 0, w = 0; k < half; k++, w += step) {
        const c = t.c[w], sn = -t.s[w], a = s0 + k, b = a + half;
        const xr = re[b] * c - im[b] * sn, xi = re[b] * sn + im[b] * c;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
}

/* 測る前の、道すじの大きさの見当（出した音に対して −15dB くらいまで、とみる）。
   大きくとると、声が出ている最中にも大きな歩幅で学んでしまい、かえって悪くなる */
const P0 = 1e-3;

class VCAec {
  constructor(fs, opt) {
    opt = opt || {};
    this.fs = fs;
    // 写しとる道すじの長さ（秒）。出力と入力の機器の遅れ＋部屋の響きが、この中におさまる必要がある
    this.P = Math.max(8, Math.ceil((opt.span || 0.32) * fs / B));
    // 帯域はいっぱいまで使う。途中で切ると、切れ目のまわりで見積もりが狂い、消える量が頭打ちになる
    this.F = Math.min(M / 2 + 1, Math.floor((opt.band || fs / 2) / fs * M) + 1);
    const n = this.P * this.F;
    this.Xr = new Float32Array(n); this.Xi = new Float32Array(n); this.Xp = new Float32Array(n);
    this.Wr = new Float32Array(n); this.Wi = new Float32Array(n); this.Pp = new Float32Array(n);
    this.psi = new Float32Array(this.F); this.sum = new Float32Array(this.F); this.gk = new Float32Array(this.F);
    this.Er = new Float32Array(this.F); this.Ei = new Float32Array(this.F);
    this.yr = new Float64Array(this.F); this.yi = new Float64Array(this.F);
    this.ref = new Float32Array(M);
    this.yh = new Float32Array(B); this.eb = new Float32Array(B);
    this.re = new Float64Array(M); this.im = new Float64Array(M);
    // 道すじは、ゆっくりしか変わらないとみる（1ブロックあたりの忘れ方）
    this.A2 = 1 - (opt.forget || 5e-6);
    this.gateK = opt.gateK == null ? 4 : opt.gateK;
    this.adapt = opt.adapt == null ? 1 : opt.adapt;
    this.reset();
  }
  reset() {
    this.Xr.fill(0); this.Xi.fill(0); this.Xp.fill(0); this.Wr.fill(0); this.Wi.fill(0); this.Pp.fill(P0);
    this.psi.fill(0); this.ref.fill(0); this.yh.fill(0); this.eb.fill(0);
    this.head = 0; this.pos = 0; this.rp = 0; this.cn = 0; this.pa = 0; this.pb = this.P; this.quiet = 0; this.res = 0;
    this.sd = 0; this.se = 0; this.sy = 0; this.sx = 0; this.sdy = 0; this.cdy = 0; this.cyy = 0; this.lost = 0;
    this.pd = 0; this.pe = 0; this.py = 0; this.px = 0;
    this.hold = 1; this.calib = 0; this.inn = 0; this.pred = 0; this.gateExt = 0; this.bad = 0; this.resets = 0; this.blocks = 0;
  }
  /* 出した音（スピーカーへ行く音）を覚える。g は、実際に鳴らしているかどうか（鳴らしていなければ 0） */
  pushRef(L, R, n, g) {
    const ref = this.ref;
    let rp = this.rp, sx = 0;
    for (let i = 0; i < n; i++) {
      let v = g * (R ? 0.5 * (L[i] + R[i]) : L[i]);
      if (!(v === v)) v = 0;
      ref[rp] = v; rp = (rp + 1) & (M - 1); sx += v * v;
    }
    this.rp = rp; this.sx += sx;
  }
  /* マイクの音から、回りこみの見積もりを引く。遅れは足さない */
  cancel(inp, out, n) {
    const yh = this.yh, eb = this.eb;
    for (let i = 0; i < n; i++) {
      if (this.pos === 0) this._start();
      let d = inp ? inp[i] : 0;
      if (!(d === d) || d > 8 || d < -8) d = 0;
      const y = yh[this.pos], e = d - y;
      eb[this.pos] = e; out[i] = e;
      this.sd += d * d; this.se += e * e; this.sy += y * y; this.sdy += d * y;
      if (++this.pos === B) { this._end(); this.pos = 0; }
    }
  }
  /* ブロックの頭：これから届く 256 標本ぶんの回りこみを、先に見積もる */
  _start() {
    const P = this.P, F = this.F, re = this.re, im = this.im, ref = this.ref;
    const Xr = this.Xr, Xi = this.Xi, Xp = this.Xp, Wr = this.Wr, Wi = this.Wi, yr = this.yr, yi = this.yi;
    this.head = (this.head + P - 1) % P;
    const h = this.head * F;
    for (let i = 0; i < M; i++) { re[i] = ref[(this.rp + i) & (M - 1)]; im[i] = 0; }
    fft(re, im);
    let xe = 0;
    for (let f = 0; f < F; f++) { const a = re[f], b = im[f], q = a * a + b * b; Xr[h + f] = a; Xi[h + f] = b; Xp[h + f] = q; xe += q; }
    // 出した音がずっと無音なら、引くものがない。計算を省く
    this.quiet = xe < 1e-9 ? this.quiet + 1 : 0;
    if (this.quiet > P + 2) { this.yh.fill(0); return; }
    yr.fill(0); yi.fill(0);
    for (let p = this.pa; p < this.pb; p++) {
      const xo = ((this.head + p) % P) * F, wo = p * F;
      for (let f = 0; f < F; f++) {
        const wr = Wr[wo + f], wi = Wi[wo + f], xr = Xr[xo + f], xi = Xi[xo + f];
        yr[f] += wr * xr - wi * xi; yi[f] += wr * xi + wi * xr;
      }
    }
    // 逆変換（共役をとって順変換）。うしろ半分が、このブロックの見積もり
    re.fill(0); im.fill(0);
    for (let f = 0; f < F; f++) {
      re[f] = yr[f]; im[f] = -yi[f];
      if (f > 0 && f < M / 2) { re[M - f] = yr[f]; im[M - f] = yi[f]; }
    }
    fft(re, im);
    const yh = this.yh;
    for (let i = 0; i < B; i++) yh[i] = re[B + i] / M;
  }
  /* ブロックの終わり：引いたあとの残りを見て、道すじの写しを直す */
  _end() {
    const P = this.P, F = this.F, re = this.re, im = this.im, eb = this.eb;
    const Xr = this.Xr, Xi = this.Xi, Xp = this.Xp, Wr = this.Wr, Wi = this.Wi, Pp = this.Pp;
    const psi = this.psi, sum = this.sum, gk = this.gk, Er = this.Er, Ei = this.Ei, A2 = this.A2, Q = 1 - A2;
    const hold = this.calib ? 0 : this.hold * this.adapt;
    // 写しを直すのは、1つおきのブロックで（声が出ている間はどうせ少ししか学べないので、損は小さい）
    if (hold > 0 && (this.blocks & 1) === 0 && this.quiet <= P + 2) this._learn(hold);
    this._stats();
  }
  _learn(hold) {
    const P = this.P, F = this.F, re = this.re, im = this.im, eb = this.eb;
    const Xr = this.Xr, Xi = this.Xi, Xp = this.Xp, Wr = this.Wr, Wi = this.Wi, Pp = this.Pp;
    const psi = this.psi, sum = this.sum, gk = this.gk, Er = this.Er, Ei = this.Ei, A2 = this.A2, Q = 1 - A2;
    const pa = this.pa, pb = this.pb;
    for (let i = 0; i < B; i++) { re[i] = 0; re[B + i] = eb[i]; }
    im.fill(0);
    fft(re, im);
    sum.fill(0);
    for (let p = pa; p < pb; p++) {
      const xo = ((this.head + p) % P) * F, wo = p * F;
      for (let f = 0; f < F; f++) sum[f] += Pp[wo + f] * Xp[xo + f];
    }
    let res = 0, inn = 0;
    for (let f = 0; f < F; f++) {
      const er = re[f], ei = im[f], e2 = er * er + ei * ei;
      // 誤差の大きさ（自分の声＋まだ消せていない回りこみ）。大きいほど、歩幅を小さくする
      psi[f] = 0.7 * psi[f] + 0.3 * e2;
      gk[f] = 0.5 * hold / (0.5 * sum[f] + (psi[f] > e2 ? psi[f] : e2) + 1e-10);
      Er[f] = er; Ei[f] = ei; res += sum[f]; inn += e2;
    }
    this.inn += inn; this.pred += 0.5 * res; this.res = res;
    for (let p = pa; p < pb; p++) {
      const xo = ((this.head + p) % P) * F, wo = p * F;
      for (let f = 0; f < F; f++) {
        const pp = Pp[wo + f], g = pp * gk[f], xr = Xr[xo + f], xi = Xi[xo + f];
        const wr = Wr[wo + f] + g * (xr * Er[f] + xi * Ei[f]), wi = Wi[wo + f] + g * (xr * Ei[f] - xi * Er[f]);
        Wr[wo + f] = wr; Wi[wo + f] = wi;
        const q = A2 * (1 - 0.5 * g * Xp[xo + f]) * pp + Q * (wr * wr + wi * wi);
        Pp[wo + f] = q > 1e-12 ? q : 1e-12;
      }
    }
    // 写しの長さをブロックの中におさめる（毎回、いくつかずつ順番に）
    for (let c = 0; c < 3; c++) {
      if (this.cn < pa || this.cn >= pb) this.cn = pa;
      const wo = this.cn * F;
      this.cn++;
      re.fill(0); im.fill(0);
      for (let f = 0; f < F; f++) {
        re[f] = Wr[wo + f]; im[f] = -Wi[wo + f];
        if (f > 0 && f < M / 2) { re[M - f] = Wr[wo + f]; im[M - f] = Wi[wo + f]; }
      }
      fft(re, im);
      for (let i = 0; i < B; i++) re[i] /= M;
      for (let i = B; i < M; i++) re[i] = 0;
      im.fill(0);
      fft(re, im);
      for (let f = 0; f < F; f++) { Wr[wo + f] = re[f]; Wi[wo + f] = im[f]; }
    }
  }
  _stats() {
    // 大きさの記録
    const k = 1 / B, pd = this.sd * k, pe = this.se * k, py = this.sy * k, px = this.sx * k;
    this.sd = 0; this.se = 0; this.sy = 0; this.sx = 0;
    this.pd += (pd - this.pd) * 0.08; this.pe += (pe - this.pe) * 0.08; this.py += (py - this.py) * 0.08; this.px += (px - this.px) * 0.08;
    this.blocks++;
    // 消しきれずに残る回りこみの見積もり。エンジンの門の下限に使う（声がないときに、残りを通さない）
    let r2 = this.res / (M * B);
    const lo = 0.0025 * py;
    r2 = r2 < lo ? lo : r2 > 0.1 * py ? 0.1 * py : r2;
    const ge = this.gateK * Math.sqrt(r2);
    this.gateExt = ge > this.gateExt ? ge : this.gateExt * 0.7 + ge * 0.3;
    // 写しが合っているかの見張り。合っていれば、見積もりはマイクの音の中の回りこみと重なるので、
    // 「マイクの音 × 見積もり」の平均は「見積もり × 見積もり」の平均とほぼ同じになる（自分の声は、ならせば消える）。
    // それが半分にも届かない状態がつづいたら、道すじが変わったとみて、写しを捨てる
    const dy = this.sdy * k; this.sdy = 0;
    this.cdy += (dy - this.cdy) * 0.01; this.cyy += (py - this.cyy) * 0.01;
    if (!this.calib && this.cyy > 1e-9) {
      if (this.cdy < 0.4 * this.cyy) this.bad++; else if (this.bad > 0) this.bad = this.bad > 2 ? this.bad - 2 : 0;
      if (this.bad > 150) {
        this.Wr.fill(0); this.Wi.fill(0); this.Pp.fill(P0); this.pa = 0; this.pb = this.P;
        this.bad = 0; this.cdy = 0; this.cyy = 0; this.resets++; this.lost = 1; this.gateExt = 0;
      }
    }
  }
  /* ---- 響きを測る ----
     同じ雑音をくり返して鳴らす（1回が、写せる道すじより長い）。1回目は響きが落ち着くのを待ち、
     2回目からのマイクの音を重ねる。くり返しの音への応答は、周波数ごとの割り算でそのまま求まる。
     奇数回めと偶数回めのちがいから、部屋の雑音の大きさも分かる。雑音が多ければ、回数をのばす（3〜9回）。
     鳴らし終えたあとの 0.4 秒で、写した道すじが本当に合っているかを確かめる */
  calBegin() {
    this.reset();
    const fs = this.fs, need = (this.P + 1) * B;
    let L = 4096; while (L < need) L <<= 1;
    if (!this.cP || this.cP.length !== L) {
      // 雑音を周波数の側で作る：60Hz〜帯域の上端まで、高いほうをゆるく弱め、位相はでたらめ
      const re = new Float64Array(L), im = new Float64Array(L);
      let s = 20240229;
      const top = Math.min(20000, 0.45 * fs, (this.F - 1) * fs / M);
      for (let k = 1; k < L / 2; k++) {
        const f = k * fs / L;
        s = (Math.imul(s, 1664525) + 1013904223) | 0;
        if (f < 60 || f > top) continue;
        const mag = Math.sqrt(300 / Math.max(f, 300)) * Math.min(1, (f - 50) / 60), ph = Math.PI * (s / 2147483648);
        re[k] = mag * Math.cos(ph); im[k] = -mag * Math.sin(ph);
        re[L - k] = re[k]; im[L - k] = -im[k];
      }
      // ここでは「共役をとった逆変換」の形で入れてあるので、順変換すれば時間の波形になる
      fftN(re, im, L);
      let e = 0; for (let i = 0; i < L; i++) e += re[i] * re[i];
      const g = 0.07 / Math.sqrt(e / L);
      this.cP = new Float32Array(L);
      for (let i = 0; i < L; i++) this.cP[i] = re[i] * g;
    }
    this.cL = L; this.cA = new Float64Array(L); this.cB = new Float64Array(L);
    this.cT = 0; this.cFade = Math.round(0.02 * fs); this.cTail = Math.round(0.4 * fs); this.cK = 0; this.cEnd = 0;
    this.cSd = 0; this.cSe = 0; this.cSn = 0;
    this.calib = 1; this.calRes = null;
  }
  /* 測っているあいだ、cancel のあとに呼ぶ。マイクの音をためて、鳴らす音を out に書く。終わったら 1 を返す */
  calRun(mic, e, out, n) {
    const L = this.cL, pr = this.cP, fd = this.cFade;
    for (let i = 0; i < n; i++) {
      const t = this.cT + i, d = mic ? mic[i] : 0, end = this.cEnd;
      if (!end) {
        // 1回目は捨てる。2回目からを、かわりばんこに2つの箱へためる
        const q = (t / L) | 0;
        if (q >= 1) { if (q & 1) this.cA[t - q * L] += d; else this.cB[t - q * L] += d; }
        if (t > 0 && (t + 1) % L === 0 && q >= 2) { this.cK = q; if (this._calEnough() || q >= 8) { this.cEnd = t + 1; this._calSolve(); } }
      } else if (t >= end + 2 * B) { this.cSd += d * d; this.cSe += e[i] * e[i]; this.cSn++; }
      let v = 0;
      if (!end || t < end + fd) v = pr[t % L] * (t < fd ? t / fd : end && t >= end ? 1 - (t - end) / fd : 1);
      out[i] = v;
    }
    this.cT += n;
    if (this.cEnd && this.cT >= this.cEnd + this.cTail) { this._calFinish(); return 1; }
    return 0;
  }
  /* ためた回数で、雑音より十分に上か（重ねたあとで 20dB） */
  _calEnough() {
    const L = this.cL, K = this.cK, nA = (K + 1) >> 1, nB = K >> 1;
    let pe = 0, pn = 0;
    for (let i = 0; i < L; i += 4) { const a = this.cA[i] / nA, b = this.cB[i] / nB, m = (this.cA[i] + this.cB[i]) / K; pe += m * m; pn += (a - b) * (a - b); }
    pn /= (1 / nA + 1 / nB);
    return pe > 100 * pn / K;
  }
  _calSolve() {
    const L = this.cL, P = this.P, F = this.F, fs = this.fs;
    const dr = new Float64Array(L), di = new Float64Array(L), xr = new Float64Array(L), xi = new Float64Array(L);
    const K = this.cK, nA = (K + 1) >> 1, nB = K >> 1;
    let pe = 0, pn = 0, px = 0;
    for (let i = 0; i < L; i++) {
      const a = this.cA[i] / nA, b = this.cB[i] / nB, m = (this.cA[i] + this.cB[i]) / K;
      dr[i] = m; xr[i] = this.cP[i]; pe += m * m; pn += (a - b) * (a - b); px += this.cP[i] * this.cP[i];
    }
    // pn：マイクに入っている雑音の大きさ（1標本あたり）。pm：重ねたあとに残る雑音
    pe /= L; pn /= L * (1 / nA + 1 / nB); px /= L;
    const pm = pn / K;
    this.cPe = pe; this.cPn = pn; this.cPx = px;
    fftN(dr, di, L); fftN(xr, xi, L);
    // 道すじ = マイクの音 ÷ 鳴らした音（鳴らしていない周波数は 0）
    const top = Math.min(20000, 0.45 * fs, (F - 1) * fs / M);
    for (let k = 0; k <= L / 2; k++) {
      const f = k * fs / L, a = xr[k], b = xi[k], q = a * a + b * b;
      let hr = 0, hi = 0;
      if (f >= 60 && f <= top && q > 1e-12) { hr = (dr[k] * a + di[k] * b) / q; hi = (di[k] * a - dr[k] * b) / q; }
      // 逆変換のために、共役をとって置く
      dr[k] = hr; di[k] = -hi;
      if (k > 0 && k < L / 2) { dr[L - k] = hr; di[L - k] = hi; }
    }
    fftN(dr, di, L);
    const h = dr;
    for (let i = 0; i < L; i++) h[i] /= L;
    // 写せる長さの中と外に、どれだけあるか
    let ein = 0, eall = 0, bi = 0, bv = 0;
    for (let i = 0; i < L; i++) {
      const v = h[i] * h[i]; eall += v;
      if (i >= B && i < (P + 1) * B) { ein += v; if (v > bv) { bv = v; bi = i; } }
    }
    this.cIn = ein / (eall + 1e-30); this.cDelay = bi / fs; this.cGain = eall;
    // 回りこみが雑音に埋もれているなら、何も写さない
    this.cFound = pe > 4 * pm && eall > 1e-7 ? 1 : 0;
    const re = this.re, im = this.im, Wr = this.Wr, Wi = this.Wi, Pp = this.Pp;
    // 写しの確かさ：部屋の雑音からくるぶん＋スピーカーのひずみなど、測りきれないぶん（−20dB とみる）
    const pu = B * pm / (L * px + 1e-30);
    // 道すじのある区切りだけを使う（強さの 99.9% が入る範囲に、前後2つの余裕）。計算が軽くなる
    if (this.cFound) {
      const ep = new Float64Array(P); let tot = 0;
      for (let p = 0; p < P; p++) { let e = 0; for (let i = 0; i < B; i++) { const v = h[B + p * B + i]; e += v * v; } ep[p] = e; tot += e; }
      let a = 0, b = P, acc = 0;
      while (a < P - 1 && acc + ep[a] < 0.0005 * tot) acc += ep[a++];
      acc = 0;
      while (b > a + 1 && acc + ep[b - 1] < 0.0005 * tot) acc += ep[--b];
      this.pa = Math.max(0, a - 2); this.pb = Math.min(P, b + 2);
    }
    for (let p = 0; p < P; p++) {
      re.fill(0); im.fill(0);
      if (this.cFound && p >= this.pa && p < this.pb) for (let i = 0; i < B; i++) re[i] = h[B + p * B + i];
      fft(re, im);
      for (let f = 0; f < F; f++) {
        const a = re[f], b = im[f];
        Wr[p * F + f] = a; Wi[p * F + f] = b;
        Pp[p * F + f] = this.cFound ? pu + 0.01 * (a * a + b * b) + 1e-12 : 1e-9;
      }
    }
  }
  _calFinish() {
    const db = (a, b) => a > 1e-16 && b > 1e-16 ? 10 * Math.log10(a / b) : null;
    const sd = this.cSd / Math.max(1, this.cSn), se = this.cSe / Math.max(1, this.cSn);
    // 鳴らし終えたあとの響きが、見積もりと合わない（＝遅れが長すぎて写せていない）なら、写しを捨てる
    let ok = this.cFound;
    if (ok && sd > 4 * this.cPn && se > 0.5 * sd) ok = 0;
    if (ok && this.cIn < 0.5) ok = 0;
    this.calRes = {
      found: this.cFound, ok, erl: db(this.cGain, 1), delay: this.cDelay, inside: this.cIn,
      snr: db(this.cPe, this.cPn / this.cK), tail: db(sd, se), times: this.cK + 1
    };
    if (!ok) { this.Wr.fill(0); this.Wi.fill(0); this.Pp.fill(this.cFound ? P0 : 1e-9); this.pa = 0; this.pb = this.P; }
    this.calib = 0; this.cA = null; this.cB = null;
    this.gateExt = 0; this.pd = this.pe = this.py = 0;
  }
  /* 画面に出すための数。erl：出した音に対する回りこみの大きさ(dB)。erle：消せている量(dB)。delay：いちばん強い道すじの遅れ(秒) */
  info() {
    const P = this.P, F = this.F, re = this.re, im = this.im;
    let bp = 0, be = 0, tot = 0;
    for (let p = 0; p < P; p++) {
      let e = 0;
      for (let f = 0; f < F; f++) { const a = this.Wr[p * F + f], b = this.Wi[p * F + f]; e += a * a + b * b; }
      tot += e;
      if (e > be) { be = e; bp = p; }
    }
    let delay = 0;
    if (be > 0) {
      const wo = bp * F;
      re.fill(0); im.fill(0);
      for (let f = 0; f < F; f++) {
        re[f] = this.Wr[wo + f]; im[f] = -this.Wi[wo + f];
        if (f > 0 && f < M / 2) { re[M - f] = this.Wr[wo + f]; im[M - f] = this.Wi[wo + f]; }
      }
      fft(re, im);
      let bi = 0, bv = 0;
      for (let i = 0; i < B; i++) { const a = Math.abs(re[i]); if (a > bv) { bv = a; bi = i; } }
      delay = (B + bp * B + bi) / this.fs;
    }
    const db = (a, b) => a > 1e-14 && b > 1e-14 ? 10 * Math.log10(a / b) : null;
    return { erl: db(this.py, this.px), erle: db(this.pd, this.pe), delay, path: tot, resets: this.resets, lost: this.lost, span: (P + 1) * B / this.fs, used: this.pb - this.pa };
  }
}

/* エンジンの前に回りこみ消しをつなぎ、128標本ずつ回す */
class VCChain {
  constructor(fs, params, Engine) {
    const E = Engine || root.VCEngine;
    this.fs = fs;
    this.e = new E(fs, params);
    this.a = null;
    this.aec = 0; this.mon = 1; this.calSeq = 0;
    this.buf = new Float32Array(128); this.zero = new Float32Array(128);
  }
  set(o) {
    if (o.aec != null) {
      this.aec = o.aec ? 1 : 0;
      if (this.aec && !this.a) this.a = new VCAec(this.fs);
      if (!this.aec) { this.e.gateExt = 0; if (this.a) this.a.calib = 0; }
    }
    if (o.mon != null) this.mon = o.mon ? 1 : 0;
    // 響きを測る：1 秒ほど、ザーという音を出す
    if (o.cal && this.aec && this.mon) this.a.calBegin();
  }
  process(inp, L, R, n) {
    if (!this.aec) { this.e.process(inp, L, R, n); return; }
    const a = this.a, e = this.e, buf = this.buf;
    for (let o = 0; o < n; o += 128) {
      const c = Math.min(128, n - o), whole = o === 0 && c === n;
      const i1 = inp ? (whole ? inp : inp.subarray(o, o + c)) : null;
      const l1 = whole ? L : L.subarray(o, o + c), r1 = R ? (whole ? R : R.subarray(o, o + c)) : null;
      a.cancel(i1, buf, c);
      if (a.calib) {
        // 測っているあいだ：エンジンには無音を入れ、出力は測る音にする
        e.gateExt = 0;
        e.process(this.zero, l1, r1, c);
        if (a.calRun(i1, buf, l1, c)) this.calSeq++;
        if (r1) r1.set(c === l1.length ? l1 : l1.subarray(0, c));
      } else {
        e.gateExt = a.gateExt;
        e.process(buf, l1, r1, c);
        // 高さがほとんど変わらないときは、出した音が自分の声とそっくりになる。
        // そのまま学ぶと自分の声まで消しにいくので、歩幅をしぼる
        const fi = e.curFi, fo = e.curFo;
        a.hold = (e.p.bypass || (fi > 0 && fo > 0 && Math.abs(Math.log2(fo / fi)) < 0.06)) ? 0.05 : 1;
      }
      a.pushRef(l1, r1, c, this.mon);
    }
  }
  info() {
    if (!this.aec || !this.a) return null;
    const i = this.a.info();
    i.cal = this.a.calib ? 1 : 0; i.calSeq = this.calSeq; i.calRes = this.a.calRes || null;
    return i;
  }
}

VCAec.B = B;
if (typeof module !== 'undefined' && module.exports) module.exports = { VCAec, VCChain };
else { root.VCAec = VCAec; root.VCChain = VCChain; }
})(typeof globalThis !== 'undefined' ? globalThis : this);


class KowairoProcessor extends AudioWorkletProcessor {
  constructor(o) {
    super();
    const po = (o && o.processorOptions) || {};
    this.c = new VCChain(sampleRate, po.params || {}); this.e = this.c.e;
    this.rec = 0; this.n = 0; this.mono = new Float32Array(128); this.rl = []; this.rr = []; this.rn = 0; this.lipOn = 0; this.ln = 0;
    this.port.onmessage = ev => {
      const d = ev.data || {};
      if (d.p) this.e.setParams(d.p);
      if (d.aec) this.c.set(d.aec);
      if (d.auto != null) this.e.resetAuto(+d.auto || 0);
      if (d.lip != null) this.lipOn = d.lip ? 1 : 0;
      if (d.rec != null) { this.rec = d.rec ? 1 : 0; if (!this.rec) this.flush(); }
    };
  }
  flush() {
    if (!this.rn) return;
    const n = this.rn, L = new Float32Array(n), R = new Float32Array(n);
    let o = 0;
    for (let i = 0; i < this.rl.length; i++) { L.set(this.rl[i], o); R.set(this.rr[i], o); o += this.rl[i].length; }
    this.rl = []; this.rr = []; this.rn = 0;
    this.port.postMessage({ recL: L, recR: R }, [L.buffer, R.buffer]);
  }
  process(inputs, outputs) {
    const out = outputs[0];
    if (!out || !out[0]) return true;
    const L = out[0], R = out[1] || null, n = L.length, inp = inputs[0];
    let src = null;
    if (inp && inp[0]) {
      if (inp.length > 1 && inp[1]) {
        if (this.mono.length !== n) this.mono = new Float32Array(n);
        const a = inp[0], b = inp[1], m = this.mono;
        for (let i = 0; i < n; i++) m[i] = 0.5 * (a[i] + b[i]);
        src = m;
      } else src = inp[0];
    }
    this.c.process(src, L, R, n);
    // 口や体の動きの手がかりは、こまめに送る（128標本ごと＝約3ミリ秒）
    if (this.lipOn) { const a = this.e.lip(new Float32Array(8)); this.port.postMessage({ lip: a }, [a.buffer]); }
    if (this.rec) { this.rl.push(L.slice()); this.rr.push(R ? R.slice() : L.slice()); this.rn += n; if (this.rn >= 8192) this.flush(); }
    if (++this.n >= 6) { this.n = 0; const tr = this.e.drain(), st = this.e.status(); st.aec = this.c.info(); this.port.postMessage({ tr, st }, [tr.buffer]); }
    return true;
  }
}
registerProcessor('kowairo', KowairoProcessor);
