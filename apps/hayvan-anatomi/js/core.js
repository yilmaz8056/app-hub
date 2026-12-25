/* ==========================================================================
   core.js – Profesyonel Veteriner Anatomi Atlası PBR Materyalleri & Organik 3B Geometri Motoru
   ========================================================================== */
const T = THREE;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const UP = V(0, 1, 0);
const LAYER_NAMES = ['skin', 'muscle', 'bone', 'organ', 'vessel', 'nerve'];
const Anat = { layers: {}, parts: [], root: null, anim: [], meta: {} };

/* ---------- Rastgele (tekrarlanabilir) ---------- */
let _seed = 7;
function rnd() { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; }
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- Yüksek Çözünürlüklü Medikal PBR Dokular (Gerçekçi Organik Yüzeyler) ---------- */
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  if (rep) t.repeat.set(rep[0], rep[1]);
  return t;
}
const MAT = {};
function initMaterials() {
  // 1. Çizgili İskelet Kası & Epimisyum Fasya Dokusu (Derin Kırmızı Miyofibril Lifleri)
  const fiber = canvasTex(512, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, '#7c1f1b'); bg.addColorStop(.5, '#992a25'); bg.addColorStop(1, '#7c1f1b');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 850; i++) {
      const x = rnd() * w;
      const v = 95 + (rnd() * 85) | 0;
      g.strokeStyle = `rgba(${v + 65},${(v * .22) | 0},${(v * .20) | 0},${.22 + rnd() * .32})`;
      g.lineWidth = .6 + rnd() * 1.6;
      g.beginPath(); g.moveTo(x, 0);
      g.bezierCurveTo(x + (rnd() - .5) * 7, h * .33, x + (rnd() - .5) * 7, h * .66, x + (rnd() - .5) * 4, h);
      g.stroke();
    }
    // İnce gümüşi perimisyum fasya hatları
    for (let i = 0; i < 55; i++) {
      const x = rnd() * w;
      g.strokeStyle = `rgba(248,225,215,${.06 + rnd() * .09})`;
      g.lineWidth = .5 + rnd() * 1.0;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - .5) * 5, h); g.stroke();
    }
  }, [3, 1]);

  // 2. Kortikal Kemik (Doğal Müze Fildişi / Haversian Lifli Osteoloji Dokusu)
  const boneTex = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#d8c9a8'); gr.addColorStop(.45, '#e8ddc3'); gr.addColorStop(.55, '#ebe1ca'); gr.addColorStop(1, '#d5c5a3');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Yumuşak organik mineral renk geçişleri
    for (let i = 0; i < 60; i++) {
      const x = rnd() * w, y = rnd() * h, rad = 28 + rnd() * 70;
      const rg = g.createRadialGradient(x, y, 2, x, y, rad);
      const dark = rnd() > .45;
      rg.addColorStop(0, dark ? 'rgba(155,134,98,0.065)' : 'rgba(255,250,238,0.075)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // İnce boyuna Haversian lamella çizgileri
    for (let i = 0; i < 280; i++) {
      const x = rnd() * w;
      g.strokeStyle = rnd() > .5 ? 'rgba(140,118,84,0.055)' : 'rgba(255,252,242,0.06)';
      g.lineWidth = 1.0 + rnd() * 2.4;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - .5) * 8, h); g.stroke();
    }
  }, [2, 2]);

  // 3. Akciğer Parankimi (Sekonder Pulmoner Lobül & İnce Kapiller Ağı Dokusu)
  const lungTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#cf747e'; g.fillRect(0, 0, w, h);
    // Yumuşak lobüler mermerleşme
    for (let i = 0; i < 110; i++) {
      const x = rnd() * w, y = rnd() * h, r = 18 + rnd() * 44;
      const rg = g.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, rnd() > .4 ? 'rgba(232,148,158,0.22)' : 'rgba(156,64,78,0.20)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // İnce interlobüler septum ağı
    g.strokeStyle = 'rgba(130,52,66,0.16)'; g.lineWidth = 1.1;
    const step = 42;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const ox = x + (rnd() - .5) * 14, oy = y + (rnd() - .5) * 14;
        g.beginPath(); g.arc(ox, oy, 14 + rnd() * 10, 0, Math.PI * 2); g.stroke();
      }
    }
  }, [2, 2]);

  // 4. Bağırsak / Seroza İnce Damarlı Doku
  const gutTex = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#c68374'); gr.addColorStop(.5, '#d89b8b'); gr.addColorStop(1, '#c68374');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = rnd() * h;
      g.strokeStyle = 'rgba(155,48,46,0.14)'; g.lineWidth = .7 + rnd() * 1.1;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(w * .33, y + (rnd() - .5) * 14, w * .66, y + (rnd() - .5) * 14, w, y + (rnd() - .5) * 8);
      g.stroke();
    }
  }, [4, 2]);

  // 5. Balık Sikloid Pul Dokusu
  const scales = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#9fb3bd'; g.fillRect(0, 0, w, h);
    const n = 16, s = w / n;
    for (let r = -1; r < n + 1; r++) for (let c = -1; c < n + 1; c++) {
      const x = c * s + (r % 2 ? s / 2 : 0), y = r * s * .6;
      const gr = g.createRadialGradient(x, y, 0, x, y, s * .75);
      const v = 150 + rnd() * 60 | 0;
      gr.addColorStop(0, `rgb(${v},${v + 14},${v + 20})`); gr.addColorStop(.75, `rgb(${v - 40},${v - 22},${v - 12})`); gr.addColorStop(1, 'rgba(40,55,65,.9)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * .62, 0, 7); g.fill();
    }
  }, [14, 4]);

  // 6. İnce Kürk / Deri Dokusu
  const fur = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f5f2ec'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      const v = 210 + rnd() * 45 | 0; g.strokeStyle = `rgba(${v},${v},${v},.28)`; g.lineWidth = .9;
      const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 2, y + 3 + rnd() * 4); g.stroke();
    }
  }, [10, 10]);

  window.FEATHER_TEX = canvasTex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#5b3a1f'); gr.addColorStop(.7, '#6e4a28'); gr.addColorStop(1, '#3a2514');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = rnd() * h; g.strokeStyle = `rgba(${150 + rnd() * 70 | 0},${105 + rnd() * 50 | 0},${60 + rnd() * 30 | 0},${.12 + rnd() * .22})`; g.lineWidth = 1; g.beginPath(); g.moveTo(rnd() * w, y); g.lineTo(rnd() * w, y - 12 - rnd() * 14); g.stroke(); }
  }, [3, 1]);

  const ringTex = canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = '#c9827b'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      g.fillStyle = '#dfe8ec'; g.fillRect(0, y, w, 9);
    }
  }, [1, 1]);

  // Medikal Atlas Fiziksel Materyalleri (Gerçekçi Islak Seroza & Müze Fildişi Osteoloji)
  const phys = (o) => new T.MeshPhysicalMaterial(Object.assign({ side: T.DoubleSide }, o));
  MAT.bone = phys({ color: 0xe8dcc2, map: boneTex, roughness: .56, metalness: .02, clearcoat: .08, clearcoatRoughness: .55 });
  MAT.cart = phys({ color: 0xaecad4, roughness: .32, metalness: .02, clearcoat: .52, clearcoatRoughness: .22 });
  MAT.disc = phys({ color: 0x8fa3b0, roughness: .42, metalness: .02, clearcoat: .30 });
  MAT.tooth = phys({ color: 0xf7f3e8, roughness: .16, metalness: .04, clearcoat: .88, clearcoatRoughness: .08 });
  MAT.muscle = phys({ color: 0xffffff, map: fiber, roughness: .48, metalness: .02, clearcoat: .26, clearcoatRoughness: .38 });
  MAT.tendon = phys({ color: 0xe8dfd0, roughness: .34, clearcoat: .42, clearcoatRoughness: .26 });
  MAT.fat = phys({ color: 0xe6c86e, roughness: .48, clearcoat: .35, clearcoatRoughness: .28 });
  MAT.lung = phys({ color: 0xffffff, map: lungTex, roughness: .46, clearcoat: .52, clearcoatRoughness: .24 });
  MAT.liver = phys({ color: 0x5c1916, roughness: .22, metalness: .03, clearcoat: .85, clearcoatRoughness: .12 });
  MAT.heart = phys({ color: 0x8e1b22, map: fiber, roughness: .30, metalness: .03, clearcoat: .74, clearcoatRoughness: .16 });
  MAT.stomach = phys({ color: 0xc97b68, map: gutTex, roughness: .36, clearcoat: .62, clearcoatRoughness: .20 });
  MAT.rumen = phys({ color: 0xa68367, map: gutTex, roughness: .48, clearcoat: .42, clearcoatRoughness: .28 });
  MAT.gut = phys({ color: 0xffffff, map: gutTex, roughness: .38, clearcoat: .58, clearcoatRoughness: .22 });
  MAT.gut2 = phys({ color: 0xb07562, map: gutTex, roughness: .44, clearcoat: .48, clearcoatRoughness: .26 });
  MAT.kidney = phys({ color: 0x6b2019, roughness: .24, clearcoat: .78, clearcoatRoughness: .15 });
  MAT.spleen = phys({ color: 0x521d3a, roughness: .32, clearcoat: .66, clearcoatRoughness: .18 });
  MAT.pancreas = phys({ color: 0xe3b18a, roughness: .46, clearcoat: .44, clearcoatRoughness: .26 });
  MAT.trachea = phys({ map: ringTex, color: 0xffffff, roughness: .34, clearcoat: .42 });
  MAT.pink = phys({ color: 0xd48585, roughness: .38, clearcoat: .50 });
  MAT.artery = phys({ color: 0xc81c22, roughness: .26, metalness: .04, clearcoat: .70, clearcoatRoughness: .15 });
  MAT.vein = phys({ color: 0x204eb8, roughness: .28, metalness: .04, clearcoat: .66, clearcoatRoughness: .17 });
  MAT.nerve = phys({ color: 0xf5c828, roughness: .32, emissive: 0x302200, emissiveIntensity: .32, clearcoat: .38 });
  MAT.brain = phys({ color: 0xd99da8, roughness: .42, clearcoat: .55, clearcoatRoughness: .22 });
  MAT.eyeW = phys({ color: 0xf2f0eb, roughness: .10, clearcoat: .95, clearcoatRoughness: .05 });
  MAT.dark = phys({ color: 0x16161a, roughness: .35, clearcoat: .30 });
  MAT.cavity = phys({ color: 0x2a241d, roughness: .82, metalness: .0 });
  MAT.claw = phys({ color: 0x2a231e, roughness: .28, clearcoat: .55 });
  MAT.hoof = phys({ color: 0x382b23, roughness: .34, clearcoat: .48 });
  MAT.horn = phys({ color: 0xbaa582, roughness: .38, clearcoat: .38 });
  MAT.pad = phys({ color: 0x291c1c, roughness: .62 });
  MAT.bluebone = phys({ color: 0xcbdbe4, roughness: .44, clearcoat: .26 });
  MAT.sac = phys({ color: 0xd4edff, transparent: true, opacity: .34, roughness: .15, clearcoat: .75, depthWrite: false });
  MAT.scale = phys({ color: 0xffffff, map: scales, roughness: .28, metalness: .22, clearcoat: .65 });
  MAT.furTex = fur; MAT.scaleTex = scales;
  MAT.fur = (hex, rough = .82) => phys({ color: hex, map: fur, roughness: rough });
  MAT.flesh = phys({ color: 0xe68464, map: fiber, roughness: .38, clearcoat: .45 });
  MAT.hl = new T.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00a5c0, emissiveIntensity: .85, roughness: .3, side: T.DoubleSide });
  MAT.makeSkin = (hex, map) => phys({
    color: hex, map: map || null, roughness: .58, metalness: .02,
    clearcoat: .16, clearcoatRoughness: .45,
    transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false
  });
}

