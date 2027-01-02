/* ボウリングラボ — 規格 DB（bowl_db.js）
 * 単位: m, kg, s。原典はインチ/ポンド。confidence: A=一次資料で確認(◎) B=二次資料(○) C=推定(△)
 * 座標系（レーン局所）: 原点=ファウルライン中央・レーン面。x=右(+)、y=上(+)、z=ピン方向(+)。
 */
(function (BL) {
  'use strict';
  const IN = 0.0254, LB = 0.45359237, OZ = LB / 16, FT = 0.3048;
  BL.IN = IN; BL.LB = LB; BL.FT = FT;

  const DB = {};
  DB.meta = { name: 'ボウリングラボ', version: '0.1.3', created: '2026-09-23' };
  // UI の初期投球（C）: ハウスボール 15 lb・フック・house41 で予測入射が 17.5 枚目（ポケット）になるライン。
  // 狙いは「アロー（15 ft）位置のボード」。v0.1.2 までの初期値（20 枚目・発射角 1.5°）は 27 枚目に入る裏（ブルックリン）だった
  DB.uiDefaults = { board: 19, target: 12, speed: 7.5, rpm: 250, hand: 'hook', handed: 'R', loft: 0.4, ball: 'h9', skill: 'pro' };
  DB.pocketBoard = { R: 17.5, L: 22.5 };  // B: 1-3 ポケット（右投げ）／1-2 ポケット（左投げ）

  // ---- レーン（USBC ES 2026 / JBC 2024）confidence A ----
  DB.lane = {
    foulToHeadPin: 60 * FT,                 // 18.288 m  A
    totalLength: (62 * 12 + 10 + 3 / 16) * IN, // 19.156 m（デッキ後端）A
    width: 41.5 * IN,                      // 1.054 m A
    boards: 39,                            // B（規格書に枚数規定なし）
    boardWidth: 41.5 * IN / 39,            // 27.03 mm
    gutterWidth: 9.25 * IN,                // 0.235 m A
    gutterDepth: 1.875 * IN,               // 丸型中心 ≥ 47.6 mm A
    flatGutterDepth: 3.5 * IN,             // ピット側 88.9 mm A
    flatGutterStart: 60 * FT - 15 * IN,    // 1番ピン前 15 in から角底 A
    approachLength: 16 * FT + 1.3125 * IN, // Brunswick 計画資料 4.91 m A（規格は ≥15 ft）
    arrowsZ: 15 * FT,                      // 慣行 B（規格 12–16 ft）
    arrowBoards: [5, 10, 15, 20, 25, 30, 35],
    dotsZ: 7 * FT,                         // 慣行 B（規格 6–8 ft）
    dotBoards: [3, 5, 8, 11, 14, 26, 29, 32, 35, 37],
    approachDotsZ: [-2 * IN, -12 * FT, -15 * FT], // B
    rangeFinders: [{ z: 35 * FT, boards: [15, 25] }, { z: 41 * FT, boards: [10, 30] }], // B
    pinDeckDepth: (34 + 3 / 16) * IN,      // 1番ピン中心→後端 0.868 m A
    kickbackSpacing: 60.125 * IN,          // 木面間 1.527 m A
    kickbackHeight: 20.5 * IN,             // 0.521 m（±3.5 in）A
    kickbackStartZ: 60 * FT - 15 * IN,     // A
    pitDepthMin: 30 * IN,                  // レーン後端→リアクッション ≥ 0.762 m A
    pitFloorBelowDeck: 0.30,               // C: 規格は ≥4.75 in、実機のバンド面はもっと低い → 0.30 m（推定）
    pitCushionZ: (62 * 12 + 10 + 3 / 16) * IN + 0.85, // C: 後端＋0.85 m（規格 ≥0.762）
    surfaceCOFMax: 0.290,                  // A
    crownTolerance: 0.040 * IN,            // A（既存 ±0.040 in / 42 in）
  };
  // ボード b（1=右端…39=左端、20=中央）の中心 x
  DB.boardX = function (b) { return (20 - b) * DB.lane.boardWidth; };
  DB.xToBoard = function (x) { return 20 - x / DB.lane.boardWidth; };

  // ---- ピン配置（1番ピン基準、12 in 正三角形）A ----
  {
    const s = 12 * IN, r = s * Math.sin(Math.PI / 3), z0 = DB.lane.foulToHeadPin;
    DB.pinSpots = [
      [0, z0], [-s / 2, z0 + r], [s / 2, z0 + r],
      [-s, z0 + 2 * r], [0, z0 + 2 * r], [s, z0 + 2 * r],
      [-1.5 * s, z0 + 3 * r], [-s / 2, z0 + 3 * r], [s / 2, z0 + 3 * r], [1.5 * s, z0 + 3 * r],
    ].map(function (p) { return { x: p[0], z: p[1] }; });
    DB.pinSpotDiameter = 2.25 * IN;
    DB.pinSpacing = s; DB.pinRowSpacing = r;
  }

  // ---- ピン（USBC ES 2026）A ----
  DB.pin = {
    mass: 3.5 * LB, massMin: (3 * 16 + 6) * OZ, massMax: (3 * 16 + 10) * OZ, // 1.588 (1.531–1.644) kg
    height: 15 * IN,                       // 0.381 m
    maxDiameter: 4.766 * IN, maxDiameterHeight: 4.5 * IN,
    baseDiameter: 2.031 * IN, baseEdgeRadius: (5 / 32) * IN,
    neckDiameter: 1.797 * IN, neckHeight: 10 * IN,
    headDiameter: 2.547 * IN, headHeight: 13.5 * IN,
    cgHeight: 5.781 * IN,                  // 0.1468 m
    rg2: 13.90 * IN * IN,                  // 8.968e-3 m²（重心・横軸と推定 C）
    cor: 0.670,                            // A（試験条件は未確認）
    // 径プロファイル（底からの高さ→径）A
    profile: [[0, 2.031], [0.75, 2.828], [2.25, 3.906], [3.375, 4.510], [4.5, 4.766], [5.875, 4.563],
      [7.25, 3.703], [8.625, 2.472], [9.375, 1.965], [10.0, 1.797], [10.875, 1.870], [11.75, 2.094],
      [12.625, 2.406], [13.5, 2.547]].map(function (p) { return { h: p[0] * IN, d: p[1] * IN }; }),
    headTopRadius: 1.273 * IN,             // 頭部半径（JBC）A
    tipAngleDeg: 10.0,                     // C 導出（atan(底半径/重心高)）
    standingTiltDeg: 8.0,                  // C: 「立ち」判定の傾き閾値（Unity 実装例 7°、幾何 10°）
  };

  // ---- ボール（USBC ES 2026）A ----
  DB.ball = {
    diameter: 8.55 * IN, radius: 8.55 * IN / 2,      // 0.2172 m（範囲 8.500–8.595）
    massMax: 16 * LB,
    rgMin: 2.447 * IN, rgMax: 2.813 * IN, diffMax: 0.060 * IN,
    hardnessMinD: 73, surfaceCOFMax: 0.320,
    corPinOld: [0.650, 0.750],                      // 2024-01 停止
  };
  // ハウスボール（B/C）: 重量→色、RG は対称コア・ポリエステル寄り
  DB.houseBalls = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(function (lb) {
    return { lb: lb, mass: lb * LB, rg: 2.70 * IN, diff: 0.010 * IN, intDiff: 0, coverMu: 0.85, name: lb + ' lb',
      color: ['#7fd1ff', '#ff8ac2', '#ffd166', '#8bd17c', '#c58bff', '#ff9f5a', '#5fd6c9', '#f26d6d', '#6d8cf2', '#3a3a3a', '#111'][lb - 6] };
  });
  // マイボール例（C: 代表的なリアクティブ）
  DB.proBalls = [
    { name: 'Reactive 15lb (sym)', mass: 15 * LB, rg: 2.48 * IN, diff: 0.050 * IN, intDiff: 0, coverMu: 1.15 },
    { name: 'Reactive 15lb (asym)', mass: 15 * LB, rg: 2.50 * IN, diff: 0.054 * IN, intDiff: 0.017 * IN, coverMu: 1.2 },
    { name: 'Urethane 15lb', mass: 15 * LB, rg: 2.55 * IN, diff: 0.030 * IN, intDiff: 0, coverMu: 1.0 },
    { name: 'Polyester spare 15lb', mass: 15 * LB, rg: 2.70 * IN, diff: 0.010 * IN, intDiff: 0, coverMu: 0.8 },
  ];

  // ---- 摩擦・反発（3.1 / 3.4）----
  DB.friction = {
    muOil: 0.04,          // A Frohlich / Ji
    muDry: 0.20,          // A（Ji ら 0.2、Frohlich 0.12–0.20 の上端。校正: 21→17 mph・Rule of 31・ストライク率）
    u0: 3.0,              // C: μ(u)=μdry-(μdry-μoil)(1-exp(-u/u0)) の u0 [units]（3 units ≈ 旧 3-unit ルールの下限）
    rollingResistance: 0.018, // C: 21→17 mph を 60 ft で再現するよう校正
    slipRollThreshold: 0.01,  // A Frohlich: slip < 1 cm/s で転がり
  };
  DB.contact = {
    ballPin:   { e: 0.670, mu: 0.15 },  // e: A（ピン規格）, mu: C
    pinPin:    { e: 0.70, mu: 0.30 },   // C（高校実測 0.76 を参考）
    pinDeck:   { e: 0.35, mu: 0.30 },   // C
    pinKick:   { e: 0.50, mu: 0.40 },   // C（USBC 2009 フラットガター 0.365–0.656）
    pinGutter: { e: 0.45, mu: 0.40 },   // C
    ballLane:  { e: 0.20, mu: 0.04 },   // e: C（ロフト着地）, mu はオイル格子から
    ballGutter:{ e: 0.20, mu: 0.15 },   // C
    ballKick:  { e: 0.30, mu: 0.20 },   // C
    ballCushion:{ e: 0.10, mu: 0.30 },  // C（油圧ダンパ付きクッション）
    pinCushion:{ e: 0.15, mu: 0.40 },   // C
    pinSweep:  { e: 0.20, mu: 0.35 },   // C
    ballSweep: { e: 0.20, mu: 0.20 },   // C
    pinBand:   { e: 0.10, mu: 0.60 },   // C（ゴムベルト）
    ballBand:  { e: 0.10, mu: 0.50 },   // C
    bumper:    { e: 0.40, mu: 0.10 },   // C
  };

  // ---- オイルパターン（3.2）----
  // 塗布規則: 各 load は {start,stop(ボード, 左右対称に "s to s"), fromFt,toFt, uL(1ボードあたり µL), reverse}
  // 1 unit = 0.0167 mL/ft²（A）。1 ボード×1 ft ≈ 1.48 µL（換算 C）
  DB.oil = {
    unitPerBoardFt_uL: 0.0167 * 1000 * (41.5 / 39 * 12 / 144), // 1.4807 µL
    cellFt: 0.5,
    patterns: [
      // Kegel Main Street 41 ft（合計 19.3 mL）: forward 8.55 / reverse 10.75 mL（A 合計値、板別配分は C）
      { id: 'house41', name: 'ハウス（Main Street 型）41 ft', lengthFt: 41, totalmL: 19.3, ratio: '8:1–10:1',
        // forward 172 boards crossed（Kegel 171）/ reverse 211（Kegel 215）→ 8.60 + 10.55 = 19.15 mL
        loads: [
          { start: 2, stop: 2, from: 0, to: 14, uL: 50, loads: 1 },
          { start: 5, stop: 5, from: 0, to: 20, uL: 50, loads: 1 },
          { start: 8, stop: 8, from: 0, to: 28, uL: 50, loads: 1 },
          { start: 10, stop: 10, from: 0, to: 34, uL: 50, loads: 2 },
          { start: 12, stop: 12, from: 0, to: 38, uL: 50, loads: 1 },
          { start: 15, stop: 15, from: 0, to: 41, uL: 50, loads: 1 },
          { start: 16, stop: 16, from: 8, to: 41, uL: 50, loads: 1 },
          { start: 2, stop: 2, from: 41, to: 0, uL: 50, loads: 3, reverse: true },
          { start: 6, stop: 6, from: 34, to: 0, uL: 50, loads: 2, reverse: true },
          { start: 10, stop: 10, from: 26, to: 0, uL: 50, loads: 2, reverse: true },
        ] },
      // PBA Cheetah 33 ft（合計 27.05 mL = fwd 14.05 + rev 13.0、比率 ≈1.5:1）A 合計 / C 配分
      { id: 'cheetah33', name: 'PBA Cheetah 33 ft', lengthFt: 33, totalmL: 27.05, ratio: '1.5:1',
        loads: [
          { start: 2, stop: 2, from: 0, to: 33, uL: 50, loads: 4 },
          { start: 3, stop: 3, from: 0, to: 27, uL: 50, loads: 2 },
          { start: 5, stop: 5, from: 0, to: 20, uL: 50, loads: 2 },
          { start: 2, stop: 2, from: 27, to: 0, uL: 50, loads: 5, reverse: true },
          { start: 4, stop: 4, from: 20, to: 0, uL: 50, loads: 2, reverse: true },
          { start: 15, stop: 15, from: 12, to: 0, uL: 50, loads: 1, reverse: true },
        ] },
      // PBA Shark 48 ft（合計 30.0 mL = fwd 16.2 + rev 13.8）A 合計 / C 配分
      { id: 'shark48', name: 'PBA Shark 48 ft', lengthFt: 48, totalmL: 30.0, ratio: '2.5:1',
        loads: [
          { start: 2, stop: 2, from: 0, to: 48, uL: 50, loads: 3 },
          { start: 5, stop: 5, from: 0, to: 40, uL: 50, loads: 2 },
          { start: 8, stop: 8, from: 0, to: 34, uL: 50, loads: 2 },
          { start: 10, stop: 10, from: 0, to: 30, uL: 50, loads: 2 },
          { start: 12, stop: 12, from: 0, to: 24, uL: 50, loads: 2 },
          { start: 14, stop: 14, from: 0, to: 18, uL: 50, loads: 2 },
          { start: 2, stop: 2, from: 40, to: 0, uL: 50, loads: 3, reverse: true },
          { start: 5, stop: 5, from: 32, to: 0, uL: 50, loads: 2, reverse: true },
          { start: 8, stop: 8, from: 24, to: 0, uL: 50, loads: 2, reverse: true },
          { start: 10, stop: 10, from: 16, to: 0, uL: 50, loads: 2, reverse: true },
          { start: 16, stop: 16, from: 10, to: 0, uL: 50, loads: 1, reverse: true },
        ] },
      // USBC 研究用フラット（8 ft 30 units, 32 ft 8, 47 ft 5）A 目標値 / C 塗布
      { id: 'flat47', name: 'USBC フラット 47 ft', lengthFt: 47, totalmL: 27.75, ratio: '1:1',
        loads: [
          { start: 2, stop: 2, from: 0, to: 47, uL: 50, loads: 7 },
          { start: 2, stop: 2, from: 0, to: 32, uL: 50, loads: 3 },
          { start: 2, stop: 2, from: 8, to: 0, uL: 50, loads: 5, reverse: true },
        ] },
      { id: 'dry', name: 'ドライ（オイルなし）', lengthFt: 0, totalmL: 0, ratio: '-', loads: [] },
    ],
    // ブレークダウン/キャリーダウン（C: Kegel 実測 250 投で 8 ft −40%、39 ft −10% に校正）
    absorbPerPass: 0.0035,   // 1 投で通過セルの残量に掛かる吸収率（1 セル 0.5 ft、ボード幅 3 枚相当）
    depositRate: 0.10,       // ボール表面のオイル q を下流セルへ置く割合/セル
    ballOilCapacity: 12,     // q の上限 [units 相当]
    flareFactor: 0.6,        // 高フレアはトラックが動き q の飽和が遅い（C）
  };

  // ---- ピンセッター GS-X（4.2）: 実機の順序は A、秒数は C（総計 9–11 s に校正）----
  DB.pinsetter = {
    model: 'GS-X',
    pinsPerMachine: 22,         // A: GS-X 操作ガイドのトラブルシュート「Be certain 22 pins are in machine」（デッキ 10＋ステーション 10＋流通 2）
    ballDoorLock: 3.0,          // A: 「ボールドアソレノイドはボール検知で 3 秒間励磁され、ドアが開くのを禁止する」（ピンが飛び交う間にドアが開かないように）
    sweepDropDelay: 0.0,        // A: GS-X は「スイープリリースソレノイドはボールがディテクターの光線を横切ると直ちに励磁」= 遅れなし。A-2 は時間遅延モジュールで 3 s（機械タブで切替可）
    sweepDrop: 0.6,             // C: 自重で落ちる（0.5 m の自由落下 0.32 s ＋ 末端のスイープアテニュエーター）
    tableDelay: 2.0,            // C: NexGen 設定「Table Delay: スイープがガード位置に降りてからテーブルが動くまでの ABC/FIQ 準拠の遅れ」。値は非公開 → ピンが落ち着く 2 s
    sweepHomeBottom: 0.50,      // A: 「スイープ板の高さ 50 cm ± 1 cm（板の下端からレーン面）」（Adjustments）
    tableDescendDetect: 1.2,    // C（A→B）
    tongClose: 0.3,             // C
    tableRise: 1.2,             // C
    sweepBack: 1.4, sweepFwd: 1.4, // C（run-through）
    tableDescendSpot: 1.2, spotRelease: 0.3, tableRiseSpot: 1.2, // C
    tableFullStroke: 1.6,       // C（ストライク・新セット時の全下降 A→C、上昇 C→A）
    loadAtHome: 0.4,            // C: テーブルがホームに着いてグリッパーがリリースレバーを押し、ピンがホルダーに落ちるまで
    sweepRaiseFrac: 0.35,       // C: 終端の上昇でスイープリリースチェーンが効き始めるテーブル行程の割合（スイープはテーブルと一緒に A まで上がる）
    swingStart: 0.55, swingEnd: 0.85, // C: 長ストロークでテーブルが B を過ぎてからホルダーが水平→垂直に振れる区間（行程の割合。動画の印象: デッキ近くで振れる）
    secondBallDetect: true,     // A: スコアラー付きは「ダブルディテクト」（2 投目もテーブルが B まで降りて検知）。false = シングルディテクト（検知なしで掃く）
    preloadSpots: [6, 9],       // A: 新セット後にホームで 7・10 番だけ先行装填（マニュアル）
    distributorTransit: 5.0,    // C（エレベーター頂部→ステーション）
    elevatorPickup: 1.0,        // C（ショベルがピンを拾う間隔。14 ショベルのチェーン）
    elevatorRide: 3.0,          // C（投入口→頂部）
    elevatorPeriod: 2.5,        // A（EC スイッチ周期・診断用）
    elevatorJamTimeout: 6.0,    // A
    loadTimeout: 90,            // A
    jamRiskAcross: 0.0015, jamRiskNormal: 0.0001, // C: 投入口での詰まり確率（横向き／通常）。frames per stop ≈ 数百〜千を目標
    distributorIdleStop: 45,    // A
    bandSpeed: 0.5,             // C [m/s]
    tableGripRadius: 0.05,      // C: これ以内のオフスポットは掴んで正位置へ
    tableClearRadius: 0.082,    // C: 9 in 切抜き（229 mm）− 頭径 65 mm の半分
    sweepGuardZ: 60 * FT - 0.22,// C: ガード位置（1番ピンの 0.22 m 手前）
    sweepHeight: 0.14, sweepThickness: 0.05, // C
    tableHomeY: 0.75,           // C: ホーム（A）でのテーブル枠底面高
    tableDetectY: 0.40,         // C: 短ストローク（B）= 検知・リスポット。枠底面がピン頭頂（0.381）の 2 cm 上、トングがピンの首（首高 0.25）を掴む高さ
    tableSetY: 0.17,            // C: 長ストローク（C）= 新セット。「テーブルはピンデッキまで降りる」（マニュアル）: 枠の上に水平保持した新ピンが垂直に振れて底がデッキに着く高さ
    tongsBelowFrame: 0.15,      // C: トングの把持点（枠底面からの深さ）
    gripperPivotAboveFrame: 0.08, // C: 新ピンのグリッパー／スイングシャフト支点は枠底面より上（水平ピンはシャフトの上に寝る）。短ストローク(B)で立ちピンの頭(0.381)と 4 cm 離れる
    gripHeight: 0.25,           // C: ピン底面から把持点（首）までの高さ [m]
    storedHeadForward: true,    // C: 水平保持の新ピンの向き（頭が手前）。マニュアルに記載なし
    // ボールリターン（時間・速度、C）: ピット後端の T バンドボードのボールドアを押し開けて出る → トランジショントラック → ペア共用のボールアクセラレーター
    // （「どちらかのピンセッターが運転中は常に全速で回る」）→ レーン下のサブウェイ → アプローチ側のボールリフト → フード内を転がってラックへ
    ballReturn: { door: 0.9, transition: 1.0, accel: 0.3, launchSpeed: 4.5, trackDecel: 0.03, lift: 1.2, hoodSpeed: 1.5, hoodDecel: 0.3, pitTimeout: 8.0 }, // 特許: 通常 5 mph、加速器で 9–10 mph
  };

  // ---- センサ（5）----
  DB.sensor = {
    cameraZFromLastRow: 150 * IN,     // A Brunswick（Steltronic 386 cm）
    cameraDelay: 2.0,                 // A（Fast 2.0 / Slow 4.5 s）
    cameraWindowRadius: 0.045,        // C: 頭部判定枠（世界座標換算）
    cameraMinHeadHeight: 0.30,        // C
    foulBeamOffset: 0.25 * IN,        // A（≤1/4 in）
    foulLampSeconds: 12,              // A（10–15 s）
    foulBallExclusion: 0.15,          // A（M-2: 150 ms）
    speedSensorGap: 0.23,             // A Steltronic
    speedSensorZ: 4.0,                // C: 設置位置（ファウルラインから 4 m）
    ballDetectorZ: 60 * FT + 3 * 12 * IN * Math.sin(Math.PI / 3) - 1.308, // A XLi: 7-10 ラインの 51.5 in 手前 = 58.3 ft（GS-X は未取得）
  };

  // ---- 施設（2.4）----
  DB.center = {
    lanes: 16, pairs: 8,
    pairWidth: 11.5 * FT,             // 3.505 m A
    machineLength: 9 * FT + 2 * IN,   // 2.79 m B
    serviceAisle: 5 * FT,             // A
    seatingDepth: 13 * FT,            // B
    ceiling: 3.66,                    // A（12 ft 推奨）
    maskingBottomY: 0.61,             // B（レーン上約 2 ft）
    concourseStep: 17 * IN,           // C 解釈
    cameraY: 0.0, // レーン面と同高 A
    // ボールリターンの幾何（C）: ペアの中心線上。ドアは後端ボードのペア中心寄り、アクセラレーターはピット後方のペア中心、
    // サブウェイはレーン床下（床 −0.35 の上）、リフト・フード・ラックはアプローチ後端にまとまる（v0.1.3: リフトをファウルライン 1.2 m 手前から
    // アプローチ後端の 1.5 m 手前へ。実際のボールリターンはアプローチ後方のボウラー席側にあり、投球者の視界の手前を塞がない）
    ballReturn: { doorX: 0.22, doorZ: 0.32, accelZ: 0.62, accelDropY: 0.05, subwayFloorY: -0.35, liftZ: -(16 * FT + 1.3125 * IN) + 1.5, hoodY: 0.40, rackY: 0.42, rackZ: -(16 * FT + 1.3125 * IN) - 0.4, rackPitch: 0.24, rackSlots: 6 },
  };

  // ---- NPC 類型（6.3）C ----
  DB.npcTypes = [
    { id: 'kid', name: '子供（バンパー）', v: [3.0, 5.0], rpm: [0, 50], rot: [0, 10], tilt: [40, 70], sigTheta: 1.4, sigBoard: 2.5, ball: [6, 8], bumper: true, avg: [40, 80] },
    { id: 'casual', name: 'カジュアル', v: [5.0, 7.0], rpm: [50, 150], rot: [0, 30], tilt: [30, 60], sigTheta: 0.8, sigBoard: 1.5, ball: [9, 13], avg: [90, 130] },
    { id: 'stroker', name: 'リーグ（ストローカー）', v: [7.6, 8.4], rpm: [200, 300], rot: [35, 55], tilt: [10, 20], sigTheta: 0.3, sigBoard: 0.6, ball: [14, 15], pro: true, avg: [170, 210] },
    { id: 'cranker', name: 'クランカー', v: [7.6, 8.8], rpm: [400, 500], rot: [50, 70], tilt: [5, 15], sigTheta: 0.4, sigBoard: 0.7, ball: [15, 15], pro: true, avg: [190, 220] },
    { id: 'twohand', name: '両手投げ', v: [7.8, 9.5], rpm: [500, 650], rot: [50, 70], tilt: [0, 10], sigTheta: 0.4, sigBoard: 0.7, ball: [15, 15], pro: true, avg: [200, 230] },
  ];

  BL.DB = DB;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — 数学（bowl_math.js）: Vec3 / Quat / Mat3 / 乱数 */
(function (BL) {
  'use strict';
  const V = {
    v: function (x, y, z) { return { x: x || 0, y: y || 0, z: z || 0 }; },
    set: function (o, x, y, z) { o.x = x; o.y = y; o.z = z; return o; },
    copy: function (o, a) { o.x = a.x; o.y = a.y; o.z = a.z; return o; },
    clone: function (a) { return { x: a.x, y: a.y, z: a.z }; },
    add: function (a, b) { return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }; },
    sub: function (a, b) { return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }; },
    scale: function (a, s) { return { x: a.x * s, y: a.y * s, z: a.z * s }; },
    addScaled: function (a, b, s) { return { x: a.x + b.x * s, y: a.y + b.y * s, z: a.z + b.z * s }; },
    dot: function (a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; },
    cross: function (a, b) { return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }; },
    len: function (a) { return Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z); },
    len2: function (a) { return a.x * a.x + a.y * a.y + a.z * a.z; },
    norm: function (a) { const l = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z); return l > 0 ? { x: a.x / l, y: a.y / l, z: a.z / l } : { x: 0, y: 0, z: 0 }; },
    neg: function (a) { return { x: -a.x, y: -a.y, z: -a.z }; },
    dist: function (a, b) { const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z; return Math.sqrt(dx * dx + dy * dy + dz * dz); },
    // a に直交する単位ベクトル 2 本
    tangents: function (n) {
      let t1;
      if (Math.abs(n.x) < 0.57735) t1 = V.norm({ x: 0, y: -n.z, z: n.y }); else t1 = V.norm({ x: n.y, y: -n.x, z: 0 });
      const t2 = V.cross(n, t1);
      return [t1, t2];
    },
  };

  // クォータニオン {x,y,z,w}。回転 q は ボディ→ワールド。
  const Q = {
    id: function () { return { x: 0, y: 0, z: 0, w: 1 }; },
    clone: function (q) { return { x: q.x, y: q.y, z: q.z, w: q.w }; },
    fromAxisAngle: function (axis, ang) { const s = Math.sin(ang / 2), a = V.norm(axis); return { x: a.x * s, y: a.y * s, z: a.z * s, w: Math.cos(ang / 2) }; },
    mul: function (a, b) {
      return { x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
        z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z };
    },
    conj: function (q) { return { x: -q.x, y: -q.y, z: -q.z, w: q.w }; },
    norm: function (q) { const l = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w); return { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l }; },
    rotate: function (q, v) { // q v q*
      const x = q.x, y = q.y, z = q.z, w = q.w;
      const ix = w * v.x + y * v.z - z * v.y, iy = w * v.y + z * v.x - x * v.z, iz = w * v.z + x * v.y - y * v.x, iw = -x * v.x - y * v.y - z * v.z;
      return { x: ix * w + iw * -x + iy * -z - iz * -y, y: iy * w + iw * -y + iz * -x - ix * -z, z: iz * w + iw * -z + ix * -y - iy * -x };
    },
    rotateInv: function (q, v) { return Q.rotate(Q.conj(q), v); },
    // ワールド角速度 w による積分: q' = q + dt/2 * (w_quat * q)   （ワールド系 ω は左から掛ける）
    integrate: function (q, w, dt) {
      const hx = w.x * dt / 2, hy = w.y * dt / 2, hz = w.z * dt / 2;
      const nq = { x: q.x + (hx * q.w + hy * q.z - hz * q.y), y: q.y + (hy * q.w + hz * q.x - hx * q.z),
        z: q.z + (hz * q.w + hx * q.y - hy * q.x), w: q.w + (-hx * q.x - hy * q.y - hz * q.z) };
      return Q.norm(nq);
    },
    // 2 つの単位ベクトル a→b の回転
    fromTo: function (a, b) {
      const d = V.dot(a, b);
      if (d > 0.999999) return Q.id();
      if (d < -0.999999) { const t = V.tangents(a)[0]; return Q.fromAxisAngle(t, Math.PI); }
      const c = V.cross(a, b); const q = { x: c.x, y: c.y, z: c.z, w: 1 + d }; return Q.norm(q);
    },
    axisY: function (q) { return Q.rotate(q, { x: 0, y: 1, z: 0 }); },
  };

  // 3x3 行列（行優先 9 要素）
  const M3 = {
    fromQuat: function (q) {
      const x = q.x, y = q.y, z = q.z, w = q.w;
      return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
        2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
        2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
    },
    mulVec: function (m, v) { return { x: m[0] * v.x + m[1] * v.y + m[2] * v.z, y: m[3] * v.x + m[4] * v.y + m[5] * v.z, z: m[6] * v.x + m[7] * v.y + m[8] * v.z }; },
    transpose: function (m) { return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]; },
    mul: function (a, b) {
      const r = new Array(9);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
      return r;
    },
    diag: function (a, b, c) { return [a, 0, 0, 0, b, 0, 0, 0, c]; },
    // R diag R^T
    rotDiag: function (R, d) { const Rt = M3.transpose(R); return M3.mul(M3.mul(R, M3.diag(d.x, d.y, d.z)), Rt); },
  };

  // 決定論的乱数（mulberry32）＋正規分布
  function RNG(seed) { this.s = (seed >>> 0) || 1; this.spare = null; }
  RNG.prototype.next = function () {
    let t = (this.s += 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  RNG.prototype.range = function (a, b) { return a + (b - a) * this.next(); };
  RNG.prototype.normal = function (mu, sig) {
    if (this.spare !== null) { const s = this.spare; this.spare = null; return mu + sig * s; }
    let u, v, r;
    do { u = this.next() * 2 - 1; v = this.next() * 2 - 1; r = u * u + v * v; } while (r >= 1 || r === 0);
    const m = Math.sqrt(-2 * Math.log(r) / r); this.spare = v * m; return mu + sig * u * m;
  };
  RNG.prototype.int = function (n) { return Math.floor(this.next() * n); };
  RNG.prototype.pick = function (arr) { return arr[this.int(arr.length)]; };

  BL.V = V; BL.Q = Q; BL.M3 = M3; BL.RNG = RNG;
  BL.clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  BL.lerp = function (a, b, t) { return a + (b - a) * t; };
  BL.deg = function (r) { return r * 180 / Math.PI; };
  BL.rad = function (d) { return d * Math.PI / 180; };
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — ピン形状（bowl_pin.js）
 * USBC の 14 点径プロファイルから (1) 衝突用の回転体折れ線 (2) ピン–ピン用の球連鎖 (3) 慣性 (4) 描画用ラス点 を作る。
 */
(function (BL) {
  'use strict';
  const DB = BL.DB;

  function profileRadiusAt(h, st) { // 区分線形補間（USBC 14 点、範囲外は端の値）
    if (h <= st[0].h) return st[0].d / 2;
    for (let i = 1; i < st.length; i++) {
      if (h <= st[i].h) { const a = st[i - 1], b = st[i], t = (h - a.h) / (b.h - a.h); return (a.d + (b.d - a.d) * t) / 2; }
    }
    return st[st.length - 1].d / 2;
  }

  function buildPinShape(opts) {
    opts = opts || {};
    const P = DB.pin, st = P.profile;
    const rBase = P.baseDiameter / 2, R = P.baseEdgeRadius, H = P.height, rHead = P.headTopRadius;
    const capC = H - rHead; // 頭部球の中心高さ
    // ---- 折れ線（ρ,h）: 底中心 → 底面 → 縁の丸み → USBC 各点 → 頭部の球冠 → 頂点 ----
    const pts = [];
    pts.push({ r: 0, h: 0 });
    pts.push({ r: rBase - R, h: 0 });
    for (let k = 1; k <= 3; k++) { const a = k * Math.PI / 6; pts.push({ r: rBase - R + R * Math.sin(a), h: R - R * Math.cos(a) }); }
    for (let i = 1; i < st.length; i++) pts.push({ r: st[i].d / 2, h: st[i].h });
    for (let k = 1; k <= 6; k++) { const a = k * Math.PI / 12; pts.push({ r: rHead * Math.cos(a), h: capC + rHead * Math.sin(a) }); }
    // 頂点 (0,H) は最後の点（a=90°）で r≈0
    // 稠密化（ピン–平面の頂点サンプル用）: 12 mm 以下の間隔に細分
    const dense = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b.r - a.r, b.h - a.h), n = Math.max(1, Math.ceil(L / 0.012));
      for (let k = 0; k < n; k++) { const t = k / n; dense.push({ r: a.r + (b.r - a.r) * t, h: a.h + (b.h - a.h) * t }); }
    }
    dense.push(pts[pts.length - 1]);

    // ---- 体積・重心・慣性（一様密度と仮定して積分、USBC の重心・RG² と比較）----
    let vol = 0, mom = 0, Ia = 0, It0 = 0;
    const dh = 0.0005;
    for (let h = 0; h < H; h += dh) {
      const r = radiusAtDense(h + dh / 2, pts);
      const dV = Math.PI * r * r * dh;
      vol += dV; mom += dV * (h + dh / 2); Ia += 0.5 * dV * r * r; It0 += dV * (r * r / 4 + (h + dh / 2) * (h + dh / 2));
    }
    const hCgUniform = mom / vol;
    const rho = P.mass / vol;                        // 見かけ密度
    const IaU = rho * Ia;                            // 軸まわり（一様）
    const ItU = rho * (It0) - P.mass * hCgUniform * hCgUniform; // 重心・横軸（一様）
    const ItUSBC = P.mass * P.rg2;                   // USBC 規格（0.0142）
    const hCg = P.cgHeight;                          // USBC
    const scale = ItUSBC / ItU;                      // 一様モデルとのずれを軸まわりにも掛ける（C）
    const It = ItUSBC, IaS = IaU * scale;

    // ---- 球連鎖（ピン–ピン、ピン–箱/曲面）----
    const stations = [0.012, 0.030, 0.050, 0.075, 0.100, 0.115, 0.135, 0.160, 0.185, 0.210, 0.235, 0.255, 0.275, 0.300, 0.325, capC];
    const chain = stations.map(function (h) {
      const r = Math.min(radiusAtDense(h, pts), h, H - h);
      return { y: h - hCg, r: r, h: h };
    });
    // 最大半径（AABB 用）
    let maxR = 0; for (const p of pts) if (p.r > maxR) maxR = p.r;
    const boundR = Math.max(Math.hypot(maxR, hCg), Math.hypot(maxR, H - hCg));

    return {
      pts: pts, dense: dense, hCg: hCg, hCgUniform: hCgUniform, height: H, volume: vol, density: rho,
      mass: P.mass, It: It, Ia: IaS, ItUniform: ItU, IaUniform: IaU, chain: chain, maxR: maxR, boundR: boundR,
      rBase: rBase, edgeR: R, top: H - hCg, bottom: -hCg,
      radiusAt: function (h) { return radiusAtDense(h, pts); },
    };
  }

  function radiusAtDense(h, pts) {
    if (h <= 0) return pts[1].r;
    for (let i = 1; i < pts.length; i++) {
      if (h <= pts[i].h) {
        const a = pts[i - 1], b = pts[i];
        if (b.h === a.h) return Math.max(a.r, b.r);
        const t = (h - a.h) / (b.h - a.h); return a.r + (b.r - a.r) * t;
      }
    }
    return 0;
  }

  // 点 (r,h) から折れ線への最近点（2D）。戻り値 {r,h,dist,nr,nh}（法線は折れ線→点向き）
  function closestOnProfile(pts, r, h) {
    let best = null, bd = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ex = b.r - a.r, ey = b.h - a.h, L2 = ex * ex + ey * ey;
      let t = L2 > 0 ? ((r - a.r) * ex + (h - a.h) * ey) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = a.r + ex * t, py = a.h + ey * t, dx = r - px, dy = h - py, d2 = dx * dx + dy * dy;
      if (d2 < bd) { bd = d2; best = { r: px, h: py, dx: dx, dy: dy }; }
    }
    const d = Math.sqrt(bd);
    // 内側判定: 点が回転体内部なら距離を負に（r < profile radius at h）
    const inside = (h > 0 && h < pts[pts.length - 1].h && r < radiusAtDense(h, pts));
    return { r: best.r, h: best.h, dist: inside ? -d : d, nr: d > 0 ? best.dx / d : 1, nh: d > 0 ? best.dy / d : 0, inside: inside };
  }

  BL.buildPinShape = buildPinShape;
  BL.closestOnProfile = closestOnProfile;
  BL.pinRadiusAt = profileRadiusAt;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — 剛体ソルバ（bowl_phys.js）
 * 逐次インパルス法（速度拘束＋クーロン摩擦＋反発）、擬似速度による位置補正（エネルギー注入なし）、
 * スリープ、ジャイロ項、固定刻み。狭域判定は用途別:
 *   球–球 / 球–有界平面(矩形) / 球–箱(OBB) / 球–ガター(円弧・角底) / 球–回転体ピン(2D 厳密)
 *   ピン(回転体)–平面: 折れ線頂点の最下点サンプル（厳密）／ ピン–ピン・ピン–箱・ピン–ガター: 球連鎖
 * 座標: x 右, y 上, z ピン方向。法線 n は a→b。
 */
(function (BL) {
  'use strict';
  const V = BL.V, Q = BL.Q, M3 = BL.M3, DB = BL.DB;

  let nextId = 1;
  function Body(o) {
    this.id = nextId++;
    this.name = o.name || '';
    this.kind = o.kind || 'dynamic';           // dynamic | static | kinematic
    this.mat = o.mat || 'pin';                 // ball | pin | lane | deck | kick | gutter | cushion | sweep | band | bumper | table
    this.shape = o.shape;                      // {type: 'sphere'|'pin'|'rect'|'box'|'gutter'}
    this.pos = o.pos ? V.clone(o.pos) : V.v();
    this.q = o.q ? Q.clone(o.q) : Q.id();
    this.v = o.v ? V.clone(o.v) : V.v();
    this.w = o.w ? V.clone(o.w) : V.v();
    this.surfaceVel = o.surfaceVel || null;    // 運動学的な表面速度（ベルト）
    this.mass = o.mass || 0;
    this.invMass = (this.kind === 'dynamic' && this.mass > 0) ? 1 / this.mass : 0;
    this.Ib = o.Ib || { x: 1, y: 1, z: 1 };    // ボディ主軸慣性
    this.invIb = this.kind === 'dynamic' ? { x: 1 / this.Ib.x, y: 1 / this.Ib.y, z: 1 / this.Ib.z } : { x: 0, y: 0, z: 0 };
    this.invIw = M3.diag(0, 0, 0);
    this.sleeping = false; this.sleepTimer = 0; this.canSleep = o.canSleep !== false;
    this.aabb = { min: V.v(), max: V.v() };
    this.vp = V.v(); this.wp = V.v();          // 擬似速度
    this.user = o.user || null;
    this.enabled = true;
    this.contactCount = 0;
    this.updateInertia();
  }
  Body.prototype.updateInertia = function () {
    if (this.kind !== 'dynamic') return;
    const R = M3.fromQuat(this.q);
    this.invIw = M3.rotDiag(R, this.invIb);
  };
  Body.prototype.wake = function () { if (this.sleeping) { this.sleeping = false; } this.sleepTimer = 0; };
  Body.prototype.sleep = function () { this.sleeping = true; V.set(this.v, 0, 0, 0); V.set(this.w, 0, 0, 0); };
  Body.prototype.velocityAt = function (p) {
    const r = V.sub(p, this.pos);
    const vv = V.add(this.v, V.cross(this.w, r));
    if (this.surfaceVel) { vv.x += this.surfaceVel.x; vv.y += this.surfaceVel.y; vv.z += this.surfaceVel.z; }
    return vv;
  };
  Body.prototype.axisY = function () { return Q.axisY(this.q); };
  Body.prototype.kineticEnergy = function () {
    if (this.kind !== 'dynamic') return 0;
    const wb = Q.rotateInv(this.q, this.w);
    return 0.5 * this.mass * V.len2(this.v) + 0.5 * (this.Ib.x * wb.x * wb.x + this.Ib.y * wb.y * wb.y + this.Ib.z * wb.z * wb.z);
  };
  Body.prototype.updateAABB = function () {
    const s = this.shape, p = this.pos, a = this.aabb;
    if (s.type === 'sphere') { V.set(a.min, p.x - s.r, p.y - s.r, p.z - s.r); V.set(a.max, p.x + s.r, p.y + s.r, p.z + s.r); }
    else if (s.type === 'pin') { const r = s.pin.boundR; V.set(a.min, p.x - r, p.y - r, p.z - r); V.set(a.max, p.x + r, p.y + r, p.z + r); }
    else if (s.type === 'box') {
      const R = M3.fromQuat(this.q), h = s.half;
      const ex = Math.abs(R[0]) * h.x + Math.abs(R[1]) * h.y + Math.abs(R[2]) * h.z;
      const ey = Math.abs(R[3]) * h.x + Math.abs(R[4]) * h.y + Math.abs(R[5]) * h.z;
      const ez = Math.abs(R[6]) * h.x + Math.abs(R[7]) * h.y + Math.abs(R[8]) * h.z;
      V.set(a.min, p.x - ex, p.y - ey, p.z - ez); V.set(a.max, p.x + ex, p.y + ey, p.z + ez);
    }
    else if (s.type === 'rect') { // 水平矩形 y=pos.y, x∈[x0,x1], z∈[z0,z1]（上向き法線）
      V.set(a.min, s.x0, p.y - 0.05, s.z0); V.set(a.max, s.x1, p.y + 0.05, s.z1);
    }
    else if (s.type === 'gutter') { V.set(a.min, s.xmin, -0.2, s.z0); V.set(a.max, s.xmax, 0.15, s.z1); }
    else { V.set(a.min, -1e9, -1e9, -1e9); V.set(a.max, 1e9, 1e9, 1e9); }
  };

  function aabbOverlap(a, b) {
    return a.min.x <= b.max.x && a.max.x >= b.min.x && a.min.y <= b.max.y && a.max.y >= b.min.y && a.min.z <= b.max.z && a.max.z >= b.min.z;
  }

  // ---- 材質ペア → 反発・摩擦 ----
  const PAIR = {
    'ball|pin': 'ballPin', 'pin|pin': 'pinPin', 'pin|lane': 'pinDeck', 'pin|deck': 'pinDeck', 'pin|kick': 'pinKick', 'pin|gutter': 'pinGutter',
    'ball|lane': 'ballLane', 'ball|deck': 'ballLane', 'ball|gutter': 'ballGutter', 'ball|kick': 'ballKick', 'ball|cushion': 'ballCushion',
    'pin|cushion': 'pinCushion', 'pin|sweep': 'pinSweep', 'ball|sweep': 'ballSweep', 'pin|band': 'pinBand', 'ball|band': 'ballBand',
    'ball|bumper': 'bumper', 'pin|bumper': 'bumper', 'pin|table': 'pinSweep', 'ball|table': 'ballSweep', 'ball|ball': 'ballKick',
    'pin|shovel': 'pinBand', 'ball|shovel': 'ballBand', 'pin|guide': 'pinKick', 'ball|guide': 'ballKick',
  };
  const _pairCache = {};
  function pairParams(a, b) {
    const k1 = a.mat + '|' + b.mat;
    let r = _pairCache[k1]; if (r) return r;
    const k2 = b.mat + '|' + a.mat;
    const key = PAIR[k1] || PAIR[k2] || 'pinKick';
    r = DB.contact[key] || DB.contact.pinKick; _pairCache[k1] = r; return r;
  }

  // ---- 狭域判定 ----
  // 戻り値: 接触配列に push。contact = {a,b,p,n,depth}
  function collideSphereRect(sb, rb, out) {
    const s = rb.shape, r = sb.shape.r, c = sb.pos, y = rb.pos.y;
    const cx = BL.clamp(c.x, s.x0, s.x1), cz = BL.clamp(c.z, s.z0, s.z1);
    const dx = c.x - cx, dy = c.y - y, dz = c.z - cz;
    if (dy < -r) return; // 面の下側は無視（落下済み）
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= r * r) return;
    const d = Math.sqrt(d2);
    let n;
    if (d > 1e-9) n = { x: dx / d, y: dy / d, z: dz / d }; else n = { x: 0, y: 1, z: 0 };
    out.push({ a: rb, b: sb, p: { x: cx, y: y, z: cz }, n: n, depth: r - d });
  }
  function collideSphereBox(sb, bb, out) {
    const h = bb.shape.half, r = sb.shape.r;
    const lc = Q.rotateInv(bb.q, V.sub(sb.pos, bb.pos));
    const cx = BL.clamp(lc.x, -h.x, h.x), cy = BL.clamp(lc.y, -h.y, h.y), cz = BL.clamp(lc.z, -h.z, h.z);
    let dx = lc.x - cx, dy = lc.y - cy, dz = lc.z - cz, d2 = dx * dx + dy * dy + dz * dz;
    let nl, depth, pl;
    if (d2 > 1e-12) {
      if (d2 >= r * r) return;
      const d = Math.sqrt(d2); nl = { x: dx / d, y: dy / d, z: dz / d }; depth = r - d; pl = { x: cx, y: cy, z: cz };
    } else { // 中心が箱の内部: 最も近い面へ押し出す
      const px = h.x - Math.abs(lc.x), py = h.y - Math.abs(lc.y), pz = h.z - Math.abs(lc.z);
      if (px <= py && px <= pz) { nl = { x: lc.x >= 0 ? 1 : -1, y: 0, z: 0 }; depth = px + r; pl = { x: nl.x * h.x, y: lc.y, z: lc.z }; }
      else if (py <= pz) { nl = { x: 0, y: lc.y >= 0 ? 1 : -1, z: 0 }; depth = py + r; pl = { x: lc.x, y: nl.y * h.y, z: lc.z }; }
      else { nl = { x: 0, y: 0, z: lc.z >= 0 ? 1 : -1 }; depth = pz + r; pl = { x: lc.x, y: lc.y, z: nl.z * h.z }; }
    }
    const n = Q.rotate(bb.q, nl), p = V.add(bb.pos, Q.rotate(bb.q, pl));
    out.push({ a: bb, b: sb, p: p, n: n, depth: depth });
  }
  function collideSphereSphere(a, b, out) {
    const d = V.sub(b.pos, a.pos), L = V.len(d), rs = a.shape.r + b.shape.r;
    if (L >= rs || L < 1e-12) return;
    const n = V.scale(d, 1 / L);
    out.push({ a: a, b: b, p: V.addScaled(a.pos, n, a.shape.r - (rs - L) / 2), n: n, depth: rs - L });
  }
  // ガター: 丸型（円弧、中心 (xc, yc)、半径 R）と角底（z ≥ zFlat: 床 yFlat と両側壁）
  function gutterContactForSphere(c, r, g, out, body, other) {
    // g: {side:+1/-1, xc, yc, R, xInner(レーン端), xOuter(キックバック内面), zFlat, yFlat, z0, z1}
    if (c.z < g.z0 || c.z > g.z1) return;
    const inX = (g.side > 0) ? (c.x > g.xInner - r && c.x < g.xOuter + r) : (c.x < -g.xInner + r && c.x > -g.xOuter - r);
    if (!inX) return;
    if (c.z < g.zFlat) { // 円弧（両縁の間だけ有効。縁の外側は縁の点との接触）
      const dx = c.x - g.xc, dy = c.y - g.yc, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 1e-9) return;
      let phi = Math.atan2(dy, dx);
      const lo = Math.min(g.phiIn, g.phiOut), hi = Math.max(g.phiIn, g.phiOut);
      if (phi > hi || phi < lo) { // 縁の外: 近い方の縁点との接触
        const pe = (Math.abs(phi - g.phiIn) < Math.abs(phi - g.phiOut)) ? g.phiIn : g.phiOut;
        const px = g.xc + g.R * Math.cos(pe), py = g.yc + g.R * Math.sin(pe);
        const ex = c.x - px, ey = c.y - py, de = Math.sqrt(ex * ex + ey * ey);
        if (de >= r || de < 1e-9) return;
        out.push({ a: other, b: body, p: { x: px, y: py, z: c.z }, n: { x: ex / de, y: ey / de, z: 0 }, depth: r - de });
        return;
      }
      const pen = r - (g.R - d);
      if (pen <= 0) return;
      const n = { x: -dx / d, y: -dy / d, z: 0 }; // 面→球（中心向き）
      out.push({ a: other, b: body, p: V.addScaled(c, n, -(r - pen / 2)), n: n, depth: pen });
    } else { // 角底
      const pen = r - (c.y - g.yFlat);
      if (pen > 0 && pen < 2 * r) out.push({ a: other, b: body, p: { x: c.x, y: g.yFlat, z: c.z }, n: { x: 0, y: 1, z: 0 }, depth: pen });
      // 内側の壁（レーン端の縦壁）: x = ±xInner
      const wx = g.side * g.xInner, dxw = (c.x - wx) * g.side; // 壁からガター側への距離
      if (dxw < r && dxw > -r && c.y < 0) out.push({ a: other, b: body, p: { x: wx, y: c.y, z: c.z }, n: { x: g.side, y: 0, z: 0 }, depth: r - dxw });
    }
  }
  function collideSphereGutter(sb, gb, out) { gutterContactForSphere(sb.pos, sb.shape.r, gb.shape, out, sb, gb); }

  // ボール(球) – ピン(回転体) 厳密
  function collideSpherePin(sb, pb, out) {
    const pin = pb.shape.pin, r = sb.shape.r;
    const lc = Q.rotateInv(pb.q, V.sub(sb.pos, pb.pos)); // ピン局所（y = 軸、原点 = 重心）
    const rho = Math.hypot(lc.x, lc.z), h = lc.y + pin.hCg;
    // 早期棄却
    if (rho - r > pin.maxR || h - r > pin.height || h + r < 0) return;
    const cp = BL.closestOnProfile(pin.pts, rho, h);
    if (cp.dist >= r) return;
    let nr = cp.nr, nh = cp.nh;
    if (cp.inside) { nr = -nr; nh = -nh; }
    const ux = rho > 1e-9 ? lc.x / rho : 1, uz = rho > 1e-9 ? lc.z / rho : 0;
    const nl = { x: nr * ux, y: nh, z: nr * uz };
    const pl = { x: cp.r * ux, y: cp.h - pin.hCg, z: cp.r * uz };
    const n = Q.rotate(pb.q, nl), p = V.add(pb.pos, Q.rotate(pb.q, pl));
    out.push({ a: pb, b: sb, p: p, n: n, depth: r - cp.dist });
  }
  // ピン(回転体) – 水平矩形（厳密: 各頂点の最下点）
  function collidePinRect(pb, rb, out) {
    const pin = pb.shape.pin, s = rb.shape, y0 = rb.pos.y;
    const a = pb.axisY();
    // 傾き方向 d: -up の軸に垂直な成分
    let dx = -a.x * (-a.y), dz = -a.z * (-a.y); // (0,-1,0) - ((0,-1,0)·a) a = (a.x a.y, -1 + a.y², a.z a.y)
    const dvx = a.x * a.y, dvy = -1 + a.y * a.y, dvz = a.z * a.y;
    const dl = Math.sqrt(dvx * dvx + dvy * dvy + dvz * dvz);
    const fullInside = pb.aabb.min.x >= s.x0 && pb.aabb.max.x <= s.x1 && pb.aabb.min.z >= s.z0 && pb.aabb.max.z <= s.z1;
    // 矩形の縁に跨るときは、縁の外にある球連鎖の球だけ「側面・角」との接触を追加（面上の接触は厳密法で扱う）
    if (!fullInside) collideChainRect(pb, rb, out, true);
    const cand = [];
    if (dl < 1e-4) { // ほぼ直立: 底面の円周 4 点
      const rb0 = pin.rBase - pin.edgeR;
      for (let k = 0; k < 4; k++) {
        const ang = k * Math.PI / 2, px = pb.pos.x + a.x * (-pin.hCg) + rb0 * Math.cos(ang), py = pb.pos.y + a.y * (-pin.hCg), pz = pb.pos.z + a.z * (-pin.hCg) + rb0 * Math.sin(ang);
        const depth = y0 - py; if (depth > -0.002 && px >= s.x0 && px <= s.x1 && pz >= s.z0 && pz <= s.z1) cand.push({ p: { x: px, y: py, z: pz }, depth: depth });
      }
    } else {
      const ddx = dvx / dl, ddy = dvy / dl, ddz = dvz / dl;
      const dn = pin.dense;
      for (let i = 0; i < dn.length; i++) {
        const v = dn[i], t = v.h - pin.hCg;
        const py = pb.pos.y + a.y * t + ddy * v.r;
        const depth = y0 - py;
        if (depth > -0.002) { const px = pb.pos.x + a.x * t + ddx * v.r, pz = pb.pos.z + a.z * t + ddz * v.r; if (px >= s.x0 && px <= s.x1 && pz >= s.z0 && pz <= s.z1) cand.push({ p: { x: px, y: py, z: pz }, depth: depth }); }
      }
    }
    if (!cand.length) return;
    // 深い順に並べ、離れた点を最大 4 つ
    cand.sort(function (u, w) { return w.depth - u.depth; });
    const picked = [];
    for (const c of cand) {
      if (c.depth <= 0 && picked.length) break;
      let ok = true;
      for (const q of picked) if (V.dist(q.p, c.p) < 0.02) { ok = false; break; }
      if (ok) picked.push(c);
      if (picked.length >= 4) break;
    }
    for (const c of picked) if (c.depth > 0) out.push({ a: rb, b: pb, p: c.p, n: { x: 0, y: 1, z: 0 }, depth: c.depth });
  }
  let _chainStamp = 0;
  function chainWorld(pb) {
    if (pb._chainStamp === _chainStamp && pb._chain) return pb._chain;
    const pin = pb.shape.pin, a = pb.axisY(), out = pb._chain || new Array(pin.chain.length);
    for (let i = 0; i < pin.chain.length; i++) { const c = pin.chain[i]; let o = out[i]; if (!o) o = out[i] = { x: 0, y: 0, z: 0, r: c.r }; o.x = pb.pos.x + a.x * c.y; o.y = pb.pos.y + a.y * c.y; o.z = pb.pos.z + a.z * c.y; o.r = c.r; }
    pb._chain = out; pb._chainStamp = _chainStamp; pb._axis = a;
    return out;
  }
  // 線分間の最短距離²（ピンの軸同士の粗判定）
  function segSegDist2(p1, d1, p2, d2, L1, L2) { // p + t d, t∈[0,L]（d は単位）
    const rx = p1.x - p2.x, ry = p1.y - p2.y, rz = p1.z - p2.z;
    const b = d1.x * d2.x + d1.y * d2.y + d1.z * d2.z, c = d1.x * rx + d1.y * ry + d1.z * rz, f = d2.x * rx + d2.y * ry + d2.z * rz;
    const den = 1 - b * b; let s0, t0;
    if (den > 1e-6) { s0 = (b * f - c) / den; t0 = (f - b * c) / den; } else { s0 = 0; t0 = f; }
    s0 = s0 < 0 ? 0 : s0 > L1 ? L1 : s0; t0 = (b * s0 + f); t0 = t0 < 0 ? 0 : t0 > L2 ? L2 : t0; s0 = (b * t0 - c); s0 = s0 < 0 ? 0 : s0 > L1 ? L1 : s0;
    const dx = rx + d1.x * s0 - d2.x * t0, dy = ry + d1.y * s0 - d2.y * t0, dz = rz + d1.z * s0 - d2.z * t0;
    return dx * dx + dy * dy + dz * dz;
  }
  function collideChainRect(pb, rb, out, edgesOnly) {
    const ch = chainWorld(pb), s = rb.shape, y = rb.pos.y;
    for (const c of ch) {
      if (edgesOnly && c.x >= s.x0 && c.x <= s.x1 && c.z >= s.z0 && c.z <= s.z1) continue;
      const cx = BL.clamp(c.x, s.x0, s.x1), cz = BL.clamp(c.z, s.z0, s.z1);
      const dx = c.x - cx, dy = c.y - y, dz = c.z - cz; if (dy < -c.r) continue;
      const d2 = dx * dx + dy * dy + dz * dz; if (d2 >= c.r * c.r) continue;
      const d = Math.sqrt(d2); const n = d > 1e-9 ? { x: dx / d, y: dy / d, z: dz / d } : { x: 0, y: 1, z: 0 };
      out.push({ a: rb, b: pb, p: { x: cx, y: y, z: cz }, n: n, depth: c.r - d });
    }
  }
  function collidePinPin(pa, pb, out) {
    const ca = chainWorld(pa), cb = chainWorld(pb);
    // 粗判定: 軸線分（重心を通る）同士の距離 > 2×最大半径 なら接触なし
    const A = pa.shape.pin, B = pb.shape.pin, ax = pa._axis, bx = pb._axis;
    const pA = { x: pa.pos.x + ax.x * A.bottom, y: pa.pos.y + ax.y * A.bottom, z: pa.pos.z + ax.z * A.bottom };
    const pB = { x: pb.pos.x + bx.x * B.bottom, y: pb.pos.y + bx.y * B.bottom, z: pb.pos.z + bx.z * B.bottom };
    const rr = A.maxR + B.maxR + 0.002;
    if (segSegDist2(pA, ax, pB, bx, A.height, B.height) > rr * rr) return;
    for (let i = 0; i < ca.length; i++) {
      const A = ca[i];
      for (let j = 0; j < cb.length; j++) {
        const B = cb[j], dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, rs = A.r + B.r, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= rs * rs || d2 < 1e-12) continue;
        const d = Math.sqrt(d2), n = { x: dx / d, y: dy / d, z: dz / d };
        out.push({ a: pa, b: pb, p: { x: A.x + n.x * (A.r - (rs - d) / 2), y: A.y + n.y * (A.r - (rs - d) / 2), z: A.z + n.z * (A.r - (rs - d) / 2) }, n: n, depth: rs - d });
      }
    }
  }
  function collidePinBox(pb, bb, out) {
    const ch = chainWorld(pb), n0 = out.length;
    for (const c of ch) collideSphereBox({ pos: c, shape: { r: c.r }, _pin: pb }, bb, out);
    // 上で b に仮オブジェクトが入るので差し替え
    for (let i = out.length - 1; i >= n0; i--) if (out[i].b && out[i].b._pin === pb) out[i].b = pb;
    // スイープの降下中・後方掃き中: 板に跨ったピンは後方（ピット側）へ押し出す（実機の前面スカート相当、C）
    if (bb.shape.wedgeBack && (bb.v.y < -0.05 || bb.v.z > 0.05)) {
      for (let i = n0; i < out.length; i++) { const c = out[i]; if (c.n.z < 0.3) { const ny = c.n.y * 0.3, L = Math.sqrt(ny * ny + 1); c.n = { x: 0, y: ny / L, z: 1 / L }; } }
    }
  }
  function collidePinGutter(pb, gb, out) { const ch = chainWorld(pb); for (const c of ch) gutterContactForSphere(c, c.r, gb.shape, out, pb, gb); }
  function collidePinSphereChain(pb, sb, out) { // ボール–ピン（球連鎖版、未使用・比較用）
    const ch = chainWorld(pb);
    for (const c of ch) { const tmp = []; collideSphereSphere({ pos: c, shape: { r: c.r } }, sb, tmp); for (const k of tmp) { k.a = pb; out.push(k); } }
  }

  function narrow(a, b, out) {
    const ta = a.shape.type, tb = b.shape.type;
    if (ta === 'sphere' && tb === 'sphere') return collideSphereSphere(a, b, out);
    if (ta === 'sphere' && tb === 'rect') return collideSphereRect(a, b, out);
    if (ta === 'rect' && tb === 'sphere') return collideSphereRect(b, a, out);
    if (ta === 'sphere' && tb === 'box') return collideSphereBox(a, b, out);
    if (ta === 'box' && tb === 'sphere') return collideSphereBox(b, a, out);
    if (ta === 'sphere' && tb === 'gutter') return collideSphereGutter(a, b, out);
    if (ta === 'gutter' && tb === 'sphere') return collideSphereGutter(b, a, out);
    if (ta === 'sphere' && tb === 'pin') return collideSpherePin(a, b, out);
    if (ta === 'pin' && tb === 'sphere') return collideSpherePin(b, a, out);
    if (ta === 'pin' && tb === 'rect') return collidePinRect(a, b, out);
    if (ta === 'rect' && tb === 'pin') return collidePinRect(b, a, out);
    if (ta === 'pin' && tb === 'pin') return collidePinPin(a, b, out);
    if (ta === 'pin' && tb === 'box') return collidePinBox(a, b, out);
    if (ta === 'box' && tb === 'pin') return collidePinBox(b, a, out);
    if (ta === 'pin' && tb === 'gutter') return collidePinGutter(a, b, out);
    if (ta === 'gutter' && tb === 'pin') return collidePinGutter(b, a, out);
  }

  // ---- ワールド ----
  function World(opts) {
    opts = opts || {};
    this.bodies = []; this.statics = [];
    this.gravity = opts.gravity !== undefined ? opts.gravity : -9.80665;
    this.iterations = opts.iterations || 10;
    this.posIterations = opts.posIterations || 4;
    this.slop = 0.0005; this.beta = 0.25;
    this.restitutionThreshold = 0.25;  // [m/s] これ未満は反発なし（C）
    this.sleepLin = 0.03; this.sleepAng = 0.25; this.sleepTime = 0.4;
    this.time = 0; this.stepCount = 0;
    this.contacts = [];
    this.muCallback = null;   // (ballBody, point) -> μ（ボール–レーン）
    this.rollingResistance = DB.friction.rollingResistance;
    this.events = [];         // 衝撃イベント {t, kind, a, b, p, J, vn}
    this.impactThreshold = 0.05; // [N·s]
    this.ledger = { keResidualMax: 0, keResidualSum: 0, keInjected: 0, steps: 0, momentumResidualMax: 0, kinWork: 0 };
    this.ledgerEnabled = opts.ledger !== false;
    this.pairFilter = null;   // (a,b) -> bool
  }
  World.prototype.add = function (b) { (b.kind === 'dynamic' ? this.bodies : this.statics).push(b); b.updateAABB(); return b; };
  World.prototype.remove = function (b) {
    let i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1);
    i = this.statics.indexOf(b); if (i >= 0) this.statics.splice(i, 1);
  };
  World.prototype.dynamicKE = function () { let e = 0; for (const b of this.bodies) if (!b.sleeping && b.enabled) e += b.kineticEnergy(); return e; };
  World.prototype.dynamicMomentum = function () { const p = V.v(); for (const b of this.bodies) if (b.enabled) { p.x += b.mass * b.v.x; p.y += b.mass * b.v.y; p.z += b.mass * b.v.z; } return p; };

  World.prototype.step = function (dt) {
    const g = this.gravity, bodies = this.bodies, statics = this.statics;
    _chainStamp++;
    // 1. 重力
    for (const b of bodies) { if (!b.enabled || b.sleeping) continue; b.v.y += g * dt; }
    // 2. AABB
    for (const b of bodies) if (b.enabled) b.updateAABB();
    for (const s of statics) if (s.enabled && s.kind === 'kinematic') s.updateAABB();
    // 3–4. 接触生成
    const contacts = [];
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i]; if (!a.enabled) continue;
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j]; if (!b.enabled) continue;
        if (a.sleeping && b.sleeping) continue;
        if (!aabbOverlap(a.aabb, b.aabb)) continue;
        if (this.pairFilter && !this.pairFilter(a, b)) continue;
        narrow(a, b, contacts);
      }
      for (let j = 0; j < statics.length; j++) {
        const s = statics[j]; if (!s.enabled) continue;
        if (a.sleeping && s.kind !== 'kinematic') continue;
        if (!aabbOverlap(a.aabb, s.aabb)) continue;
        if (this.pairFilter && !this.pairFilter(a, s)) continue;
        narrow(a, s, contacts);
      }
    }
    // 起床（動いている相手と接触したら起こす）
    for (const c of contacts) {
      const a = c.a, b = c.b;
      if (a.sleeping && (b.kind === 'kinematic' || (b.kind === 'dynamic' && !b.sleeping))) a.wake();
      if (b.sleeping && (a.kind === 'kinematic' || (a.kind === 'dynamic' && !a.sleeping))) b.wake();
    }
    // 準備
    for (const b of bodies) b.contactCount = 0;
    let keBefore = 0; if (this.ledgerEnabled) keBefore = this.dynamicKE();
    let pBefore = null; if (this.ledgerEnabled) pBefore = this.dynamicMomentum();
    for (const c of contacts) this.prepareContact(c, dt);
    // 5. 速度反復
    for (let it = 0; it < this.iterations; it++) for (const c of contacts) this.solveContact(c);
    // 転がり抵抗（ボール–レーン、slip 小のとき）
    for (const c of contacts) if (c.isBallLane || c.isBallGutter) this.applyRollingResistance(c, dt);
    // 6. 位置積分
    for (const b of bodies) {
      if (!b.enabled || b.sleeping) continue;
      b.pos.x += b.v.x * dt; b.pos.y += b.v.y * dt; b.pos.z += b.v.z * dt;
      // 自由回転（ボディ系）: ω_b' = ω_b + dt·I⁻¹(−ω_b × I ω_b)（ジャイロ項）、回転エネルギーを厳密に保つよう |ω| を再正規化。
      // 姿勢は旧 ω で進め、新姿勢で ω_b をワールドへ戻す（運動エネルギーはボディ系で不変 → 台帳が閉じる）
      const wb = Q.rotateInv(b.q, b.w);
      const Lx = b.Ib.x * wb.x, Ly = b.Ib.y * wb.y, Lz = b.Ib.z * wb.z;
      const eOld = Lx * wb.x + Ly * wb.y + Lz * wb.z;
      const tx = -(wb.y * Lz - wb.z * Ly), ty = -(wb.z * Lx - wb.x * Lz), tz = -(wb.x * Ly - wb.y * Lx);
      wb.x += dt * tx * b.invIb.x; wb.y += dt * ty * b.invIb.y; wb.z += dt * tz * b.invIb.z;
      const e1 = b.Ib.x * wb.x * wb.x + b.Ib.y * wb.y * wb.y + b.Ib.z * wb.z * wb.z;
      if (e1 > 1e-12 && eOld > 1e-12) { const sc = Math.sqrt(eOld / e1); wb.x *= sc; wb.y *= sc; wb.z *= sc; }
      b.q = Q.integrate(b.q, b.w, dt);
      b.updateInertia();
      b.w = Q.rotate(b.q, wb);
    }
    // 7. 位置補正（擬似速度）
    for (const b of bodies) { V.set(b.vp, 0, 0, 0); V.set(b.wp, 0, 0, 0); }
    for (let it = 0; it < this.posIterations; it++) for (const c of contacts) this.solvePosition(c, dt);
    for (const b of bodies) {
      if (!b.enabled || b.sleeping) continue;
      b.pos.x += b.vp.x * dt; b.pos.y += b.vp.y * dt; b.pos.z += b.vp.z * dt;
      if (V.len2(b.wp) > 0) { const wb = Q.rotateInv(b.q, b.w); b.q = Q.integrate(b.q, b.wp, dt); b.updateInertia(); b.w = Q.rotate(b.q, wb); } // 姿勢補正でもボディ系 ω を保つ（回転エネルギー不変）
    }
    // 8. スリープ
    for (const b of bodies) {
      if (!b.enabled || b.sleeping || !b.canSleep) continue;
      if (V.len2(b.v) < this.sleepLin * this.sleepLin && V.len2(b.w) < this.sleepAng * this.sleepAng) { b.sleepTimer += dt; if (b.sleepTimer > this.sleepTime) b.sleep(); }
      else b.sleepTimer = 0;
    }
    // 9. 台帳
    if (this.ledgerEnabled) {
      const keAfter = this.dynamicKE();
      let kinWork = 0; for (const c of contacts) kinWork += Math.max(0, c.kinWork || 0); // 運動学的駆動体が「した」仕事だけ許容
      const resid = keAfter - keBefore - kinWork;
      const L = this.ledger; L.steps++;
      if (resid > L.keResidualMax) L.keResidualMax = resid;
      if (resid > 0) L.keInjected += resid;
      L.keResidualSum += resid; L.kinWork += kinWork;
      // 運動量: 変化 = 重力 + 静的/運動学的接触インパルス
      const pAfter = this.dynamicMomentum();
      let Jx = 0, Jy = 0, Jz = 0, mSum = 0;
      for (const b of bodies) if (b.enabled && !b.sleeping) mSum += b.mass;
      for (const c of contacts) if (c.extJ) { Jx += c.extJ.x; Jy += c.extJ.y; Jz += c.extJ.z; }
      const rx = pAfter.x - pBefore.x - Jx, ry = pAfter.y - pBefore.y - Jy, rz = pAfter.z - pBefore.z - Jz;
      const mr = Math.sqrt(rx * rx + ry * ry + rz * rz);
      if (mr > L.momentumResidualMax) L.momentumResidualMax = mr;
    }
    this.contacts = contacts;
    this.time += dt; this.stepCount++;
  };

  World.prototype.prepareContact = function (c, dt) {
    const a = c.a, b = c.b, n = c.n;
    const pr = pairParams(a, b);
    c.e = pr.e; c.mu = pr.mu;
    c.isBallLane = (a.mat === 'ball' && (b.mat === 'lane' || b.mat === 'deck')) || (b.mat === 'ball' && (a.mat === 'lane' || a.mat === 'deck'));
    c.isBallGutter = (a.mat === 'ball' && b.mat === 'gutter') || (b.mat === 'ball' && a.mat === 'gutter');
    if (c.isBallLane && this.muCallback) c.mu = this.muCallback(a.mat === 'ball' ? a : b, c.p);
    c.ra = V.sub(c.p, a.pos); c.rb = V.sub(c.p, b.pos);
    const t = V.tangents(n); c.t1 = t[0]; c.t2 = t[1];
    c.Kn = this.effMass(c, n); c.Kt1 = this.effMass(c, c.t1); c.Kt2 = this.effMass(c, c.t2);
    c.jn = 0; c.jt1 = 0; c.jt2 = 0; c.kinWork = 0; c.extJ = null;
    // 反発の目標速度（解く前の相対法線速度）
    const vrel = V.sub(b.velocityAt(c.p), a.velocityAt(c.p));
    const vn = V.dot(vrel, n);
    c.vn0 = vn;
    c.bounce = (vn < -this.restitutionThreshold) ? -c.e * vn : 0;
    a.contactCount++; b.contactCount++;
  };
  World.prototype.effMass = function (c, d) {
    const a = c.a, b = c.b;
    let k = a.invMass + b.invMass;
    if (a.invMass > 0) { const rn = V.cross(c.ra, d); const t = M3.mulVec(a.invIw, rn); k += V.dot(V.cross(t, c.ra), d); }
    if (b.invMass > 0) { const rn = V.cross(c.rb, d); const t = M3.mulVec(b.invIw, rn); k += V.dot(V.cross(t, c.rb), d); }
    return k > 1e-12 ? 1 / k : 0;
  };
  World.prototype.applyImpulse = function (c, J) { // J: ワールドベクトル（b に +J、a に −J）
    const a = c.a, b = c.b;
    if (a.invMass > 0) {
      a.v.x -= J.x * a.invMass; a.v.y -= J.y * a.invMass; a.v.z -= J.z * a.invMass;
      const r = c.ra, cx = r.y * J.z - r.z * J.y, cy = r.z * J.x - r.x * J.z, cz = r.x * J.y - r.y * J.x, m = a.invIw;
      a.w.x -= m[0] * cx + m[1] * cy + m[2] * cz; a.w.y -= m[3] * cx + m[4] * cy + m[5] * cz; a.w.z -= m[6] * cx + m[7] * cy + m[8] * cz;
    }
    if (b.invMass > 0) {
      b.v.x += J.x * b.invMass; b.v.y += J.y * b.invMass; b.v.z += J.z * b.invMass;
      const r = c.rb, cx = r.y * J.z - r.z * J.y, cy = r.z * J.x - r.x * J.z, cz = r.x * J.y - r.y * J.x, m = b.invIw;
      b.w.x += m[0] * cx + m[1] * cy + m[2] * cz; b.w.y += m[3] * cx + m[4] * cy + m[5] * cz; b.w.z += m[6] * cx + m[7] * cy + m[8] * cz;
    }
    // 台帳: 運動学的/静的相手からの外部インパルス、運動学的相手の仕事
    if (a.invMass === 0 || b.invMass === 0) {
      const sgn = (a.invMass === 0) ? 1 : -1; // 動的側に掛かる向き
      if (!c.extJ) c.extJ = V.v();
      c.extJ.x += sgn * J.x; c.extJ.y += sgn * J.y; c.extJ.z += sgn * J.z;
      const kin = a.invMass === 0 ? a : b;
      if (kin.kind === 'kinematic' || kin.surfaceVel) { const vk = kin.velocityAt(c.p); c.kinWork += sgn * V.dot(J, vk); }
    }
  };
  // 接触点での相対速度（b − a）を _vr に書く（割り当てなし）
  const _vr = { x: 0, y: 0, z: 0 };
  function relVel(c) {
    const a = c.a, b = c.b, ra = c.ra, rb = c.rb;
    let bx = b.v.x + (b.w.y * rb.z - b.w.z * rb.y), by = b.v.y + (b.w.z * rb.x - b.w.x * rb.z), bz = b.v.z + (b.w.x * rb.y - b.w.y * rb.x);
    let ax = a.v.x + (a.w.y * ra.z - a.w.z * ra.y), ay = a.v.y + (a.w.z * ra.x - a.w.x * ra.z), az = a.v.z + (a.w.x * ra.y - a.w.y * ra.x);
    if (b.surfaceVel) { bx += b.surfaceVel.x; by += b.surfaceVel.y; bz += b.surfaceVel.z; }
    if (a.surfaceVel) { ax += a.surfaceVel.x; ay += a.surfaceVel.y; az += a.surfaceVel.z; }
    _vr.x = bx - ax; _vr.y = by - ay; _vr.z = bz - az; return _vr;
  }
  const _J = { x: 0, y: 0, z: 0 };
  World.prototype.solveContact = function (c) {
    const n = c.n;
    let vr = relVel(c);
    const vn = vr.x * n.x + vr.y * n.y + vr.z * n.z;
    let dj = c.Kn * (c.bounce - vn);
    const j0 = c.jn; c.jn = Math.max(0, j0 + dj); dj = c.jn - j0;
    if (dj !== 0) { _J.x = n.x * dj; _J.y = n.y * dj; _J.z = n.z * dj; this.applyImpulse(c, _J); }
    if (c.mu > 0 && c.jn > 0) {
      vr = relVel(c);
      const t1 = c.t1, t2 = c.t2;
      const vt1 = vr.x * t1.x + vr.y * t1.y + vr.z * t1.z, vt2 = vr.x * t2.x + vr.y * t2.y + vr.z * t2.z;
      let n1 = c.jt1 - c.Kt1 * vt1, n2 = c.jt2 - c.Kt2 * vt2;
      const maxF = c.mu * c.jn, m2 = n1 * n1 + n2 * n2;
      if (m2 > maxF * maxF) { const s = maxF / Math.sqrt(m2); n1 *= s; n2 *= s; }
      const d1 = n1 - c.jt1, d2 = n2 - c.jt2; c.jt1 = n1; c.jt2 = n2;
      if (d1 !== 0 || d2 !== 0) { _J.x = t1.x * d1 + t2.x * d2; _J.y = t1.y * d1 + t2.y * d2; _J.z = t1.z * d1 + t2.z * d2; this.applyImpulse(c, _J); }
    }
  };
  World.prototype.solvePosition = function (c, dt) {
    if (c.depth <= this.slop) return;
    const a = c.a, b = c.b, n = c.n;
    const vpa = a.invMass > 0 ? V.add(a.vp, V.cross(a.wp, c.ra)) : V.v();
    const vpb = b.invMass > 0 ? V.add(b.vp, V.cross(b.wp, c.rb)) : V.v();
    const vn = V.dot(V.sub(vpb, vpa), n);
    const target = this.beta * (c.depth - this.slop) / dt;
    let dj = c.Kn * (target - vn);
    const j0 = c.jp || 0; const jn = Math.max(0, j0 + dj); dj = jn - j0; c.jp = jn;
    if (dj === 0) return;
    if (a.invMass > 0) { a.vp.x -= n.x * dj * a.invMass; a.vp.y -= n.y * dj * a.invMass; a.vp.z -= n.z * dj * a.invMass; const dw = M3.mulVec(a.invIw, V.cross(c.ra, V.scale(n, dj))); a.wp.x -= dw.x; a.wp.y -= dw.y; a.wp.z -= dw.z; }
    if (b.invMass > 0) { b.vp.x += n.x * dj * b.invMass; b.vp.y += n.y * dj * b.invMass; b.vp.z += n.z * dj * b.invMass; const dw = M3.mulVec(b.invIw, V.cross(c.rb, V.scale(n, dj))); b.wp.x += dw.x; b.wp.y += dw.y; b.wp.z += dw.z; }
  };
  World.prototype.applyRollingResistance = function (c, dt) {
    const ball = c.a.mat === 'ball' ? c.a : c.b;
    if (c.jn <= 0) return;
    const vrel = V.sub(c.b.velocityAt(c.p), c.a.velocityAt(c.p));
    const slip = Math.sqrt(vrel.x * vrel.x + vrel.z * vrel.z);
    if (slip > DB.friction.slipRollThreshold * 3) return; // 転がり中のみ
    const sp = Math.sqrt(ball.v.x * ball.v.x + ball.v.z * ball.v.z);
    if (sp < 1e-4) return;
    const dv = Math.min(sp, this.rollingResistance * 9.80665 * dt);
    const f = (sp - dv) / sp;
    ball.v.x *= f; ball.v.z *= f;
    // 転がりを保つよう水平軸まわりの ω も同比率で（鉛直軸まわりのスピンは保持）
    ball.w.x *= f; ball.w.z *= f;
    c.rollLoss = dv;
  };
  World.prototype.impactEvents = function () { // 直近ステップの衝撃イベント
    const ev = [];
    for (const c of this.contacts) if (c.jn > this.impactThreshold && c.vn0 < -0.3) ev.push({ t: this.time, a: c.a, b: c.b, p: c.p, J: c.jn, vn: c.vn0 });
    return ev;
  };

  // ---- 便利コンストラクタ ----
  BL.makeBall = function (spec, pos) {
    spec = spec || {};
    const m = spec.mass || 15 * BL.LB, r = spec.radius || DB.ball.radius;
    const rg = spec.rg || 2.55 * BL.IN, diff = spec.diff || 0.03 * BL.IN, idiff = spec.intDiff || 0;
    // 主軸: y' 最小 RG（Ji ら: I_y' = m RG², I_x' = m (RG+Diff)², I_z' = m (RG+Diff+IntDiff)²）
    const Ib = { x: m * (rg + diff) * (rg + diff), y: m * rg * rg, z: m * (rg + diff + idiff) * (rg + diff + idiff) };
    const b = new Body({ name: spec.name || 'ball', kind: 'dynamic', mat: 'ball', shape: { type: 'sphere', r: r }, pos: pos, mass: m, Ib: Ib });
    b.spec = spec; b.coverMu = spec.coverMu || 1.0;
    return b;
  };
  BL.makePin = function (pinShape, pos, mass) {
    mass = mass || pinShape.mass;
    const k = mass / pinShape.mass;
    const b = new Body({ name: 'pin', kind: 'dynamic', mat: 'pin', shape: { type: 'pin', pin: pinShape }, pos: pos, mass: mass, Ib: { x: pinShape.It * k, y: pinShape.Ia * k, z: pinShape.It * k } });
    return b;
  };
  BL.makeRect = function (name, mat, y, x0, x1, z0, z1, opts) {
    opts = opts || {};
    return new Body({ name: name, kind: opts.kinematic ? 'kinematic' : 'static', mat: mat, shape: { type: 'rect', x0: x0, x1: x1, z0: z0, z1: z1 }, pos: { x: 0, y: y, z: 0 }, surfaceVel: opts.surfaceVel || null });
  };
  BL.makeBox = function (name, mat, pos, half, opts) {
    opts = opts || {};
    return new Body({ name: name, kind: opts.kinematic ? 'kinematic' : 'static', mat: mat, shape: { type: 'box', half: half }, pos: pos, q: opts.q });
  };
  BL.makeGutter = function (side, opts) {
    const L = DB.lane, xi = L.width / 2, xo = xi + L.gutterWidth, chord = L.gutterWidth, sag = L.gutterDepth;
    const R = (chord * chord / 4 + sag * sag) / (2 * sag);
    const yc = -sag + R, xc = side * (xi + xo) / 2;
    const g = { type: 'gutter', side: side, xInner: xi, xOuter: xo, xc: xc, yc: yc, R: R,
      phiIn: Math.atan2(-yc, side * xi - xc), phiOut: Math.atan2(-yc, side * xo - xc),
      zFlat: L.flatGutterStart, yFlat: -L.flatGutterDepth, z0: (opts && opts.z0) || -0.2, z1: L.totalLength + 0.02,
      xmin: side > 0 ? xi - 0.01 : -xo - 0.01, xmax: side > 0 ? xo + 0.01 : -xi + 0.01 };
    return new Body({ name: 'gutter' + (side > 0 ? 'R' : 'L'), kind: 'static', mat: 'gutter', shape: g, pos: V.v() });
  };

  BL.Body = Body; BL.World = World; BL.pairParams = pairParams; BL.narrow = narrow;
  BL.collideSpherePin = collideSpherePin;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — レーンとオイル（bowl_lane.js）
 * オイル格子（39 ボード × 0.5 ft）、塗布規則からのパターン生成、μ(u)、吸収とキャリーダウン、
 * レーン静的形状（レーン面・ガター・キックバック・ピット・バンド・クッション・バンパー）。
 */
