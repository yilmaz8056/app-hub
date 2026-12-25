/* ==========================================================================
   fish.js – Gökkuşağı Alabalığı (Oncorhynchus mykiss) anatomi üreticisi
   ========================================================================== */
const FISH = {
  id: 'fish', name: 'Alabalık', latin: 'Oncorhynchus mykiss', skinOpacity: .20,
  facts: [
    '~58 amfisöl omur: Gövde omurları (plevral kaburgalı prekaudal) ve kuyruk omurları (hemal ark ve dikenli kaudal)',
    'W-biçimli segmenter miyomerler (Myomeri) ve yanal çizgi altında sürekli yüzmeyi sağlayan oksidatif kırmızı kas şeridi',
    '4 çift solungaç kemeri (Arcus branchialis) üzerinde ters-akım (counter-current) prensibiyle %80+ O2 çeken solungaç lamelleri',
    'İki odacıklı (Atrium + Ventriculus) venöz kalp: Sinus venosus → Atrium → Ventriculus → Bulbus arteriosus → Ventral aort',
    'Fizostom tip yüzme kesesi (Vesica natatoria), ~50 pilorik çekum (Caeca pylorica) ve omurga altı şerit opistonefros böbrek'
  ],
  view: { d: 2.0, t: [-.05, .3, 0] }
};