/* ---------- Kayıt ---------- */
function reg(obj, layer, name, latin, desc) {
  obj.userData.info = { name, latin: latin || '', desc: desc || '', layer };
  Anat.layers[layer].add(obj); Anat.parts.push(obj); return obj;
}
function newSkin(hex, map) { const m = MAT.makeSkin(hex, map === undefined ? MAT.furTex : map); (Anat.skinMats = Anat.skinMats || []).push(m); return m; }

/* ---------- Temel geometriler ---------- */
function ell(rx, ry, rz, mat, seg = 22) {
  const m = new T.Mesh(new T.SphereGeometry(1, seg, Math.max(12, seg * .7 | 0)), mat);
  m.scale.set(rx, ry, rz); return m;
}
function at(o, x, y, z) { o.position.set(x, y, z); return o; }
function span(obj, a, b) {
  const d = b.clone().sub(a); obj.position.copy(a).lerp(b, .5);
  if (d.lengthSq() > 1e-14) obj.quaternion.setFromUnitVectors(UP, d.normalize());
  return obj;
}
function tube(pts, r, mat, rs = 10, segMul = 6) {
  const c = new T.CatmullRomCurve3(pts);
  return new T.Mesh(new T.TubeGeometry(c, Math.max(10, pts.length * segMul), r, rs, false), mat);
}
function noisify(geo, amp, freq = 3, seed = 1) {
  const p = geo.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * freq * 7 + seed) * Math.cos(v.y * freq * 6 + seed * 2) + Math.sin(v.z * freq * 9 + v.x * freq * 3 + seed * 3);
    v.multiplyScalar(1 + amp * n * .5); p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}