(function (BL) {
  'use strict';
  const DB = BL.DB, V = BL.V, FT = BL.FT;

  // ---- オイル格子 ----
  function OilGrid(opts) {
    opts = opts || {};
    this.nb = DB.lane.boards; this.cellFt = DB.oil.cellFt;
    this.nz = Math.ceil(60 / this.cellFt) + 2; // 0..61 ft
    this.u = new Float64Array(this.nb * this.nz);
    this.pattern = null; this.throws = 0; this.appliedmL = 0;
  }
  OilGrid.prototype.idx = function (bi, zi) { return zi * this.nb + bi; };
  OilGrid.prototype.cellAt = function (x, z) { // x,z [m] → (bi, zi) or null
    const b = DB.xToBoard(x); const bi = Math.round(b) - 1; if (bi < 0 || bi >= this.nb) return null;
    const zi = Math.floor(z / FT / this.cellFt); if (zi < 0 || zi >= this.nz) return null;
    return { bi: bi, zi: zi };
  };
  OilGrid.prototype.unitsAt = function (x, z) { const c = this.cellAt(x, z); return c ? this.u[this.idx(c.bi, c.zi)] : 0; };
  OilGrid.prototype.clear = function () { this.u.fill(0); this.appliedmL = 0; this.throws = 0; };
  // 塗布規則からパターンを生成。1 load = 指定ボード範囲を横断 1 回、uL/board を距離区間に均等配分
  OilGrid.prototype.applyPattern = function (pat) {
    this.clear(); this.pattern = pat;
    const perUnit = DB.oil.unitPerBoardFt_uL;
    let total = 0;
    for (const L of pat.loads) {
      const b0 = L.start, b1 = this.nb + 1 - L.stop; // Kegel "s to s"
      const zA = Math.min(L.from, L.to), zB = Math.max(L.from, L.to);
      const zi0 = Math.floor(zA / this.cellFt), zi1 = Math.min(this.nz - 1, Math.floor(zB / this.cellFt)), nCells = zi1 - zi0 + 1;
      const uLperBoardFt = L.uL * (L.loads || 1) / (nCells * this.cellFt); // 塗布区間のセルに均等配分（総量を保つ）
      const units = uLperBoardFt / perUnit;
      for (let b = b0; b <= b1; b++) {
        const bi = b - 1;
        for (let zi = zi0; zi <= zi1; zi++) this.u[this.idx(bi, zi)] += units;
        total += L.uL * (L.loads || 1);
      }
    }
    this.appliedmL = total / 1000;
    return this.appliedmL;
  };
  OilGrid.prototype.totalmL = function () {
    // units → mL: 1 unit = 0.0167 mL/ft²、セル面積 = ボード幅(ft) × cellFt
    const cellArea = (DB.lane.boardWidth / FT) * this.cellFt; let s = 0;
    for (let i = 0; i < this.u.length; i++) s += this.u[i];
    return s * 0.0167 * cellArea;
  };
  OilGrid.prototype.profileAtFt = function (zFt) { // ボード別 units
    const zi = Math.min(this.nz - 1, Math.floor(zFt / this.cellFt)); const out = new Array(this.nb);
    for (let bi = 0; bi < this.nb; bi++) out[bi] = this.u[this.idx(bi, zi)]; return out;
  };
  OilGrid.prototype.compositeByBoard = function () { // 全長の合計（Kegel の composite）
    const out = new Array(this.nb).fill(0);
    for (let zi = 0; zi < this.nz; zi++) for (let bi = 0; bi < this.nb; bi++) out[bi] += this.u[this.idx(bi, zi)];
    return out;
  };
  OilGrid.prototype.mu = function (x, z, coverMu) {
    const u = this.unitsAt(x, z), F = DB.friction;
    const muDry = F.muDry * (coverMu || 1);
    return muDry - (muDry - F.muOil) * (1 - Math.exp(-u / F.u0));
  };
  // ボール通過: 接触点セルから吸収し、ボール上のオイル q を下流へ置く。ball.oilQ を使う
  OilGrid.prototype.ballPass = function (ball, x, z, dz) {
    const c = this.cellAt(x, z); if (!c) return;
    const O = DB.oil;
    if (ball.oilQ === undefined) ball.oilQ = 0;
    const cap = O.ballOilCapacity * (1 + O.flareFactor * ((ball.spec && ball.spec.diff) || 0) / (0.06 * BL.IN));
    // セル幅を跨ぐ 3 ボード分（中心 1.0、両隣 0.5）
    const w = [0.5, 1.0, 0.5], frac = Math.min(1, Math.abs(dz) / (this.cellFt * FT));
    for (let k = -1; k <= 1; k++) {
      const bi = c.bi + k; if (bi < 0 || bi >= this.nb) continue;
      const i = this.idx(bi, c.zi), u = this.u[i];
      const eff = Math.max(0, 1 - ball.oilQ / cap);
      const take = u * O.absorbPerPass * w[k + 1] * frac * eff;
      this.u[i] = u - take; ball.oilQ += take;
      const put = ball.oilQ * O.depositRate * w[k + 1] * frac * 0.2;
      this.u[i] += put; ball.oilQ -= put;
    }
  };
  OilGrid.prototype.snapshot = function () { return Float64Array.from(this.u); };

  // ---- レーン静的形状（全レーン共通、キャッシュ）----
  let _statics = null;
  function buildLaneStatics() {
    if (_statics) return _statics;
    const L = DB.lane, P = DB.pinsetter, hw = L.width / 2, xo = hw + L.gutterWidth;
    const deckEnd = L.totalLength, cushZ = L.pitCushionZ, pitY = -L.pitFloorBelowDeck;
    const list = [];
    // レーン面（アプローチ〜デッキ後端）
    list.push(BL.makeRect('lane', 'lane', 0, -hw, hw, -L.approachLength - 0.5, deckEnd));
    // ガター
    list.push(BL.makeGutter(+1)); list.push(BL.makeGutter(-1));
    // キャッピング（ガター外側の平面、レーンと同高さ）
    list.push(BL.makeRect('capR', 'kick', 0, xo, xo + 0.3, -L.approachLength, L.kickbackStartZ));
    list.push(BL.makeRect('capL', 'kick', 0, -xo - 0.3, -xo, -L.approachLength, L.kickbackStartZ));
    // キックバック（内面 x = ±spacing/2）。実機ではピンデッキ手前 15 in から後方だが、その手前も
    // 分割キャッピングの立ち上がり（ガター外壁）が同じ面にあるので、壁は全長にわたって置く（C）
    const kx = L.kickbackSpacing / 2, kt = 0.04, kh = L.kickbackHeight + 0.3, kz0 = -L.approachLength - 0.5, kz1 = cushZ + 0.2;
    list.push(BL.makeBox('kickR', 'kick', { x: kx + kt / 2, y: (kh) / 2 + pitY, z: (kz0 + kz1) / 2 }, { x: kt / 2, y: (kh - pitY) / 2, z: (kz1 - kz0) / 2 }));
    list.push(BL.makeBox('kickL', 'kick', { x: -kx - kt / 2, y: (kh) / 2 + pitY, z: (kz0 + kz1) / 2 }, { x: kt / 2, y: (kh - pitY) / 2, z: (kz1 - kz0) / 2 }));
    // ピット床 = トランスポートバンド（後方へ動く面）
    const band = BL.makeRect('band', 'band', pitY, -kx, kx, deckEnd - 0.02, cushZ + 0.02, { surfaceVel: { x: 0, y: 0, z: P.bandSpeed } });
    list.push(band);
    // デッキ後端の垂直面（テールプランク端）: ピンがデッキ下に潜らないように
    list.push(BL.makeBox('tail', 'kick', { x: 0, y: pitY / 2, z: deckEnd - 0.03 }, { x: hw, y: -pitY / 2, z: 0.03 })); // 幅はレーン分だけ（ガターはピットへ開いている）
    // リアクッション（低反発）
    list.push(BL.makeBox('cushion', 'cushion', { x: 0, y: 0.35 + pitY, z: cushZ + 0.06 }, { x: kx, y: 0.65, z: 0.06 }));
    _statics = { list: list, band: band };
    return _statics;
  }

  // バンパー（ガター内に上がるレール、レーン端の少し外側）: 運動学的な箱（enabled で出し入れ）
  function makeBumpers() {
    const L = DB.lane, hw = L.width / 2, z0 = 0.5, z1 = L.foulToHeadPin - 1.0;
    // レール: ガター上、内面はレーン端の 2 cm 外、上端 0.14 m（ボール中心 0.109 より上 → 常に側面での接触、C）
    const half = { x: 0.025, y: 0.07, z: (z1 - z0) / 2 };
    const R = BL.makeBox('bumperR', 'bumper', { x: hw + 0.045, y: 0.07, z: (z0 + z1) / 2 }, half, { kinematic: true });
    const Lb = BL.makeBox('bumperL', 'bumper', { x: -hw - 0.045, y: 0.07, z: (z0 + z1) / 2 }, half, { kinematic: true });
    R.enabled = false; Lb.enabled = false;
    return [R, Lb];
  }

  // レーンのワールドを作る（静的形状は共有）
  function makeLaneWorld(oil, opts) {
    opts = opts || {};
    const w = new BL.World({ iterations: opts.iterations || 10, ledger: opts.ledger !== false });
    const S = buildLaneStatics();
    for (const s of S.list) w.add(s);
    const bumpers = makeBumpers(); for (const b of bumpers) w.add(b);
    w.muCallback = function (ball, p) { return oil ? oil.mu(p.x, p.z, ball.coverMu) : DB.friction.muDry; };
    w.bumpers = bumpers; w.band = S.band;
    return w;
  }

  BL.OilGrid = OilGrid; BL.buildLaneStatics = buildLaneStatics; BL.makeLaneWorld = makeLaneWorld; BL.makeBumpers = makeBumpers;
  BL.getPattern = function (id) { for (const p of DB.oil.patterns) if (p.id === id) return p; return DB.oil.patterns[0]; };
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — 投球モデルと 1 投シミュレーション（bowl_delivery.js）
 * 投球パラメータ（立ち位置ボード・発射角・速度・回転数・軸回転・軸傾斜・ロフト・技能ノイズ）→ ボール初期状態。
 * simulateThrow: レーンワールドにピン 10 本を置いて 1 投を回し、倒ピン・入射角・軌道を返す（ピンセッターなし）。
 */
(function (BL) {
  'use strict';
  const DB = BL.DB, V = BL.V, Q = BL.Q, FT = BL.FT;

  // 投球パラメータ → 初期状態
  // p: {board (発射点ボード, ファウルライン上), angleDeg (右+), speed [m/s], rpm, rotDeg (axis rotation 0–90), tiltDeg (axis tilt 0–90),
  //     loft [m], hand: 'R'|'L', ball: spec, sigTheta, sigBoard, cvSpeed, cvRev}
  function makeThrow(p, rng) {
    p = Object.assign({ board: 17, angleDeg: 2.0, speed: 8.0, rpm: 300, rotDeg: 45, tiltDeg: 15, loft: 0.3, hand: 'R', sigTheta: 0, sigBoard: 0, cvSpeed: 0, cvRev: 0 }, p);
    const n = rng ? function (s) { return s > 0 ? rng.normal(0, s) : 0; } : function () { return 0; };
    const hand = p.hand === 'L' ? -1 : 1;
    const board = p.board + n(p.sigBoard);
    const ang = BL.rad((p.angleDeg + n(p.sigTheta)) * hand);
    const speed = Math.max(1, p.speed * (1 + n(p.cvSpeed)));
    const Om = Math.max(0, p.rpm * (1 + n(p.cvRev))) * 2 * Math.PI / 60;
    const rho = BL.rad(p.rotDeg), tau = BL.rad(p.tiltDeg);
    const R = DB.ball.radius;
    const x0 = DB.boardX(board), z0 = 0.0;
    const dir = { x: Math.sin(ang), z: Math.cos(ang) };
    // ロフト: 距離 loft で着地する放物線
    const L = Math.max(0.05, p.loft), h0 = R + 0.04;
    const tFly = L / (speed * dir.z), vy = Math.max(-1.0, (0.5 * 9.80665 * tFly * tFly - (h0 - R)) / tFly);
    // 回転軸（右投げ）: ω = Ω(+cosτcosρ, +sinτ, +cosτsinρ)
    //   ω_x>0 = 前進回転（接触点速度 v_z − ω_x R）、ω_z>0 = 接触点が +x に滑り摩擦が −x → 左へフック。左投げは y,z 成分を鏡映
    const w = { x: Om * Math.cos(tau) * Math.cos(rho), y: hand * Om * Math.sin(tau), z: hand * Om * Math.cos(tau) * Math.sin(rho) };
    // 発射方向に合わせて回転軸も回す（軸回転はボール進行方向基準）
    const wr = { x: w.x * Math.cos(ang) + w.z * Math.sin(ang), y: w.y, z: -w.x * Math.sin(ang) + w.z * Math.cos(ang) };
    return { pos: { x: x0, y: h0, z: z0 }, v: { x: speed * dir.x, y: vy, z: speed * dir.z }, w: wr, params: p, board: board, angleDeg: BL.deg(ang), speed: speed, rpm: Om * 60 / (2 * Math.PI) };
  }

  // ピン 10 本を正位置に置く
  function placePins(world, pinShape, opts) {
    opts = opts || {};
    const pins = [];
    for (let i = 0; i < 10; i++) {
      const s = DB.pinSpots[i];
      const m = opts.masses ? opts.masses[i] : pinShape.mass;
      const b = BL.makePin(pinShape, { x: s.x, y: pinShape.hCg + 0.0005, z: s.z }, m);
      b.pinIndex = i; b.name = 'pin' + (i + 1);
      world.add(b); pins.push(b);
    }
    return pins;
  }

  // ピンの状態判定（真値）: 'standing' | 'down' | 'moving'
  function pinState(pin, pinShape) {
    const a = pin.axisY();
    const tilt = BL.deg(Math.acos(BL.clamp(a.y, -1, 1)));
    const onDeck = pin.pos.z < DB.lane.totalLength && pin.pos.y > pinShape.hCg - 0.03 && Math.abs(pin.pos.x) < DB.lane.width / 2 + 0.05;
    const moving = !pin.sleeping && (V.len2(pin.v) > 0.01 * 0.01 || V.len2(pin.w) > 0.1 * 0.1);
    if (tilt < DB.pin.standingTiltDeg && onDeck) return moving ? 'moving' : 'standing';
    return moving ? 'moving' : 'down';
  }
  function pinTiltDeg(pin) { const a = pin.axisY(); return BL.deg(Math.acos(BL.clamp(a.y, -1, 1))); }

  // 1 投を最後まで回す
  // opts: {oil, pattern, dt, maxT, record, standingMask (2 投目用に立っているピンだけ置く), pinShape, seed}
  function simulateThrow(throwParams, opts) {
    opts = opts || {};
    const pinShape = opts.pinShape || (BL._pinShape = BL._pinShape || BL.buildPinShape());
    const oil = opts.oil || null;
    const world = opts.world || BL.makeLaneWorld(oil, { ledger: opts.ledger !== false });
    const dt = opts.dt || 0.001, maxT = opts.maxT || 9.0;
    const rng = opts.rng || null;
    const th = makeThrow(throwParams, rng);
    const ball = BL.makeBall(throwParams.ball || DB.proBalls[0], th.pos);
    V.copy(ball.v, th.v); V.copy(ball.w, th.w); ball.canSleep = false;
    world.add(ball);
    const pins = opts.pins || (opts.noPins ? [] : placePins(world, pinShape, opts));
    if (opts.standingMask) for (let i = 0; i < 10; i++) if (!opts.standingMask[i]) { world.remove(pins[i]); pins[i].enabled = false; }
    const path = [], rec = opts.record !== false;
    let t = 0, entry = null, lastX = th.pos.x, breakpoint = { x: th.pos.x, z: 0 }, hitPins = false, ballAtPins = null, firstHit = null;
    let prevZ = th.pos.z, minSpeedAtPins = null, phase = 'lane';
    const speedLog = [];
    const oilPass = !!oil;
    while (t < maxT) {
      world.step(dt);
      t += dt;
      // 軌道記録（0.1 ft ごと）
      if (rec && ball.pos.z - (path.length ? path[path.length - 1].z : -1) > 0.1 * FT) {
        const slipV = V.sub(ball.velocityAt({ x: ball.pos.x, y: 0, z: ball.pos.z }), V.v());
        path.push({ x: ball.pos.x, z: ball.pos.z, y: ball.pos.y, vx: ball.v.x, vz: ball.v.z, slip: Math.hypot(slipV.x, slipV.z), t: t });
      }
      if (oilPass && ball.pos.z > 0 && ball.pos.z < DB.lane.foulToHeadPin && ball.pos.y < DB.ball.radius + 0.002) oil.ballPass(ball, ball.pos.x, ball.pos.z, ball.v.z * dt);
      // ブレークポイント（右投げ: x の最大、左投げ: 最小）
      if (th.params.hand === 'L' ? ball.pos.x < breakpoint.x : ball.pos.x > breakpoint.x) breakpoint = { x: ball.pos.x, z: ball.pos.z };
      // 1 番ピン直前（接触前 0.40 m）で入射角・速度を取り、ボードは 60 ft へ直線外挿
      const zE = DB.lane.foulToHeadPin - 0.40;
      if (!entry && prevZ < zE && ball.pos.z >= zE) {
        const dxdz = ball.v.z > 0.1 ? ball.v.x / ball.v.z : 0;
        const xAtPins = ball.pos.x + dxdz * (DB.lane.foulToHeadPin - ball.pos.z);
        entry = { board: DB.xToBoard(xAtPins), x: xAtPins, angleDeg: BL.deg(Math.atan2(-ball.v.x, ball.v.z)) * (th.params.hand === 'L' ? -1 : 1), speed: Math.hypot(ball.v.x, ball.v.z), t: t, rpm: V.len(ball.w) * 60 / (2 * Math.PI) };
      }
      if (!firstHit) for (const c of world.contacts) if ((c.a === ball && c.b.mat === 'pin') || (c.b === ball && c.a.mat === 'pin')) { firstHit = { t: t, pin: (c.a === ball ? c.b : c.a).pinIndex, speed: V.len(ball.v) }; break; }
      prevZ = ball.pos.z;
      // 終了判定: ボールがピットに落ちた／止まった後、ピンが全部静止
      const ballDone = ball.pos.z > DB.lane.totalLength + 0.3 || ball.pos.y < -0.2 || (V.len(ball.v) < 0.05 && t > 1);
      if (ballDone && t > (entry ? entry.t + 1.0 : 1.0)) {
        let allSettled = true;
        for (const p of pins) if (p.enabled && p.pos.y > -0.1 && !p.sleeping && (V.len2(p.v) > 0.03 * 0.03 || V.len2(p.w) > 0.3 * 0.3)) { allSettled = false; break; }
        if (allSettled) break;
      }
      if (ball.pos.z > DB.lane.pitCushionZ + 1 || ball.pos.y < -1) break;
      if (opts.noPins && entry) break;
    }
    const standing = [], states = [];
    for (let i = 0; i < 10 && i < pins.length; i++) {
      if (!pins[i].enabled) { standing.push(false); states.push('absent'); continue; }
      const s = pinState(pins[i], pinShape); states.push(s); standing.push(s === 'standing');
    }
    const wasUp = opts.standingMask || [true, true, true, true, true, true, true, true, true, true];
    let down = 0; for (let i = 0; i < 10; i++) if (wasUp[i] && !standing[i]) down++;
    return {
      ball: ball, pins: pins, world: world, t: t, path: path, entry: entry, breakpoint: { board: DB.xToBoard(breakpoint.x), zFt: breakpoint.z / FT },
      standing: standing, states: states, pinsDown: down, strike: down === 10 && !opts.standingMask, firstHit: firstHit,
      release: { board: th.board, angleDeg: th.angleDeg, speed: th.speed, rpm: th.rpm },
      hookBoards: entry ? (DB.xToBoard(breakpoint.x) - entry.board) * (th.params.hand === 'L' ? -1 : 1) : 0,
      gutter: !entry && ball.pos.z > DB.lane.foulToHeadPin - 1,
      gutterSide: (!entry && ball.pos.z > DB.lane.foulToHeadPin - 1) ? (ball.pos.x > 0 ? 1 : -1) : 0,
      ledger: world.ledger,
    };
  }

  BL.makeThrow = makeThrow; BL.placePins = placePins; BL.pinState = pinState; BL.pinTiltDeg = pinTiltDeg; BL.simulateThrow = simulateThrow;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — 投球の予測（bowl_predict.js）
 * 狙いを決めるための予測軌道と、技能のばらつきが入射ボードに与える幅（1σ）を、実際の物理で出す。
 *   predictRun   : ばらつきなし・ピンなしで 1 投を転がし、軌道と入射（60 ft へ外挿したボード・角度）を返す。オイルは写しを使い、元のレーンは変えない
 *   spreadFromRuns: 角度・立ち位置・球速・回転を 1σ ずつ動かした入射ボードの差から、線形近似で入射ボードの 1σ を合成（各成分は独立とする、C）
 *   pocketProb   : 入射ボードを正規分布とみなしたとき、ポケット ±1 枚に入る確率（目安、C）
 */
(function (BL) {
  'use strict';
  const DB = BL.DB, L = DB.lane;
  const isGutter = function (e) { return !e || e.board < 0.6 || e.board > 39.4; };

  // p: 投球パラメータ（makeThrow と同じ）、srcOil: いまのレーンのオイル、tmpOil: 作業用の格子（使い回す）、d: {angle, board, speed, rpm} のずらし
  function predictRun(p, srcOil, tmpOil, pinShape, d) {
    d = d || {};
    const q = Object.assign({}, p); q.sigTheta = 0; q.sigBoard = 0; q.cvSpeed = 0; q.cvRev = 0;
    q.angleDeg = p.angleDeg + (d.angle || 0); q.board = p.board + (d.board || 0); q.speed = p.speed * (1 + (d.speed || 0)); q.rpm = p.rpm * (1 + (d.rpm || 0));
    let oil = null;
    if (srcOil) { oil = tmpOil || new BL.OilGrid(); oil.pattern = srcOil.pattern; oil.u.set(srcOil.u); }
    const w = BL.makeLaneWorld(oil, { ledger: false }); if (q.bumper) for (const b of w.bumpers) b.enabled = true;
    const r = BL.simulateThrow(q, { oil: oil, world: w, noPins: true, record: true, ledger: false, pinShape: pinShape, maxT: 12 });
    const R = DB.ball.radius, path = [{ x: DB.boardX(q.board), y: 0, z: 0 }];
    for (let i = 0; i < r.path.length; i += 2) { const s = r.path[i]; path.push({ x: s.x, y: Math.min(0, Math.max(-0.09, s.y - R)), z: s.z }); }
    const gutter = isGutter(r.entry);
    if (!gutter && r.path.length) { // 入射の向きのままピンデッキ後端まで延長（スペアで後列を狙うときの目安）
      const last = r.path[r.path.length - 1], dxdz = last.vz > 0.1 ? last.vx / last.vz : 0;
      path.push({ x: last.x + dxdz * (L.totalLength - last.z), y: 0, z: L.totalLength });
    }
    return { path: path, entry: gutter ? null : r.entry, gutter: gutter, breakpoint: r.breakpoint };
  }
  // 入射ボードの 1σ（線形近似）。runs: {base, thP, thM, board, speed, rpm}（predictRun の結果。どれかがガターなら null）
  function spreadFromRuns(runs) {
    const b = runs.base; if (!b || !b.entry) return null;
    for (const k of ['thP', 'thM', 'board', 'speed', 'rpm']) if (!runs[k] || !runs[k].entry) return null;
    const e0 = b.entry.board, dTh = (runs.thP.entry.board - runs.thM.entry.board) / 2, dB = runs.board.entry.board - e0, dV = runs.speed.entry.board - e0, dR = runs.rpm.entry.board - e0;
    return { sd: Math.sqrt(dTh * dTh + dB * dB + dV * dV + dR * dR), parts: { angle: Math.abs(dTh), board: Math.abs(dB), speed: Math.abs(dV), rpm: Math.abs(dR) } };
  }
  // 標準正規分布の累積（Abramowitz–Stegun 26.2.17、誤差 < 7.5e-8）
  function phi(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)), dd = 0.3989422804014327 * Math.exp(-x * x / 2); const pp = dd * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x >= 0 ? 1 - pp : pp; }
  function pocketProb(mu, sd, pocket, half) { half = half || 1; if (!(sd > 1e-6)) return Math.abs(mu - pocket) <= half ? 1 : 0; return phi((pocket + half - mu) / sd) - phi((pocket - half - mu) / sd); }
  // ばらつきの帯（描画用）: 角度 ±1σ の軌道の、基準軌道からのずれを k 倍して「合成 1σ」の幅にする（同じ添字 ≒ 同じ距離）
  function corridor(base, side, k) {
    const n = Math.min(base.path.length, side.path.length), out = [], hw = L.width / 2;
    for (let i = 0; i < n; i++) { const a = base.path[i], s = side.path[i]; if (a.y < -0.01 || s.y < -0.01) break; out.push({ x: BL.clamp(a.x + k * (s.x - a.x), -hw, hw), y: 0, z: a.z }); }
    return out;
  }
  BL.predictRun = predictRun; BL.spreadFromRuns = spreadFromRuns; BL.pocketProb = pocketProb; BL.predictCorridor = corridor; BL.isGutterEntry = isGutter;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — ピンセッター GS-X（bowl_pinsetter.js）
 * 実機のサイクル表（Brunswick GS サービスマニュアル Section 4）をそのまま状態機械にする:
 *   1 投目: ボール検知 → スイープ降下(G) → テーブル短ストローク A→B（ホルダースイッチ読取）
 *     残ピンあり: トング閉 → A へ上昇 → スイープ run-through(SM) → 短ストロークでリスポット（D で解放）→ グリッパー開
 *               → テーブルがホームへ戻る間にスイープリリースチェーンでスイープも上がり(A)、着いた所で 10 本装填 → 2 投目待ち
 *     10 本立ち: テーブル上昇（スイープと一緒に A）→ 2 投目待ち（掃かない）
 *     ストライク: D でグリッパー開 → A へ上昇、着いた所で装填 → スイープ → 10 本揃ったら長ストローク A→C
 *               （降下開始でストロークリミッターがスイングシャフトを解放しホルダーは水平→垂直）→ C で新セット → 上昇（B でグリッパー閉）
 *               → ホームで 7・10 番だけ先行装填 → 1 投目待ち
 *   2 投目: ダブルディテクト（スコアラー付き）は短ストロークで読取 → 上昇・装填 → スイープ → 長ストローク。シングルディテクトは検知なし
 * ホルダーはトング（立ちピンを首で掴む）とグリッパー（新ピンを水平に保持）を別に持つので、両方を同時に持てる。
 * スイープは運動学的剛体としてピンを物理で押す。デッキ〜ピット〜バンドは物理、エレベーター以降はトークン流。
 * ピン台帳: deck + pit/band + intake + elevator + distributor + station + held + overflow = pinsPerMachine（常に一定）
 */
(function (BL) {
  'use strict';
  const DB = BL.DB, V = BL.V, Q = BL.Q, P = DB.pinsetter, L = DB.lane;

  function Pinsetter(sim, opts) {
    opts = opts || {};
    this.sim = sim; this.world = sim.world; this.pinShape = sim.pinShape;
    this.rng = opts.rng || new BL.RNG(1234);
    this.physicalMachine = opts.physical !== false; // false: バンド以降を即トークン化（軽量モード）
    this.pinCount = opts.pinsPerMachine || P.pinsPerMachine;
    this.secondBallDetect = opts.secondBallDetect !== undefined ? opts.secondBallDetect : P.secondBallDetect;
    this.pins = [];              // 台帳（全ピン）
    this.stations = new Array(10).fill(null); // 各ステーションのピンレコード
    this.holders = new Array(10).fill(null);  // グリッパーに保持された新ピン（水平／長ストロークで垂直）
    this.tongs = new Array(10).fill(null);    // トングに掴まれた立ちピン（リスポット待ち）
    this.gripperOpen = new Array(10).fill(false); // グリッパー開（ホームでピンが落ちてくる）
    this.holderSwing = 1;        // 新ピンホルダーの姿勢 1=水平（保持）… 0=垂直（セット）
    this.intakeQueue = []; this.elevatorRiding = []; this.distributing = []; this.overflowing = [];
    this.holderSwitch = new Array(10).fill(0);
    this.state = 'idle1'; this.ballNumber = 1; this.cycleName = null; this.phase = null; this.phaseT = 0; this.phaseIdx = 0; this.phases = [];
    this.error = null; this.errorLog = []; this.cycles = 0; this.stops = 0; this.frames = 0;
    this.time = 0; this.lastPinFlowT = 0;
    this.motors = { distributor: false, distributorIdle: 0, sweep: false, table: false };
    this.elevatorPhase = 0; this.elevatorClock = 0; this.jam = null;
    this.ballDoorLockUntil = 0;
    this.lastDetect = null;      // 最後の検知結果 {standing:[..], deadwoodOnDeck:n}
    this.log = [];
    // 運動学的スイープ（箱）
    this.sweep = BL.makeBox('sweep', 'sweep', { x: 0, y: this.sweepHomeY(), z: P.sweepGuardZ }, { x: L.kickbackSpacing / 2 - 0.01, y: P.sweepHeight / 2, z: P.sweepThickness / 2 }, { kinematic: true });
    this.sweep.shape.wedgeBack = true;
    this.world.add(this.sweep);
    this.sweepPos = { y: this.sweepHomeY(), z: P.sweepGuardZ }; this.sweepFrom = null; this.sweepTo = null; this.sweepS0 = 0;
    // テーブル（衝突なし・表示と論理のみ）
    this.tableY = P.tableHomeY; this.tableFrom = P.tableHomeY; this.tableTo = P.tableHomeY; this.tongsClosed = false; this.strokeLimiter = false;
    this.setupInventory();
  }
  Pinsetter.prototype.sweepHomeY = function () { return P.sweepHomeBottom + P.sweepHeight / 2; };
  Pinsetter.prototype.sweepGuardY = function () { return P.sweepHeight / 2 - 0.004; };
  Pinsetter.prototype.logEvent = function (msg) { this.log.push({ t: this.time, msg: msg }); if (this.log.length > 400) this.log.shift(); };

  Pinsetter.prototype.setupInventory = function () {
    const ps = this.pinShape;
    for (let i = 0; i < this.pinCount; i++) {
      const rec = { id: i, body: null, state: 'station', t: 0, station: -1, mass: ps.mass * (1 + 0.02 * (this.rng.next() - 0.5) * 2) };
      // 質量の個体差: 1.531–1.644 kg の範囲内（C）
      rec.mass = BL.clamp(rec.mass, DB.pin.massMin, DB.pin.massMax);
      this.pins.push(rec);
    }
    // デッキに 10 本、ステーションに 10 本、残りは投入口待ち。1 投目待ちのホルダーは 7・10 番だけ先行装填（実機）
    for (let i = 0; i < 10; i++) this.placeOnDeck(this.pins[i], i);
    for (let i = 10; i < 20 && i < this.pinCount; i++) { const r = this.pins[i]; r.state = 'station'; r.station = i - 10; this.stations[i - 10] = r; }
    for (let i = 20; i < this.pinCount; i++) this.enqueueIntake(this.pins[i]);
    this.openGrippers(P.preloadSpots); this.loadHolders();
  };
  Pinsetter.prototype.placeOnDeck = function (rec, spot, opts) {
    const sp = DB.pinSpots[spot], ps = this.pinShape;
    const drop = (opts && opts.drop) || 0;
    const b = BL.makePin(ps, { x: sp.x, y: ps.hCg + drop, z: sp.z }, rec.mass);
    b.pinIndex = spot; b.name = 'pin' + (spot + 1); b.rec = rec;
    if (drop === 0) b.sleeping = true; // 静置状態で置く（初期セット）: 落ち着き待ちの計算を省く
    this.world.add(b); rec.body = b; rec.state = 'deck'; rec.station = -1; rec.holdSpot = undefined; rec.holder = undefined;
    return b;
  };
  Pinsetter.prototype.removeFromWorld = function (rec) { if (rec.body) { this.world.remove(rec.body); rec.body = null; } };
  Pinsetter.prototype.deckBodies = function () { const out = []; for (const r of this.pins) if (r.state === 'deck' && r.body) out.push(r.body); return out; };
  Pinsetter.prototype.ledger = function () {
    const c = { deck: 0, pit: 0, intake: 0, elevator: 0, distributor: 0, station: 0, held: 0, overflow: 0, lost: 0 };
    for (const r of this.pins) { if (c[r.state] === undefined) c.lost++; else c[r.state]++; }
    c.total = this.pins.length; return c;
  };
  Pinsetter.prototype.loadedCount = function () { let n = 0; for (let i = 0; i < 10; i++) if (this.holders[i]) n++; return n; };
  Pinsetter.prototype.allLoaded = function () { return this.loadedCount() === 10; };

  // 直立（傾き < 閾値、デッキ上）: ぐらついていても直立ならトングは掴める
  Pinsetter.prototype.isUpright = function (b) {
    const a = b.axisY(); const tilt = BL.deg(Math.acos(BL.clamp(a.y, -1, 1)));
    return tilt < DB.pin.standingTiltDeg && b.pos.z < L.totalLength && b.pos.y > this.pinShape.hCg - 0.03 && Math.abs(b.pos.x) < L.width / 2 + 0.05;
  };
  // ---- 立ちピン判定（テーブルのホルダースイッチ相当）----
  Pinsetter.prototype.readStanding = function () {
    const st = new Array(10).fill(false), offspot = [], outOfRange = [];
    const bodies = this.deckBodies();
    for (const b of bodies) {
      if (!this.isUpright(b)) continue;
      // 最も近いスポット
      let best = -1, bd = 1e9;
      for (let i = 0; i < 10; i++) { const sp = DB.pinSpots[i]; const d = Math.hypot(b.pos.x - sp.x, b.pos.z - sp.z); if (d < bd) { bd = d; best = i; } }
      if (bd <= P.tableGripRadius && !st[best]) { st[best] = true; if (bd > 0.01) offspot.push({ pin: best, d: bd }); b.spotIndex = best; }
      else outOfRange.push({ body: b, d: bd, spot: best });
    }
    return { standing: st, offspot: offspot, outOfRange: outOfRange };
  };
  // デッドウッド（デッキ上／ガター内で倒れて残っているピン）
  Pinsetter.prototype.deadwoodOnDeck = function () {
    const out = [];
    for (const r of this.pins) {
      if (r.state !== 'deck' || !r.body) continue;
      const b = r.body; if (b.pos.z < L.totalLength + 0.05 && b.pos.y > -0.15 && !this.isUpright(b)) out.push(b);
    }
    return out;
  };

  // ---- サイクル定義 ----
  // 各フェーズ: {name, dur, start(fn), end(fn), wait(fn→bool: true なら待機継続), swing:{from,to,s0,s1}}
  Pinsetter.prototype.buildCycle = function (kind) {
    const self = this, ph = [];
    // ボール検知 → （A-2 相当の時間遅延があれば待つ）→ スイープリリースソレノイド: 自重で落ちる（モーターは回らない、末端はアテニュエーターで減速）
    const sweepDelay = { name: 'sweepDelay', dur: P.sweepDropDelay };
    const sweepDrop = { name: 'sweepDrop', dur: P.sweepDrop, profile: 'fall', start: function () { self.moveSweep(null, self.sweepGuardY()); } };
    // 「Table Delay」: スイープがガード位置に降りてからテーブルが動くまでの ABC/FIQ 準拠の待ち（ピンが落ち着く）
    const settle = { name: 'tableDelay', dur: P.tableDelay };
    const detectStart = P.sweepDropDelay > 0 ? [sweepDelay, sweepDrop, settle] : [sweepDrop, settle];
    // 短ストローク A→B: 底で読取（B）。ここで OOR／前方デッドウッドの停止
    const tableDownB = { name: 'tableDownB', dur: P.tableDescendDetect, start: function () { self.moveTable(P.tableDetectY); self.motors.table = true; }, end: function () { self.detect(); } };
    const tongs = { name: 'tongsClose', dur: P.tongClose, start: function () { self.tongsClosed = true; }, end: function () { self.gripStanding(); } };
    // B→A（スイープはまだガード位置のまま）
    const tableUpA = { name: 'tableUpA', dur: P.tableRise, start: function () { self.moveTable(P.tableHomeY); self.motors.table = true; }, end: function () { self.motors.table = false; } };
    // ホーム到着: 開いたグリッパーがリリースレバーを押し、ステーションのピンがホルダーに落ちる（あるだけ。残りは背景で）
    const loadAtHome = { name: 'loadAtHome', dur: P.loadAtHome, start: function () { self.loadHolders(); } };
    const grippersOpen = { name: 'grippersOpen', dur: 0, end: function () { self.openGrippers(true); } };
    const sweepBack = { name: 'sweepBack', dur: P.sweepBack, start: function () { self.moveSweep(L.totalLength + 0.22, null); self.motors.sweep = true; } };
    const sweepFwd = { name: 'sweepFwd', dur: P.sweepFwd, start: function () { self.moveSweep(P.sweepGuardZ, null); }, end: function () { self.motors.sweep = false; } };
    // 「10 本揃ったらテーブルモーターが回る」
    const waitLoaded = { name: 'waitLoaded', dur: 0.1, wait: function () { self.loadHolders(); return !self.allLoaded(); }, timeout: P.loadTimeout, onTimeout: function () { self.stop('LOAD_TIMEOUT', '装填タイムアウト（ステーションのピン不足）'); } };
    // 短ストロークでリスポット: D で解放（B の少し上）
    const tableDownRespot = { name: 'tableDownRespot', dur: P.tableDescendSpot, start: function () { self.moveTable(P.tableDetectY); self.motors.table = true; } };
    const release = { name: 'release', dur: P.spotRelease, start: function () { self.tongsClosed = false; self.releaseHeld(); self.openGrippers(true); } };
    // 長ストローク A→C: 降下開始でストロークリミッターがスイングシャフトを解放 → ホルダー水平→垂直
    const tableDownC = { name: 'tableDownC', dur: P.tableFullStroke, swing: { from: 1, to: 0, s0: P.swingStart, s1: P.swingEnd }, start: function () { self.moveTable(P.tableSetY); self.motors.table = true; self.strokeLimiter = true; } };
    const setNew = { name: 'setNew', dur: P.spotRelease, start: function () { self.setNewRack(); } };
    // 終端の上昇: スイープリリースチェーンでスイープも一緒に A まで上がる（テーブルモーター 1 つで両方）
    function upHome(dur, swing, onStart) {
      return { name: 'tableUpHome', dur: dur, swing: swing, start: function () { self.moveTable(P.tableHomeY); self.moveSweep(P.sweepGuardZ, self.sweepHomeY(), P.sweepRaiseFrac); self.motors.table = true; if (onStart) onStart(); }, // スイープはテーブルモーターがチェーンで引き上げる
        end: function () { self.motors.table = false; } };
    }
    const tableUpHome = upHome(P.tableRiseSpot, null, null);
    const tableUpHomeC = upHome(P.tableFullStroke, { from: 0, to: 1, s0: 1 - P.swingEnd, s1: 1 - P.swingStart }, function () { self.strokeLimiter = false; self.openGrippers(false); }); // B を通過でグリッパー閉、ホルダーは水平へ戻る
    const preload = { name: 'preload', dur: 0.2, start: function () { self.openGrippers(P.preloadSpots); self.loadHolders(); } };
    const decide1 = { name: 'decide', dur: 0, end: function () { self.branchFirstBall(); } };
    const decide2 = { name: 'decide2', dur: 0, end: function () { self.branchSecondBall(); } };
    const decideS = { name: 'decideS', dur: 0, end: function () { self.cameraDetect(); if (self.state === 'cycle') self.startPhases('reset', true); } };
    const decideF = { name: 'decideF', dur: 0, end: function () { self.startPhases('reset', true); } };
    if (kind === 'first') ph.push.apply(ph, detectStart.concat([tableDownB, decide1]));
    else if (kind === 'first_standing') ph.push(tongs, tableUpA, sweepBack, sweepFwd, tableDownRespot, release, tableUpHome, loadAtHome);
    else if (kind === 'first_ten') ph.push(tableUpHome);
    else if (kind === 'first_strike') ph.push(grippersOpen, tableUpA, loadAtHome, sweepBack, sweepFwd, waitLoaded, tableDownC, setNew, tableUpHomeC, preload);
    else if (kind === 'second') { ph.push.apply(ph, detectStart); if (this.secondBallDetect) ph.push(tableDownB, decide2); else ph.push(decideS); }
    else if (kind === 'second_reset') ph.push(grippersOpen, tableUpA, loadAtHome, sweepBack, sweepFwd, waitLoaded, tableDownC, setNew, tableUpHomeC, preload);
    else if (kind === 'reset') ph.push(grippersOpen, loadAtHome, sweepBack, sweepFwd, waitLoaded, tableDownC, setNew, tableUpHomeC, preload); // ホームから（シングルディテクト／ファウル／リセット釦／復旧）
    else if (kind === 'foul') ph.push.apply(ph, detectStart.concat([decideF])); // ファウル球もピンに当たるので同じ待ち
    return ph;
  };
  Pinsetter.prototype.startPhases = function (kind, chain) {
    this.phases = this.buildCycle(kind); this.phaseIdx = -1; this.phaseT = 0; this.cycleName = kind; this.state = 'cycle';
    if (!chain) { this.cycles++; this.logEvent('cycle ' + kind + ' (ball ' + this.ballNumber + ')'); }
    this.nextPhase();
  };
  Pinsetter.prototype.finishMoves = function () { // フェーズ終端で運動を確定（次フェーズで再補間しない）
    if (this.sweepTo) { this.sweepPos.y = this.sweepTo.y; this.sweepPos.z = this.sweepTo.z; this.sweep.pos.y = this.sweepPos.y; this.sweep.pos.z = this.sweepPos.z; }
    this.sweepFrom = null; this.sweepTo = null; this.sweep.v.y = 0; this.sweep.v.z = 0;
    this.tableY = this.tableTo; this.tableFrom = this.tableTo;
    if (this.phase && this.phase.swing) this.holderSwing = this.phase.swing.to;
  };
  Pinsetter.prototype.nextPhase = function () {
    this.finishMoves();
    this.phaseIdx++;
    if (this.phaseIdx >= this.phases.length) { this.phase = null; this.finishCycle(); return; }
    this.phase = this.phases[this.phaseIdx]; this.phaseT = 0; this.phaseWaitT = 0;
    if (this.phase.start) this.phase.start();
    if (this.phase.dur === 0) { if (this.phase.end) this.phase.end(); if (this.state === 'cycle' && this.phase && this.phase.dur === 0) this.nextPhase(); }
  };
  Pinsetter.prototype.finishCycle = function () {
    if (this.state !== 'cycle') return;
    if (this.cycleName === 'first_standing' || this.cycleName === 'first_ten') { this.state = 'idle2'; this.ballNumber = 2; }
    else { this.state = 'idle1'; this.ballNumber = 1; this.frames++; }
    this.logEvent('ready ball ' + this.ballNumber);
    if (this.sim.onPinsetterReady) this.sim.onPinsetterReady(this);
  };
  Pinsetter.prototype.stop = function (code, msg) {
    this.state = 'stopped'; this.error = { code: code, msg: msg, t: this.time }; this.errorLog.push(this.error); this.stops++;
    this.motors.sweep = false; this.motors.table = false;
    this.logEvent('STOP ' + code + ': ' + msg);
    if (this.sim.onPinsetterStop) this.sim.onPinsetterStop(this, this.error);
  };
  // メカニックによる復旧: ジャム除去・オフスポットピン除去・テーブルをホームへ手で戻して再起動（全掃き・新セット）
  Pinsetter.prototype.mechanicReset = function () {
    if (this.state !== 'stopped') return false;
    // エレベータージャム除去
    if (this.jam) { this.intakeQueue.unshift(this.jam.rec); this.jam = null; }
    // アウトオブレンジの立ちピンと前方のデッドウッドは手で撤去してピットへ（台帳は intake 経由で保つ）
    for (const b of this.deckBodies()) {
      const fwd = b.pos.z < P.sweepGuardZ - 0.03;
      if ((this.isUpright(b) && !this.inGrip(b)) || fwd) { const rec = b.rec; this.removeFromWorld(rec); this.enqueueIntake(rec); }
    }
    // トングに残っていたピンはデッキに戻さずピットへ（手で外す）
    for (let i = 0; i < 10; i++) { const r = this.tongs[i]; if (r) { this.tongs[i] = null; r.holdSpot = undefined; this.enqueueIntake(r); } }
    this.tongsClosed = false; this.strokeLimiter = false;
    this.error = null; this.logEvent('mechanic reset');
    this.sweepFrom = null; this.sweepTo = null; this.sweepPos.y = this.sweepGuardY(); this.sweepPos.z = P.sweepGuardZ; this.sweep.pos.y = this.sweepPos.y; this.sweep.pos.z = this.sweepPos.z; this.sweep.v.y = 0; this.sweep.v.z = 0;
    this.tableY = P.tableHomeY; this.tableFrom = this.tableTo = P.tableHomeY; this.holderSwing = 1;
    this.startPhases('reset');
    return true;
  };
  Pinsetter.prototype.inGrip = function (b) { for (let i = 0; i < 10; i++) { const sp = DB.pinSpots[i]; if (Math.hypot(b.pos.x - sp.x, b.pos.z - sp.z) <= P.tableGripRadius) return true; } return false; };

  // 検知（B）: ホルダースイッチ読取 → スコアラーへ。OOR（テーブルが降りられない）／前方デッドウッドは停止
  Pinsetter.prototype.detect = function () {
    const rd = this.readStanding();
    this.holderSwitch = rd.standing.map(function (s) { return s ? 1 : 0; });
    const dead = this.deadwoodOnDeck();
    this.lastDetect = { standing: rd.standing, deadwood: dead.length, offspot: rd.offspot, outOfRange: rd.outOfRange, ball: this.ballNumber, t: this.time };
    if (this.sim.onDetect) this.sim.onDetect(this.lastDetect);
    if (rd.outOfRange.length) { this.stop('PO', 'アウトオブレンジ: 立ちピンがスポットから ' + (rd.outOfRange[0].d * 1000).toFixed(0) + ' mm ずれてテーブルが降りられない'); return; }
    for (const b of dead) if (b.pos.z < P.sweepGuardZ - 0.03) { this.stop('PIN_FWD', 'スイープの手前（レーン上）に倒れたピンがある'); return; }
  };
  // シングルディテクト時の 2 投目: テーブルは降りず、スコアラー（カメラ）が読む。前方デッドウッドの停止だけ
  Pinsetter.prototype.cameraDetect = function () {
    const rd = this.readStanding(); const dead = this.deadwoodOnDeck();
    this.lastDetect = { standing: rd.standing, deadwood: dead.length, offspot: rd.offspot, outOfRange: [], ball: this.ballNumber, t: this.time, camera: true };
    if (this.sim.onDetect) this.sim.onDetect(this.lastDetect);
    for (const b of dead) if (b.pos.z < P.sweepGuardZ - 0.03) { this.stop('PIN_FWD', 'スイープの手前（レーン上）に倒れたピンがある'); return; }
  };
  Pinsetter.prototype.branchFirstBall = function () {
    if (this.state !== 'cycle') return;
    const d = this.lastDetect; let n = 0; for (const s of d.standing) if (s) n++;
    // 実機はデッドウッドの有無を知らない: 10 本立ち（ガター等）のときだけ掃かずに上がる
    if (n === 0) this.startPhases('first_strike', true);
    else if (n === 10) this.startPhases('first_ten', true);
    else this.startPhases('first_standing', true);
  };
  Pinsetter.prototype.branchSecondBall = function () {
    if (this.state !== 'cycle') return;
    this.startPhases('second_reset', true); // 立ちピンはスイープが物理で押してピットへ落とす
  };
  // 立っているピン（ホルダースイッチ ON）をワールドから外してトングで保持
  Pinsetter.prototype.gripStanding = function () {
    const bodies = this.deckBodies();
    for (const b of bodies) {
      if (!this.isUpright(b) || !this.inGrip(b)) continue;
      const rec = b.rec; this.removeFromWorld(rec);
      if (b.spotIndex !== undefined && !this.tongs[b.spotIndex]) { rec.state = 'held'; rec.holdSpot = b.spotIndex; this.tongs[b.spotIndex] = rec; }
      else { this.logEvent('tongs ' + b.spotIndex + ' occupied at grip (bug?)'); this.enqueueIntake(rec); }
    }
  };
  Pinsetter.prototype.setBall = function (n) { if (this.state === 'idle1' || this.state === 'idle2') { this.ballNumber = n; this.state = n === 1 ? 'idle1' : 'idle2'; } };
  Pinsetter.prototype.releaseHeld = function () { // リスポット: トングのピンを正位置へ
    for (let i = 0; i < 10; i++) {
      const r = this.tongs[i]; if (!r) continue;
      this.tongs[i] = null; r.holdSpot = undefined; this.placeOnDeck(r, i, { drop: 0.003 });
    }
  };
  Pinsetter.prototype.setNewRack = function () { // 10 本セット（グリッパーの新ピン、C で解放）
    for (let i = 0; i < 10; i++) {
      const r = this.holders[i]; if (!r) { this.stop('SET_MISSING', 'ホルダー ' + (i + 1) + ' が空のままセットした'); continue; }
      this.holders[i] = null; r.holder = undefined; this.placeOnDeck(r, i, { drop: 0.003 });
    }
  };
  // グリッパー開閉: true=全開, false=全閉, 配列=そのホルダーだけ開
  Pinsetter.prototype.openGrippers = function (which) {
    for (let i = 0; i < 10; i++) this.gripperOpen[i] = which === true ? true : which === false ? false : which.indexOf(i) >= 0;
  };
  // ステーション → ホルダー（装填）: テーブルがホームにあり、グリッパーが開いている空ホルダーにだけ落ちる。10 本揃ったら true
  Pinsetter.prototype.loadHolders = function () {
    const atHome = this.tableY >= P.tableHomeY - 1e-6 && this.tableTo >= P.tableHomeY - 1e-6;
    for (let i = 0; i < 10; i++) {
      if (this.holders[i] || !this.gripperOpen[i] || !atHome) continue;
      if (this.stations[i]) { const r = this.stations[i]; this.stations[i] = null; r.state = 'held'; r.station = -1; r.holder = i; this.holders[i] = r; }
    }
    return this.allLoaded();
  };

  // ---- スイープ・テーブルの運動学 ----
  Pinsetter.prototype.moveSweep = function (z, y, s0) { this.sweepFrom = { y: this.sweepPos.y, z: this.sweepPos.z }; this.sweepTo = { y: y === null ? this.sweepPos.y : y, z: z === null ? this.sweepPos.z : z }; this.sweepS0 = s0 || 0; };
  Pinsetter.prototype.moveTable = function (y) { this.tableFrom = this.tableY; this.tableTo = y; };
  Pinsetter.prototype.updateKinematics = function (dt) {
    // フェーズ内の進捗 s∈[0,1] で補間（滑らかな加減速: smoothstep）
    if (this.phase && this.phase.dur > 0) {
      const s0 = BL.clamp(this.phaseT / this.phase.dur, 0, 1), s = s0 * s0 * (3 - 2 * s0);
      if (this.sweepFrom && this.sweepTo) {
        let ss = s;
        if (this.sweepS0 > 0) { const u = BL.clamp((s0 - this.sweepS0) / (1 - this.sweepS0), 0, 1); ss = u * u * (3 - 2 * u); } // チェーン連動: 行程の途中から
        else if (this.phase.profile === 'fall') { ss = s0 < 0.7 ? 0.85 * (s0 / 0.7) * (s0 / 0.7) : 0.85 + 0.15 * (1 - Math.pow(1 - (s0 - 0.7) / 0.3, 2)); } // 自由落下（加速）→ アテニュエーターで減速
        const ny = this.sweepFrom.y + (this.sweepTo.y - this.sweepFrom.y) * ss, nz = this.sweepFrom.z + (this.sweepTo.z - this.sweepFrom.z) * ss;
        this.sweep.v.y = (ny - this.sweepPos.y) / dt; this.sweep.v.z = (nz - this.sweepPos.z) / dt;
        this.sweepPos.y = ny; this.sweepPos.z = nz; this.sweep.pos.y = ny; this.sweep.pos.z = nz;
      }
      if (this.tableFrom !== this.tableTo) this.tableY = this.tableFrom + (this.tableTo - this.tableFrom) * s;
      const sw = this.phase.swing; if (sw) { const u = BL.clamp((s0 - sw.s0) / (sw.s1 - sw.s0), 0, 1); this.holderSwing = sw.from + (sw.to - sw.from) * (u * u * (3 - 2 * u)); }
    } else { this.sweep.v.y = 0; this.sweep.v.z = 0; }
  };
  // ピンの転がり抵抗／揺れ止め（C）: 接触中のピンの角速度・速度をゆっくり減衰（ガター内の揺動が止まらないため）
  Pinsetter.prototype.dampRestingPins = function (dt) {
    const k = Math.exp(-2.5 * dt);
    for (const r of this.pins) {
      const b = r.body; if (!b || b.sleeping || b.contactCount === 0) continue;
      if (BL.V.len2(b.v) < 1.0 && BL.V.len2(b.w) < 60) { b.w.x *= k; b.w.y *= k; b.w.z *= k; b.v.x *= k; b.v.z *= k; }
    }
  };

  // ---- ピット → エレベーター → ディストリビューター（トークン流）----
  Pinsetter.prototype.enqueueIntake = function (rec) { rec.state = 'intake'; rec.t = this.time; rec.holdSpot = undefined; rec.holder = undefined; this.intakeQueue.push(rec); };
  Pinsetter.prototype.updatePinFlow = function (dt) {
    const cushZ = L.pitCushionZ;
    // 1) バンド上のピンが後端に達したらエレベーター投入口へ
    for (const r of this.pins) {
      if (r.state !== 'deck' || !r.body) continue;
      const b = r.body;
      if (b.pos.y < -0.12 && b.pos.z > L.totalLength) { // ピットに落ちた
        r.state = 'pit';
        if (!this.physicalMachine) { this.removeFromWorld(r); this.enqueueIntake(r); }
      }
    }
    for (const r of this.pins) {
      if (r.state !== 'pit' || !r.body) continue;
      const b = r.body;
      if (b.pos.z > cushZ - 0.32 && b.pos.y < -0.15) {
        // 向きで詰まり確率（C）: 軸がバンド進行方向に直交（横向き）だと詰まりやすい
        const a = b.axisY(); const across = Math.abs(a.x);
        r.jamRisk = across > 0.9 ? P.jamRiskAcross : P.jamRiskNormal;
        this.removeFromWorld(r); this.enqueueIntake(r);
      }
    }
    // 2) エレベーター: 周期ごとにショベルが 1 本拾う
    this.elevatorClock += dt;
    if (this.elevatorClock >= P.elevatorPickup) {
      this.elevatorClock -= P.elevatorPickup;
      if (!this.jam && this.intakeQueue.length) {
        const r = this.intakeQueue.shift();
        if (this.rng.next() < (r.jamRisk || P.jamRiskNormal)) { this.jam = { rec: r, t: this.time }; r.state = 'elevator'; this.logEvent('elevator jam (pin ' + r.id + ')'); }
        else { r.state = 'elevator'; r.t = this.time; this.elevatorRiding.push(r); }
      }
      this.motors.distributor = true; this.motors.distributorIdle = 0;
    }
    if (this.jam && this.time - this.jam.t > P.elevatorJamTimeout && this.state !== 'stopped') this.stop('EJ', 'エレベータージャム（横向きのピンが投入口で詰まった）');
    // 3) 頂部到達 → ディストリビューター
    for (let i = this.elevatorRiding.length - 1; i >= 0; i--) {
      const r = this.elevatorRiding[i];
      if (this.time - r.t >= P.elevatorRide) { this.elevatorRiding.splice(i, 1); r.state = 'distributor'; r.t = this.time; this.distributing.push(r); }
    }
    // 4) ステーション到着（空きの先頭へ、無ければオーバーフロー）
    for (let i = this.distributing.length - 1; i >= 0; i--) {
      const r = this.distributing[i];
      if (this.time - r.t >= P.distributorTransit) {
        this.distributing.splice(i, 1);
        let placed = false;
        for (let s = 0; s < 10; s++) if (!this.stations[s]) { this.stations[s] = r; r.state = 'station'; r.station = s; placed = true; break; }
        if (!placed) { r.state = 'overflow'; r.t = this.time; this.overflowing.push(r); }
      }
    }
    for (let i = this.overflowing.length - 1; i >= 0; i--) {
      const r = this.overflowing[i];
      if (this.time - r.t >= 3.0) { this.overflowing.splice(i, 1); this.enqueueIntake(r); }
    }
    // ディストリビューターモーターの待機停止
    if (this.motors.distributor && !this.intakeQueue.length && !this.elevatorRiding.length && !this.distributing.length) {
      this.motors.distributorIdle += dt; if (this.motors.distributorIdle > P.distributorIdleStop) this.motors.distributor = false;
    }
  };

  // ---- 外部イベント ----
  Pinsetter.prototype.ballDetected = function () {
    if (this.state === 'idle1') { this.ballDoorLockUntil = this.time + P.ballDoorLock; this.startPhases('first'); return true; }
    if (this.state === 'idle2') { this.ballDoorLockUntil = this.time + P.ballDoorLock; this.startPhases('second'); return true; }
    this.logEvent('ball detected while ' + this.state + ' (ignored)');
    return false;
  };
  Pinsetter.prototype.foulDetected = function () {
    if (this.state === 'idle1' || this.state === 'idle2') { this.startPhases('foul'); this.cycleName = 'foul'; return true; }
    return false;
  };
  Pinsetter.prototype.manualCycle = function () { // フロントの「リセット」ボタン: 全掃き・新セット
    if (this.state === 'idle1' || this.state === 'idle2') { this.startPhases('foul'); return true; }
    return false;
  };

  Pinsetter.prototype.step = function (dt) {
    this.time += dt;
    if (this.state === 'cycle' && this.phase) {
      this.phaseT += dt;
      this.updateKinematics(dt);
      if (this.phaseT >= this.phase.dur) {
        if (this.phase.wait && this.phase.wait()) {
          this.phaseWaitT += dt; this.phaseT = this.phase.dur;
          if (this.phase.timeout && this.phaseWaitT > this.phase.timeout) { this.phase.onTimeout(); }
        } else {
          if (this.phase.end) this.phase.end();
          if (this.state === 'cycle') this.nextPhase();
        }
      }
    } else { this.updateKinematics(dt); }
    this.updatePinFlow(dt);
    this.dampRestingPins(dt);
    // 背景装填: テーブルがホームにあり、グリッパーが開いたホルダーへ、ステーションにピンが届き次第落ちる
    // （1 投目待ちは 7・10 番だけ開、2 投目待ち・ストライク後は全開 — 実機と同じ）
    if (this.state !== 'stopped') this.loadHolders();
  };

  BL.Pinsetter = Pinsetter;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — 計測（bowl_sensor.js）
 * 真値（物理）とは別に「機械が読む値」を作る: カメラ式ピン検知・ファウル光電・球速 2 点光電・ボールディテクター。
 */
(function (BL) {
  'use strict';
  const DB = BL.DB, S = DB.sensor, L = DB.lane;

  // ---- 規則上の倒ピン判定（USBC Rule 6a/7b）: 真値 ----
  // standing: 傾き < 閾値でデッキ上。キックバックに寄りかかる（傾き ≥ 閾値だが体が高い）= 倒れ（6a(4)）
  function rulePinStanding(body, pinShape) {
    return BL.pinState(body, pinShape) === 'standing';
  }
  // ---- カメラ式スコアラー（Brunswick Sync/Vector 型）----
  // 各スポットの「頭部判定枠」に、いずれかのピンの頭（頂点付近）が入っていれば「立ち」と読む。
  // 寄りかかりピンの頭が枠に残る／隣のスポットの枠に入る、がそのまま誤読になる。
  function cameraRead(deckBodies, pinShape) {
    const st = new Array(10).fill(false), heads = [];
    for (const b of deckBodies) {
      const a = b.axisY();
      const top = { x: b.pos.x + a.x * pinShape.top, y: b.pos.y + a.y * pinShape.top, z: b.pos.z + a.z * pinShape.top };
      heads.push({ body: b, top: top });
    }
    // カメラは最後列の 150 in 後方・レーン面と同高から見る → 枠は「頭の高さ y ≥ 0.30 かつ水平位置がスポット周り」で近似（C）
    for (let i = 0; i < 10; i++) {
      const sp = DB.pinSpots[i];
      for (const h of heads) {
        // カメラ視線に沿った射影: 手前の頭は大きく写る → 高さの許容を距離で緩める（簡略）
        const dz = (L.foulToHeadPin + 3 * DB.pinRowSpacing + S.cameraZFromLastRow) - h.top.z;
        const scale = (L.foulToHeadPin + 3 * DB.pinRowSpacing + S.cameraZFromLastRow - sp.z) / Math.max(dz, 0.5);
        const px = h.top.x * scale, pz = sp.z; // 横位置を射影
        if (h.top.y >= S.cameraMinHeadHeight && Math.hypot(px - sp.x, h.top.z - sp.z) <= S.cameraWindowRadius * (1 + 0.6 * (h.top.y < pinShape.top + 0.05 ? 0 : 1))) { st[i] = true; break; }
      }
    }
    return st;
  }
  // ---- ファウル光電: 足がライン+1/4 in を越えたら ----
  function foulCheck(footZ) { return footZ > S.foulBeamOffset; }
  // ---- 球速: 2 点光電（Steltronic 型）----
  function SpeedTrap(z) { this.z = z || S.speedSensorZ; this.t1 = null; this.t2 = null; this.value = null; this.prevZ = null; }
  SpeedTrap.prototype.reset = function () { this.t1 = null; this.t2 = null; this.value = null; this.prevZ = null; };
  SpeedTrap.prototype.update = function (ball, t) {
    const z = ball.pos.z;
    if (this.prevZ !== null) {
      if (this.t1 === null && this.prevZ < this.z && z >= this.z) this.t1 = t;
      if (this.t1 !== null && this.t2 === null && this.prevZ < this.z + S.speedSensorGap && z >= this.z + S.speedSensorGap) { this.t2 = t; this.value = S.speedSensorGap / (this.t2 - this.t1); }
    }
    this.prevZ = z;
    return this.value;
  };
  // ---- ボールディテクター（ピンセッター起動）----
  function BallDetector() { this.prevZ = null; this.fired = false; }
  BallDetector.prototype.reset = function () { this.prevZ = null; this.fired = false; };
  BallDetector.prototype.update = function (ball) {
    const z = ball.pos.z; let fire = false;
    if (this.prevZ !== null && !this.fired && this.prevZ < S.ballDetectorZ && z >= S.ballDetectorZ && ball.pos.y < 0.35) { this.fired = true; fire = true; }
    this.prevZ = z; return fire;
  };
  BL.Sensor = { rulePinStanding: rulePinStanding, cameraRead: cameraRead, foulCheck: foulCheck, SpeedTrap: SpeedTrap, BallDetector: BallDetector };
  BL.mph = function (ms) { return ms / 0.44704; };
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — 採点（bowl_score.js）USBC Playing Rules Ch.2
 * Game: 10 フレーム。各フレームの投球記録 {pins: 倒した本数, foul: bool, standingAfter: [10 bool], split: bool}
 */
(function (BL) {
  'use strict';

  function Game(playerName) {
    this.player = playerName || 'P';
    this.frames = []; for (let i = 0; i < 10; i++) this.frames.push({ rolls: [], standing: null, splitAfterFirst: false });
    this.current = 0;        // フレーム index
    this.finished = false;
    this.mode = 'usbc';      // 'usbc' | 'world'（World Bowling 方式）
  }
  // 現在のフレームで何投目か（1 or 2 or 3）
  Game.prototype.ballNumber = function () { return this.frames[this.current].rolls.length + 1; };
  // 現在の立ちピン（フレーム途中）: null なら 10 本フルラック
  Game.prototype.currentStanding = function () {
    const f = this.frames[this.current];
    if (f.rolls.length === 0) return null;
    if (this.current === 9) { // 10 フレーム目: ストライク後はフルラック
      const last = f.rolls[f.rolls.length - 1];
      if (last.pins === 10 && !last.foul && (f.rolls.length === 1 || (f.rolls.length === 2 && (f.rolls[0].pins === 10 || f.rolls[0].pins + f.rolls[1].pins === 10)))) return null;
      if (f.rolls.length === 2 && f.rolls[0].pins + f.rolls[1].pins === 10) return null;
      if (f.rolls.length === 2 && f.rolls[0].pins === 10) return last.standing;
    }
    return f.standing;
  };
  // 投球を記録。standingAfter: 投球後に立っているピン（規則上）配列、foul: ファウル
  Game.prototype.roll = function (standingAfter, foul) {
    if (this.finished) return null;
    const f = this.frames[this.current];
    const before = this.currentStanding() || [true, true, true, true, true, true, true, true, true, true];
    let pins = 0;
    for (let i = 0; i < 10; i++) if (before[i] && !standingAfter[i]) pins++;
    if (foul) pins = 0;
    const r = { pins: pins, foul: !!foul, standing: foul ? before.slice() : standingAfter.slice() };
    f.rolls.push(r);
    f.standing = r.standing;
    if (f.rolls.length === 1) f.splitAfterFirst = !foul && isSplit(r.standing);
    // フレーム終了判定
    let done = false;
    if (this.current < 9) done = (f.rolls.length === 2) || (pins === 10 && !foul) || (f.rolls.length === 1 && pins === 10);
    else {
      const n = f.rolls.length, p0 = f.rolls[0].pins, p1 = n > 1 ? f.rolls[1].pins : 0;
      if (n === 3) done = true;
      else if (n === 2) done = !(p0 === 10 || p0 + p1 === 10);
    }
    if (done) { if (this.current === 9) this.finished = true; else this.current++; }
    return r;
  };
  // 次の投球がフルラックか（ピンセッターへの指示）
  Game.prototype.nextNeedsFullRack = function () { return this.finished || this.currentStanding() === null; };
  // 累積スコア（各フレームの確定スコア、未確定は null）
  Game.prototype.scores = function () {
    const F = this.frames, out = [], rolls = [];
    for (let i = 0; i < 10; i++) for (const r of F[i].rolls) rolls.push(r.pins);
    let idx = 0, total = 0;
    for (let i = 0; i < 10; i++) {
      const f = F[i]; if (!f.rolls.length) { out.push(null); continue; }
      const p0 = f.rolls[0].pins;
      let fs = null;
      if (this.mode === 'world') {
        if (i < 9) { if (p0 === 10) fs = 30; else if (f.rolls.length === 2) fs = (p0 + f.rolls[1].pins === 10) ? 10 + p0 : p0 + f.rolls[1].pins; }
        else { let s = 0; for (const r of f.rolls) s += r.pins; if (this.finished || f.rolls.length === 3 || (f.rolls.length === 2 && p0 + f.rolls[1].pins < 10)) fs = s; }
      } else {
        if (i < 9) {
          if (p0 === 10) { if (rolls.length >= idx + 3) fs = 10 + rolls[idx + 1] + rolls[idx + 2]; }
          else if (f.rolls.length === 2) { const p1 = f.rolls[1].pins; if (p0 + p1 === 10) { if (rolls.length >= idx + 3) fs = 10 + rolls[idx + 2]; } else fs = p0 + p1; }
        } else { let s = 0; for (const r of f.rolls) s += r.pins; const n = f.rolls.length; const p1 = n > 1 ? f.rolls[1].pins : 0; if (n === 3 || (n === 2 && !(p0 === 10 || p0 + p1 === 10))) fs = s; }
      }
      idx += f.rolls.length;
      if (fs === null) out.push(null); else { total += fs; out.push(total); }
    }
    return out;
  };
  Game.prototype.total = function () { const s = this.scores(); let t = 0; for (const v of s) if (v !== null) t = v; return t; };
  // フレーム表示用の記号（X, /, -, 数字, F）
  Game.prototype.marks = function () {
    return this.frames.map(function (f, i) {
      const m = [];
      for (let k = 0; k < f.rolls.length; k++) {
        const r = f.rolls[k], prev = k > 0 ? f.rolls[k - 1] : null;
        if (r.foul) m.push('F');
        else if (r.pins === 10 && (k === 0 || i === 9 && (prev.pins === 10 || (k === 2 && f.rolls[0].pins + f.rolls[1].pins === 10)))) m.push('X');
        else if (k > 0 && prev.pins + r.pins === 10 && !(i === 9 && prev.pins === 10)) m.push('/');
        else if (r.pins === 0) m.push('-');
        else m.push(String(r.pins));
      }
      return m;
    });
  };

  // スプリット判定（Rule 2h）: ヘッドピンが倒れ、(1) 2 本以上の立ちピンの「間」のピンが倒れている（7-9, 3-10）、
  // または (2) 2 本以上の立ちピンの「直前」（前列で両方に隣接）のピンが倒れている（5-6）
  // 格子の直線（行・2 方向の対角）上で 1 本以上を挟む組を「間」とする
  const LINES = [[7, 8, 9, 10], [4, 5, 6], [2, 3], [1, 2, 4, 7], [3, 5, 8], [6, 9], [1, 3, 6, 10], [2, 5, 9], [4, 8]];
  const AHEAD = { 2: [1], 3: [1], 4: [2], 5: [2, 3], 6: [3], 7: [4], 8: [4, 5], 9: [5, 6], 10: [6] };
  function isSplit(standing) {
    if (standing[0]) return false;
    const has = function (p) { return !!standing[p - 1]; };
    const up = []; for (let i = 0; i < 10; i++) if (standing[i]) up.push(i + 1);
    if (up.length < 2) return false;
    for (const line of LINES) {
      for (let i = 0; i < line.length; i++) for (let j = i + 2; j < line.length; j++) {
        if (!has(line[i]) || !has(line[j])) continue;
        for (let k = i + 1; k < j; k++) if (!has(line[k])) return true;
      }
    }
    for (let a = 0; a < up.length; a++) for (let b = a + 1; b < up.length; b++) {
      const A = AHEAD[up[a]] || [], B = AHEAD[up[b]] || [];
      for (const x of A) if (B.indexOf(x) >= 0 && !has(x)) return true;
    }
    return false;
  }

  BL.Game = Game; BL.isSplit = isSplit;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — NPC ボウラー（bowl_npc.js）
 * 類型からパラメータを引き、ポケット狙いのラインを「投げながら調整」する（実際のボウラーの足の移動と同じ）。
 * スペアは残りピンのキーピンを狙う。技能ノイズは類型ごと。
 */
(function (BL) {
  'use strict';
  const DB = BL.DB;

  function NPC(typeId, rng, opts) {
    opts = opts || {};
    const T = DB.npcTypes.find(function (t) { return t.id === typeId; }) || DB.npcTypes[1];
    this.type = T; this.rng = rng; this.name = opts.name || T.name;
    this.hand = opts.hand || (rng.next() < 0.1 ? 'L' : 'R');
    this.speed = rng.range(T.v[0], T.v[1]); this.rpm = rng.range(T.rpm[0], T.rpm[1]);
    this.rot = rng.range(T.rot[0], T.rot[1]); this.tilt = rng.range(T.tilt[0], T.tilt[1]);
    this.sigTheta = T.sigTheta; this.sigBoard = T.sigBoard; this.cvSpeed = 0.03; this.cvRev = 0.06;
    this.loft = rng.range(0.15, 0.8);
    this.bumper = !!T.bumper; this.pro = !!T.pro;
    const lb = Math.round(rng.range(T.ball[0], T.ball[1]));
    this.ball = this.pro ? DB.proBalls[rng.int(3)] : DB.houseBalls[Math.max(0, Math.min(DB.houseBalls.length - 1, lb - 6))];
    this.spareBall = this.pro ? DB.proBalls[3] : this.ball;
    // フック量の見積もり（C: 実験から ≈ 0.055 × rpm × sinρ × cosτ ボード）
    const hookEst = 0.055 * this.rpm * Math.sin(BL.rad(this.rot)) * Math.cos(BL.rad(this.tilt));
    this.stance = BL.clamp(17.5 + hookEst * 0.9 + rng.range(-2, 2), 8, 34);
    const angleBoards = this.stance - 17.5 + hookEst;
    this.angle = BL.deg(Math.atan2(angleBoards * DB.lane.boardWidth, DB.lane.foulToHeadPin));
    this.foulProb = this.pro ? 0.004 : (T.id === 'kid' ? 0.05 : 0.02);
    this.approachTime = rng.range(6, 14); // 助走・構えの時間（C）
    this.history = [];
  }
  // 次の投球パラメータ（standing: 立ちピン配列 or null=フルラック）
  NPC.prototype.plan = function (standing) {
    const hand = this.hand;
    if (!standing) {
      return { board: this.stance, angleDeg: this.angle, speed: this.speed, rpm: this.rpm, rotDeg: this.rot, tiltDeg: this.tilt, loft: this.loft, hand: hand,
        sigTheta: this.sigTheta, sigBoard: this.sigBoard, cvSpeed: this.cvSpeed, cvRev: this.cvRev, ball: this.ball, kind: 'strike' };
    }
    // スペア: キーピン（最前列・最も外側）を狙う
    let key = -1, bestRow = 9, bestOut = -1;
    const rows = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3];
    for (let i = 0; i < 10; i++) if (standing[i]) { const r = rows[i], o = Math.abs(DB.pinSpots[i].x); if (r < bestRow || (r === bestRow && o > bestOut)) { key = i; bestRow = r; bestOut = o; } }
    const tx = key >= 0 ? DB.pinSpots[key].x : 0;
    // 複数本なら重心寄り（キーピンと重心の中間）
    let cx = 0, n = 0; for (let i = 0; i < 10; i++) if (standing[i]) { cx += DB.pinSpots[i].x; n++; } cx = n ? cx / n : 0;
    const targetX = n > 1 ? 0.6 * tx + 0.4 * cx : tx;
    if (this.pro) { // クロスレーンのストレート（スペアボール）
      const stanceX = BL.clamp(-targetX * 0.8, -0.45, 0.45);
      const ang = BL.deg(Math.atan2((targetX - stanceX) - (hand === 'L' ? -1 : 1) * 0.02, DB.lane.foulToHeadPin));
      return { board: DB.xToBoard(stanceX), angleDeg: ang * (hand === 'L' ? -1 : 1), speed: this.speed, rpm: 60, rotDeg: 0, tiltDeg: 70, loft: this.loft, hand: hand,
        sigTheta: this.sigTheta, sigBoard: this.sigBoard, cvSpeed: this.cvSpeed, cvRev: 0.2, ball: this.spareBall, kind: 'spare' };
    }
    // 一般客: いつもの球でキーピンへ寄せる（フック分だけ外へ）
    const hookEst = 0.055 * this.rpm * Math.sin(BL.rad(this.rot)) * Math.cos(BL.rad(this.tilt));
    const targetBoard = DB.xToBoard(targetX) + (hand === 'L' ? -1 : 1) * hookEst * 0.5;
    const angleBoards = this.stance - targetBoard + hookEst * 0.5;
    const ang = BL.deg(Math.atan2(angleBoards * DB.lane.boardWidth, DB.lane.foulToHeadPin));
    return { board: this.stance, angleDeg: ang, speed: this.speed, rpm: this.rpm, rotDeg: this.rot, tiltDeg: this.tilt, loft: this.loft, hand: hand,
      sigTheta: this.sigTheta * 1.2, sigBoard: this.sigBoard, cvSpeed: this.cvSpeed, cvRev: this.cvRev, ball: this.ball, kind: 'spare' };
  };
  // フルラック投球の結果で足を調整（入射ボードの誤差を発射角にフィードバック）
  NPC.prototype.learn = function (result) {
    if (!result || !result.entry || result.kind !== 'strike') return;
    const err = result.entry.board - 17.5; // + なら左に入りすぎ（右投げ）→ もっと右へ投げる（角度を増やす）
    this.history.push(err); if (this.history.length > 3) this.history.shift();
    let m = 0; for (const e of this.history) m += e; m /= this.history.length; // 直近 3 投の平均で足を動かす（ノイズを追わない）
    const sgn = this.hand === 'L' ? -1 : 1;
    const gain = this.pro ? 0.5 : 0.25;
    const step = BL.clamp(sgn * gain * m * BL.deg(Math.atan2(DB.lane.boardWidth, DB.lane.foulToHeadPin)) * 1.4, -0.6, 0.6);
    this.angle = BL.clamp(this.angle + step, -3, 12);
  };
  BL.NPC = NPC;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — 1 レーンの統合（bowl_lanesim.js）
 * ワールド・オイル・ピンセッター・センサ・採点・ボウラー（人／NPC）・ボールリターンを一つの時間軸で回す。
 * 状態: 'ready'（投球待ち）→ 'rolling'（ボール物理）→ 'machine'（ピンセッターサイクル）→ 'ready'…
 */
(function (BL) {
  'use strict';
  const DB = BL.DB, V = BL.V, L = DB.lane, P = DB.pinsetter;

  function LaneSim(opts) {
    opts = opts || {};
    this.index = opts.index || 0; this.name = 'Lane ' + (this.index + 1);
    this.rng = new BL.RNG(opts.seed || (1000 + this.index * 7919));
    this.pinShape = opts.pinShape || (BL._pinShape = BL._pinShape || BL.buildPinShape());
    this.oil = new BL.OilGrid(); this.oil.applyPattern(BL.getPattern(opts.pattern || 'house41'));
    this.world = BL.makeLaneWorld(this.oil, { ledger: opts.ledger !== false, iterations: opts.iterations || 10 });
    this.dt = opts.dt || 0.001;
    this.pinsetter = new BL.Pinsetter(this, { rng: new BL.RNG(this.rng.int(1e9)), physical: opts.physicalMachine !== false });
    this.detector = new BL.Sensor.BallDetector(); this.speedTrap = new BL.Sensor.SpeedTrap();
    this.time = 0; this.state = 'ready'; this.ball = null; this.ballThrow = null; this.returns = []; this.rack = [];
    this.pairSide = (this.index % 2 === 0) ? 1 : -1; // ペアの相方（ボールリターン共用）の向き: 偶数レーンは +x 側
    this.doorOpen = 0; this.doorOpenUntil = -1; this.ballPitT = 0; this.returnSerial = 0;
    this.bowlers = []; this.turn = 0; this.gameNumber = 1; this.gamesToPlay = opts.games || 1;
    this.events = []; this.log = []; this.lastResult = null; this.stats = { throws: 0, strikes: 0, gutters: 0, fouls: 0, stops: 0, frames: 0 };
    this.accum = 0; this.busyTimer = 0; this.npcWait = 0; this.foulLampUntil = 0;
    this.speedDisplay = null; this.pinSpeedDisplay = null;
    this.pendingRoll = null; // 検知結果待ちのロール {bowler, foul}
    this.useCamera = opts.useCamera || false;
    this.enabled = true; this.closed = !!opts.closed;
    this.audioEvents = [];
  }
  LaneSim.prototype.logEvent = function (msg) { this.log.push({ t: this.time, msg: msg }); if (this.log.length > 300) this.log.shift(); };
  LaneSim.prototype.addBowler = function (b) { b.game = new BL.Game(b.name); b.games = []; this.bowlers.push(b); if (this.rack.length < DB.center.ballReturn.rackSlots) this.rack.push({ spec: b.ball, bowler: b, t: this.time }); return b; }; // 持ち球をラックに置く
  LaneSim.prototype.addNPC = function (typeId, name) { const n = new BL.NPC(typeId, new BL.RNG(this.rng.int(1e9)), { name: name }); return this.addBowler({ name: n.name, npc: n, bumper: n.bumper, ball: n.ball }); };
  LaneSim.prototype.addPlayer = function (name, ball) { return this.addBowler({ name: name || 'You', npc: null, bumper: false, ball: ball || DB.houseBalls[9] }); };
  LaneSim.prototype.currentBowler = function () { return this.bowlers.length ? this.bowlers[this.turn % this.bowlers.length] : null; };
  LaneSim.prototype.setBumpers = function (on) { for (const b of this.world.bumpers) b.enabled = !!on; this.bumpersUp = !!on; };
  LaneSim.prototype.deckBodies = function () { return this.pinsetter.deckBodies(); };
  LaneSim.prototype.standingTruth = function () { // 規則上の立ちピン（真値）
    const st = new Array(10).fill(false);
    for (const b of this.deckBodies()) if (BL.pinState(b, this.pinShape) === 'standing') { let best = -1, bd = 1e9; for (let i = 0; i < 10; i++) { const s = DB.pinSpots[i]; const d = Math.hypot(b.pos.x - s.x, b.pos.z - s.z); if (d < bd) { bd = d; best = i; } } if (bd < 0.12) st[best] = true; }
    return st;
  };

  // ---- 投球 ----
  LaneSim.prototype.canThrow = function () { return this.state === 'ready' && (this.pinsetter.state === 'idle1' || this.pinsetter.state === 'idle2') && !this.ball && !this.closed; };
  LaneSim.prototype.throwBall = function (params, opts) {
    if (!this.canThrow()) return false;
    opts = opts || {};
    const bowler = this.currentBowler();
    const th = BL.makeThrow(params, this.rng);
    const ball = BL.makeBall(params.ball || (bowler && bowler.ball) || DB.houseBalls[9], th.pos);
    V.copy(ball.v, th.v); V.copy(ball.w, th.w); ball.canSleep = false; ball.oilQ = 0;
    this.world.add(ball); this.ball = ball; this.ballThrow = th; this.ballT = 0; this.ballPitT = 0;
    { const k = this.rack.findIndex(function (e) { return e.bowler === bowler; }); if (k >= 0) this.rack.splice(k, 1); else if (this.rack.length) this.rack.shift(); } // ラックから自分のボールを取る
    this.detector.reset(); this.speedTrap.reset(); this.speedDisplay = null; this.pinSpeedDisplay = null;
    this.state = 'rolling'; this.stats.throws++;
    const foul = !!opts.foul || (opts.footZ !== undefined && BL.Sensor.foulCheck(opts.footZ));
    if (foul) { this.foulLampUntil = this.time + DB.sensor.foulLampSeconds; this.stats.fouls++; }
    this.pendingRoll = { bowler: bowler, foul: foul, throwParams: params, kind: params.kind || 'strike', standingBefore: this.standingTruth(), ballNumber: this.pinsetter.ballNumber };
    this.setBumpers(bowler ? bowler.bumper : false);
    this.pathSamples = []; this.entry = null; this.breakpoint = { x: th.pos.x, z: 0 };
    this.logEvent((bowler ? bowler.name : '?') + ' throws (ball ' + this.pinsetter.ballNumber + (foul ? ', FOUL' : '') + ')');
    this.audioEvents.push({ kind: 'release', t: this.time, x: th.pos.x });
    return true;
  };

  // ピンセッターからの検知コールバック（ホルダースイッチ読取 = スコアラーへの送信）
  LaneSim.prototype.onDetect = function (det) {
    const pr = this.pendingRoll; if (!pr) return;
    const truth = this.standingTruth();
    const machine = det.standing.slice();
    const camera = BL.Sensor.cameraRead(this.deckBodies(), this.pinShape);
    const used = this.useCamera ? camera : machine;
    let mismatch = 0; for (let i = 0; i < 10; i++) if (truth[i] !== used[i]) mismatch++;
    const bowler = pr.bowler;
    let roll = null;
    if (bowler && bowler.game) {
      roll = bowler.game.roll(used, pr.foul);
      if (bowler.npc && roll) { bowler.npc.learn({ entry: this.entry, kind: pr.kind }); }
    }
    let down = 0; for (let i = 0; i < 10; i++) if (pr.standingBefore[i] && !used[i]) down++;
    this.lastResult = { bowler: bowler ? bowler.name : null, ballNumber: pr.ballNumber, foul: pr.foul, standing: used, truth: truth, camera: camera, machine: machine, mismatch: mismatch, pinsDown: pr.foul ? 0 : down,
      strike: !pr.foul && down === 10 && pr.ballNumber === 1, entry: this.entry, breakpoint: this.breakpoint ? { board: DB.xToBoard(this.breakpoint.x), zFt: this.breakpoint.z / BL.FT } : null, speed: this.speedDisplay, pinSpeed: this.pinSpeedDisplay, t: this.time, roll: roll };
    if (this.lastResult.strike) this.stats.strikes++;
    if (mismatch) this.logEvent('scorer/truth mismatch: ' + mismatch + ' pin(s)');
    this.events.push({ kind: 'result', t: this.time, result: this.lastResult });
    this.logEvent('result: ' + (pr.foul ? 'FOUL' : down + ' pins') + (this.lastResult.strike ? ' STRIKE' : '') + (this.entry ? ' entry b' + this.entry.board.toFixed(1) + ' @' + this.entry.angleDeg.toFixed(1) + '°' : ''));
    this.pendingRoll = null;
  };
  LaneSim.prototype.onPinsetterReady = function (ps) {
    if (this.awaitingRack) { this.awaitingRack = false; this.state = 'ready'; this.npcWait = 0; return; }
    const bowler = this.currentBowler();
    if (bowler && bowler.game) {
      const g = bowler.game;
      if (g.finished || g.ballNumber() === 1) { this.nextBowler(); return; } // フレーム終了 → 次のボウラー
      // フレーム途中（2 投目／10 フレーム目の追加投球）: ラックの状態をゲームに合わせる
      const needFull = g.nextNeedsFullRack();
      if (needFull && ps.state === 'idle2') { this.awaitingRack = true; ps.manualCycle(); return; } // 実機: フロントのリセット
      if (!needFull && ps.state === 'idle1') ps.setBall(2);   // 1 投目ファウル後: フルラックで 2 投目
      if (needFull && ps.state === 'idle1') ps.setBall(1);
    }
    this.state = 'ready'; this.npcWait = 0;
  };
  LaneSim.prototype.onPinsetterStop = function (ps, err) { this.stats.stops++; this.state = 'stopped'; this.events.push({ kind: 'stop', t: this.time, error: err }); };
  LaneSim.prototype.mechanicFix = function () { if (this.pinsetter.state === 'stopped') { this.pinsetter.mechanicReset(); this.state = 'machine'; return true; } return false; };
  LaneSim.prototype.nextBowler = function () {
    // 現在のボウラーのゲームが終わったら次へ。全員終わったら次ゲーム
    if (!this.bowlers.length) return;
    let allDone = true; for (const b of this.bowlers) if (b.game && !b.game.finished) allDone = false;
    if (allDone) {
      for (const b of this.bowlers) { b.games.push(b.game); b.game = new BL.Game(b.name); }
      this.gameNumber++; this.turn = 0; this.events.push({ kind: 'gameEnd', t: this.time });
      if (this.gameNumber > this.gamesToPlay) { this.sessionDone = true; }
    } else {
      for (let k = 0; k < this.bowlers.length; k++) { this.turn++; if (!this.currentBowler().game.finished) break; }
    }
    // ラックの状態を次のボウラーに合わせる（フルラックが要る）
    const ps = this.pinsetter; this.npcWait = 0;
    if (ps.state === 'idle2') { this.awaitingRack = true; ps.manualCycle(); } else { ps.setBall(1); this.state = 'ready'; }
  };

  // ---- 時間発展 ----
  LaneSim.prototype.step = function (dt) {
    dt = dt || this.dt;
    this.time += dt;
    const ps = this.pinsetter, w = this.world;
    // 物理を回す必要があるか
    let active = !!this.ball || ps.state === 'cycle' || ps.motors.sweep || ps.motors.table;
    if (!active) for (const b of w.bodies) if (!b.sleeping && b.enabled) { active = true; break; }
    if (active) {
      w.step(dt);
      if (this.ball) this.updateBall(dt);
      // オイル: ボールがレーン上を転がっている間
      if (this.ball && this.ball.pos.z > 0 && this.ball.pos.z < L.foulToHeadPin && this.ball.pos.y < DB.ball.radius + 0.003) this.oil.ballPass(this.ball, this.ball.pos.x, this.ball.pos.z, this.ball.v.z * dt);
      // 衝撃イベント（音）
      for (const c of w.contacts) if (c.jn > 0.3 && c.vn0 < -0.5) this.audioEvents.push({ kind: 'impact', t: this.time, a: c.a.mat, b: c.b.mat, p: c.p, J: c.jn, vn: c.vn0 });
      if (this.audioEvents.length > 200) this.audioEvents.splice(0, this.audioEvents.length - 200);
    }
    ps.step(dt);
    this.updateReturns(dt);
    // NPC の自動投球
    if (this.state === 'ready' && this.canThrow()) {
      const b = this.currentBowler();
      if (b && b.npc && !this.sessionDone) {
        this.npcWait += dt;
        if (this.npcWait >= b.npc.approachTime) {
          const standing = b.game.currentStanding();
          const params = b.npc.plan(standing);
          const foul = this.rng.next() < b.npc.foulProb;
          this.throwBall(params, { foul: foul });
        }
      }
    }
  };
  LaneSim.prototype.updateBall = function (dt) {
    const ball = this.ball; this.ballT += dt;
    // センサ
    const v = this.speedTrap.update(ball, this.time); if (v !== null && this.speedDisplay === null) this.speedDisplay = v;
    if (this.detector.update(ball)) {
      this.pinSpeedDisplay = Math.hypot(ball.v.x, ball.v.z);
      const pr = this.pendingRoll;
      if (pr && pr.foul) { // ファウルライトの信号 → ファウルサイクル（全掃き・新セット）、採点は 0 ピン
        this.pinsetter.foulDetected();
        const b = pr.bowler; let roll = null; if (b && b.game) roll = b.game.roll(pr.standingBefore, true);
        this.lastResult = { bowler: b ? b.name : null, ballNumber: pr.ballNumber, foul: true, standing: pr.standingBefore, truth: pr.standingBefore, pinsDown: 0, strike: false, entry: null, t: this.time, roll: roll };
        this.events.push({ kind: 'result', t: this.time, result: this.lastResult }); this.pendingRoll = null;
      } else this.pinsetter.ballDetected();
      this.state = 'machine';
    }
    // 軌道・入射
    if (!this.entry) {
      const hand = this.ballThrow.params.hand === 'L' ? -1 : 1;
      if (hand > 0 ? ball.pos.x > this.breakpoint.x : ball.pos.x < this.breakpoint.x) this.breakpoint = { x: ball.pos.x, z: ball.pos.z };
      const zE = L.foulToHeadPin - 0.40;
      if (this.prevBallZ !== undefined && this.prevBallZ < zE && ball.pos.z >= zE) {
        const dxdz = ball.v.z > 0.1 ? ball.v.x / ball.v.z : 0, xAtPins = ball.pos.x + dxdz * (L.foulToHeadPin - ball.pos.z);
        this.entry = { board: DB.xToBoard(xAtPins), x: xAtPins, angleDeg: BL.deg(Math.atan2(-ball.v.x, ball.v.z)) * hand, speed: Math.hypot(ball.v.x, ball.v.z) };
      }
    }
    if (this.pathSamples.length === 0 || ball.pos.z - this.pathSamples[this.pathSamples.length - 1].z > 0.1) this.pathSamples.push({ x: ball.pos.x, y: ball.pos.y, z: ball.pos.z, t: this.time });
    this.prevBallZ = ball.pos.z;
    // ガター判定（1 番ピン手前 1 m まで来て入射なし）
    // ピット: クッションに当たって落ち、バンドで後端の T バンドボードまで運ばれる（物理）。後端でボールドアの押しボタンレバーを押すが、
    // ドアは検知後 3 s ロック（ピンが飛び交う間）→ 解除後にドアが開いてトランジショントラックへ（以降は運動学）
    const inPit = ball.pos.z > L.totalLength + 0.05 && ball.pos.y < -0.1;
    if (inPit) { this.ballPitT += dt; if (ball.pos.z > L.pitCushionZ - 0.35 && V.len(ball.v) > 2.0) this.cushionSwing = 1; } // クッションに当たって揺れる（描画）
    const atDoor = inPit && ball.pos.z > L.pitCushionZ - 0.30 && V.len(ball.v) < 1.5;
    if ((atDoor && this.time >= this.pinsetter.ballDoorLockUntil && this.ballT > 1.0) || (!this.pinsetter.physicalMachine && inPit && this.time >= this.pinsetter.ballDoorLockUntil) || this.ballPitT > P.ballReturn.pitTimeout) {
      this.startReturn(ball);
      if (!this.pendingRoll && this.state === 'rolling') this.state = 'machine';
    }
    // 迷子（レーン上で止まった／戻ってきた）
    if (this.ball && V.len(ball.v) < 0.15 && ball.pos.y > -0.1) this.ballSlowT = (this.ballSlowT || 0) + dt; else this.ballSlowT = 0;
    if (this.ball && this.ballT > 4 && this.ballSlowT > 2.0) {
      this.logEvent('ball stopped on lane → attendant'); this.world.remove(ball); this.ball = null; this.prevBallZ = undefined;
      if (this.pendingRoll) { // 投球は成立（倒れた分は数える）: 係員がボールを回収、機械はサイクルせず
        const pr = this.pendingRoll; const truth = this.standingTruth(); let roll = null;
        if (pr.bowler && pr.bowler.game) roll = pr.bowler.game.roll(truth, false);
        let down = 0; for (let i = 0; i < 10; i++) if (pr.standingBefore[i] && !truth[i]) down++;
        this.lastResult = { bowler: pr.bowler ? pr.bowler.name : null, ballNumber: pr.ballNumber, foul: false, standing: truth, truth: truth, pinsDown: down, strike: false, entry: this.entry, t: this.time, roll: roll, attendant: true };
        this.events.push({ kind: 'result', t: this.time, result: this.lastResult }); this.pendingRoll = null;
        this.returns.push({ id: ++this.returnSerial, spec: ball.spec, bowler: pr.bowler, side: this.pairSide, stage: 'attendant', t: 0, x: 0, y: -5, z: 0, v: 0 }); // 係員が運ぶ（見えない）
      }
      if (this.pinsetter.state === 'idle1' || this.pinsetter.state === 'idle2') { if (this.pinsetter.state === 'idle1' && this.currentBowler() && this.currentBowler().game.ballNumber() === 2) this.pinsetter.manualCycle(); this.onPinsetterReady(this.pinsetter); }
      else this.state = 'machine';
    }
    // ボールがピンの手前でガターに落ちて入射なしのままピットへ → 検知は起きる（ディテクターはガターも横切る）
  };
  // ---- ボールリターン（運動学）----
  // 幾何はレーン座標（x はレーン中心基準、ペア中心は side·pairHalf）。DB.center.ballReturn / DB.pinsetter.ballReturn
  LaneSim.prototype.startReturn = function (ball) {
    const G = DB.center.ballReturn, R = DB.ball.radius, pitY = -L.pitFloorBelowDeck;
    this.world.remove(ball); this.ball = null; this.prevBallZ = undefined; this.ballPitT = 0;
    const r = { id: ++this.returnSerial, spec: ball.spec, bowler: this.pendingRoll ? this.pendingRoll.bowler : null, side: this.pairSide, stage: 'door', t: 0,
      x: ball.pos.x, y: Math.max(ball.pos.y, pitY + R), z: Math.min(ball.pos.z, L.pitCushionZ - 0.14), v: 0, x0: ball.pos.x, y0: Math.max(ball.pos.y, pitY + R), z0: Math.min(ball.pos.z, L.pitCushionZ - 0.14) };
    this.returns.push(r);
    this.doorOpenUntil = this.time + P.ballReturn.door + 0.4;
    this.audioEvents.push({ kind: 'ballDoor', t: this.time });
    this.logEvent('ball door → return');
    return r;
  };
  LaneSim.prototype.returnPoints = function (side) { // 経路の節点（レーン座標）
    const G = DB.center.ballReturn, R = DB.ball.radius, pitY = -L.pitFloorBelowDeck, cushZ = L.pitCushionZ, pairHalf = DB.center.pairWidth / 4;
    return {
      door: { x: side * G.doorX, y: pitY + R - 0.02, z: cushZ + G.doorZ },
      accelIn: { x: side * pairHalf, y: pitY + R - G.accelDropY, z: cushZ + G.accelZ },
      accelOut: { x: side * pairHalf, y: G.subwayFloorY + R, z: cushZ + 0.25 },
      liftBottom: { x: side * pairHalf, y: G.subwayFloorY + R, z: G.liftZ },
      liftTop: { x: side * pairHalf, y: G.hoodY, z: G.liftZ },
      rackY: G.rackY, rackZ: G.rackZ, pitch: G.rackPitch, slots: G.rackSlots
    };
  };
  LaneSim.prototype.rackSlotZ = function (j) { const G = DB.center.ballReturn; return G.rackZ - 0.55 + j * G.rackPitch; }; // 座席側の端から詰める
  // ラックはペアで共用: 相方（partner、Center が設定）のボールと到着順に並べた位置
  LaneSim.prototype.rackSlotOf = function (e) { let j = 0; for (const o of this.rack) if (o !== e && o.t < e.t) j++; if (this.partner) for (const o of this.partner.rack) if (o.t < e.t || (o.t === e.t && this.partner.index < this.index)) j++; return Math.min(j, DB.center.ballReturn.rackSlots - 1); };
  LaneSim.prototype.rackCount = function () { return this.rack.length + (this.partner ? this.partner.rack.length : 0); };
  LaneSim.prototype.updateReturns = function (dt) {
    const T = P.ballReturn;
    const lerp = function (a, b, u) { return a + (b - a) * u; }, ease = function (u) { return u * u * (3 - 2 * u); };
    for (let i = this.returns.length - 1; i >= 0; i--) {
      const r = this.returns[i]; r.t += dt;
      const Pn = this.returnPoints(r.side);
      if (r.stage === 'attendant') { if (r.t > 8) { this.returns.splice(i, 1); this.rack.push({ spec: r.spec, bowler: r.bowler, t: this.time, j: this.rack.length }); this.audioEvents.push({ kind: 'rackArrive', t: this.time }); } continue; }
      if (r.stage === 'door') { // 後端のドアを押し開けて出る（ゆっくり）
        const u = ease(BL.clamp(r.t / T.door, 0, 1)); r.x = lerp(r.x0, Pn.door.x, u); r.y = lerp(r.y0, Pn.door.y, u); r.z = lerp(r.z0, Pn.door.z, u); r.v = 0.6;
        if (r.t >= T.door) { r.stage = 'transition'; r.t = 0; r.x0 = r.x; r.y0 = r.y; r.z0 = r.z; }
      } else if (r.stage === 'transition') { // トランジショントラック（緩い下り）でペア中心のアクセラレーターへ
        const u = BL.clamp(r.t / T.transition, 0, 1); r.x = lerp(r.x0, Pn.accelIn.x, u); r.y = lerp(r.y0, Pn.accelIn.y, u); r.z = lerp(r.z0, Pn.accelIn.z, u); r.v = 1.5;
        if (r.t >= T.transition) { r.stage = 'accel'; r.t = 0; r.x0 = r.x; r.y0 = r.y; r.z0 = r.z; this.audioEvents.push({ kind: 'accelerator', t: this.time }); }
      } else if (r.stage === 'accel') { // ベルトに挟まれて前方（−z）へ射出
        const u = BL.clamp(r.t / T.accel, 0, 1); r.x = Pn.accelOut.x; r.y = lerp(r.y0, Pn.accelOut.y, u); r.z = lerp(r.z0, Pn.accelOut.z, u * u); r.v = lerp(1.5, T.launchSpeed, u);
        if (r.t >= T.accel) { r.stage = 'subway'; r.t = 0; r.v = T.launchSpeed; }
      } else if (r.stage === 'subway') { // レーン下のトラックを慣性で転がる（わずかに減速）
        r.v = Math.max(1.0, r.v - T.trackDecel * dt); r.z -= r.v * dt; r.x = Pn.liftBottom.x; r.y = Pn.liftBottom.y;
        if (r.z <= Pn.liftBottom.z) { r.z = Pn.liftBottom.z; r.stage = 'lift'; r.t = 0; this.audioEvents.push({ kind: 'ballLift', t: this.time }); }
      } else if (r.stage === 'lift') { // ボールリフトで持ち上げ
        const u = ease(BL.clamp(r.t / T.lift, 0, 1)); r.y = lerp(Pn.liftBottom.y, Pn.liftTop.y, u); r.z = Pn.liftTop.z; r.v = 0.6;
        if (r.t >= T.lift) { r.stage = 'hood'; r.t = 0; r.v = T.hoodSpeed; r.slot = Math.min(this.rackCount(), Pn.slots - 1); }
      } else if (r.stage === 'hood') { // フード内をラックへ転がる（減速して列の末尾で止まる）
        const zq = this.rackSlotZ(r.slot); r.v = Math.max(0.5, r.v - T.hoodDecel * dt); r.z -= r.v * dt; r.y = lerp(Pn.liftTop.y, Pn.rackY, BL.clamp((Pn.liftTop.z - r.z) / 1.5, 0, 1));
        if (r.z <= zq) { r.z = zq; this.returns.splice(i, 1); this.rack.push({ spec: r.spec, bowler: r.bowler, t: this.time, j: r.slot }); if (this.rack.length > Pn.slots) this.rack.shift(); this.audioEvents.push({ kind: 'rackArrive', t: this.time }); }
      }
    }
    // ボールドアの開閉・クッションの揺れ（描画用）
    const target = this.time < this.doorOpenUntil ? 1 : 0; this.doorOpen += (target - this.doorOpen) * Math.min(1, dt * (target ? 8 : 4));
    this.cushionSwing = (this.cushionSwing || 0) * Math.exp(-2.5 * dt);
  };

  BL.LaneSim = LaneSim;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

/* ボウリングラボ — ボウリング場（bowl_center.js）: 16 レーン（8 ペア）の統合と時間予算 */
(function (BL) {
  'use strict';
  const DB = BL.DB;
  function Center(opts) {
    opts = opts || {};
    this.nLanes = opts.lanes || DB.center.lanes;
    this.rng = new BL.RNG(opts.seed || 20260923);
    this.pinShape = BL.buildPinShape();
    this.lanes = [];
    for (let i = 0; i < this.nLanes; i++) {
      const ls = new BL.LaneSim({ index: i, seed: this.rng.int(1e9), pinShape: this.pinShape, pattern: opts.pattern || 'house41', ledger: opts.ledger !== false, physicalMachine: opts.physicalMachine !== false, dt: opts.dt || 0.001 });
      this.lanes.push(ls);
    }
    for (let i = 0; i < this.nLanes; i++) { const j = i ^ 1; this.lanes[i].partner = j < this.nLanes ? this.lanes[j] : null; } // ペア（ボールリターン共用）
    this.playerLane = opts.playerLane !== undefined ? opts.playerLane : 0;
    this.time = 0; this.clock = (opts.openHour || 10) * 3600; // 営業時間の時計 [s]
    this.budgetMs = opts.budgetMs || 8; // 1 フレームあたりの物理時間予算
    this.speed = 1; this.lagged = 0;
    this.mechanic = { busyUntil: 0, queue: [], fixed: 0, responseTime: opts.mechanicResponse || 90 }; // メカニック 1 人（C: 応答 90 s）
  }
  // 停止したレーンへメカニックを派遣（1 人が順番に対応）
  Center.prototype.updateMechanic = function () {
    const m = this.mechanic;
    for (const ls of this.lanes) if (ls.state === 'stopped' && m.queue.indexOf(ls) < 0) { m.queue.push(ls); ls.stopT = this.time; }
    if (m.queue.length && this.time >= m.busyUntil) {
      const ls = m.queue[0];
      if (this.time - ls.stopT >= m.responseTime) { m.queue.shift(); if (ls.mechanicFix()) m.fixed++; m.busyUntil = this.time + 30; }
    }
  };
  Center.prototype.lane = function (i) { return this.lanes[i]; };
  // NPC の組をレーンに入れる
  Center.prototype.seatGroup = function (laneIdx, spec) {
    const ls = this.lanes[laneIdx]; ls.bowlers.length = 0; ls.turn = 0; ls.gameNumber = 1; ls.gamesToPlay = spec.games || 1; ls.sessionDone = false;
    for (const m of spec.members) ls.addNPC(m.type, m.name);
    return ls;
  };
  Center.prototype.populate = function (opts) {
    opts = opts || {};
    const names = ['さくら', 'ゆうと', 'はると', 'みお', 'りく', 'あおい', 'そうた', 'ひなた', 'かいと', 'いちか', 'れん', 'めい', 'たくみ', 'ゆい', 'こうき', 'あかり', 'Ken', 'Mai', 'Sho', 'Rin', 'Dai', 'Nao', 'Yu', 'Emi'];
    let ni = 0;
    for (let i = 0; i < this.nLanes; i++) {
      if (i === this.playerLane && !opts.fillPlayerLane) continue;
      const r = this.rng.next();
      let members = [];
      if (r < 0.25) { const n = 2 + this.rng.int(4); for (let k = 0; k < n; k++) members.push({ type: this.rng.next() < 0.3 ? 'kid' : 'casual', name: names[(ni++) % names.length] }); }
      else if (r < 0.7) { const n = 1 + this.rng.int(4); for (let k = 0; k < n; k++) members.push({ type: 'casual', name: names[(ni++) % names.length] }); }
      else if (r < 0.9) { const n = 1 + this.rng.int(3); for (let k = 0; k < n; k++) members.push({ type: ['stroker', 'cranker', 'twohand'][this.rng.int(3)], name: names[(ni++) % names.length] }); }
      else { this.lanes[i].closed = !!opts.allowClosed; if (!opts.allowClosed) { members.push({ type: 'stroker', name: names[(ni++) % names.length] }); } }
      if (members.length) this.seatGroup(i, { members: members, games: 1 + this.rng.int(3) });
      // 各レーンの NPC の待ち時間をずらす
      this.lanes[i].npcWait = this.rng.range(-20, 0);
    }
  };
  // 実時間 dtReal を進める（時間予算内で）。戻り値: 実際に進んだシミュ時間（プレイヤーレーン基準）
  // プレイヤーのレーンは 1 ms 刻みで必ず実時間どおり進め、他のレーンは 2 ms 刻み（C）で残り予算に応じて進める（遅れは許容）
  Center.prototype.step = function (dtReal, opts) {
    opts = opts || {};
    const now = function () { return (typeof performance !== 'undefined' ? performance.now() : Date.now()); };
    const dtSim = dtReal * this.speed, t0 = now();
    const pl = this.lanes[this.playerLane];
    const nSub = Math.max(1, Math.round(dtSim / 0.001)), dt = dtSim / nSub;
    if (pl && pl.enabled) for (let k = 0; k < nSub; k++) pl.step(dt);
    // 他レーン: 遅れ（debt）を持ち、予算内で消化
    this.npcDebt = (this.npcDebt || 0) + dtSim; if (this.npcDebt > 2.0) this.npcDebt = 2.0; // 2 s 以上は捨てる（タブ復帰時など）
    const dt2 = 0.002; let lagged = false;
    while (this.npcDebt >= dt2) {
      for (const ls of this.lanes) { if (!ls.enabled || ls === pl) continue; ls.step(dt2); }
      this.npcDebt -= dt2;
      if (opts.budget !== false && (now() - t0) > this.budgetMs) { lagged = true; break; }
    }
    if (lagged) this.lagged++;
    this.time += dtSim; this.clock += dtSim;
    this.updateMechanic();
    return dtSim;
  };
  Center.prototype.clockString = function () { const h = Math.floor(this.clock / 3600) % 24, m = Math.floor(this.clock / 60) % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; };
  Center.prototype.summary = function () {
    const out = [];
    for (const ls of this.lanes) {
      const b = ls.currentBowler();
      out.push({ lane: ls.index + 1, state: ls.state, ps: ls.pinsetter.state + (ls.pinsetter.error ? '/' + ls.pinsetter.error.code : ''), bowlers: ls.bowlers.length, game: ls.gameNumber, current: b ? b.name : '-', frame: b && b.game ? b.game.current + 1 : 0, throws: ls.stats.throws, strikes: ls.stats.strikes, stops: ls.stats.stops, ledger: ls.pinsetter.ledger() });
    }
    return out;
  };
  BL.Center = Center;
})(typeof module !== 'undefined' ? (global.BL = global.BL || {}) : (self.BL = self.BL || {}));

