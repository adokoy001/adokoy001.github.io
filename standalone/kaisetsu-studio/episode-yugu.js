/* ===== 回：「公園から消えた遊具」 フミ（資料係）とヒナ =====
   昼の公園に、箱型ブランコ・回旋塔・遊動円木を横に並べておき、場面ごとにカメラを寄せる。
   数字の場面2つ（減った遊具／今の公園）は、遠くに置いた棒グラフへ暗転して移る。おわりの場面で、空が夕方になる。
   数字と事故の話は出典のあるもの（国土交通省の調査、判決文、京都府の案内）。遊具の色と寸法は推定 */
Kaisetsu.episode({
  id: 'yugu', fileName: '公園から消えた遊具',
  title: '公園から消えた遊具', titleLines: ['公園から', '消えた遊具'], eyebrow: '3D資料館',
  background: '#9CCBEA',
  cast: {
    A: { name: 'フミ', role: '資料係', color: '#2F7A5C', voice: { voice: 'chuusei', speed: 1.0 },
         look: { hair: 'twin', hairColor: 'matcha', eye: 'kohaku', ornament: 'none', hat: 'beret' } },
    B: { name: 'ヒナ', role: '聞き役', color: '#C9762C', voice: { voice: 'shoujo', speed: 1.1 },
         look: { hair: 'short', hairColor: 'akagane', eye: 'midori', ornament: 'none', hat: 'knit' } },
  },
  chapters: [['はじめに', ['kouen', 'kouen2']], ['箱型ブランコ', ['hako', 'hako2', 'kazu', 'kazu2', 'kazu3', 'kazu4']], ['回旋塔', ['kaisen', 'kaisen2']], ['遊動円木', ['enboku']], ['今の公園', ['ima', 'ima2']], ['おわりに', ['owari']]],
  bgm: { kouen: 'opening', kouen2: 'opening', hako: 'explain', hako2: 'tension', kazu: 'tension', kazu2: 'tension', kazu3: 'tension', kazu4: 'tension',
    kaisen: 'explain', kaisen2: 'explain', enboku: 'wonder', ima: 'wonder', ima2: 'wonder', owari: 'resolve' },

  world(K) {
    const T = K.THREE, V3 = T.Vector3, scene = K.scene, PI = Math.PI, TAU = PI * 2;
    const { toon, outline, lerp, sstep } = K, rnd = K.rand(1205);
    const INK = '#2B2118', UP = new V3(0, 1, 0), G = 9.81;
    const MT = {}, mat = c => MT[c] || (MT[c] = toon(c));
    const GREEN = '#3E9A5F', YEL = '#F0BE2E', RED = '#D8453A', BLUE = '#2F6FD0', SKIN = '#EBC7AB';

    /* ---------- 空と明かり（昼 → おわりの場面で夕方） ---------- */
    const amb = scene.children.find(o => o.isAmbientLight), sun = K.sun;
    const DAY = { sky: new T.Color('#9CCBEA'), amb: new T.Color('#C6D2EE'), ambI: 0.56, sun: new T.Color('#FFFFFF'), sunI: 0.82, pos: new V3(-4, 5, 6) };
    const EVE = { sky: new T.Color('#F3A977'), amb: new T.Color('#E9B49A'), ambI: 0.56, sun: new T.Color('#FFB476'), sunI: 0.8, pos: new V3(-9, 2.2, 4) };
    const sky = DAY.sky.clone(); scene.background = sky; scene.fog = new T.Fog(sky.getHex(), 30, 100);
    const ground = new T.Mesh(new T.CircleGeometry(170, 64), mat('#BDA87C')); ground.rotation.x = -PI / 2; scene.add(ground);

    /* ---------- 部品 ---------- */
    function pipe(g, a, b, r, c, ol) {
      const d = new V3().subVectors(b, a), L = d.length(), m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), mat(c));
      m.scale.y = L; m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize());
      if (ol !== false) { const o = outline(m, INK, 1), k = (r + 0.015) / r; o.scale.set(k, 1 + 0.02 / L, k); }
      g.add(m); return m;
    }
    function setPipe(m, a, b) { const d = new V3().subVectors(b, a), L = d.length(); m.scale.y = L; m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); }
    function box(g, w, h, d, c, x, y, z, k) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); if (k !== 0) outline(m, INK, k || 1.04); g.add(m); return m; }
    const shM = new T.MeshBasicMaterial({ color: '#3A2A10', transparent: true, opacity: 0.16, depthWrite: false });
    function blob(g, rx, rz) { const m = new T.Mesh(new T.CircleGeometry(1, 32), shM); m.rotation.x = -PI / 2; m.scale.set(rx, rz, 1); m.position.y = 0.012; g.add(m); return m; }
    // 人形：こけしの形（原点は座るところ）
    function kokeshi(shirt) {
      const g = new T.Group();
      const body = new T.Mesh(new T.CylinderGeometry(0.1, 0.14, 0.34, 12), mat(shirt)); body.position.y = 0.17; outline(body, INK, 1.09); g.add(body);
      const head = new T.Mesh(new T.SphereGeometry(0.15, 16, 12), mat(SKIN)); head.position.y = 0.47; outline(head, INK, 1.08); g.add(head);
      const hair = new T.Mesh(new T.SphereGeometry(0.158, 16, 10, 0, TAU, 0, PI * 0.5), mat('#3A2A22')); hair.position.y = 0.475; hair.rotation.x = -0.25; g.add(hair);
      return g;
    }

    /* ---------- 木 ---------- */
    for (let i = 0; i < 12; i++) {
      const g = new T.Group(), s = 0.9 + rnd() * 0.5; g.position.set(-24 + i * 4.4 + (rnd() - 0.5) * 1.6, 0, -9 - rnd() * 6);
      const tr = new T.Mesh(new T.CylinderGeometry(0.13, 0.18, 1.3, 8), mat('#8A6242')); tr.position.y = 0.65; g.add(tr);
      const cr = new T.Mesh(new T.SphereGeometry(1.15, 14, 10), mat(i % 3 ? '#5F9C4D' : '#4F8A42')); cr.position.y = 2.1; cr.scale.y = 1.15; outline(cr, '#27401F', 1.03); g.add(cr);
      g.scale.setScalar(s); scene.add(g);
    }

    /* ---------- 箱型ブランコ（x = -7） ---------- */
    const GH = new T.Group(); GH.position.set(-7, 0, 0); scene.add(GH);
    const HP = 2.3, HL = 1.3, HX = 1.15;
    for (const s of [-1, 1]) { const x = s * HX;
      pipe(GH, new V3(x, 0, -1.05), new V3(x, HP, -0.4), 0.05, GREEN); pipe(GH, new V3(x, 0, 1.05), new V3(x, HP, 0.4), 0.05, GREEN);
      pipe(GH, new V3(x, HP, -0.45), new V3(x, HP, 0.45), 0.05, GREEN); pipe(GH, new V3(x, 0.75, -0.84), new V3(x, 0.75, 0.84), 0.035, GREEN); }
    pipe(GH, new V3(-HX, HP, 0), new V3(HX, HP, 0), 0.05, GREEN);
    const arms = []; for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) { const a = new T.Group(); a.position.set(s * 1.04, HP, z); pipe(a, new V3(0, 0, 0), new V3(0, -HL, 0), 0.03, YEL); GH.add(a); arms.push(a); }
    const cage = new T.Group(); GH.add(cage);
    box(cage, 1.9, 0.05, 0.8, '#AEB6C0', 0, -0.8, 0);
    for (const z of [-0.42, 0.42]) { box(cage, 1.84, 0.06, 0.3, '#C89A62', 0, -0.42, z); box(cage, 1.9, 0.5, 0.04, '#3D6DB8', 0, -0.2, z * 1.48); }
    for (const x of [-0.97, 0.97]) { for (const z of [-0.62, 0.62]) pipe(cage, new V3(x, -0.8, z), new V3(x, 0, z), 0.03, YEL);
      pipe(cage, new V3(x, 0, -0.62), new V3(x, 0, 0.62), 0.03, YEL); pipe(cage, new V3(x, -0.8, -0.62), new V3(x, -0.8, 0.62), 0.03, YEL); }
    for (const z of [-0.62, 0.62]) pipe(cage, new V3(-0.97, 0, z), new V3(0.97, 0, z), 0.03, YEL);
    [[0.45, -0.42, '#E8B21B'], [-0.45, -0.42, '#F1EFE8'], [0.45, 0.42, '#D8462B'], [-0.45, 0.42, '#3D6FB6']].forEach(([x, z, c]) => { const k = kokeshi(c); k.position.set(x, -0.39, z); cage.add(k); });
    const shH = blob(GH, 1.3, 0.8);

    /* ---------- 回旋塔（x = 0） ---------- */
    const GK = new T.Group(); scene.add(GK);
    const KP = 3.3, KR = 1.4, KY = 1.45;
    pipe(GK, new V3(0, 0, 0), new V3(0, KP, 0), 0.07, '#E9EBEF');
    const kb = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, 0.08, 24), mat('#B9BEC6')); kb.position.y = 0.04; GK.add(kb);
    const cone = new T.Mesh(new T.ConeGeometry(0.17, 0.32, 16), mat(RED)); cone.position.y = KP + 0.2; outline(cone, INK, 1.1); GK.add(cone);
    const tiltG = new T.Group(); tiltG.position.y = KP; GK.add(tiltG); const rotor = new T.Group(); tiltG.add(rotor);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; pipe(rotor, new V3(0, 0, 0), new V3(KR * Math.cos(a), KY - KP, KR * Math.sin(a)), 0.03, i % 2 ? YEL : RED); }
    const ring = new T.Mesh(new T.TorusGeometry(KR, 0.048, 10, 64), mat(BLUE)); ring.rotation.x = PI / 2; ring.position.y = KY - KP; rotor.add(ring);
    const ring2 = new T.Mesh(new T.TorusGeometry(KR * 0.5, 0.03, 8, 48), mat(BLUE)); ring2.rotation.x = PI / 2; ring2.position.y = (KY - KP) * 0.5; rotor.add(ring2);
    // ぶら下がる人形：輪を握る腕と、地面に届く足をつける（ゆっくりのあいだは足が地面のすぐ上、速くなると外へ振れて浮く）
    const hang = [0, 1, 2].map(i => { const a = i / 3 * TAU + 0.4, g = new T.Group(), t = new T.Group(); g.position.set(KR * Math.cos(a), KY - KP, KR * Math.sin(a)); g.rotation.y = -a; g.add(t);
      const k = kokeshi(['#3D6FB6', '#F1EFE8', '#D8462B'][i]); k.position.y = -0.84; t.add(k);
      for (const z of [-1, 1]) { pipe(t, new V3(0, -0.02, z * 0.06), new V3(0, -0.5, z * 0.19), 0.025, SKIN, false); pipe(t, new V3(0, -0.84, z * 0.05), new V3(0, -1.4, z * 0.06), 0.04, '#3A4660', false); }
      rotor.add(g); return t; });
    blob(GK, 1.7, 1.7);

    /* ---------- 遊動円木（x = 7） ---------- */
    const GE = new T.Group(); GE.position.set(7, 0, 0); scene.add(GE);
    const EY = 2.2, EZ = 0.42, EX = 2.7, EA = 1.45, LR = 0.14, LY = 0.6;
    for (const s of [-1, 1]) { const x = s * EX; pipe(GE, new V3(x, 0, -0.95), new V3(x, EY, -EZ), 0.05, BLUE); pipe(GE, new V3(x, 0, 0.95), new V3(x, EY, EZ), 0.05, BLUE); pipe(GE, new V3(x, EY, -EZ), new V3(x, EY, EZ), 0.045, BLUE); }
    for (const z of [-EZ, EZ]) pipe(GE, new V3(-EX, EY, z), new V3(EX, EY, z), 0.05, BLUE);
    const logG = new T.Group(); GE.add(logG);
    const logM = new T.Mesh(new T.CylinderGeometry(LR, LR, 3.7, 20), mat('#C08A52')); logM.rotation.z = PI / 2; outline(logM, INK, 1).scale.set(1.1, 1.008, 1.1); logG.add(logM);
    for (const s of [-1, 1]) { const c = new T.Mesh(new T.CircleGeometry(LR * 0.96, 20), mat('#E7C294')); c.position.x = s * 1.852; c.rotation.y = s * PI / 2; logG.add(c); }
    for (const x of [-1.15, -0.4, 0.45, 1.2]) { const h = new T.Mesh(new T.TorusGeometry(0.09, 0.022, 8, 16, PI), mat(RED)); h.rotation.y = PI / 2; h.position.set(x, LR - 0.01, 0); logG.add(h); }
    [[-1.4, '#D8462B'], [-0.65, '#3D6FB6'], [0.95, '#E8B21B']].forEach(([x, c]) => { const k = kokeshi(c); k.position.set(x, LR - 0.03, 0); logG.add(k); });
    const chains = []; for (const x of [-EA, EA]) for (const z of [-EZ, EZ]) chains.push([pipe(GE, new V3(x, EY, z), new V3(x, LY + LR, 0), 0.018, '#6E6A66', false), x, z]);
    const shE = blob(GE, 2.1, 0.5);

    /* ---------- 数字の場面：棒グラフ2つ（遠くに置く。カメラが40より離れると暗転して切りかわる） ---------- */
    // 1つめ：ゆりかご型ぶらんこの数。セリフに合わせて、場面（kazu〜kazu4）ごとに1本ずつ出す
    const GC = new T.Group(); GC.position.set(0, 0, -120); scene.add(GC);
    box(GC, 4.6, 0.12, 2.0, '#D9D4C8', -0.1, 0.06, 0, 1.02);
    const BAR = [[-1.5, 9082, '2001年', '9,082基'], [0.1, 2359, '2004年', '2,359基'], [1.4, 2194, '2022年', '2,194基']];
    const bars = BAR.map(([x, v], i) => { const m = new T.Mesh(new T.BoxGeometry(0.9, 1, 0.9), toon(i ? '#C0756B' : RED)); m.userData.h = 3.3 * v / 9082; m.position.set(x, 0.12, 0); outline(m, INK, 1.03); GC.add(m); return m; });
    const guide = box(GC, 0.07, 3.6, 1.4, YEL, -0.72, 1.92, 0, 0);
    // 2つめ：今の公園。2001年（うすい色）と2022年（濃い色）の組を3つ
    const GN = new T.Group(); GN.position.set(-120, 0, 0); scene.add(GN);
    box(GN, 6.0, 0.12, 2.0, '#D9D4C8', 0.25, 0.06, 0, 1.02);
    const NOW = [[-1.9, 49025, 55399, 'ぶらんこ', '+13%'], [0.25, 46635, 50253, '滑り台', '+8%'], [2.4, 6527, 35021, '健康器具', '5.4倍']];
    const nbars = NOW.map(([x, a, b]) => [a, b].map((v, j) => { const m = new T.Mesh(new T.BoxGeometry(0.62, 1, 0.8), toon(j ? BLUE : '#9FB2C8')); m.userData.h = 2.9 * v / 55399; m.position.set(-120 + 0 + x + (j ? 0.36 : -0.36), 0.12, 0); outline(m, INK, 1.03); scene.add(m); return m; }));
    const grow = (m, g) => { const h = Math.max(0.001, m.userData.h * g); m.scale.y = h; m.position.y = 0.12 + h / 2; m.visible = g > 0.01; };

    /* ---------- カメラ ---------- */
    const KZ = [new V3(-2.0, 2.6, -110.2), new V3(-2.4, 1.5, -120)], IM = [new V3(-122.6, 2.6, 10.6), new V3(-123.0, 1.4, 0)];
    const CAM = {
      kouen: t => [new V3(Math.sin(t * 0.12) * 1.5, 4.0, 17.5), new V3(0, 1.3, 0)],
      kouen2: t => [new V3(-1.6 + Math.min(t, 24) * 0.14, 3.0, 15.2), new V3(0, 1.3, 0)],
      hako: t => [new V3(-2.6 + Math.sin(t * 0.2) * 0.4, 1.9, 5.2), new V3(-7, 1.15, 0)],
      hako2: t => [new V3(-4.3 + Math.sin(t * 0.2) * 0.3, 0.55, 3.5), new V3(-7, 0.95, 0)],
      kazu: () => KZ, kazu2: () => KZ, kazu3: () => KZ, kazu4: () => KZ,
      kaisen: t => [new V3(Math.sin(t * 0.15) * 0.8, 2.3, 8.8), new V3(0, 1.6, 0)],
      kaisen2: t => [new V3(2.4 + Math.sin(t * 0.15) * 0.5, 0.9, 6.2), new V3(0, 1.45, 0)],
      enboku: t => [new V3(10.4 + Math.sin(t * 0.2) * 0.4, 1.9, 6.6), new V3(7, 1.0, 0)],
      ima: () => IM, ima2: () => IM,
      owari: t => { const u = Math.min(t, 40); return [new V3(-1.2, 2.6 + u * 0.03, 14 + u * 0.12), new V3(0, 1.5, 0)]; },
    };

    let w = TAU / 5, phi = 0, eve = 0;
    const ord = { kazu: 0, kazu2: 1, kazu3: 2, kazu4: 3 }, gv = [1, 1, 1, 1];   // 棒3本と、指針の線の出ぐあい
    return {
      scenes: Object.keys(CAM),
      enter() {},
      update(dt, t, Tt, name) {
        // 箱型ブランコ：平行リンクで、カゴが水平のまま前後に揺れる
        const th = 0.44 * Math.sin(Math.sqrt(G / HL) * Tt);
        for (const a of arms) a.rotation.x = -th;
        cage.position.set(0, HP - HL * Math.cos(th), HL * Math.sin(th)); shH.position.z = cage.position.z;
        // 回旋塔：2つめの場面（kaisen2）で、だんだん速くなる。人形は遠心力のぶんだけ外へ振れる
        const wT = name === 'kaisen2' ? TAU / lerp(5, 2.3, sstep(0.3, 5.5, t)) : TAU / 5;
        w += (wT - w) * Math.min(1, dt * 2); phi += w * dt;
        rotor.rotation.y = -phi; tiltG.rotation.set(0.07 * Math.cos(phi * 0.5), 0, 0.07 * Math.sin(phi * 0.5));
        const beta = Math.atan(w * w * KR / G) * 0.9; for (const h of hang) h.rotation.z = beta;
        // 遊動円木：両端の鎖が同じ長さなので、丸太が水平のまま長手方向に振れる
        const Lp = EY - LY - LR, te = 0.3 * Math.sin(Math.sqrt(G / Lp) * Tt + 1), dx = Lp * Math.sin(te), dy = Lp * (1 - Math.cos(te));
        logG.position.set(dx, LY + dy, 0); shE.position.x = dx;
        for (const [m, x, z] of chains) setPipe(m, new V3(x, EY, z), new V3(x + dx, LY + LR + dy, 0));
        // 棒グラフ1：場面が進むごとに、2001年 → 指針の線 → 2004年 → 2022年 の順に出る
        const k = ord[name], in1 = k === undefined ? 1 : sstep(0.2, 1.1, t), step = i => k === undefined ? 1 : k > i ? 1 : k === i ? in1 : 0;
        gv[0] = step(0); gv[3] = step(1); gv[1] = step(2); gv[2] = step(3);
        bars.forEach((m, i) => grow(m, gv[i])); guide.visible = gv[3] > 0.01; guide.scale.y = Math.max(0.001, gv[3]); guide.position.y = 0.12 + 1.8 * gv[3];
        // 棒グラフ2：ぶらんこと滑り台が先、健康器具は次の場面（ima2）で出る
        nbars.forEach((pr, i) => pr.forEach((m, j) => grow(m, name === 'ima' ? (i < 2 ? sstep(0.3 + j * 0.8, 1.2 + j * 0.8, t) : 0) : name === 'ima2' ? (i < 2 ? 1 : sstep(0.2 + j * 0.8, 1.1 + j * 0.8, t)) : 1)));
        // おわりの場面で、夕方になる
        eve += ((name === 'owari' ? 1 : 0) - eve) * Math.min(1, dt * 0.45);
        sky.copy(DAY.sky).lerp(EVE.sky, eve); scene.fog.color.copy(sky);
        amb.color.copy(DAY.amb).lerp(EVE.amb, eve); amb.intensity = lerp(DAY.ambI, EVE.ambI, eve);
        sun.color.copy(DAY.sun).lerp(EVE.sun, eve); sun.intensity = lerp(DAY.sunI, EVE.sunI, eve); sun.position.copy(DAY.pos).lerp(EVE.pos, eve);
      },
      camera: (name, t) => CAM[name](t),
      labels(name) {
        if (name === 'kouen' || name === 'kouen2') return [{ id: 'h', p: new V3(-7, 2.8, 0), t: '箱型ブランコ', dot: GREEN }, { id: 'k', p: new V3(0, 3.95, 0), t: '回旋塔', dot: RED }, { id: 'e', p: new V3(7, 2.65, 0), t: '遊動円木', dot: BLUE }];
        if (name === 'hako') return [{ id: 'c', p: new V3(-7, cage.position.y + 0.25, cage.position.z), t: 'カゴ', sub: '4人乗り', dot: YEL }];
        if (name === 'hako2') return [{ id: 'c', p: new V3(-7, cage.position.y - 0.45, cage.position.z), t: 'カゴ', sub: '約90kg', dot: YEL }, { id: 'f', p: new V3(-5.85, 1.45, 0.72), t: '枠', sub: '約70kg', dot: GREEN }];
        if (name in ord) return BAR.map(([x, v, y, n], i) => ({ id: 'b' + i, p: new V3(x, 0.12 + bars[i].scale.y + 0.3, -120), t: y, sub: n, dot: i ? '#C0756B' : RED, mono: true })).filter((l, i) => gv[i] > 0.6)
          .concat(gv[3] > 0.6 ? [{ id: 'g', p: new V3(-0.72, 3.9, -120), t: '2002年', sub: '国の安全指針', dot: YEL }] : []);
        if (name === 'ima' || name === 'ima2') return NOW.map(([x, a, b, n, d], i) => ({ id: 'n' + i, p: new V3(-120 + x, 0.12 + nbars[i][1].scale.y + 0.3, 0), t: n, sub: d, dot: BLUE })).filter((l, i) => nbars[i][1].visible && nbars[i][1].scale.y > nbars[i][1].userData.h * 0.6);
        if (name === 'kaisen') return [{ id: 'r', p: new V3(-KR - 0.15, KY + 0.1, 0), t: '輪', sub: 'ここにつかまる', dot: BLUE }];
        if (name === 'enboku') return [{ id: 'l', p: new V3(7 + logG.position.x + 0.2, logG.position.y + 0.75, 0), t: '丸太', sub: '約100kg（推定）', dot: '#C08A52' }];
        return [];
      },
    };
  },

  lines: [
    /* はじめに：ヒナの身近な疑問から入る */
    { w: 'B', s: 'kouen', t: 'ねえフミ、うちの近くの公園、ブランコと滑り台しかないんだよ。',
      k: "ねえ ふ'み、うちの ち'かくの こうえん、ぶら'んこと すべりだいしか ないんだよ。" },
    { w: 'B', s: 'kouen', t: '昔はもっといろいろあったって、ほんと？',
      k: "むかしわ も'っと いろいろ あ'ったって、ほんと？" },
    { w: 'A', s: 'kouen', t: '本当です。見たほうが早いので、昔の公園を作りました。',
      k: "ほんとうです。み'た ほうが はや'いので、むかしの こうえんを つくりま'した。" },
    { w: 'B', s: 'kouen', e: { B: 'surprise' }, t: 'わあ、見たことない遊具ばっかり！',
      k: "わ'あ、みた こと ない ゆうぐ ばっか'り！" },
    { w: 'A', s: 'kouen2', t: '箱型ブランコ、回旋塔、遊動円木です。どれも、今は数を減らしました。',
      k: "はこがた ぶら'んこ、かいせんとう、ゆうどう え'んぼくです。ど'れも、い'まわ か'ずを へらしま'した。",
      b: { h: '数を減らした遊具', r: ['箱型ブランコ', '回旋塔', '遊動円木'] } },
    { w: 'B', s: 'kouen2', e: { B: 'smile' }, st: 'joy', t: '乗りたい！ どれから乗る？',
      k: "のりた'い！ ど'れから のる？" },
    { w: 'A', s: 'kouen2', e: { A: 'jito' }, t: '乗れません。模型です。',
      k: "のれませ'ん。もけいです。" },
    { w: 'B', s: 'kouen2', e: { B: 'jito' }, t: 'えー、ざんねん。',
      k: "えー、ざんねん。" },
    { w: 'A', s: 'kouen2', t: 'かわりに、なぜ減ったのかを、記録で見ていきます。',
      k: "かわりに、な'ぜ へったのかを、きろくで み'て いきます。" },

    /* 箱型ブランコ：まず楽しさ、それから重さ */
    { w: 'A', s: 'hako', t: 'まず、箱型ブランコです。',
      k: "ま'ず、はこがた ぶら'んこです。",
      b: { h: '箱型ブランコ', r: ['向かい合って4人で乗る', 'カゴごと前後に揺れる'] } },
    { w: 'B', s: 'hako', t: 'ブランコなのに、箱なんだ。どうやって乗るの？',
      k: "ぶら'んこなのに、はこなんだ。ど'うやって のるの？" },
    { w: 'A', s: 'hako', t: '向かい合って座ります。4人乗りです。',
      k: "むかいあ'って すわりま'す。よにんのりです。" },
    { w: 'B', s: 'hako', t: 'こぐのは？ 足が地面に届かないよ。',
      k: "こ'ぐのわ？ あし'が じめんに とどかな'いよ。" },
    { w: 'A', s: 'hako', t: '体を前後にゆすります。みんなで合わせると、大きく揺れます。',
      k: "からだを ぜ'んごに ゆすりま'す。みんな'で あわせ'ると、お'おきく ゆれま'す。" },
    { w: 'B', s: 'hako', e: { B: 'smile' }, t: 'それ、ぜったい楽しいやつだ。',
      k: "それ、ぜったい たのし'い やつだ。" },
    { w: 'A', s: 'hako', t: 'はい。だから、たくさん作られました。',
      k: "は'い。だ'から、たくさん つくられま'した。" },

    { w: 'B', s: 'hako2', t: 'こんなに楽しそうなのに、なんで減ったの？',
      k: "こんなに たのしそ'うなのに、な'んで へったの？" },
    { w: 'A', s: 'hako2', t: '重いからです。',
      k: "おもい からです。" },
    { w: 'A', s: 'hako2', t: '記録では、カゴだけで約90キロ。枠も入れると、160キロです。',
      k: "きろくでわ、かごだけで や'く きゅうじゅっ きろ。わくも いれると、ひゃく ろくじゅっ きろです。",
      b: { h: '重さ（判決文にある例）', r: ['枠 約70kg', 'カゴ 約90kg'] } },
    { w: 'B', s: 'hako2', e: { B: 'surprise' }, t: '90キロって、大人よりずっと重いよ。',
      k: "きゅうじゅっ きろって、おとなより ずっと おもいよ。" },
    { w: 'A', s: 'hako2', t: 'それが揺れて、戻ってきます。転んだ子がいても、止まりません。',
      k: "それが ゆれて、もど'って きます。ころんだ こが いて'も、とまりませ'ん。" },
    { w: 'B', s: 'hako2', p: 0.3, t: '……みんなで止めればいいのに。',
      k: "みんな'で とめれば い'いのに。" },
    { w: 'A', s: 'hako2', t: '勢いがつくと、子どもの力では止められません。',
      k: "いきお'いが つくと、こどもの ちから'でわ とめられませ'ん。" },

    /* 数字：棒が1本ずつ出る */
    { w: 'B', s: 'kazu', t: 'それで、なくなっちゃったの？',
      k: "それで、なくなっちゃったの？" },
    { w: 'A', s: 'kazu', t: '数字で見ます。都市公園には、2001年に9082基ありました。',
      k: "すうじで みま'す。とし こ'うえんにわ、にせ'ん いちねんに きゅうせ'ん はちじゅう に'き ありま'した。",
      b: { h: 'ゆりかご型ぶらんこの数', r: ['2001年 9,082基', '出典：国土交通省の調査'] } },
    { w: 'A', s: 'kazu2', t: '次の年に、国が遊具の安全指針を出しました。',
      k: "つぎの とし'に、くにが ゆうぐの あんぜん し'しんを だしま'した。",
      b: { h: 'ゆりかご型ぶらんこの数', r: ['2001年 9,082基', '出典：国土交通省の調査'] } },
    { w: 'A', s: 'kazu3', t: 'その2年後には、2359基です。',
      k: "その にねんご'にわ、にせ'ん さんびゃく ごじゅう きゅ'うきです。",
      b: { h: 'ゆりかご型ぶらんこの数', r: ['2001年 9,082基', '2004年 2,359基', '出典：国土交通省の調査'] } },
    { w: 'B', s: 'kazu3', e: { B: 'surprise' }, t: '3年で、4分の1くらいになってる。',
      k: "さんねんで、よんぶんの いちくらいに なってる。" },
    { w: 'A', s: 'kazu3', t: 'はい。一気に撤去されたことが、数字に出ています。',
      k: "は'い。いっきに てっきょ された ことが、すうじに で'て います。" },
    { w: 'B', s: 'kazu3', t: 'じゃあ、もうどこにもないの？',
      k: "じゃあ、もう ど'こにも ないの？" },
    { w: 'A', s: 'kazu4', t: 'いいえ。2022年にも、2194基あります。',
      k: "いいえ。にせ'ん にじゅう にねんにも、にせ'ん ひゃく きゅうじゅう よ'んき ありま'す。",
      b: { h: 'ゆりかご型ぶらんこの数', r: ['2001年 9,082基', '2004年 2,359基', '2022年 2,194基'] } },

    /* 回旋塔：フミの好きな遊具 */
    { w: 'B', s: 'kaisen', t: 'まんなかの、傘みたいなのは？ ずっと気になってた。',
      k: "まんなかの、か'さ みたいなのわ？ ずっと きに なって'た。" },
    { w: 'A', s: 'kaisen', e: { A: 'smile' }, t: '回旋塔です。わたしは、これが一番好きです。',
      k: "かいせんとうです。わたしわ、これが いちばん すき'です。" },
    { w: 'B', s: 'kaisen', t: 'フミが好きって言うの、めずらしいね。どうやって遊ぶの？',
      k: "ふ'みが すき'って いうの、めずらし'いね。ど'うやって あそぶの？" },
    { w: 'A', s: 'kaisen', t: '輪につかまって、走ります。すると、傘ごと回りだします。',
      k: "わ'に つかま'って、はしりま'す。すると、か'さごと まわりだしま'す。",
      b: { h: '回旋塔', r: ['輪につかまって走る', '速くなると体が浮く'] } },
    { w: 'B', s: 'kaisen', t: '走るだけ？',
      k: "はし'るだけ？" },
    { w: 'A', s: 'kaisen2', t: '速くなると、足が地面から離れます。',
      k: "はや'く なると、あし'が じめんから はなれま'す。" },
    { w: 'B', s: 'kaisen2', e: { B: 'surprise' }, st: 'joy', t: '浮いた！ 飛んでるみたい！',
      k: "ういた！ とんでる みた'い！" },
    { w: 'A', s: 'kaisen2', t: '遠心力で、体が外へ振られるからです。',
      k: "えんし'んりょくで、からだが そ'とえ ふられる からです。" },
    { w: 'B', s: 'kaisen2', t: 'これ、手を離したらどうなるの？',
      k: "これ、て'を はな'したら ど'う なるの？" },
    { w: 'A', s: 'kaisen2', e: { A: 'jito' }, t: 'そのまま、外へ飛ばされます。そういう事故が、多くありました。',
      k: "そのまま、そ'とえ とばされま'す。そういう じ'こが、お'おく ありま'した。" },
    { w: 'B', s: 'kaisen2', t: 'わたしは、ぜったい離さない。',
      k: "わたしわ、ぜったい はなさな'い。" },
    { w: 'A', s: 'kaisen2', e: { A: 'jito' }, t: '乗れません。',
      k: "のれませ'ん。" },
    { w: 'A', s: 'kaisen2', t: '統計の「回転塔」は、2001年から7割減りました。',
      k: "とうけいの かいてんとうわ、にせ'ん いちねんから ななわり へりま'した。",
      b: { h: '回転塔の数（都市公園）', r: ['2001年 4,405基', '2022年 1,274基', '出典：国土交通省の調査'] } },

    /* 遊動円木：箱型ブランコと同じ理由に気づく */
    { w: 'B', s: 'enboku', t: '最後のは、丸太？',
      k: "さ'いごのわ、まるた？" },
    { w: 'A', s: 'enboku', t: '遊動円木です。丸太を、鎖で吊ってあります。',
      k: "ゆうどう え'んぼくです。まるたを、くさりで つって ありま'す。",
      b: { h: '遊動円木', r: ['丸太を鎖で吊る', 'またがって前後に揺らす'] } },
    { w: 'B', s: 'enboku', t: '乗りかたは分かるよ。またがるんでしょ。',
      k: "のりかたわ わか'るよ。またが'るんでしょ。" },
    { w: 'A', s: 'enboku', t: 'はい。またがって、前後に揺らします。',
      k: "は'い。またが'って、ぜ'んごに ゆらしま'す。" },
    { w: 'B', s: 'enboku', e: { B: 'smile' }, t: 'お馬さんみたいで、かわいい。',
      k: "おうまさん みた'いで、かわい'い。" },
    { w: 'A', s: 'enboku', t: 'ただ、丸太は重く、端が大きく振れます。',
      k: "た'だ、まるたわ おもく、はしが お'おきく ふれま'す。" },
    { w: 'B', s: 'enboku', t: 'さっきの箱型ブランコと、同じだ。',
      k: "さ'っきの はこがた ぶら'んこと、おなじだ。" },
    { w: 'A', s: 'enboku', t: 'そうです。重くて、動きだすと止められません。',
      k: "そ'うです。おもくて、うごきだ'すと とめられませ'ん。" },
    { w: 'A', s: 'enboku', t: '京都府は、この2つの使用をやめるよう勧めています。',
      k: "きょうと'ふわ、この ふたつの しようを やめる よ'う すすめて いま'す。" },

    /* 今の公園：遊具ぜんぶが減ったわけではない */
    { w: 'B', s: 'ima', t: 'じゃあ、公園の遊具って、どんどん減ってるの？',
      k: "じゃあ、こうえんの ゆうぐって、ど'んどん へってるの？" },
    { w: 'A', s: 'ima', t: 'いいえ。数字を見ると、ちがいます。',
      k: "いいえ。すうじを み'ると、ちがいま'す。",
      b: { h: '2001年 → 2022年（都市公園）', r: ['ぶらんこ 49,025→55,399基', '滑り台 46,635→50,253基'] } },
    { w: 'A', s: 'ima', t: 'ふつうのブランコは、6000基ほど増えました。滑り台も増えています。',
      k: "ふつうの ぶら'んこわ、ろくせ'んき ほど ふえま'した。すべりだいも ふえて いま'す。" },
    { w: 'B', s: 'ima', t: 'へえ。じゃあ、大きく減ったのは？',
      k: "へえ。じゃあ、お'おきく へったのわ？" },
    { w: 'A', s: 'ima', t: '重くて動く遊具と、木でできた遊具です。',
      k: "おもくて うご'く ゆうぐと、き'で で'きた ゆうぐです。" },
    { w: 'B', s: 'ima', t: '逆に、すごく増えたのは？',
      k: "ぎゃくに、すご'く ふ'えたのわ？" },
    { w: 'A', s: 'ima2', t: '大人が使う健康器具です。5倍以上になりました。',
      k: "おとなが つかう けんこう き'ぐです。ごばい い'じょうに なりま'した。",
      b: { h: '2001年 → 2022年（都市公園）', r: ['ぶらんこ 49,025→55,399基', '滑り台 46,635→50,253基', '健康器具 6,527→35,021基'] } },
    { w: 'B', s: 'ima2', e: { B: 'jito' }, t: '公園、大人のものになってきてない？',
      k: "こうえん、おとなの ものに なって きて ない？" },
    { w: 'A', s: 'ima2', t: '記録からは、そこまでは言えません。',
      k: "きろくからわ、そこま'でわ いえませ'ん。" },

    /* おわりに：夕方 */
    { w: 'B', s: 'owari', t: 'ねえフミ、遊具の色って、ほんとにこの色だったの？',
      k: "ねえ ふ'み、ゆうぐの いろ'って、ほんとに この いろ'だったの？" },
    { w: 'A', s: 'owari', t: '推定です。色と寸法は、資料が見つかりませんでした。',
      k: "すいていです。いろ'と すんぽうわ、しりょうが みつかりませ'んでした。",
      b: { h: 'この回の確かさ', r: ['数と事故：出典あり', '色と寸法：推定'] } },
    { w: 'B', s: 'owari', e: { B: 'smile' }, t: 'そこは言い切らないんだ。',
      k: "そこわ いいきらな'いんだ。" },
    { w: 'A', s: 'owari', t: '確認できたことだけ、言い切ります。',
      k: "かくにん で'きた ことだけ、いいきりま'す。" },
    { w: 'A', s: 'owari', e: { A: 'smile' }, p: 0.6, t: '……いいですね、回旋塔。もう少し、見ていていいですか。',
      k: "い'いですね、かいせんとう。もう すこ'し、み'て いて い'いですか。" },
    { w: 'B', s: 'owari', t: 'フミ、乗ったことあるの？',
      k: "ふ'み、のった こと あ'るの？" },
    { w: 'A', s: 'owari', t: 'ありません。記録で知っているだけです。',
      k: "ありませ'ん。きろくで しって いるだけです。" },
    { w: 'A', s: 'owari', e: { A: 'smile' }, p: 0.3, t: 'でも、懐かしいです。',
      k: "で'も、なつかし'いです。" },
    { w: 'B', s: 'owari', e: { B: 'smile' }, t: 'へんなの。……でも、ちょっと分かるかも。',
      k: "へ'んなの。で'も、ちょっと わか'るかも。" },
  ],
});