/* Loft: Burulmasız (Twist-Free) Sagittal/Lateral Oran Koruyucu Yüzey Üreticisi */
function loft(centers, radFn, M = 24, ref = V(0, 0, 1)) {
  const N = centers.length, pos = [], idx = [];
  for (let i = 0; i < N; i++) {
    const t = (centers[Math.min(N - 1, i + 1)].clone().sub(centers[Math.max(0, i - 1)])).normalize();
    const e1 = ref.clone();
    const e2 = new T.Vector3().crossVectors(e1, t);
    if (e2.lengthSq() < 1e-6) e2.set(0, 1, 0); else e2.normalize();
    const res = radFn(i / (N - 1), i);
    const ry = res[0], rz = res[1], yShift = res[2] || 0;
    for (let j = 0; j < M; j++) {
      const a = j / M * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Opsiyonel ventral yassılaştırma (palatal/alveolar düzlem için res[3])
      const flatBot = res[3] ? (ca < 0 ? 1 - res[3] * (-ca) : 1) : 1;
      const p = centers[i].clone()
        .addScaledVector(e2, (ca * flatBot * ry) + yShift)
        .addScaledVector(e1, sa * rz);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M;
    idx.push(a, c, b, b, c, d);
  }
  [0, N - 1].forEach((i, k) => {
    const ci = pos.length / 3; const c = centers[i]; pos.push(c.x, c.y, c.z);
    for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; k ? idx.push(ci, a, b) : idx.push(ci, b, a); }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const uv = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) uv.push(j / M * 3, i / (N - 1) * 3);
  uv.push(0, 0); uv.push(0, 0);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function sampleCurve(pts, n) { const c = new T.CatmullRomCurve3(pts); return c.getSpacedPoints(n); }
function interpR(arr) { return u => { const f = u * (arr.length - 1), i = Math.min(arr.length - 2, Math.floor(f)); return lerp(arr[i], arr[i + 1], f - i); }; }

/* ---------- Organik Sürekli Kafatası (Cranium + Rostrum + Arcus Zygomaticus + Orbita) ---------- */
function skullMesh(c, hp, ha, mat = MAT.bone) {
  const { cl, sl, cH, cW, sH, sW } = c;
  const g = new T.Group();
  const SIDES = [1, -1];

  // 1. Tek parça organik kraniyum + alın inişi (stop) + maksilla + burun kemiği loftu
  const spinePts = [
    hp(-cl * .06, -cH * .08),          // Oksipital protuberans
    hp(cl * .22, cH * .14),            // Parietal kubbe
    hp(cl * .52, cH * .16),            // Frontal kemik / glabella
    hp(cl * .76, -cH * .04),           // Alın inişi (stop / nasion)
    hp(cl + sl * .24, -sH * .22),      // Proksimal maksilla & nazal köprü
    hp(cl + sl * .62, -sH * .34),      // Orta rostrum & alveolar kret
    hp(cl + sl * .92, -sH * .40),      // Premaksilla (os incisivum)
    hp(cl + sl * 1.04, -sH * .44)      // Burun ucu / incisive border
  ];
  const centers = sampleCurve(spinePts, 28);
  const ryArr = [cH * .38, cH * .92, cH * .98, cH * .78, sH * 1.02, sH * .88, sH * .72, sH * .34];
  const rzArr = [cW * .42, cW * .94, cW * 1.04, cW * .88, sW * 1.08, sW * .94, sW * .80, sW * .38];
  const ryFn = interpR(ryArr), rzFn = interpR(rzArr);
  const cranGeo = loft(centers, u => [ryFn(u), rzFn(u), 0, u > .45 ? .24 : .08], 26, V(0, 0, 1));
  g.add(new T.Mesh(cranGeo, mat));

  // 2. Sagittal krista (etçillerde belirgin) veya frontal kabartı (otçullarda)
  if (!c.herb) {
    const crPts = [hp(cl * .02, cH * .52), hp(cl * .28, cH * .96), hp(cl * .54, cH * .94)];
    g.add(new T.Mesh(loft(sampleCurve(crPts, 10), u => [cH * .14 * Math.sin(Math.PI * u) + cH * .03, cW * .09], 10), mat));
  } else {
    const frCap = ell(cl * .34, cH * .24, cW * .78, mat, 14);
    frCap.position.copy(hp(cl * .36, cH * .78)); frCap.rotation.z = ha;
    g.add(frCap);
  }

  // 3. Kemik burun açıklığı (Apertura nasi ossea – siyah plastik top yerine gerçek kemik boşluğu)
  const naris = ell(sW * .30, sH * .36, sW * .46, MAT.cavity, 14);
  naris.position.copy(hp(cl + sl * 1.01, -sH * .20)); naris.rotation.z = ha;
  g.add(naris);

  // 4. Oksipital kondiller, timpanik bulla, gömülü orbita çukuru ve pürüzsüz zigomatik ark
  SIDES.forEach(s => {
    // Oksipital kondil (Atlas C1 eklem yüzü)
    const oc = ell(cH * .20, cH * .22, cH * .18, mat, 10);
    oc.position.copy(hp(-cl * .03, -cH * .42, s * cW * .26));
    g.add(oc);
    // Bulla tympanica (Orta kulak kemik kapsülü)
    const bul = ell(cH * .22, cH * .20, cH * .20, mat, 10);
    bul.position.copy(hp(cl * .14, -cH * .68, s * cW * .66));
    g.add(bul);
    // Organik Zigomatik Ark (Arcus zygomaticus – düz tel yerine yassı kemik kemer)
    const zyPts = [
      hp(cl * .80, -cH * .08, s * cW * .78),
      hp(cl * .62, -cH * .24, s * cW * 1.24),
      hp(cl * .36, -cH * .26, s * cW * 1.28),
      hp(cl * .14, -cH * .22, s * cW * .84)
    ];
    const zyGeo = loft(sampleCurve(zyPts, 14), u => [cH * (.13 + .05 * Math.sin(Math.PI * u)), cH * .07], 12);
    g.add(new T.Mesh(zyGeo, mat));
    // Supraorbital kemik kemer (Kaş çıkıntısı – Processus zygomaticus ossis frontalis)
    const browPts = [
      hp(cl * .60, cH * .62, s * cW * .72),
      hp(cl * .72, cH * .48, s * cW * 1.02),
      hp(cl * .80, cH * .22, s * cW * .96)
    ];
    g.add(tube(browPts, cH * .075, mat, 8, 5));
    // Gömülü koyu orbita çukuru (Fossa orbitalis)
    const orbCav = ell(cH * .26, cH * .26, cH * .16, MAT.cavity, 14);
    orbCav.position.copy(hp(cl * .74, cH * .22, s * cW * .82));
    g.add(orbCav);
  });
  return g;
}

/* ---------- Organik Yassı Alt Çene (Mandibula – Corpus, Ramus, Processus Coronoideus & Condylaris) ---------- */
function mandibleMesh(c, hp, ha, mat = MAT.bone) {
  const { cl, sl, cH, cW, sH, sW } = c;
  const g = new T.Group();
  const SIDES = [1, -1];
  SIDES.forEach(s => {
    // Yanlardan yassılaştırılmış corpus mandibulae (dikey yüksek, mediolateral ince)
    const jawPts = [
      hp(cl * .22, -cH * .42, s * cW * .88),           // Processus condylaris (TMJ)
      hp(cl * .24, -cH * 1.08, s * cW * .84),          // Angulus mandibulae
      hp(cl * .56, -cH * 1.06 - sH * .14, s * sW * .92),
      hp(cl + sl * .55, -sH * 1.48, s * sW * .66),     // Corpus mandibulae (diş gövdesi)
      hp(cl + sl * .95, -sH * 1.50, s * sW * .24)      // Symphysis mandibulae
    ];
    const jc = sampleCurve(jawPts, 18);
    const ryArr = [sH * .32, sH * .58, sH * .48, sH * .40, sH * .32];
    const rzArr = [sH * .20, sH * .20, sH * .22, sH * .20, sH * .18];
    const jGeo = loft(jc, u => [interpR(ryArr)(u), interpR(rzArr)(u)], 14, V(0, 0, 1));
    g.add(new T.Mesh(jGeo, mat));
    // Yassı, organik Processus coronoideus (temporal kas tutunma yaprağı)
    const cor = ell(cH * .22, cH * .48, cH * .08, mat, 12);
    cor.position.copy(hp(cl * .30, -cH * .46, s * cW * .84));
    cor.rotation.z = ha + .18;
    g.add(cor);
  });
  // Mandibula simfizisi (ön birleşim)
  const sym = ell(sW * .34, sH * .38, sW * .36, mat, 12);
  sym.position.copy(hp(cl + sl * .96, -sH * 1.50)); sym.rotation.z = ha;
  g.add(sym);
  return g;
}

/* ---------- Anatomik Çok Loblu Akciğer (Pulmo – Kraniyal, Orta, Kaudal Lob & İnterlobar Yarıklar) ---------- */
function lungMesh(tSpan, D0, rw, side, mat = MAT.lung) {
  const g = new T.Group();
  // Kaudal lob (en büyük, diyafram kubbesine yaslanan konik lob)
  const caudPts = [
    V(-tSpan * .32, D0 * .10, 0),
    V(-tSpan * .18, D0 * .04, side * rw * .04),
    V(-tSpan * .02, -D0 * .04, side * rw * .06),
    V(tSpan * .12, -D0 * .06, side * rw * .02)
  ];
  const caud = new T.Mesh(loft(sampleCurve(caudPts, 16), u => {
    const k = Math.sin(Math.PI * Math.pow(u, .82));
    return [D0 * .34 * (.25 + .75 * k), rw * .35 * (.22 + .78 * k)];
  }, 20), mat);
  g.add(caud);

  // Orta lob (kalp çentiği - incisura cardiaca çevresinde)
  const mid = ell(tSpan * .13, D0 * .24, rw * .30, mat, 18);
  mid.position.set(tSpan * .12, -D0 * .04, side * rw * .06);
  mid.rotation.z = -.25;
  g.add(mid);

  // Kraniyal lob (apeks pulmonis – göğüs girişine doğru uzanan dar lob)
  const cran = ell(tSpan * .15, D0 * .22, rw * .26, mat, 18);
  cran.position.set(tSpan * .23, D0 * .09, side * rw * .03);
  cran.rotation.z = .32;
  g.add(cran);
  return g;
}

/* ---------- Anatomik 4 Odacıklı Konik Kalp (Cor + Koroner Oluk + Büyük Damar Kökleri) ---------- */
function heartMesh(hh) {
  const g = new T.Group();
  // Konik ventriküler kütle (aşağı ve geriye eğik apeks)
  const vPts = [
    V(hh * .18, hh * .78, 0),
    V(hh * .08, hh * .20, 0),
    V(-hh * .06, -hh * .48, 0),
    V(-hh * .14, -hh * .96, 0)
  ];
  const ventGeo = loft(sampleCurve(vPts, 16), u => {
    const r = hh * .78 * Math.pow(Math.sin(Math.PI * clamp(.12 + u * .86, 0, 1)), .68);
    return [r * .95, r * .88];
  }, 22);
  g.add(new T.Mesh(ventGeo, MAT.heart));

  // Sağ ve sol atriyumlar (Auricula cordis)
  const atrMat = new T.MeshPhysicalMaterial({ color: 0x6e141b, roughness: .32, clearcoat: .72 });
  [-1, 1].forEach(s => {
    const aur = ell(hh * .40, hh * .34, hh * .36, atrMat, 16);
    aur.position.set(hh * .12, hh * .70, s * hh * .44);
    g.add(aur);
  });
  // Koroner yağ oluğu (Sulcus coronarius)
  const fatRing = new T.Mesh(new T.TorusGeometry(hh * .56, hh * .065, 8, 22), MAT.fat);
  fatRing.rotation.x = Math.PI / 2; fatRing.rotation.y = .22; fatRing.position.set(hh * .12, hh * .50, 0);
  g.add(fatRing);
  // Sol ve sağ parakonal interventriküler koroner arter & ven
  g.add(tube([V(hh * .24, hh * .52, hh * .52), V(hh * .36, hh * .04, hh * .62), V(hh * .12, -hh * .58, hh * .38)], hh * .045, MAT.artery, 6, 5));
  g.add(tube([V(hh * .12, hh * .52, -hh * .52), V(-hh * .26, hh * .02, -hh * .62), V(-hh * .12, -hh * .58, -hh * .36)], hh * .045, MAT.vein, 6, 5));
  // Pulmoner arter kökü (Truncus pulmonalis)
  g.add(tube([V(hh * .26, hh * .56, hh * .22), V(hh * .10, hh * 1.04, hh * .12), V(-hh * .22, hh * 1.12, 0)], hh * .15, MAT.vein, 10, 4));
  return g;
}

/* ---------- Anatomik Uzun Kemik (Epifiz, Diyafiz ve Bikondiler Eklem Yüzü) ---------- */
function boneMesh(a, b, r, o = {}) {
  const r2 = o.r2 ?? r * .80, k1 = o.k1 ?? 1.56, k2 = o.k2 ?? 1.56, mat = o.mat || MAT.bone;
  const len = a.distanceTo(b), pts = [new T.Vector2(0, -len / 2)];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const t = i / n, f = Math.pow(Math.abs(2 * t - 1), 3.0), k = t < .5 ? k1 : k2;
    const rad = lerp(r, r2, t) * (.70 + (k - .70) * f);
    pts.push(new T.Vector2(Math.max(rad, .0002), lerp(-len / 2 * .985, len / 2 * .985, t)));
  }
  pts.push(new T.Vector2(0, len / 2));
  const g = new T.Group();
  const m = new T.Mesh(new T.LatheGeometry(pts, 18), mat); g.add(m);
  if (o.head) {
    const rh = r * k1 * .52;
    const hd = ell(rh * 1.05, rh * .95, rh, mat, 14);
    hd.position.set(r * .30, -len * .46, 0);
    g.add(hd);
  }
  if (o.cond) {
    const rr = r2 * (o.k2 ?? 1.56) * .58;
    [-1, 1].forEach(s => { const c = ell(rr, rr * .9, rr, mat, 14); c.position.set(0, len / 2 * .98, s * rr * .76); g.add(c); });
  }
  span(g, a, b); return g;
}
function B(a, b, r, name, latin, desc, o) { return reg(boneMesh(a, b, r, o), 'bone', name, latin, desc); }

/* ---------- Anatomik Yassı Kaburga (Corpus costae) ---------- */
function ribMesh(pts, r, mat = MAT.bone) {
  return tube(pts, r, mat, 8, 3);
}

/* ---------- Anatomik Kürek Kemiği (Scapula - Üçgen Yassı Gövde, Spina scapulae ve Glenoid Çukur) ---------- */
function scapulaMesh(topPt, botPt, scLen, vr, s, mat = MAT.bone) {
  const blade = new T.Group();
  const N = 14, centers = [];
  for (let i = 0; i < N; i++) centers.push(V(0, (i / (N - 1) - .5) * scLen, 0));
  const bGeo = loft(centers, u => {
    const halfW = u < .18 ? lerp(scLen * .09, scLen * .07, u / .18) : lerp(scLen * .07, scLen * .22, Math.pow((u - .18) / .82, .75));
    const halfTh = lerp(vr * .72, vr * .36, u);
    return [halfW, halfTh];
  }, 18, V(0, 0, 1));
  blade.add(new T.Mesh(bGeo, mat));

  const rd = ell(vr * .44, scLen * .45, vr * 1.12, mat, 12);
  rd.position.set(-scLen * .015, 0, s * vr * .82);
  blade.add(rd);
  const cap = ell(scLen * .21, scLen * .05, vr * .48, MAT.cart, 14);
  cap.position.y = scLen * .50;
  blade.add(cap);
  const gl = ell(scLen * .10, scLen * .07, scLen * .09, mat, 12);
  gl.position.y = -scLen * .49;
  blade.add(gl);

  span(blade, botPt, topPt);
  return blade;
}

/* ---------- Anatomik Kalça Kemiği Kanadı (Os ilium) ---------- */
function iliumMesh(topPt, botPt, plLen, vr, s, mat = MAT.bone) {
  const il = new T.Group();
  const N = 12, centers = [];
  for (let i = 0; i < N; i++) centers.push(V(0, (i / (N - 1) - .5) * plLen, 0));
  const iGeo = loft(centers, u => {
    const halfW = u < .35 ? lerp(plLen * .09, plLen * .075, u / .35) : lerp(plLen * .075, plLen * .24, Math.pow((u - .35) / .65, .72));
    const halfTh = lerp(vr * .82, vr * .46, u);
    return [halfW, halfTh];
  }, 16, V(0, 0, 1));
  il.add(new T.Mesh(iGeo, mat));
  const cr_ = ell(plLen * .24, plLen * .065, vr * .64, mat, 12);
  cr_.position.y = plLen * .50;
  il.add(cr_);
  span(il, botPt, topPt);
  return il;
}

/* ---------- Kas Gövdesi (Venter musculi & Tendon Geçişi) ---------- */
function muscleMesh(a, b, R, o = {}) {
  const rz = o.rz ?? R, tf = o.tf ?? .16, mat = o.mat || MAT.muscle, len = a.distanceTo(b);
  const g = new T.Group(), bl = len * (1 - 2 * tf);
  const pts = [], n = 18;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    pts.push(new T.Vector2(Math.max(.0003, R * (.12 + .88 * Math.pow(Math.sin(Math.PI * s), .68))), (s - .5) * bl));
  }
  pts[0].x = pts[n].x = .0003;
  const belly = new T.Mesh(new T.LatheGeometry(pts, 18), mat); belly.scale.z = rz / R; g.add(belly);
  const tr = Math.max(R * .13, .0006);
  [-1, 1].forEach(s => {
    const t = new T.Mesh(new T.CylinderGeometry(s > 0 ? tr : tr * 1.45, s > 0 ? tr * 1.45 : tr, len * tf * 1.06, 8), MAT.tendon);
    t.position.y = s * (bl / 2 + len * tf / 2); g.add(t);
  });
  span(g, a, b); return g;
}
function M(a, b, R, name, latin, desc, o) { return reg(muscleMesh(a, b, R, o), 'muscle', name, latin, desc); }