function buildFish(c) {
  const SIDES = [1, -1], sd = s => s > 0 ? 'Sol ' : 'Sağ ';
  const y0 = .3, X0 = -.40, X1 = .52;
  const h = x => { const s = clamp((x - X0) / (X1 - X0), 0, 1); return .105 * Math.pow(Math.sin(Math.PI * clamp(.08 + .84 * s, 0, 1)), .8); };
  const w = x => h(x) * .55;
  const SK = newSkin(0xc4d3d6, MAT.scaleTex);

  /* ---- Omurga ---- */
  const nV = 58, vx0 = .38, step = (vx0 - X0 - .02) / nV, cordPts = [], spineArch = [];
  for (let i = 0; i < nV; i++) {
    const x = vx0 - (i + .5) * step, hh = h(x), pre = i < 30, r = lerp(.0035, .0125, clamp(hh / .105, 0, 1));
    const s = { len: step * .94, r, sp: hh * (pre ? .72 : .5), tr: 0, tilt: 1.2, spw: .35 };
    const g = vertebra(V(x, y0, 0), 0, s);
    if (!pre) {
      const hs = new T.Mesh(new T.ConeGeometry(r * .35, hh * .62, 6), MAT.bone); hs.position.set(.004, -(r * 1.3 + hh * .31), 0); hs.rotation.z = Math.PI + 1.0 - Math.PI * 0; hs.rotation.z = Math.PI - .3; g.add(hs);
    } else if (i > 1) {
      const ph = new T.Mesh(new T.ConeGeometry(r * .3, r * 2.4, 5), MAT.bone); ph.position.set(0, -r * 1.4, 0); g.add(ph);
    }
    const nm = pre ? 'Gövde omuru (precaudal) ' + (i + 1) : 'Kuyruk omuru (caudal) ' + (i - 29);
    reg(g, 'bone', nm, pre ? 'Vertebra praecaudalis' : 'Vertebra caudalis', pre ? 'Amfisöl (iki yanı çukur) omur: aralarındaki boşlukta notokord kalıntısı bulunur. Üst çıkıntı (nöral dikeni) omuriliği korur; kaburgalar bu omurlara bağlanır.' : 'Alt çıkıntı (hemal dikeni) kuyruk atardamarı ve toplardamarını korur; kuyruk yüzgecine güç iletir.');
    cordPts.push(V(x, y0 + r * 1.08, 0));
    if (pre && i > 1) SIDES.forEach(sg => {
      const P = []; for (let j = 0; j <= 8; j++) { const a = j / 8; P.push(V(x - .014 * a, y0 - r - a * hh * .88, sg * (r * .8 + w(x) * .78 * Math.sin(a * 1.9)))); }
      reg(tube(P, .0016, MAT.bone, 5, 3), 'bone', 'Plevral kaburga ' + (i - 1) + ' ' + (sg > 0 ? 'sol' : 'sağ'), 'Costae pleurales', 'Karın boşluğunu saran ince, esnek kaburgalar; organları korur. Kemikli balıklarda sternum yoktur.');
    });
  }
  const hyp = ell(.028, .045, .004, MAT.bone, 12); hyp.position.set(X0 + .002, y0, 0); hyp.rotation.z = .2; reg(hyp, 'bone', 'Hipural plaka (urostil)', 'Hypuralia', 'Son omurların kaynaşmasıyla oluşan yelpaze şeklinde plaka; kuyruk yüzgeci ışınlarına dayanak olur.');

  /* ---- Kafatası ---- */
  const sk = new T.Group();
  const cr = ell(.062, .04, .03, MAT.bone, 24); cr.position.set(.44, y0 + .012, 0); noisify(cr.geometry, .03, 3, 2); sk.add(cr);
  const eth = ell(.045, .018, .018, MAT.bone, 14); eth.position.set(.5, y0 + .004, 0); sk.add(eth);
  const par = ell(.04, .014, .02, MAT.bone, 12); par.position.set(.4, y0 + .042, 0); sk.add(par);
  SIDES.forEach(s => {
    sk.add(tube([V(.52, y0 - .005, s * .006), V(.46, y0 - .02, s * .026), V(.4, y0 - .03, s * .034)], .004, MAT.bone, 6, 6));
    const orb = new T.Mesh(new T.TorusGeometry(.02, .0035, 8, 22), MAT.bone); orb.position.set(.466, y0 + .017, s * .028); orb.rotation.y = s * .15; sk.add(orb);
  });
  reg(sk, 'bone', 'Kafatası (nörokraniyum)', 'Neurocranium', 'Kıkırdak ve kemik karışımı kafatası; beyin, iç kulak ve göz çukurlarını (orbita) çevreler.');
  const jaw = new T.Group();
  SIDES.forEach(s => jaw.add(tube([V(.51, y0 - .022, s * .006), V(.46, y0 - .04, s * .025), V(.405, y0 - .043, s * .034)], .0045, MAT.bone, 6, 6)));
  reg(jaw, 'bone', 'Alt çene (dentary)', 'Mandibula', 'Ağzın açılması ve kapanması için eklemleşen alt çene kemikleri.');
  const tg = new T.Group();
  for (let k = 0; k < 11; k++) SIDES.forEach(s => { const a = k / 10; const up = tooth(V(lerp(.51, .42, a), y0 - .006 - .02 * a * .5 + .0, s * lerp(.008, .03, a)), V(0, -1, 0), .0016, .008); tg.add(up); tg.add(tooth(V(lerp(.505, .43, a), y0 - .028 - a * .012, s * lerp(.007, .03, a)), V(0, 1, 0), .0014, .007)); });
  reg(tg, 'bone', 'Dişler', 'Dentes', 'Maksilla ve dentary üzerindeki ince, geriye kıvrık dişler; avı kaymadan tutar.');
  SIDES.forEach(s => {
    const op = ell(.03, .055, .0025, MAT.bone, 14); op.position.set(.372, y0 - .004, s * (.046)); op.rotation.z = -.15; op.rotation.y = s * .15; reg(op, 'bone', sd(s) + 'solungaç kapağı (operkulum)', 'Operculum', 'Solungaçları koruyan kemik kapak; açılıp kapanarak suyun solungaçlardan geçmesini sağlar (bukkal pompa).');
    reg(tube([V(.402, y0 + .038, s * .04), V(.392, y0 - .008, s * .047), V(.405, y0 - .052, s * .04)], .0042, MAT.bone, 6, 6), 'bone', sd(s) + 'preoperkulum', 'Praeoperculum', 'Operkulumun önünde yer alan yay şeklinde kemik.');
    const sub = ell(.022, .012, .0025, MAT.bone, 10); sub.position.set(.374, y0 - .06, s * .042); reg(sub, 'bone', sd(s) + 'subperkulum', 'Suboperculum', 'Operkulum alt kenarını tamamlayan plaka.');
    const e = eyeball(.0155, 0x3a2a14); e.position.set(.466, y0 + .017, s * .027); e.rotation.y = s > 0 ? .12 : Math.PI - .12; reg(e, 'organ', sd(s) + 'göz', 'Bulbus oculi', 'Küresel lens suyun kırılma indisine uyum sağlar; odaklanma için lens öne-arkaya hareket eder.');
    reg(tube([V(.432, y0 + .01, s * .004), V(.45, y0 + .014, s * .016), V(.464, y0 + .017, s * .026)], .0018, MAT.nerve, 5, 5), 'nerve', sd(s) + 'optik sinir', 'Nervus opticus (II)', 'Retinadan beyne görsel sinyal taşır.');
  });
  const bn = brainGroup(.034, .013, .014); bn.position.set(.43, y0 + .016, 0);
  reg(bn, 'nerve', 'Beyin', 'Encephalon', 'Küçük beyin: büyük optik loblar (görme), koku soğanları ve gelişmiş serebellum.');

  /* ---- Omurilik, sinirler ---- */
  cordPts.unshift(V(.41, y0 + .01, 0)); cordPts.reverse();
  reg(tube(cordPts, .0022, MAT.nerve, 6, 2), 'nerve', 'Omurilik', 'Medulla spinalis', 'Nöral arklar içinden geçen sinir kordonu.');
  SIDES.forEach(s => {
    const P = []; for (let i = 0; i <= 18; i++) { const x = lerp(-.395, .42, i / 18); P.push(V(x, y0 + .002 * Math.sin(i), s * (w(x) * .96 + .002))); }
    reg(tube(P, .0018, MAT.nerve, 5, 3), 'nerve', sd(s) + 'yanal çizgi siniri', 'Nervus lateralis', 'Yanal çizgi organının (nöromastlar) su basınç ve titreşim sinyallerini beyne taşıyan siniri.');
  });

  /* ---- Yüzgeçler ---- */
  function fin(name, latin, desc, bases, tips, rr, colHex) {
    const rays = new T.Group(); bases.forEach((b, i) => { const t = tips[i], len = b.distanceTo(t); const m = new T.Mesh(new T.CylinderGeometry(rr * .3, rr, len, 5), MAT.bone); span(m, b, t); rays.add(m); });
    reg(rays, 'bone', name + ' ışınları', latin, desc);
    const pos = []; for (let i = 0; i < bases.length - 1; i++) { [bases[i], tips[i], bases[i + 1], bases[i + 1], tips[i], tips[i + 1]].forEach(p => pos.push(p.x, p.y, p.z)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    reg(new T.Mesh(g, newSkin(colHex, null)), 'skin', name, latin, 'Işınlar arasındaki ince deri zarı; yüzgeç yüzeyini oluşturur.');
  }
  { // sırt
    const b = [], t = []; for (let i = 0; i < 12; i++) { const a = i / 11, x = lerp(.14, .03, a); b.push(V(x, y0 + h(x) * .97, 0)); t.push(V(x - .035 - .02 * a, y0 + h(x) + .1 * (1 - .62 * a), 0)); }
    fin('Sırt yüzgeci', 'Pinna dorsalis', 'Yüzerken dikey stabilite sağlar; yumuşak ışınlar (lepidotrichia) bölünmüş segmentlerdir.', b, t, .0016, 0xcc8f6f);
    b.forEach((p, i) => { const q = V(p.x + .01, y0 + .028, 0); reg((() => { const m = new T.Mesh(new T.CylinderGeometry(.0012, .0018, p.distanceTo(q), 5), MAT.bone); return span(m, p, q); })(), 'bone', 'Pterigiofor (sırt) ' + (i + 1), 'Pterygiophorus', 'Yüzgeç ışınlarını omurgaya bağlayan taşıyıcı kemik çubuk.'); });
  }
  { // anal
    const b = [], t = []; for (let i = 0; i < 10; i++) { const a = i / 9, x = lerp(-.15, -.26, a); b.push(V(x, y0 - h(x) * .97, 0)); t.push(V(x - .03, y0 - h(x) - .075 * (1 - .5 * a), 0)); }
    fin('Anal yüzgeç', 'Pinna analis', 'Yüzerken sallanmayı (roll) önler.', b, t, .0015, 0xd9a587);
  }
  { // kuyruk
    const b = [], t = []; for (let i = 0; i < 22; i++) { const a = i / 21, e = Math.abs(a * 2 - 1), ph = (a * 2 - 1) * .58, L = .11 + .085 * e; const by = y0 + (a - .5) * .075; b.push(V(X0 + .005, by, 0)); t.push(V(X0 - L * Math.cos(ph), by + L * Math.sin(ph), 0)); }
    fin('Kuyruk yüzgeci', 'Pinna caudalis', 'Yüzmenin ana itici kuvvetidir; çatallı (forked) yapısı hız ve verimlilik sağlar.', b, t, .0016, 0xd8a083);
  }
  { // adipoz
    const ad = ell(.03, .013, .003, MAT.fat, 12); ad.position.set(-.3, y0 + h(-.3) + .003, 0); ad.rotation.z = -.2; reg(ad, 'skin', 'Yağ yüzgeci (adipoz)', 'Pinna adiposa', 'Işınsız küçük yüzgeç; salmonidlere özgüdür.');
  }
  SIDES.forEach(s => {
    const b = [], t = []; for (let i = 0; i < 13; i++) { const a = i / 12; b.push(V(.325, lerp(y0 - .075, y0 - .035, a), s * w(.325) * .92)); t.push(V(.325 - .14 * (1 - .3 * a), lerp(y0 - .105, y0 - .075, a), s * (w(.325) * .92 + .075))); }
    fin(sd(s) + 'göğüs yüzgeci', 'Pinna pectoralis', 'Yön değiştirme, fren ve stabilizasyon için kullanılır; omuz kuşağına (kleitrum) eklemlenir.', b, t, .0014, 0xcf9d82);
    const cl = tube([V(.365, y0 + .025, s * .018), V(.352, y0 - .03, s * .038), V(.34, y0 - .07, s * .03)], .0035, MAT.bone, 6, 8); reg(cl, 'bone', sd(s) + 'kleitrum (omuz kuşağı)', 'Cleithrum', 'Kafatasını göğüs yüzgecine bağlayan en büyük omuz kuşağı kemiği.');
    const b2 = [], t2 = []; for (let i = 0; i < 8; i++) { const a = i / 7, x = lerp(.03, -.01, a); b2.push(V(x, y0 - h(x) * .93, s * .028)); t2.push(V(x - .06, y0 - h(x) - .045 - .01 * a, s * (.028 + .035))); }
    fin(sd(s) + 'karın yüzgeci', 'Pinna pelvica', 'Yüzerken denge ve dikey hareket kontrolü.', b2, t2, .0013, 0xd3a086);
  });

  /* ---- Solungaç ---- */
  const gillMat = new T.MeshStandardMaterial({ color: 0xd8252e, roughness: .5, side: T.DoubleSide });
  SIDES.forEach(s => {
    for (let k = 0; k < 4; k++) {
      const x = .345 + k * .0145, P = [], N = 16;
      for (let i = 0; i <= N; i++) { const a = lerp(-1.35, 1.35, i / N); P.push(V(x, y0 - .008 + .05 * Math.sin(a), s * .036 * Math.cos(a))); }
      reg(tube(P, .0026, MAT.bone, 6, 3), 'bone', sd(s) + 'solungaç kemeri ' + (k + 1), 'Arcus branchialis', 'Solungaç filamentlerini taşıyan kemik kemer; iç yüzeyinde besini filtreleyen solungaç dikenleri (gill rakers) bulunur.');
      const inst = new T.InstancedMesh(new T.ConeGeometry(.0012, .026, 5), gillMat, 36), dm = new T.Object3D();
      for (let i = 0; i < 36; i++) { const q = P[Math.floor(i / 36 * N) + 0] , a = lerp(-1.35, 1.35, i / 35), pos = V(x - .002, y0 - .008 + .05 * Math.sin(a), s * .036 * Math.cos(a)); dm.position.copy(pos); dm.quaternion.setFromUnitVectors(UP, V(-1, 0, s * .15 * Math.cos(a)).normalize()); dm.updateMatrix(); inst.setMatrixAt(i, dm.matrix); }
      const gg = new T.Group(); gg.add(inst);
      reg(gg, 'organ', sd(s) + 'solungaç filamentleri ' + (k + 1), 'Lamellae branchiales', 'Kılcal damar zengini ince lameller; su ile kan zıt yönde akarak (karşı akım) oksijenin %80\'e kadarı alınır.');
    }
  });
  const dgg = tube([V(.375, y0 - .03, 0), V(.352, y0 - .035, 0), V(.33, y0 - .045, 0)], .01, MAT.pink, 8, 4); reg(dgg, 'organ', 'Yutak (faringeks)', 'Pharynx', 'Solungaç boşluğu ile yemek borusu arasında yer alan geçiş.');

  /* ---- Organlar ---- */
  const heart = new T.Group(); const v = ell(.013, .013, .011, MAT.heart, 14); heart.add(v);
  const at = ell(.011, .011, .014, new T.MeshStandardMaterial({ color: 0x7d1d24 }), 10); at.position.set(-.012, .006, 0); heart.add(at);
  const bl = ell(.006, .008, .006, MAT.pink, 8); bl.position.set(.013, 0, 0); heart.add(bl); const sv = ell(.006, .006, .009, MAT.vein, 8); sv.position.set(-.022, 0, 0); heart.add(sv);
  heart.position.set(.335, y0 - .06, 0);
  reg(heart, 'organ', 'Kalp', 'Cor', 'İki odacıklı (atriyum + ventrikül) tek devreli kalp; sinüs venozus ve bulbus arteriosus ile birlikte kanı doğrudan solungaçlara pompalar.'); Anat.anim.push({ obj: heart, type: 'heart' });
  const lvr = ell(.07, .026, .035, MAT.liver, 18); noisify(lvr.geometry, .07, 2.5, 2); lvr.position.set(.265, y0 - .052, .01); reg(lvr, 'organ', 'Karaciğer', 'Hepar', 'Safra üretir, yağ depolar (balık karaciğeri vitamin kaynağıdır).');
  const gbl = ell(.007, .006, .006, new T.MeshStandardMaterial({ color: 0x2c7a42 }), 8); gbl.position.set(.24, y0 - .068, .016); reg(gbl, 'organ', 'Safra kesesi', 'Vesica fellea', 'Safrayı depolar.');
  reg(tube([V(.33, y0 - .045, 0), V(.29, y0 - .058, .008), V(.23, y0 - .066, .014), V(.17, y0 - .065, .006), V(.15, y0 - .06, 0)], .0145, MAT.stomach, 12, 6), 'organ', 'Mide', 'Ventriculus', 'J-biçimli kaslı mide; asit ve pepsin salgılar. Yemek borusu çok kısadır.');
  const pc = new T.Group(); _seed = 11;
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.28, L = .022 + rnd() * .03; const dir = V(-.5 + rnd() * .3, -.35 - rnd() * .5, Math.sin(a) * .5).normalize(); const m = new T.Mesh(new T.CapsuleGeometry(.0028, L, 4, 6), MAT.gut2); const p0 = V(.15, y0 - .066, 0); span(m, p0, p0.clone().addScaledVector(dir, L)); pc.add(m); }
  reg(pc, 'organ', 'Pilorik çekumlar', 'Caeca pylorica', 'Midenin çıkışında parmak gibi uzanan ~50 kör kese; emilim yüzeyini artırır (alabalıkta karakteristiktir).');
  reg(tube([V(.15, y0 - .066, 0), V(.1, y0 - .075, -.012), V(.02, y0 - .072, -.014), V(-.07, y0 - .075, .01), V(.0, y0 - .07, .016), V(.08, y0 - .072, .01), V(.02, y0 - .074, 0), V(-.1, y0 - .07, -.006), V(-.2, y0 - .078, 0)], .007, MAT.gut, 8, 10), 'organ', 'Bağırsak', 'Intestinum', 'Etçil balıkta nispeten kısa; kıvrımlarla (spiral kıvrımlar yok, ilmikler) emilim yapar ve anüste sonlanır.');
  const spl = ell(.012, .008, .008, MAT.spleen, 8); spl.position.set(.2, y0 - .056, .015); reg(spl, 'organ', 'Dalak', 'Splen', 'Kan hücrelerini depolayan koyu kırmızı organ.');
  const sb1 = ell(.13, .028, .024, new T.MeshStandardMaterial({ color: 0xf2f2ee, roughness: .15, transparent: true, opacity: .85 }), 18); sb1.position.set(.07, y0 - .036, 0); sb1.scale.y = .028 / 1;
  const sbg = new T.Group(); sbg.add(sb1);
  const sb2 = ell(.075, .023, .02, sb1.material, 16); sb2.position.set(-.1, y0 - .032, 0); sbg.add(sb2);
  reg(sbg, 'organ', 'Yüzme kesesi', 'Vesica natatoria', 'Gazla dolu esnek kese; hacmi değiştirilerek balığın suda yüzer-batar dengesi (nötr kaldırma) ayarlanır. Alabalık fizostom tipidir (hava yolu açık).');
  SIDES.forEach(s => { const gn = ell(.14, .014, .013, new T.MeshStandardMaterial({ color: 0xf0b38a, roughness: .4 }), 12); gn.position.set(.02, y0 - .066, s * .02); reg(gn, 'organ', sd(s) + 'gonad (yumurtalık/testis)', 'Gonades', 'Üreme organı: dişide yumurtalık (kaviar), erkekte testis (sperm kesesi).'); });
  reg(tube([V(.33, y0 - .016, 0), V(.1, y0 - .016, 0), V(-.15, y0 - .015, 0), V(-.3, y0 - .013, 0)], .0075, MAT.kidney, 8, 8), 'organ', 'Böbrek (opistonefros)', 'Ren', 'Omurganın altında uzanan şerit şeklindeki koyu kırmızı böbrek; tatlısu balıklarında bol seyreltik idrar üretir.');
  const ub = ell(.01, .007, .008, MAT.pink, 8); ub.position.set(-.18, y0 - .06, 0); reg(ub, 'organ', 'İdrar kesesi', 'Vesica urinaria', 'İdrar depolayan küçük kese.');

  /* ---- Damarlar ---- */
  reg(tube([V(.38, y0 - .03, 0), V(.34, y0 - .026, 0), V(.2, y0 - .0215, 0), V(-.1, y0 - .02, 0), V(-.25, y0 - .0165, 0)], .0032, MAT.artery, 8, 6), 'vessel', 'Dorsal aort', 'Aorta dorsalis', 'Solungaçlardan çıkan oksijenli kanı omurga altından gövdeye ve kuyruğa taşır.');
  reg(tube([V(-.25, y0 - .0165, 0), V(-.34, y0 - .028, 0), V(-.395, y0 - .014, 0)], .0018, MAT.artery, 6, 6), 'vessel', 'Kuyruk arteri', 'Arteria caudalis', 'Hemal kanal içinde kuyruğa uzanır.');
  reg(tube([V(-.25, y0 - .0275, 0), V(-.1, y0 - .026, 0), V(.2, y0 - .028, 0), V(.32, y0 - .04, 0), V(.335, y0 - .055, 0)], .0036, MAT.vein, 8, 6), 'vessel', 'Kardinal ven', 'Vena cardinalis', 'Gövdeden oksijeni azalmış kanı kalbe taşıyan ana toplardamar.');
  reg(tube([V(.335, y0 - .068, 0), V(.352, y0 - .06, 0), V(.368, y0 - .04, 0), V(.38, y0 - .03, 0)], .0032, MAT.vein, 6, 6), 'vessel', 'Ventral aort', 'Aorta ventralis', 'Kalpten çıkıp solungaçlara oksijensiz kanı dağıtır.');
  reg(tube([V(.322, y0 - .06, 0), V(.29, y0 - .055, .01), V(.26, y0 - .05, .01)], .0022, MAT.vein, 5, 6), 'vessel', 'Hepatik ven', 'Vena hepatica', 'Karaciğer kanını kalbe iletir.');

  /* ---- Kaslar: miyomerler ---- */
  SIDES.forEach(s => {
    const grp = new T.Group(), N = 36;
    for (let i = 0; i < N; i++) {
      const x0 = lerp(-.385, .335, i / (N - 1)), hh = h(x0) * .96, zd = w(x0) * .94;
      const sh = new T.Shape(), K = 14, Lw = .0325, pts = [];
      for (let j = 0; j <= K; j++) { const vn = j / K * 2 - 1; pts.push([x0 - .045 * Math.abs(vn) + .011 * Math.sin(vn * 3.1), y0 + vn * hh]); }
      sh.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => sh.lineTo(p[0], p[1])); for (let j = K; j >= 0; j--) sh.lineTo(pts[j][0] + Lw, pts[j][1]);
      const g = new T.ExtrudeGeometry(sh, { depth: zd, bevelEnabled: false });
      const m = new T.Mesh(g, MAT.flesh); m.position.z = s > 0 ? .003 : -zd - .003; grp.add(m);
    }
    reg(grp, 'muscle', sd(s) + 'miyomerler (yan kaslar)', 'Myomeres', 'W/V biçimli kas blokları (miyomer) bağ dokusu (miyosept) ile ayrılır; ardışık kasılmalar vücutta dalga oluşturarak yüzmeyi sağlar. Balığın yenen "eti" budur.');
    const lm = tube([V(.3, y0 - .012, s * .012), V(.0, y0 - .005, s * .016), V(-.3, y0 - .002, s * .005)], .008, MAT.muscle, 8, 8); reg(lm, 'muscle', sd(s) + 'kırmızı kas şeridi', 'Musculus lateralis superficialis', 'Yanal çizginin altında uzanan, oksijen bakımından zengin ve sürekli yüzmeyi sağlayan koyu (yavaş lif) kas.');
    const ad = ell(.025, .02, .01, MAT.muscle, 10); ad.position.set(.395, y0 - .004, s * .035); reg(ad, 'muscle', sd(s) + 'çene kası (adduktör mandibulae)', 'Musculus adductor mandibulae', 'Çeneyi kapatan kas; solungaç kapağı altında yer alır.');
  });

  /* ---- Deri ---- */
  const bc = [], NS = 46; for (let i = 0; i < NS; i++) bc.push(V(lerp(X0 - .005, X1 + .006, i / (NS - 1)), y0, 0));
  reg(new T.Mesh(loft(bc, (u, i) => { const x = bc[i].x; return [h(x) + .004 + (u < .05 ? 0 : 0), w(x) + .004]; }, 28), SK), 'skin', 'Deri ve pullar', 'Integumentum / Squamae', 'Epidermis ve dermis; dermiste yuvarlak sikloid pullar çatı kiremiti gibi dizilir. Mukus tabakası sürtünmeyi azaltır ve patojenlerden korur. Yanal çizgi gözenekleri boyunca uzanır.');
  const ll = []; for (let i = 0; i <= 24; i++) { const x = lerp(-.39, .39, i / 24); SIDES.forEach(s => { const m = ell(.0016, .0016, .0016, MAT.dark, 4); m.position.set(x, y0, s * (w(x) + .005)); ll.push(m); }); }
  const llg = new T.Group(); ll.forEach(m => llg.add(m)); reg(llg, 'skin', 'Yanal çizgi gözenekleri', 'Linea lateralis', 'Su hareketi ve basınç değişimlerini hissetmeyi sağlayan duyu gözenekleri (nöromastlar).');
  const nostril = []; SIDES.forEach(s => { const n = ell(.004, .003, .003, MAT.dark, 6); n.position.set(.5, y0 + .018, s * .015); nostril.push(n); reg(n, 'skin', sd(s) + 'burun deliği', 'Naris', 'Koku alma çukuruna açılır; salmonlar yuvalarına kokuyla geri döner.'); });
  Anat.meta = { ground: -1 };
}