/* ---------- Anatomik Omur (Vertebra - Corpus, Arcus, Yassı Processus Spinosus & Transversus) ---------- */
function vertebra(p, ang, s, mat = MAT.bone) {
  const g = new T.Group(), r = s.r, len = s.len;
  const body = new T.Mesh(new T.CylinderGeometry(r * .98, r * 1.04, len, 14), mat);
  body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 1.12); g.add(body);
  const hd = ell(len * .06, r * .92, r * .92, mat, 10); hd.position.x = len / 2; g.add(hd);
  const arch = new T.Mesh(new T.TorusGeometry(r * .78, r * .25, 8, 14), mat);
  arch.rotation.y = Math.PI / 2; arch.position.y = r * 1.06; arch.scale.set(1, 1.12, 1.32); g.add(arch);
  if (s.sp > 0) {
    // Yanlardan yassı, ucu hafif yumrulu gerçekçi processus spinosus kemik yaprağı
    const sp = new T.Mesh(new T.CylinderGeometry(r * (s.spw || .34), r * (s.spw || .46) * 1.35, s.sp, 10), mat);
    sp.scale.set(1.28, 1, .42);
    const tiltRad = (s.tilt ?? 1) * .36;
    sp.position.set(-Math.sin(tiltRad) * (s.sp * .48), r * 1.52 + Math.cos(tiltRad) * (s.sp * .48), 0);
    sp.rotation.z = tiltRad;
    g.add(sp);
    // Dorsal uç yumrusu (Tuber processus spinosi)
    const tip = ell(r * .46, r * .28, r * .22, mat, 8);
    tip.position.set(-Math.sin(tiltRad) * (s.sp * .96), r * 1.52 + Math.cos(tiltRad) * (s.sp * .96), 0);
    g.add(tip);
  }
  if (s.tr > 0) {
    [-1, 1].forEach(z => {
      const tp = ell(len * (s.atlas ? .65 : .32), r * .22, s.tr * .55, mat, 10);
      tp.position.set(0, r * .28, z * (r * .85 + s.tr * .46));
      tp.rotation.x = z * .15;
      g.add(tp);
    });
  }
  g.position.copy(p); g.rotation.z = ang; return g;
}

/* ---------- Diş ---------- */
function tooth(p, dir, r, h, mat = MAT.tooth, flat = false) {
  const m = flat
    ? new T.Mesh(new T.BoxGeometry(r * 1.72, h, r * 1.06), mat)
    : new T.Mesh(new T.ConeGeometry(r, h, 10), mat);
  m.position.copy(p); m.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); return m;
}

/* ---------- Anatomik Göz (Doğal Orbita İçi Yerleşimli) ---------- */
function eyeball(rad, irisHex = 0x5c3e18) {
  const g = new T.Group();
  g.add(ell(rad, rad, rad, MAT.eyeW, 18));
  const iris = new T.Mesh(new T.CircleGeometry(rad * .54, 20), new T.MeshStandardMaterial({ color: irisHex, roughness: .28, side: T.DoubleSide }));
  iris.position.z = rad * 1.002; g.add(iris);
  const pup = new T.Mesh(new T.CircleGeometry(rad * .24, 16), MAT.dark); pup.position.z = rad * 1.01; g.add(pup);
  const cor = new T.Mesh(new T.SphereGeometry(rad * .62, 14, 8, 0, Math.PI * 2, 0, Math.PI * .45),
    new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .22, roughness: 0, clearcoat: 1, side: T.DoubleSide }));
  cor.rotation.x = Math.PI / 2; cor.position.z = rad * .62; g.add(cor);
  return g;
}

/* ---------- Beyin ---------- */
function brainGroup(sx, sy, sz) {
  const g = new T.Group();
  const geo = noisify(new T.SphereGeometry(1, 28, 22), .06, 4.2, 3);
  const cer = new T.Mesh(geo, MAT.brain); cer.scale.set(sx * .72, sy, sz); g.add(cer);
  const cb = new T.Mesh(noisify(new T.SphereGeometry(1, 22, 16), .08, 6.5, 5), new T.MeshPhysicalMaterial({ color: 0xbf8492, roughness: .48, clearcoat: .45 }));
  cb.scale.set(sx * .3, sy * .55, sz * .75); cb.position.set(-sx * .72, -sy * .28, 0); g.add(cb);
  const st = ell(sx * .1, sy * .18, sz * .2, MAT.brain, 10); st.position.set(-sx * .6, -sy * .8, 0); st.rotation.z = .5; g.add(st);
  [-1, 1].forEach(s => { const ob = ell(sx * .16, sy * .26, sz * .2, MAT.brain, 10); ob.position.set(sx * .78, -sy * .25, s * sz * .35); g.add(ob); });
  return g;
}

/* ---------- Anatomik J-Biçimli Mide (Ventriculus) ---------- */
function stomachMesh(rx, ry, rz, mat = MAT.stomach) {
  const g = new T.Group();
  const body = ell(rx, ry, rz, mat, 22);
  body.rotation.z = -.35;
  g.add(body);
  const fundus = ell(rx * .62, ry * .68, rz * .78, mat, 18);
  fundus.position.set(rx * .35, ry * .32, rz * .18);
  g.add(fundus);
  const pylorus = ell(rx * .48, ry * .42, rz * .48, mat, 16);
  pylorus.position.set(-rx * .62, -ry * .28, -rz * .22);
  g.add(pylorus);
  return g;
}

/* ---------- Anatomik Fasulye Biçimli Böbrek (Ren - Medial Hilus Çentikli) ---------- */
function kidneyMesh(rx, ry, rz, side = 1, mat = MAT.kidney) {
  const geo = new T.SphereGeometry(1, 24, 18);
  const pos = geo.attributes.position, v = new T.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const med = -v.z * side;
    if (med > 0) {
      const hDist = Math.hypot(v.x * 1.1, v.y * 1.3);
      const indent = Math.max(0, 1 - hDist * 1.25);
      v.z += side * indent * .55;
    } else {
      v.z *= 1.1;
    }
    v.z -= side * Math.pow(v.x, 2) * .25;
    v.set(v.x * rx, v.y * ry, v.z * rz);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return new T.Mesh(geo, mat);
}

/* ---------- Anatomik Kubbe Diyafram (Cupula diaphragmatis) ---------- */
function diaphragmMesh(thick, h, w, mat = MAT.muscle) {
  const m = ell(thick, h * .5, w * .88, mat, 20);
  m.rotation.z = .12;
  return m;
}

/* ---------- Parça merkezi ---------- */
function partCenter(o) { const b = new T.Box3().setFromObject(o); return b.getCenter(V()); }
