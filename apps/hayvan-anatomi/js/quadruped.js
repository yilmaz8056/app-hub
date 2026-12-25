/* ==========================================================================
   quadruped.js – Köpek, Kedi, At ve Sığır (Evcil Memeli Veteriner Anatomi Atlası Üreticisi)
   ========================================================================== */
const QUAD = {
  dog: {
    id: 'dog', name: 'Köpek', latin: 'Canis lupus familiaris', skin: 0xb98a58, hair: 0x6b4a2a, skinOpacity: .16,
    facts: [
      'Omur formülü: C7 T13 L7 S3 Cd20–23 (Toplam ~50 omur; T11 antiklinikal omurdur)',
      'Dental formül: 2 × (I 3/3, C 1/1, P 4/4, M 2/3) = 42 kalıcı diş (Üst P4 ve Alt M1 karnasiyal)',
      '13 çift kaburga: 9 çift sternal (gerçek), 4 çift asternal (arcus costalis ve 13. yüzen kaburga)',
      'Klavikula rudimenterdir; ön ekstremite gövdeye synsarcosis (kas-fasiya askısı) ile bağlanır',
      'Dijitigrad lokomosyon: Yük metakarpal/metatarsal yastıklar ve P1–P3 parmak kemikleri üzerinde taşınır'
    ],
    spine: [[-.85, .72], [-.7, .66], [-.5, .58], [-.35, .6], [-.1, .62], [.1, .64], [.3, .66], [.42, .74], [.55, .8]],
    fr: [.22, .31, .5, .8], n: { cd: 20, s: 3, l: 7, t: 13, c: 7 }, vr: .0105, br: .0105,
    ribD: .22, ribW: .1, trueRibs: 9, neckR: .075, tailR: .028, legR: .034, ha: -.35, cl: .17, sl: .15, cH: .062, cW: .06, sH: .035, sW: .04,
    earH: .1, toes: 4, spread: .02, mcR: .5, phR: .42, claws: true, carn: true, wither: 1, hockSpur: .035,
    fore: { pts: [[.2, .66], [.32, .43], [.16, .27], [.24, .09], [.28, .03], [.35, 0]], R: [1.7, 1.55, 1.1, .75, .65, .8] },
    hind: { pts: [[-.42, .63], [-.46, .45], [-.28, .3], [-.5, .13], [-.45, .03], [-.37, 0]], R: [2.3, 2.1, 1.35, .8, .62, .8] },
    view: { d: 2.95, t: [0, .38, 0] }
  },
  cat: {
    id: 'cat', name: 'Kedi', latin: 'Felis catus', skin: 0xc79a62, hair: 0x8a6a40, skinOpacity: .16,
    facts: [
      'Omur formülü: C7 T13 L7 S3 Cd20–23; son derece esnek intervertebral diskler yüksek spinal fleksiyon sağlar',
      'Dental formül: 2 × (I 3/3, C 1/1, P 3/2, M 1/1) = 30 kalıcı diş (Zorunlu karnivor hipersektoryal dentisyon)',
      'Distal falankslar (P3) dorsal elastik ligamentlerle retrakte edilir (çekilebilir pençe mekanizması)',
      'Humerus distalinde n. medianus ve a. brachialis’in geçtiği karakteristik foramen supracondylare bulunur',
      'Böbrekler retroperitoneal olarak gevşek bağlandığından abdominal palpasyonda mobildir'
    ],
    spine: [[-.72, .32], [-.56, .17], [-.4, .2], [-.26, .27], [-.1, .29], [.06, .3], [.16, .32], [.24, .35], [.3, .4]],
    fr: [.4, .46, .62, .86], n: { cd: 20, s: 3, l: 7, t: 13, c: 7 }, vr: .0046, br: .0046,
    ribD: .1, ribW: .052, trueRibs: 9, neckR: .04, tailR: .016, legR: .016, ha: -.2, cl: .075, sl: .036, cH: .04, cW: .042, sH: .02, sW: .024,
    earH: .05, toes: 4, spread: .009, mcR: .5, phR: .42, claws: true, carn: true, wither: 1, hockSpur: .02,
    fore: { pts: [[.1, .33], [.17, .2], [.06, .14], [.12, .035], [.15, .015], [.19, 0]], R: [1.7, 1.5, 1.1, .8, .7, .85] },
    hind: { pts: [[-.22, .28], [-.28, .21], [-.2, .13], [-.3, .06], [-.26, .01], [-.2, 0]], R: [2.3, 2.0, 1.35, .8, .62, .8] },
    view: { d: 1.75, t: [-.15, .18, 0] }
  },
  horse: {
    id: 'horse', name: 'At', latin: 'Equus ferus caballus', skin: 0x8b4f2a, hair: 0x1c1410, mane: true, skinOpacity: .16,
    facts: [
      'Omur formülü: C7 T18 L6 S5 Cd15–21; yüksek torasik processus spinosus’lar cidago (withers) bölgesini oluşturur',
      'Dental formül: 2 × (I 3/3, C 0–1/0–1, P 3–4/3, M 3/3) = 40–42 hipsodont (yüksek taçlı) diş',
      'Unguligrad (tek toynak) lokomosyon: Yalnızca 3. parmak (MC/MT III – İncik kemiği) tam gelişmiştir; II ve IV splint kemiğidir',
      'Pasif duruş aparatı (Stay Apparatus) ve patellar kilitlenme sayesinde kas yorulmadan ayakta uyuyabilir',
      'Arka bağırsak (hindgut) fermentörüdür: Dev çekum (~30 L) ve asendan kolon (~80 L) selüloz sindirimini gerçekleştirir; safra kesesi yoktur'
    ],
    spine: [[-1.5, .9], [-1.25, 1.2], [-1.0, 1.5], [-.65, 1.48], [-.2, 1.42], [.3, 1.5], [.6, 1.52], [.85, 1.7], [1.1, 1.95], [1.3, 2.1]],
    fr: [.22, .31, .43, .72], n: { cd: 18, s: 5, l: 6, t: 18, c: 7 }, vr: .019, br: .022,
    ribD: .5, ribW: .22, trueRibs: 8, neckR: .16, tailR: .06, legR: .06, ha: -1.05, cl: .28, sl: .30, cH: .1, cW: .08, sH: .052, sW: .055,
    earH: .17, toes: 1, spread: 0, mcR: 1.0, phR: .8, claws: false, carn: false, wither: 1.15, hockSpur: .1, hoof: true, splint: true, herb: true,
    fore: { pts: [[.5, 1.5], [.7, 1.12], [.48, .95], [.62, .55], [.66, .22], [.74, .03]], R: [1.5, 1.45, 1.1, .75, .55, .6] },
    hind: { pts: [[-.9, 1.5], [-.82, 1.15], [-.45, .85], [-.88, .5], [-.85, .2], [-.8, .03]], R: [2.6, 2.3, 1.4, .8, .55, .6] },
    view: { d: 5.4, t: [-.05, .98, 0] }
  },
  cow: {
    id: 'cow', name: 'Sığır', latin: 'Bos taurus', skin: 0x7c482b, hair: 0x382012, skinOpacity: .16,
    facts: [
      'Omur formülü: C7 T13 L6 S5 Cd18–20; geniş yassı kaburgalar ve uzun lumbal transvers çıkıntılar (fossa paralumbalis sınırı)',
      'Dental formül: 2 × (I 0/3, C 0/1, P 3/3, M 3/3) = 32 diş; üst kesici ve kanin dişlerin yerinde sert bağdokusal Dental Yastık (Pulvinus dentalis) bulunur',
      '4 Bölmeli Poligastrik (Ruminant) Mide: Rumen (İşkembe ~120–160 L, sol karın), Retikulum (Börkenek, ksifoid üzeri), Omasum (Kırkbayır, sağ 7–11. İKA) ve Abomasum (Şirden, gerçek bezsel mide)',
      'Çift toynaklı (Artiodactyla) ekstremite: 3. ve 4. metakarp/metatarsal kemikler kaynaşarak tek top kemiği (Os metacarpale III+IV) oluşturur, altında çift parmak (III ve IV) ve çift toynak bulunur',
      'Frontal kemikler kaudo-lateralde içi frontal sinüsle bağlantılı kemik boynuz çıkıntılarını (Processus cornualis) taşır'
    ],
    spine: [[-1.35, .75], [-1.15, 1.05], [-.92, 1.32], [-.55, 1.34], [-.12, 1.32], [.28, 1.34], [.55, 1.38], [.78, 1.42], [.98, 1.48]],
    fr: [.21, .30, .46, .76], n: { cd: 18, s: 5, l: 6, t: 13, c: 7 }, vr: .018, br: .021,
    ribD: .48, ribW: .24, trueRibs: 8, neckR: .16, tailR: .045, legR: .058, ha: -.82, cl: .24, sl: .22, cH: .095, cW: .088, sH: .052, sW: .058,
    earH: .14, toes: 2, spread: .032, mcR: .68, phR: .58, claws: false, carn: false, wither: 1.12, hockSpur: .085, hoof: true, herb: true, ruminant: true, horns: true,
    fore: { pts: [[.44, 1.32], [.60, .96], [.42, .78], [.52, .42], [.55, .17], [.61, .03]], R: [1.6, 1.5, 1.15, .8, .6, .65] },
    hind: { pts: [[-.82, 1.32], [-.75, .98], [-.42, .72], [-.78, .40], [-.75, .16], [-.70, .03]], R: [2.5, 2.2, 1.45, .85, .6, .65] },
    view: { d: 4.8, t: [-.08, .82, 0] }
  }
};

function buildQuadruped(c) {
  const vr = c.vr, br = c.br, rw = c.ribW, D0 = c.ribD;
  const SP = c.spine.map(p => V(p[0], p[1], 0)), curve = new T.CatmullRomCurve3(SP), total = curve.getLength();
  const U = u => curve.getPointAt(clamp(u, 0, 1)), TG = u => curve.getTangentAt(clamp(u, 0, 1));
  const samp = []; for (let i = 0; i <= 300; i++) samp.push(U(i / 300));
  const yAtX = x => { let b = 1e9, y = 0; for (const p of samp) { const d = Math.abs(p.x - x); if (d < b) { b = d; y = p.y; } } return y; };
  const uAtX = x => { let b = 1e9, u = 0; samp.forEach((p, i) => { const d = Math.abs(p.x - x); if (d < b) { b = d; u = i / 300; } }); return u; };
  const fr = [0, ...c.fr, 1];
  const nrm = u => { const t = TG(u); return V(-t.y, t.x, 0); };
  const prof = v => .55 + .45 * Math.sin(Math.PI * (.1 + .88 * clamp(v, 0, 1)));
  const vOf = u => (u - fr[1]) / (fr[4] - fr[1]);
  const depthAt = u => D0 * prof(vOf(u));
  const widthAt = u => rw * (.6 + .4 * (prof(vOf(u)) - .55) / .45);
  const SK = newSkin(c.skin);
  const hairMat = MAT.fur(c.hair, .8);
  const SIDES = [1, -1];
  const sd = s => s > 0 ? 'Sol ' : 'Sağ ';

  /* ======================= OMURGA (COLUMNA VERTEBRALIS) ======================= */
  const RN = {
    cd: ['Kuyruk omuru', 'Vertebra caudalis (Coccygea)', 'Kuyruk iskeletini oluşturan, uca doğru küçülen omurlar.'],
    s: ['Sakral omur', 'Vertebra sacralis (Os sacrum)', 'Birbiriyle kaynaşarak os sacrum’u oluşturur; sakroiliyak eklemle pelvis kemerine bağlanır.'],
    l: ['Lomber omur', 'Vertebra lumbalis', 'Geniş processus transversus’lara sahip bel omurları; karın tavanını ve epaksiyal bel kaslarını destekler.'],
    t: ['Torasik omur', 'Vertebra thoracica', 'Fovea costalis eklem yüzleriyle kaburgaları taşıyan göğüs omurları; cidago (withers) bölgesindeki yüksek processus spinosus’lar lig. nuchae ve sırt kaslarına tutunma yeri verir.'],
    c: ['Servikal omur', 'Vertebra cervicalis', 'Foramen transversarium içinden a. vertebralis’in geçtiği 7 boyun omuru; başın hareketini ve omuriliğin korunmasını sağlar.']
  };
  const keys = ['cd', 's', 'l', 't', 'c'], vs = { cd: [], s: [], l: [], t: [], c: [] };
  keys.forEach((k, ki) => {
    const n = c.n[k], u0 = fr[ki], u1 = fr[ki + 1], step = (u1 - u0) * total / n;
    for (let i = 0; i < n; i++) {
      // Not: Omurga eğrisi u=0 (kuyruk ucu) -> u=1 (baş) yönündedir.
      // Bu nedenle her bölgede i=n-1 en kraniyal (1. omur), i=0 en kaudal (n. omur) omurdur.
      const u = lerp(u0, u1, (i + .5) / n), p = U(u), tg = TG(u), ang = Math.atan2(tg.y, tg.x);
      const vNum = n - i; // Kraniyalden kaudale gerçek anatomik numara: 1 .. n
      const fc = (vNum - 1) / Math.max(1, n - 1); // 0 = en kraniyal (C1, T1, L1..), 1 = en kaudal
      let s;
      if (k === 'cd') s = { len: step * .92, r: vr * lerp(.95, .24, Math.pow(fc, .75)), sp: vr * lerp(1.3, 0, fc), tr: vr * lerp(1.7, 0, fc), tilt: .3 };
      else if (k === 's') s = { len: step * 1.04, r: vr * 1.18, sp: vr * 2.1, tr: vr * 3.3, tilt: .15 };
      else if (k === 'l') s = { len: step * .88, r: vr * 1.12, sp: vr * 2.6, tr: vr * 4.2, tilt: -.38 };
      else if (k === 't') {
        // T1..T5 cidago (withers) bölgesinde en yüksek processus spinosus, T11–T13'e doğru kısalır
        const tiltVal = fc < .78 ? lerp(1.05, .15, fc / .78) : -.32;
        s = { len: step * .88, r: vr * 1.06, sp: vr * lerp(6.8, 2.3, Math.pow(fc, .62)) * c.wither, tr: vr * 1.6, tilt: tiltVal };
      } else {
        const isAtlas = vNum === 1, isAxis = vNum === 2;
        s = { len: step * (isAtlas ? .72 : (isAxis ? 1.05 : .9)), r: vr * lerp(1.02, 1.22, fc), sp: vr * (isAxis ? 2.8 : (isAtlas ? .15 : lerp(1.0, 2.1, fc))), tr: vr * (isAtlas ? 5.2 : 2.5), tilt: 0, spw: isAxis ? .6 : .35, atlas: isAtlas };
      }
      const g = vertebra(p, ang, s);
      let nm = RN[k][0] + ' ' + (k === 'cd' ? 'Cd' : k.toUpperCase()) + vNum;
      if (k === 'c' && vNum === 1) nm = 'Atlas (C1 – 1. Boyun Omuru)';
      if (k === 'c' && vNum === 2) nm = 'Axis (C2 – Epistropheus)';
      const desc = (k === 'c' && vNum === 1)
        ? 'Corpus ve processus spinosus’u bulunmayan 1. boyun omuru; geniş yan kanatları (alae atlantis) oksipital kondillerle atlanto-oksipital ("evet") eklemini yapar.'
        : ((k === 'c' && vNum === 2)
          ? 'Kraniyal ucundaki dens axis çıkıntısı ve yüksek dorsal ibiği ile karakterize 2. boyun omuru; başın rotasyon ("hayır") hareketini sağlar.'
          : RN[k][2]);
      reg(g, 'bone', nm, RN[k][1], desc);
      vs[k].push({ p, ang, s, u, vNum });
      if (i > 0 && k !== 's') {
        const q = vs[k][i - 1].p.clone().lerp(p, .5);
        const d = ell(s.len * .095, s.r * .94, s.r * 1.04, MAT.disc, 10); d.position.copy(q); d.rotation.z = ang;
        reg(d, 'bone', 'İntervertebral disk (' + (k === 'cd' ? 'Cd' : k.toUpperCase()) + vNum + '–' + (vNum + 1) + ')', 'Discus intervertebralis', 'Omurlar arasında şok emici fibro-kıkırdak yastık (anulus fibrosus ve nucleus pulposus).');
      }
    }
  });
  const arch = (v) => v.p.clone().add(V(-Math.sin(v.ang), Math.cos(v.ang), 0).multiplyScalar(v.s.r * 1.08));
  // T_cran = T1 (göğüs girişi, ön), T_caud = T13/T18 (diyafram sınırı, arka)
  const T_caud = vs.t[0].p, T_cran = vs.t[vs.t.length - 1].p;
  const tSpan = T_cran.x - T_caud.x; // Pozitif uzunluk
  // tx(f): f=0.0 -> T1 (göğüs ön girişi), f=1.0 -> T13/T18 (göğüs arka çıkışı/diyafram), f>1.0 -> karın boşluğu
  const tx = f => T_cran.x - tSpan * f;
  const midY = (f, k) => yAtX(tx(f)) - D0 * k;
  const sacX = vs.s[vs.s.length - 1].p.x; // S1 (pelvis ön girişi)

  /* ======================= KABURGALAR & STERNUM (THORAX) ======================= */
  const ribEnds = [];
  const nT = vs.t.length;
  // Kraniyalden kaudale (Costa 1 .. Costa nT) sırayla oluştur
  for (let idx = nT - 1; idx >= 0; idx--) {
    const v = vs.t[idx], ribNum = v.vNum;
    const D = depthAt(v.u), W = widthAt(v.u), p = v.p;
    SIDES.forEach(s => {
      const A = Math.PI * .9, P = [];
      for (let j = 0; j <= 14; j++) {
        const a = j / 14 * A, k = (1 - Math.cos(a)) / (1 - Math.cos(A));
        P.push(V(p.x - D * .18 * k, p.y - vr * .4 - D * k, s * (vr * .9 + W * Math.sin(a))));
      }
      const rib = ribMesh(P, vr * (c.ruminant ? .54 : .44), MAT.bone);
      const real = ribNum <= c.trueRibs;
      reg(rib, 'bone', `Kaburga (Costa ${ribNum}) ${s > 0 ? 'sol' : 'sağ'}`, `Costa ${real ? 'vera (sternalis)' : 'spuria (asternalis)'}`, real ? 'Gerçek (sternal) kaburga: Kosta kıkırdağı doğrudan sternuma bağlanır; kalp ve akciğerleri korur.' : 'Yalancı (asternal) kaburga: Kıkırdakları birleşerek kosta arkını (arcus costalis) oluşturur; solunumda göğüs kafesi esnekliği sağlar.');
      const e = P[14], ce = V(e.x - D * .05, e.y - D * .05, s * W * .06);
      const cart = tube([e, V(lerp(e.x, ce.x, .5), lerp(e.y, ce.y, .5), s * W * .17), ce], vr * .44, MAT.cart, 6, 4);
      reg(cart, 'bone', `Kosta kıkırdağı ${ribNum} (${s > 0 ? 'sol' : 'sağ'})`, 'Cartilago costalis', 'Kaburgayı sternuma veya kosta arkına bağlayan hiyalin kıkırdak.');
      if (s > 0 && real) ribEnds.push(ce); // ribEnds[0] = 1. kaburga (Manubrium), ribEnds[son] = son gerçek kaburga (Ksifoid)
      const np = P.slice(0, 9).map(q => V(q.x - vr * .35, q.y - vr * .4, q.z + s * vr * .25));
      reg(tube(np, vr * .18, MAT.nerve, 5, 3), 'nerve', `İnterkostal sinir T${ribNum} (${s > 0 ? 'sol' : 'sağ'})`, 'Nervus intercostalis', 'Kaburganın kaudal oluğunda (sulcus costae) seyreden, interkostal kasları ve göğüs duvarını innerve eden spinal sinir.');
    });
  }
  ribEnds.forEach((q, i) => {
    const st = ell(Math.abs((ribEnds[Math.min(i + 1, ribEnds.length - 1)].x - q.x)) * .55 + vr * 1.5, vr * 1.25, vr * 1.8, MAT.bone, 12);
    st.position.set(q.x, q.y, 0); reg(st, 'bone', 'Sternebra ' + (i + 1), 'Sternebrae (Corpus sterni)', 'Göğüs kemiğini (sternum) oluşturan kemik segmentleri.');
  });
  const man = ell(vr * 3.5, vr * 1.55, vr * 1.8, MAT.bone, 12); man.position.set(ribEnds[0].x + vr * 3.6, ribEnds[0].y + vr * .5, 0); man.rotation.z = -.2;
  reg(man, 'bone', 'Manubrium sterni', 'Manubrium sterni', 'Sternumun kraniyal ucu; 1. kaburga çiftinin ve göğüs/boyun kaslarının tutunma yeri.');
  const xi = ell(vr * 3.2, vr * .5, vr * 2.2, MAT.cart, 12); const lastE = ribEnds[ribEnds.length - 1]; xi.position.set(lastE.x - vr * 3.0, lastE.y - vr * .8, 0);
  reg(xi, 'bone', 'Ksifoid kıkırdak', 'Processus xiphoideus (Cartilago xiphoidea)', 'Sternumun kaudal ucundaki kıkırdak uzantı; diyafram, linea alba ve (sığırda) retikulum komşuluğu referansıdır.');

  /* ======================= KAFATASI, BOYNUZLAR, ALT ÇENE & DİŞLER ======================= */
  const hb = SP[SP.length - 1].clone(), ha = c.ha;
  const hf = V(Math.cos(ha), Math.sin(ha), 0), hu = V(-Math.sin(ha), Math.cos(ha), 0);
  const hp = (a, b, z = 0) => hb.clone().addScaledVector(hf, a).addScaledVector(hu, b).setZ(z);
  const { cl, sl, cH, cW, sH, sW } = c;

  // Tek parça organik kafatası (Cranium + Rostrum + Arcus zygomaticus + Fossa orbitalis)
  const skull = skullMesh(c, hp, ha, MAT.bone);
  if (c.horns) {
    SIDES.forEach(s => {
      const hPts = [
        hp(cl * .18, cH * .76, s * cW * .78),
        hp(cl * .12, cH * 1.22, s * cW * 1.58),
        hp(cl * .26, cH * 1.82, s * cW * 1.88)
      ];
      skull.add(tube(hPts.slice(0, 2), cH * .17, MAT.bone, 10, 5));
      const hornSheath = new T.Mesh(loft(sampleCurve(hPts, 14), u => [cH * .21 * (1 - .78 * u), cH * .21 * (1 - .78 * u)], 14), MAT.horn);
      reg(hornSheath, 'skin', sd(s) + 'boynuz kılıfı (Cornu)', 'Cornu (Epidermis cornualis)', 'Frontal kemiğin processus cornualis uzantısını saran keratinize boynuz kılıfı; tabanı frontal sinüs ile bağlantılıdır.');
    });
  }
  reg(skull, 'bone', 'Kafatası (Cranium)', 'Cranium (Neurocranium et Viscerocranium)', 'Beyni koruyan kraniyum ile yüz iskeletini (maksilla, nazal, insiziv ve zigomatik kemik), orbita çukurunu ve timpanik bullayı içerir.');

  // Yassı organik alt çene (Mandibula – Corpus, Ramus, Processus coronoideus)
  const jaw = mandibleMesh(c, hp, ha, MAT.bone);
  reg(jaw, 'bone', 'Alt çene (Mandibula)', 'Mandibula', 'Temporomandibular eklemle (TMJ) kafatasına bağlanan hareketli alt çene kemiği; corpus mandibulae üzerinde alt diş arkını taşır.');

  // Dişler (Alveolar kenara birebir oturtulmuş)
  const upY = -sH * .96, loY = -sH * 1.38;
  const iG = new T.Group(), cG = new T.Group(), mG = new T.Group();
  const downD = hu.clone().multiplyScalar(-1), upD = hu.clone();
  const pos = (s, y, z) => hp(cl + sl * (1 - s), y, z);
  if (c.carn) {
    for (let k = 0; k < 3; k++) SIDES.forEach(z => { const zz = z * sW * (.12 + k * .2); iG.add(tooth(pos(.02 + k * .02, upY, zz), downD, sH * .08, sH * .28)); iG.add(tooth(pos(.02 + k * .02, loY, zz), upD, sH * .075, sH * .24)); });
    SIDES.forEach(z => { cG.add(tooth(pos(.18, upY - sH * .04, z * sW * .58), downD, sH * .13, sH * .62)); cG.add(tooth(pos(.18, loY + sH * .04, z * sW * .52), upD, sH * .11, sH * .52)); });
    [.32, .43, .54, .65, .78].forEach((s2, k) => SIDES.forEach(z => {
      const big = k === 3 ? 1.35 : 1; mG.add(tooth(pos(s2, upY, z * sW * lerp(.62, .90, s2)), downD, sH * .11 * big, sH * .30 * big)); mG.add(tooth(pos(s2, loY, z * sW * lerp(.58, .86, s2)), upD, sH * .10 * big, sH * .26 * big));
    }));
  } else if (c.ruminant) {
    const dPad = ell(sW * .48, sH * .20, sW * .76, MAT.pink, 14);
    dPad.position.copy(pos(.04, upY - sH * .04, 0)); dPad.rotation.z = ha;
    iG.add(dPad);
    for (let k = 0; k < 4; k++) SIDES.forEach(z => { const zz = z * sW * (.14 + k * .17); iG.add(tooth(pos(.02 + k * .02, loY, zz), upD, sH * .14, sH * .34, MAT.tooth, true)); });
    [.44, .53, .62, .71, .80, .89].forEach(s2 => SIDES.forEach(z => { mG.add(tooth(pos(s2, upY, z * sW * .68), downD, sH * .18, sH * .34, MAT.tooth, true)); mG.add(tooth(pos(s2, loY, z * sW * .58), upD, sH * .17, sH * .30, MAT.tooth, true)); }));
  } else {
    for (let k = 0; k < 3; k++) SIDES.forEach(z => { const zz = z * sW * (.18 + k * .21); iG.add(tooth(pos(.02, upY, zz), downD, sH * .15, sH * .34, MAT.tooth, true)); iG.add(tooth(pos(.02, loY, zz), upD, sH * .15, sH * .32, MAT.tooth, true)); });
    SIDES.forEach(z => { cG.add(tooth(pos(.2, upY, z * sW * .66), downD, sH * .11, sH * .30)); });
    [.45, .54, .63, .72, .81, .9].forEach(s2 => SIDES.forEach(z => { mG.add(tooth(pos(s2, upY, z * sW * .68), downD, sH * .18, sH * .36, MAT.tooth, true)); mG.add(tooth(pos(s2, loY, z * sW * .58), upD, sH * .17, sH * .32, MAT.tooth, true)); }));
  }
  reg(iG, 'bone', c.ruminant ? 'Alt kesici dişler & Üst Dental Yastık (Pulvinus dentalis)' : 'Kesici dişler (Dentes incisivi)', c.ruminant ? 'Pulvinus dentalis et Dentes incisivi inferiores' : 'Dentes incisivi', c.ruminant ? 'Geviş getirenlerde üst kesici dişler yoktur; alt 8 kesici diş otları üstteki sert fibröz dental yastığa (pulvinus dentalis) sıkıştırarak koparır.' : 'Besini kesme, koparma ve yaş tayininde kullanılan ön kesici dişler.');
  if (!c.ruminant) reg(cG, 'bone', 'Kanin (Köpek) dişleri', 'Dentes canini', c.carn ? 'Avı kavramaya ve parçalamaya yarayan derin köklü konik dişler.' : 'Erkek atlarda diastema boşluğunda gelişen dizgin dişleri.');
  reg(mG, 'bone', 'Premolar ve Molar dişler', 'Dentes premolares et molares', c.carn ? 'Etçillerde üst P4 ve alt M1 karnasiyal (sektoryal) dişleri içeren yan diş dizisi.' : (c.ruminant ? 'Yarımay (selenodont) mine kıvrımlı, geviş getirme (ruminasyon) ile selülozu öğüten 24 adet yan azı dişi.' : 'Yüksek taçlı (hipsodont) ve mine kıvrımlı (lofodont) öğütücü yan diş bataryası.'));

  // Göz (Orbita çukuru içine doğal gömülü), beyin, dil ve çiğneme kasları
  SIDES.forEach(s => {
    const eg = eyeball(cH * .21, c.herb ? 0x452d14 : 0x6b4b1e);
    eg.position.copy(hp(cl * .75, cH * .22, s * cW * .85)); eg.rotation.y = s > 0 ? .52 : Math.PI - .52;
    reg(eg, 'organ', sd(s) + 'göz küresi', 'Bulbus oculi', 'Kemik orbita çukuru içinde yerleşmiş retina, tapetum lucidum, lens ve kornea içeren görme organı.');
    const on = tube([hp(cl * .56, cH * .08, s * cW * .12), hp(cl * .66, cH * .16, s * cW * .48), hp(cl * .75, cH * .22, s * cW * .78)], vr * .32, MAT.nerve, 6, 6);
    reg(on, 'nerve', sd(s) + 'optik sinir (CN II)', 'Nervus opticus (II)', 'Retinadaki görsel bilgiyi chiasma opticum üzerinden beyne taşıyan 2. kraniyal sinir.');
  });
  const br_ = brainGroup(cl * .42, cH * .72, cW * .8); br_.position.copy(hp(cl * .42, cH * .08)); br_.rotation.z = ha;
  reg(br_, 'nerve', 'Beyin (Encephalon)', 'Encephalon (Cerebrum, Cerebellum et Truncus encephali)', 'Serebral hemisferler, beyincik (serebellum) ve beyin sapından oluşan merkezi sinir sistemi.');
  const tg = ell(sl * .5, sH * .35, sW * .7, MAT.pink, 14); tg.position.copy(hp(cl + sl * .5, -sH * 1.15)); tg.rotation.z = ha;
  reg(tg, 'muscle', 'Dil (Lingua)', 'Lingua', c.ruminant ? 'Sığırda otları sarıp koparan, üzerinde torus linguae ve sert kornifiye papillalar bulunan çok güçlü kaslı organ.' : 'Kaslı organ; prehensiyon, tat alma, yutma ve termoregülasyonda görevlidir.');
  SIDES.forEach(s => {
    const ms = ell(cl * .15, cH * .62, cH * .24, MAT.muscle, 14); ms.position.copy(hp(cl * .26, -cH * .8, s * cW * 1.12)); ms.rotation.z = ha;
    reg(ms, 'muscle', sd(s) + 'masseter kası', 'Musculus masseter', 'Arcus zygomaticus’tan mandibulanın dış yüzüne uzanan güçlü çiğneme kası.');
    const tm = ell(cl * .26, cH * .5, cW * .3, MAT.muscle, 14); tm.position.copy(hp(cl * .42, cH * .55, s * cW * .85)); tm.rotation.z = ha;
    reg(tm, 'muscle', sd(s) + 'temporal kas', 'Musculus temporalis', 'Fossa temporalis’ten mandibulanın koronoid çıkıntısına uzanan çene kapatıcı kas.');
  });

  /* ======================= ÖN VE ARKA EKSTREMİTELER ======================= */
  const lz = rw * .62;
  const fz = [rw * .55, rw * .95, rw * .8, lz, lz, lz], hz = [rw * .55, rw * .8, rw * .85, lz, lz, lz];
  const chain = (def, zs, s) => def.pts.map((p, i) => V(p[0], p[1], s * zs[i]));
  const dist = (a, b) => a.distanceTo(b);
  const fwd = (a, b) => { const d = b.clone().sub(a).normalize(); return V(-d.y, d.x, 0).multiplyScalar(d.y < 0 ? 1 : -1).setZ(0); };
  function lerp3(a, b, t) { return a.clone().lerp(b, t); }

  function paw(ch, s, hind) {
    const wr = ch[3], fet = ch[4], toe = ch[5], nd = c.toes, txName = hind ? 'Metatarsal' : 'Metakarpal', pre = hind ? 'Arka ' : 'Ön ';
    const carp = new T.Group();
    for (let k = 0; k < 6; k++) { const q = ell(br * .8, br * .7, br * .8, MAT.bone, 10); q.position.set(wr.x + (k % 3 - 1) * br * .9, wr.y + (k < 3 ? br * .5 : -br * .7), wr.z + (k % 2 ? -1 : 1) * br * .6 * s * (nd > 1 ? 1.2 : .5)); carp.add(q); }
    reg(carp, 'bone', sd(s) + pre + (hind ? 'tarsal kemikler' : 'karpal kemikler'), hind ? 'Ossa tarsi' : 'Ossa carpi', 'Bilek/topuk eklemini oluşturan kısa kemikler; şok emilimi ve esnek hareket sağlar.');
    for (let k = 0; k < nd; k++) {
      const zk = (k - (nd - 1) / 2) * c.spread, a = wr.clone().add(V(0, 0, zk * .35)), b = fet.clone().add(V(0, 0, zk)), t = toe.clone().add(V(0, 0, zk * 1.15));
      const dr = t.clone().sub(b), r1 = br * c.phR;
      const tag = nd > 1 ? ' ' + (c.ruminant ? (k + 3) : (k + 2)) : ' III';
      B(a, b, br * c.mcR, sd(s) + pre + txName + tag, 'Os ' + txName.toLowerCase() + 'le' + tag, c.herb ? (c.ruminant ? 'Kaynaşmış 3. ve 4. metakarp/metatarsal top kemiği (Os metacarpale III+IV).' : 'Top kemiği ("cannon bone"): Atın tüm yükünü taşıyan 3. metakarp/metatarsal.') : 'Ayak tarağını oluşturan uzun kemik.', { k1: 1.3, k2: 1.55, r2: br * c.mcR * .82 });
      const p1 = b.clone().addScaledVector(dr, .46), p2 = b.clone().addScaledVector(dr, .76);
      B(b, p1, r1, sd(s) + 'Proksimal falanks (P1)' + tag, 'Phalanx proximalis', 'Parmağın ilk kemiği (bukağılık kemiği).', { k1: 1.45, k2: 1.25 });
      B(p1, p2, r1 * .88, sd(s) + 'Orta falanks (P2)' + tag, 'Phalanx media', 'Parmağın orta kemiği (taç kemiği).', { k1: 1.3, k2: 1.2 });
      B(p2, t, r1 * .72, sd(s) + 'Distal falanks (P3)' + tag, 'Phalanx distalis', c.herb ? 'Toynak kapsülü içindeki son parmak/tırnak kemiği.' : 'Pençeyi taşıyan son parmak kemiği.', { r2: r1 * .35, k1: 1.2, k2: .9 });
      [-1, 1].forEach(q => { const ss = ell(br * .35, br * .5, br * .3, MAT.bone, 8); ss.position.set(b.x - br * 1.1, b.y, b.z + q * br * .7); reg(ss, 'bone', 'Sesamoid kemik', 'Ossa sesamoidea', 'Fleksör tendonların eklem üzerinde kayarken sürtünmesini azaltan sesamoid kemikler.'); });
      if (c.claws) {
        const dd = dr.clone().normalize().multiplyScalar(.6).add(V(0, -.55, 0)).normalize(), cl_ = br * (c.id === 'cat' ? 2.8 : 3.4);
        const cw = new T.Mesh(new T.ConeGeometry(r1 * .55, cl_, 10), MAT.claw); cw.position.copy(t).addScaledVector(dd, cl_ * .4); cw.quaternion.setFromUnitVectors(UP, dd);
        reg(cw, 'skin', sd(s) + 'pençe (Unguicula)', 'Unguicula', 'Keratinden oluşan, distal falanksa tutunan pençe.');
      }
      if (c.hoof) {
        const dd = toe.clone().sub(fet).normalize();
        const hw = c.ruminant ? .026 : .052, hb2 = c.ruminant ? .034 : .068;
        const hf_ = new T.Mesh(new T.CylinderGeometry(hw, hb2, .085, 20), MAT.hoof);
        hf_.position.set(t.x + .005, t.y + .028, t.z);
        hf_.quaternion.setFromUnitVectors(UP, V(dd.x * .35 - .15, 1, 0).normalize());
        reg(hf_, 'skin', sd(s) + (c.ruminant ? (k === 0 ? 'medial' : 'lateral') + ' çift toynak (Ungula)' : 'toynak (Capsula ungulae)'), 'Capsula ungulae', c.ruminant ? 'Çift toynaklılarda (Artiodactyla) 3. ve 4. parmak uçlarını saran boynuzsu tırnak kapsülü.' : 'Distal falanksı kaplayan ve tüm vücut yükünü taşıyan boynuzsu toynak kapsülü.');
      }
    }
    if (c.splint) [-1, 1].forEach(q => B(wr.clone().add(V(0, 0, q * br * 1.4)), lerp3(wr, fet, .68).add(V(0, 0, q * br * 1.2)), br * .28, sd(s) + 'Splint kemiği (MC/MT II & IV)', 'Os metacarpale/metatarsale II et IV', 'Top kemiğin iki yanındaki rudimenter 2. ve 4. metakarp/metatarsal kemikler.', { k1: 1.4, r2: br * .12 }));
    if (!c.hoof) {
      const pad = ell(br * 2.3, br * 1.1, br * 2.5, MAT.pad, 12); pad.position.set(fet.x + br * .5, br * 1.0, fet.z); reg(pad, 'skin', sd(s) + 'pati yastığı', 'Torus metacarpalis / metatarsalis', 'Yağ ve kolajenle dolu kalın darbe emici taban yastığı.');
    }
  }

  SIDES.forEach(s => {
    const F = chain(c.fore, fz, s), H = chain(c.hind, hz, s), sc = dist(F[0], F[1]);
    /* ---- Ön bacak iskeleti ---- */
    const blade = scapulaMesh(F[0], F[1], sc, vr, s, MAT.bone);
    reg(blade, 'bone', sd(s) + 'kürek kemiği (Scapula)', 'Scapula', 'Omuz kuşağını oluşturan üçgen yassı kemik; gövdeye kemik eklemi yoktur, synsarcosis kaslarıyla asılıdır. Dış yüzünde spina scapulae bulunur.');
    B(F[1], F[2], br * 1.15, sd(s) + 'pazu kemiği (Humerus)', 'Humerus', 'Üst ön bacağın tek uzun kemiği; proksimalde skapula, distalde radius ve ulna ile eklemleşir.', { k1: 1.8, k2: 1.4, head: true, cond: true });
    const ul = F[2].clone().sub(F[3]).normalize(), olTop = F[2].clone().addScaledVector(ul, dist(F[2], F[3]) * .17).add(V(-dist(F[2], F[3]) * .06, 0, 0));
    B(F[2], F[3], br * .85, sd(s) + 'ön kol kemiği (Radius)', 'Radius', 'Ön kolun (antebrachium) kraniyalde yer alan ana yük taşıyan kemiği.', { k1: 1.5, k2: 1.6, cond: true });
    B(olTop, F[3].clone().add(V(-br * .5, 0, s * br * 1.1)), br * .55, sd(s) + 'dirsek kemiği (Ulna)', 'Ulna (Olecranon)', 'Dirsek çıkıntısını (tuber olecrani) oluşturan kemik; m. triceps brachii’nin tutunma yeridir.', { r2: br * .3, k1: 2.0, k2: 1.3 });
    paw(F, s, false);

    /* ---- Arka bacak iskeleti ---- */
    const pl = dist(H[0], H[1]);
    const il = iliumMesh(H[0].clone().lerp(H[1], -.05), H[1], pl, vr, s, MAT.bone);
    reg(il, 'bone', sd(s) + 'kalça kemiği (Os ilium)', 'Os ilium', 'Pelvisin en büyük, kanat şeklindeki kemiği; sakruma bağlanır ve gluteal kaslara yüzey sağlar.');
    const isc = V(H[1].x - pl * .6, H[1].y - pl * .12, s * vr * 2), pub = V(H[1].x + pl * .08, H[1].y - pl * .55, s * vr * 2);
    B(H[1], isc, br * .9, sd(s) + 'oturak kemiği (Os ischii)', 'Os ischii', 'Pelvisin kaudal kısmı; hamstring kaslarının tutunduğu tuber ischiadicum çıkıntısını taşır.', { k2: 2 });
    B(H[1], pub, br * .75, sd(s) + 'kasık kemiği (Os pubis)', 'Os pubis', 'Pelvisin kraniyo-ventral kısmı; orta hatta symphysis pelvina ile birleşir.', { k2: 1.2 });
    const acet = ell(br * 1.9, br * 1.9, br * 1.4, MAT.bone, 12); acet.position.copy(H[1]); reg(acet, 'bone', sd(s) + 'kalça eklem çukuru (Acetabulum)', 'Acetabulum', 'Femur başının oturduğu derin top-soket eklem yuvası.');
    B(H[1], H[2], br * 1.3, sd(s) + 'uyluk kemiği (Femur)', 'Femur', 'Vücudun en uzun ve güçlü kemiği; kalça ile diz arasında uzanır.', { k1: 1.9, k2: 1.55, head: true, cond: true });
    const tr_ = ell(br * 1.5, br * 1.2, br * 1.2, MAT.bone, 10); tr_.position.set(H[1].x - br * .5, H[1].y + br * 1.6, H[1].z + s * br * 1.2); reg(tr_, 'bone', sd(s) + 'büyük trokanter', 'Trochanter major', 'Femurun proksimo-lateral çıkıntısı; gluteal kasların tutunma yeri.');
    const pat = ell(br * 1.1, br * 1.5, br * .9, MAT.bone, 10); pat.position.set(H[2].x + br * 2.4, H[2].y + br * .5, H[2].z); reg(pat, 'bone', sd(s) + 'diz kapağı (Patella)', 'Patella', 'Quadriceps tendonu içinde gelişen en büyük sesamoid kemik.');
    B(H[2], H[3], br * 1.05, sd(s) + 'kaval kemiği (Tibia)', 'Tibia', 'Alt arka bacağın (crus) ana yük taşıyan kemiği.', { k1: 1.7, k2: 1.45, cond: true });
    B(H[2].clone().add(V(-br, 0, s * br * 1.3)), H[3].clone().add(V(0, 0, s * br * 1.2)), br * .38, sd(s) + 'kamış kemiği (Fibula)', 'Fibula', 'Tibia yanındaki ince kemik; kas tutunma yeri ve ayak bileği stabilitesi sağlar.', { k1: 1.5, k2: 1.6 });
    const hs = c.hockSpur;
    B(H[3].clone().add(V(0, -hs * .3, 0)), H[3].clone().add(V(-hs * .7, hs * 1.1, 0)), br * .75, sd(s) + 'topuk kemiği (Calcaneus)', 'Calcaneus (Tuber calcanei)', 'Aşil tendonunun (tendo calcaneus communis) tutunduğu çıkıntılı tarsal kemik.', { k1: 1.2, k2: 1.7 });
    paw(H, s, true);

    /* ---- Deri (bacak) ---- */
    [[F, c.fore.R, 'ön'], [H, c.hind.R, 'arka']].forEach(([ch, R, nm]) => {
      const cs = sampleCurve(ch.slice(0, 5).concat([ch[5]]), 26), rr = interpR(R.map(x => x * c.legR));
      const lg = new T.Mesh(loft(cs, u => { const r = rr(u); return [r, r * .92]; }, 16), SK);
      reg(lg, 'skin', sd(s) + nm + ' bacak derisi', 'Integumentum membri', 'Ekstremiteyi saran koruyucu deri katmanı.');
    });

    /* ---- Ön bacak kasları ---- */
    const Fn = fwd(F[1], F[2]).multiplyScalar(1), lat = s * (vr * 2.2);
    const off = (v, o) => v.clone().add(o);
    const hl = dist(F[1], F[2]), fl = dist(F[2], F[3]);
    M(off(F[0].clone().lerp(F[1], .1), V(0, 0, lat)).add(Fn.clone().multiplyScalar(sc * .1)), off(F[0].clone().lerp(F[1], .85), V(0, 0, lat)).add(Fn.clone().multiplyScalar(sc * .1)), sc * .12, sd(s) + 'supraspinatus', 'Musculus supraspinatus', 'Fossa supraspinata’dan humerus’a uzanan omuz ekstansörü ve stabilizatörü.', { rz: sc * .06 });
    M(off(F[0].clone().lerp(F[1], .1), V(0, 0, lat)).add(Fn.clone().multiplyScalar(-sc * .12)), off(F[0].clone().lerp(F[1], .85), V(0, 0, lat)).add(Fn.clone().multiplyScalar(-sc * .1)), sc * .13, sd(s) + 'infraspinatus', 'Musculus infraspinatus', 'Fossa infraspinata’dan humerus’a giden dış rotatör ve omuz stabilizatörü.', { rz: sc * .06 });
    M(off(F[0].clone().lerp(F[1], .5), V(0, 0, lat * 1.6)), off(F[1].clone().lerp(F[2], .38), V(0, 0, lat * 1.4)), sc * .1, sd(s) + 'deltoid', 'Musculus deltoideus', 'Omuzu fleksiyona getiren ve bacağı abduksiyona uğratan kas.', { rz: sc * .06 });
    M(off(F[0].clone().lerp(F[1], .25), V(0, 0, lat * .8)).add(Fn.clone().multiplyScalar(-sc * .22)), off(F[2], V(0, 0, lat * 1.1)).add(Fn.clone().multiplyScalar(-hl * .16)), hl * .2, sd(s) + 'triceps brachii', 'Musculus triceps brachii', 'Skapula ve humerustan olekranona uzanan, dirseği ekstansiyona getiren en büyük ön bacak kası.', { rz: hl * .17 });
    M(off(F[1], V(0, 0, lat * .7)).add(Fn.clone().multiplyScalar(hl * .13)), off(F[2], V(0, 0, lat * .6)).add(Fn.clone().multiplyScalar(hl * .1)), hl * .09, sd(s) + 'biceps brachii', 'Musculus biceps brachii', 'Dirseği fleksiyona, omuzu ekstansiyona getiren kas.', { rz: hl * .08 });
    M(off(F[2], V(0, 0, lat * .7)).add(Fn.clone().multiplyScalar(fl * .1)), off(F[3], V(0, 0, lat * .5)).add(Fn.clone().multiplyScalar(fl * .05)), fl * .075, sd(s) + 'ekstansör karpi radialis', 'Musculus extensor carpi radialis', 'Karpal eklemi uzatan ana ön kol kası.', { tf: .3 });
    M(off(F[2], V(0, 0, lat * .6)).add(Fn.clone().multiplyScalar(-fl * .1)), off(F[3], V(0, 0, lat * .5)).add(Fn.clone().multiplyScalar(-fl * .05)), fl * .085, sd(s) + 'fleksör karpi ve dijital fleksörler', 'Mm. flexores carpi et digitorum', 'Bileği ve parmakları fleksiyona getiren ön kol kasları.', { tf: .3 });
    [-1, 1].forEach(q => reg(tube([F[3].clone().add(V(q * br * .8, 0, s * br * 1.3)), F[4].clone().add(V(q * br * .8, 0, s * br))], br * .17, MAT.tendon, 5, 3), 'muscle', sd(s) + (q > 0 ? 'ekstansör' : 'fleksör') + ' tendonu', 'Tendo', 'Kas gücünü parmak kemiklerine ileten kollajen tendon.'));

    /* ---- Arka bacak kasları ---- */
    const Hn = fwd(H[1], H[2]), fm = dist(H[1], H[2]), tb = dist(H[2], H[3]), glat = s * (vr * 2.4);
    M(off(H[0].clone().lerp(V(H[0].x, H[0].y, 0), .5), V(0, vr * 1.8, s * vr * 2.5)), off(H[1], V(0, br * 1.5, glat * 1.4)), pl * .25, sd(s) + 'orta gluteal kas', 'Musculus gluteus medius', 'İlyum kanadından trochanter major’a uzanan en güçlü kalça ekstansörü.', { rz: pl * .17 });
    M(off(H[0], V(-pl * .1, 0, glat)).add(V(0, -pl * .05, 0)), off(H[2], V(0, 0, glat * 1.2)).add(Hn.clone().multiplyScalar(-br * 1.5)), fm * .2, sd(s) + 'biceps femoris', 'Musculus biceps femoris', 'Uyluğun kaudo-lateralindeki en geniş kas; kalçayı ekstansiyona, dizi fleksiyona getirir.', { rz: fm * .13 });
    M(off(H[1], V(-pl * .5, -pl * .15, glat * .5)), off(H[2].clone().lerp(H[3], .5), V(0, 0, glat * .6)).add(Hn.clone().multiplyScalar(-br * 1.3)), fm * .11, sd(s) + 'semitendinosus', 'Musculus semitendinosus', 'Tuber ischiadicum’dan tibiaya uzanan hamstring kası (İM enjeksiyon bölgesi).', { rz: fm * .08 });
    M(off(H[1], V(0, 0, glat * .8)).add(Hn.clone().multiplyScalar(br * 1.2)), off(H[2], V(0, 0, glat * .7)).add(Hn.clone().multiplyScalar(br * 1.8)), fm * .21, sd(s) + 'quadriceps femoris', 'Musculus quadriceps femoris', 'Dizi ekstansiyona getiren dört başlı güçlü uyluk kası; patella üzerinden tuberositas tibiae’ye bağlanır.', { rz: fm * .16 });
    M(off(H[2], V(0, 0, glat * .5)).add(Hn.clone().multiplyScalar(-br * 2.2)), off(H[3], V(0, 0, glat * .4)).add(Hn.clone().multiplyScalar(-br * 1.2)), tb * .12, sd(s) + 'gastrocnemius', 'Musculus gastrocnemius', 'Baldır kası; Aşil tendonuyla tuber calcanei’ye tutunarak tarsal eklemi ekstansiyona getirir.', { tf: .33 });
    M(off(H[2], V(0, 0, glat * .6)).add(Hn.clone().multiplyScalar(br * 1.6)), off(H[3], V(0, 0, glat * .5)).add(Hn.clone().multiplyScalar(br * 1.1)), tb * .08, sd(s) + 'tibialis cranialis', 'Musculus tibialis cranialis', 'Tarsal eklemi fleksiyona getiren kraniyal baldır kası.', { tf: .3 });
    reg(tube([H[3].clone().add(V(br, 0, s * br * 1.2)), H[4].clone().add(V(br, 0, s * br))], br * .17, MAT.tendon, 5, 3), 'muscle', sd(s) + 'ekstansör tendonu', 'Tendo', 'Arka parmak kemiklerine uzanan kollajen tendon.');

    /* ---- Gövde ve Boyun Kasları ---- */
    const uLo = fr[1] - .01, uHi = fr[4] + .01, lp = [];
    for (let i = 0; i <= 24; i++) { const u = lerp(uLo, uHi, i / 24), p = U(u); lp.push(V(p.x, p.y - vr * .3, s * (vr * 2.7))); }
    reg(tube(lp, vr * 2.7, MAT.muscle, 10, 3), 'muscle', sd(s) + 'longissimus dorsi', 'Musculus longissimus dorsi', 'Omurganın iki yanında pelvis ile boyun arasında uzanan ana epaksiyal sırt kası.');
    const uw = fr[4] - .02, wp = U(uw);
    M(V(wp.x, wp.y - vr, s * vr * 2.5), off(F[0].clone().lerp(F[1], .75), V(0, 0, lat * 1.9)), sc * .17, sd(s) + 'trapezius', 'Musculus trapezius', 'Omurgadan spina scapulae’ye uzanan üçgen kas.', { rz: sc * .05 });
    const ul_ = lerp(fr[3], fr[4], .62), lp0 = U(ul_);
    M(V(lp0.x - tSpan * .08, lp0.y - vr * 2, s * (rw * 1.05)), off(F[2], V(0, 0, lat * 1.6)), D0 * .27, sd(s) + 'latissimus dorsi', 'Musculus latissimus dorsi', 'Torakolumbal fasiyadan humerus medialine uzanan geniş sırt kası; ön bacağı geriye çeker.', { rz: D0 * .06, tf: .1 });
    M(V(ribEnds[0].x, ribEnds[0].y, s * rw * .15), off(F[1].clone().lerp(F[2], .45), V(0, 0, lat * .8)), D0 * .13, sd(s) + 'pektoral kaslar', 'Musculi pectorales', 'Sternumdan humerusa uzanan, ön bacağı gövdeye bağlayan göğüs kasları.', { rz: D0 * .1, tf: .1 });
    const sx = tx(.35);
    const ser = ell(tSpan * .25, D0 * .32, vr * .9, MAT.muscle, 16); ser.position.set(sx, yAtX(sx) - D0 * .52, s * (rw * 1.0 + vr * 1.1)); reg(ser, 'muscle', sd(s) + 'serratus ventralis', 'Musculus serratus ventralis', 'Kaburgalardan skapulaya uzanan yelpaze şeklinde kas; gövdeyi iki ön bacak arasında askıda tutar.');
    const lx = (sacX + T_caud.x) / 2, lw = widthAt(fr[2]);
    const ob = ell(Math.abs(T_caud.x - sacX) * .48, depthAt(fr[2]) * .48, vr * 1.1, MAT.muscle, 16); ob.position.set(lx, yAtX(lx) - depthAt(fr[2]) * .5, s * (lw + vr * 1.3)); reg(ob, 'muscle', sd(s) + 'dış oblik karın kası', 'Musculus obliquus externus abdominis', 'Karın yan duvarını oluşturan geniş kas tabakası.');
    const rp = []; for (let i = 0; i <= 8; i++) { const x = lerp(lastE.x, sacX + .04, i / 8); rp.push(V(x, yAtX(x) - depthAt(fr[2]) * 1.0 - vr, s * rw * .22)); }
    reg(tube(rp, vr * 1.6, MAT.muscle, 8, 3), 'muscle', sd(s) + 'rektus abdominis', 'Musculus rectus abdominis', 'Karın tabanında linea alba boyunca uzanan düz karın kası.');
    M(V(T_cran.x, T_cran.y + vr, s * vr * 2.6), hp(cl * .08, cH * .3, s * cW * .5), c.neckR * .33, sd(s) + 'splenius kası', 'Musculus splenius', 'Boynun dorso-lateralinde başı ve boynu kaldıran kas.', { rz: c.neckR * .22, tf: .12 });
    M(off(F[1], V(0, c.neckR * .2, lat)), hp(cl * .05, -cH * .35, s * cW * 1.1), c.neckR * .26, sd(s) + 'brakiosefalik kas', 'Musculus brachiocephalicus', 'Ön bacağı öne çeken ve başı yana eğen boyun-omuz kası.', { rz: c.neckR * .15, tf: .1 });
    M(V(ribEnds[0].x + vr * 4, ribEnds[0].y + vr, s * vr * 3), hp(cl * .05, -cH * .6, s * cW * .8), c.neckR * .16, sd(s) + 'sternosefalik kas', 'Musculus sternocephalicus', 'Manubrium sterni’den kafatasına uzanan ventral boyun kası.', { tf: .15 });
  });
  const nlp = []; for (let i = 0; i <= 10; i++) { const u = lerp(fr[4] - .12, 1, i / 10), p = U(u), n = nrm(u); nlp.push(p.clone().add(n.multiplyScalar(vr * (u < fr[4] ? 7 : 3)))); }
  reg(tube(nlp, vr * .6, MAT.tendon, 6, 5), 'muscle', 'Nukal ligament (Lig. nuchae)', 'Ligamentum nuchae', 'Boyun ve başın ağırlığını elastik olarak taşıyan ense bağı.');
  const tp = []; for (let i = 0; i <= 12; i++) { const u = lerp(0, fr[1], i / 12), p = U(u); tp.push(p.clone().add(V(0, vr * .1, 0))); }
  reg(tube(tp, vr * 1.1, MAT.muscle, 8, 3), 'muscle', 'Kuyruk kasları', 'Musculi caudae', 'Kuyruğu hareket ettiren kas demetleri.');

  /* ======================= İÇ ORGANLAR (GERÇEK TOPOGRAFİK DÜZEN: T1 -> T13 -> L1..L7 -> PELVİS) ======================= */
  // 1. Kalp (Cor): Göğüs kafesinin ön-alt orta bölümünde (3–6. kaburgalar arası, f = 0.36)
  const hh = D0 * .27, hx = tx(.36), hy = midY(.36, .66);
  const heart = heartMesh(hh);
  heart.position.set(hx, hy, 0);
  reg(heart, 'organ', 'Kalp (Cor)', 'Cor', 'Göğüs boşluğunda 3–6. kaburgalar arasında yer alan dört odacıklı (2 atriyum + 2 ventrikül) kas pompası.');
  Anat.anim.push({ obj: heart, type: 'heart' });

  // 2. Akciğerler (Pulmo): Göğüs kafesi içinde kalbi saran kraniyal, orta ve kaudal loblar (f = 0.48)
  SIDES.forEach(s => {
    const lg = lungMesh(tSpan, D0, rw, s, MAT.lung);
    lg.position.set(tx(.48), midY(.48, .48), s * rw * .44);
    reg(lg, 'organ', sd(s) + 'akciğer (Pulmo)', s > 0 ? 'Pulmo sinister' : 'Pulmo dexter', 'Kaburga kafesi içinde yer alan, kraniyal, orta ve kaudal loblardan oluşan, lobüler parankimli solunum organı.');
    Anat.anim.push({ obj: lg, type: 'lung' });
  });

  // 3. Soluk borusu (Trachea) & Yemek borusu (Oesophagus): Boyundan (u=1..fr[4]) göğüs girişine (T1) ve mideye
  const tr0 = []; for (let i = 0; i <= 12; i++) { const u = lerp(1, fr[4], i / 12), p = U(u), n = nrm(u); tr0.push(p.clone().add(n.multiplyScalar(-c.neckR * .48))); }
  const brp = V(tx(.28), midY(.28, .38), 0), trp = tr0.concat([V(lerp(tr0[12].x, brp.x, .5), lerp(tr0[12].y, brp.y, .55), 0), brp]);
  reg(tube(trp, c.neckR * .125, MAT.trachea, 10, 5), 'organ', 'Soluk borusu (Trachea)', 'Trachea', 'Boyundan göğüs boşluğuna (kalp tabanındaki bifurcatio tracheae’ye) uzanan kıkırdak halkalı solunum borusu.');
  SIDES.forEach(s => reg(tube([brp, V(brp.x - tSpan * .05, brp.y - D0 * .08, s * rw * .2), V(brp.x - tSpan * .14, brp.y - D0 * .16, s * rw * .48)], c.neckR * .06, MAT.trachea, 8, 4), 'organ', sd(s) + 'ana bronş', 'Bronchus principalis', 'Trakeadan sağ ve sol akciğer hilusuna ayrılan ana bronş dalları.'));

  // 4. Diyafram (Diaphragma): Göğüs kafesinin arka sınırında (f = 0.92), göğüs ile karın boşluğunu ayırır
  const diaf = diaphragmMesh(tSpan * .025, D0 * .98, rw * .92, MAT.muscle);
  diaf.position.set(tx(.92), midY(.92, .52), 0);
  reg(diaf, 'muscle', 'Diyafram (Diaphragma)', 'Diaphragma', 'Göğüs boşluğu (kalp/akciğerler) ile karın boşluğunu (karaciğer/mide) birbirinden ayıran kubbe şekilli ana solunum kası.');

  // 5. Karaciğer (Hepar) & Safra Kesesi: Diyaframın hemen arkasında (f = 1.02, intratorasik kraniyal abdomen)
  [[0, .05, .28, -1], [-.03, -.12, .22, 1], [-.015, .0, .32, -1]].forEach(([dx, yy, zz, ss], k) => {
    const lv = ell(tSpan * .09, D0 * .29, rw * .40, MAT.liver, 18);
    noisify(lv.geometry, .035, 2, k * 3);
    lv.position.set(tx(1.02) + dx * tSpan, midY(1.02, .54) + yy * D0, ss * rw * zz);
    reg(lv, 'organ', 'Karaciğer lobu ' + (k + 1), 'Hepar', 'Diyaframın hemen kaudal yüzüne yaslanmış en büyük metabolik bez; safra üretir, portal kanı süzer ve glikojen depolar.');
  });
  if (!c.herb || c.ruminant) {
    const gb = ell(D0 * .045, D0 * .065, D0 * .045, new T.MeshPhysicalMaterial({ color: 0x226b3a, roughness: .25, clearcoat: .8 }), 12);
    gb.position.set(tx(1.04), midY(1.04, .72), -rw * .16);
    reg(gb, 'organ', 'Safra kesesi (Vesica fellea)', 'Vesica fellea', 'Karaciğerin ürettiği safrayı depolayan ve duodenuma akıtan armut biçimli kese (atlarda bulunmaz).');
  }

  // 6. Mide (Monogastrik J-Mide veya Sığırda 4 Bölmeli Ruminant Mide Kompleksi) & Yemek Borusu
  const stx = tx(1.16), sty = midY(1.16, .58);
  const so = tr0.map(p => p.clone().add(V(0, c.neckR * .09, c.neckR * .08)));
  reg(tube(so.concat([V(tx(.45), midY(.45, .24), c.neckR * .06), V(tx(.92), midY(.92, .32), rw * .08), V(stx + tSpan * .04, sty + D0 * .10, rw * .16)]), c.neckR * .09, MAT.pink, 8, 5), 'organ', 'Yemek borusu (Oesophagus)', 'Oesophagus', 'Farinksten başlayıp boyun ve mediastinumdan geçerek diyaframın hiatus oesophageus açıklığından mide kardiyasına ulaşan kaslı boru.');

  if (c.ruminant) {
    // SIĞIR (BOS TAURUS): 4 Bölmeli Poligastrik Mide (Rumen, Retikulum, Omasum, Abomasum)
    const rum = ell(tSpan * .28, D0 * .42, rw * .52, MAT.rumen, 22);
    noisify(rum.geometry, .03, 2.5, 5);
    rum.position.set(tx(1.34), midY(1.34, .56), rw * .26);
    reg(rum, 'organ', 'İşkembe (Rumen – Sol Karın Boşluğu)', 'Rumen (Saccus dorsalis et ventralis)', 'Diyaframdan pelvise kadar sol karın boşluğunun tamamını dolduran (~120–160 L) dev mikrobiyal selüloz fermantasyon odası; sol açlık çukurundan (fossa paralumbalis sinistra) muayene edilir.');

    const ret = ell(tSpan * .09, D0 * .22, rw * .32, MAT.rumen, 16);
    ret.position.set(tx(1.03), midY(1.03, .72), rw * .14);
    reg(ret, 'organ', 'Börkenek (Reticulum – Bal Peteği Mide)', 'Reticulum', 'Ksifoid kıkırdak üzerinde diyafram ve kalp komşuluğunda yer alan en kraniyal ön mide; yutulan tel/çivi batmalarında (RPT – Travmatik Retiküloperitonitis) perikardı etkiler.');

    const oma = ell(tSpan * .11, D0 * .24, rw * .28, MAT.stomach, 16);
    oma.position.set(tx(1.16), midY(1.16, .60), -rw * .26);
    reg(oma, 'organ', 'Kırkbayır (Omasum – Yaprak Mide)', 'Omasum', 'Sağ 7–11. kaburgalar hizasında yer alan, içindeki ~100 yaprak (laminae omasi) ile su ve uçucu yağ asitlerini emen küresel üçüncü mide.');

    const abo = stomachMesh(tSpan * .14, D0 * .20, rw * .26, MAT.stomach);
    abo.position.set(tx(1.26), midY(1.26, .82), -rw * .22);
    reg(abo, 'organ', 'Şirden (Abomasum – Gerçek Bezsel Mide)', 'Abomasum', 'Karın tabanında sağda yer alan, HCl ve pepsin salgılayan gerçek bezsel dördüncü mide (Süt ineklerinde Sağ/Sol Abomasum Deplasmanı – LDA/RDA organı).');
  } else {
    const stomach = stomachMesh(c.herb ? tSpan * .10 : tSpan * .13, D0 * .25, rw * .34, MAT.stomach);
    stomach.position.set(stx, sty, rw * .24);
    reg(stomach, 'organ', 'Mide (Ventriculus / Gaster)', 'Ventriculus', c.carn ? 'Diyafram ve karaciğerin hemen gerisinde sol kraniyal abdomende yer alan J-biçimli genişleyebilir mide.' : 'Atın nispeten küçük (~10–15 L) kapasiteli, kardiyası güçlü sfinkterli J-biçimli midesi.');
  }

  // 7. Dalak (Splen) & Pankreas (Pancreas)
  const sp = ell(tSpan * .035, D0 * .29, rw * .09, MAT.spleen, 14);
  sp.position.set(stx - tSpan * .05, sty + D0 * .04, rw * .56); sp.rotation.z = -.28;
  reg(sp, 'organ', 'Dalak (Splen / Lien)', 'Splen (Lien)', 'Sol karın duvarında mide büyük kurvatürüne (veya sığırda rumen dorsal kesesine) komşu lenforetiküler ve eritrosit depolayıcı organ.');

  const panc = ell(tSpan * .08, D0 * .05, rw * .18, MAT.pancreas, 14);
  panc.position.set(stx - tSpan * .06, sty - D0 * .08, -rw * .16);
  reg(panc, 'organ', 'Pankreas (Pancreas)', 'Pancreas', 'Mide piloru ve duodenum kıvrımı komşuluğunda yer alan, sindirim enzimleri ile insülin/glukagon salgılayan hem ekzokrin hem endokrin bez.');

  // 8. İnce Bağırsak (Duodenum, Jejunum, İleum) & Kalın Bağırsak (Çekum, Kolon, Rektum)
  // Karın boşluğu: xa (midenin arkası, tx(1.22)) ile xb (pelvis girişi, sacX + 0.04) arası
  const xa = tx(1.22), xb = sacX + tSpan * .08;
  const xc = (xa + xb) / 2, ax = Math.abs(xa - xb) * .42, yc = yAtX(xc) - D0 * .62, ay = D0 * .16, az = rw * (c.ruminant ? .36 : .48);
  const ip = [];
  for (let i = 0; i < 140; i++) {
    const t = i / 139;
    const ph = t * Math.PI * 2 * 5.0;
    ip.push(V(
      lerp(xa, xb, t) + ax * .26 * Math.sin(ph),
      yc + ay * (.85 * Math.cos(ph) + .2 * Math.sin(t * Math.PI * 3)),
      (c.ruminant ? -rw * .22 : 0) + az * .75 * Math.sin(t * Math.PI * 2 * 2.5 + .5)
    ));
  }
  reg(tube(ip, D0 * (c.herb ? .028 : .038), MAT.gut, 8, 3), 'organ', 'İnce bağırsak kıvrımları (Duodenum, Jejunum & İleum)', 'Intestinum tenue', 'Mide pilorundan başlayıp karın boşluğunun orta-alt bölümünde mezenterle asılı duran, enzimatik sindirim ve emilimin gerçekleştiği kıvrımlı bağırsak.');

  if (c.herb) {
    const cs = []; for (let i = 0; i <= 40; i++) { const t = i / 40; cs.push(V(xc + ax * .92 * Math.cos(t * Math.PI * 1.9 + .3), yc - D0 * .08 + ay * .75 * Math.sin(t * Math.PI * 4), (c.ruminant ? -rw * .28 : (t < .5 ? 1 : -1) * rw * .42) * (.6 + .4 * Math.sin(t * Math.PI * 2)))); }
    reg(tube(cs, D0 * (c.ruminant ? .065 : .11), MAT.gut2, 12, 2), 'organ', c.ruminant ? 'Spiral kolon (Ansa spiralis coli)' : 'Büyük kolon (Colon ascendens & Pelvik fleksür)', 'Colon ascendens', c.ruminant ? 'Sığır ve koyunda sağ mezenter yaprağı içinde disk şeklinde merkeze doğru kıvrılan karakteristik spiral kolon.' : 'Atın büyük (~3–4 m, 80 L) çift at nalı biçimli fermantasyon kolonu.');
    const ce = ell(tSpan * .13, D0 * .09, D0 * .10, MAT.gut2, 16); ce.position.set(xc, yc - D0 * .22, -rw * .42); ce.rotation.z = -.35; reg(ce, 'organ', 'Çekum (Kör bağırsak)', 'Caecum', c.ruminant ? 'Sağ kaudal karın boşluğunda yer alan silindirik kör bağırsak.' : 'Atta sağ açlık çukurundan (fossa paralumbalis dextra) karın tabanına uzanan ~30 L kapasiteli dev selüloz fermantasyon kesesi.');
  } else {
    const col = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = lerp(xa, sacX, t); col.push(V(x, yAtX(x) - D0 * .36, -rw * .24 * (1 - t * .7))); }
    reg(tube(col, D0 * .052, MAT.gut2, 8, 4), 'organ', 'Kalın bağırsak (Kolon)', 'Colon (Ascendens, transversum et descendens)', 'İleosekal valften rektuma uzanan, su ve elektrolit emilimini tamamlayan kalın bağırsak.');
  }
  const sacEnd = vs.s[0].p; // Kaudal sakrum ucu
  const rect = [V(sacX, yAtX(sacX) - vr * 4.8, 0), V(lerp(sacX, sacEnd.x, .55), lerp(yAtX(sacX), sacEnd.y, .55) - vr * 4.5, 0), V(sacEnd.x - vr * 2.5, sacEnd.y - vr * 4.2, 0)];
  reg(tube(rect, D0 * .045, MAT.gut2, 8, 4), 'organ', 'Rektum (Düz bağırsak)', 'Rectum', 'Pelvik kanal içinde sakrumun hemen altında uzanan son bağırsak bölümü.');

  // 9. Böbrekler (Ren – L1..L3 sublumbal bölgede), Üreterler ve Mesane
  const lKidneyVert = vs.l[Math.max(0, vs.l.length - 2)]; // L2 omuru (kraniyal lomber)
  SIDES.forEach(s => {
    const x = lKidneyVert.p.x + (s > 0 ? -D0 * .08 : D0 * .04), ky = lKidneyVert.p.y - vr * 4.2 - D0 * .06;
    const kd = kidneyMesh(D0 * .12, D0 * .07, D0 * .075, s, MAT.kidney);
    kd.position.set(x, ky, s * rw * .34);
    reg(kd, 'organ', sd(s) + 'böbrek (Ren)', s > 0 ? 'Ren sinister' : 'Ren dexter', 'İlk lomber omurların (L1–L3) altında retroperitoneal yerleşimli fasulye biçimli filtrasyon organı; sağ böbrek karaciğerin kaudat lobuna komşudur.');
    reg(tube([V(kd.position.x, ky - D0 * .03, s * rw * .28), V(lerp(x, sacX, .6), lerp(ky, yAtX(sacX) - D0 * .52, .6), s * rw * .16), V(sacX + tSpan * .02, yAtX(sacX) - D0 * .62, 0)], D0 * .01, MAT.pink, 6, 6), 'organ', sd(s) + 'üreter', 'Ureter', 'Böbrek pelvisinden idrar kesesine (mesane) idrar taşıyan retroperitoneal kanal.');
  });
  const bd = ell(D0 * .10, D0 * .11, D0 * .095, new T.MeshPhysicalMaterial({ color: 0xf0dc86, roughness: .28, clearcoat: .65, transparent: true, opacity: .82 }), 14);
  bd.position.set(sacX + tSpan * .04, yAtX(sacX) - D0 * .66, 0);
  reg(bd, 'organ', 'İdrar kesesi (Mesane)', 'Vesica urinaria', 'Kaudal abdomende pelvik girişin önünde yer alan kaslı idrar rezervuarı.');

  /* ======================= DAMAR VE SİNİR SİSTEMİ ======================= */
  const pathLow = (u0, u1, dropFn, zOff, n = 18) => {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n, u = lerp(u0, u1, f), p = U(u), nn = nrm(u);
      const d = typeof dropFn === 'function' ? dropFn(f) : dropFn;
      a.push(p.clone().add(nn.multiplyScalar(-d)).setZ(zOff));
    }
    return a;
  };
  const aortaR = vr * 1.05;
  const arch0 = [V(hx + hh * .08, hy + hh * .85, 0), V(hx + hh * .25, hy + hh * 1.45, -hh * .08), V(hx - hh * .45, lerp(hy, yAtX(hx), .68), -hh * .08)];
  const dAorta = pathLow(uAtX(hx - hh * .6), fr[1], vr * 2.8 + aortaR, -vr * .5, 22);
  reg(tube(arch0.concat(dAorta), aortaR, MAT.artery, 10, 4), 'vessel', 'Aort (Arcus aortae, Aorta thoracica et abdominalis)', 'Aorta', 'Sol ventrikülden çıkıp arkus yaptıktan sonra omurganın ventralinde pelvise kadar uzanan ana sistemik atardamar.');
  // Kaudal arter: Kuyruk boyunca omurga hemen altında incelerek seyreder (havada düz sopa gibi durmaz)
  reg(tube(pathLow(fr[1], 0.03, f => lerp(vr * 2.4, vr * .45, f), 0, 12), vr * .40, MAT.artery, 6, 4), 'vessel', 'Mediyan kaudal arter', 'Arteria caudalis mediana', 'Aortun sakrum sonrasında kuyruk omurlarının ventral yüzü boyunca devam eden dalı.');

  const ct = pathLow(fr[4], 1, c.neckR * .42, 0, 14);
  SIDES.forEach(s => {
    const cp = ct.map(p => p.clone().add(V(0, 0, s * c.neckR * .2)));
    reg(tube([V(hx + hh * .2, hy + hh * 1.25, s * hh * .1)].concat(cp).concat([hp(cl * .42, -cH * .1, s * cW * .42)]), vr * .52, MAT.artery, 8, 4), 'vessel', sd(s) + 'ortak karotis arteri', 'Arteria carotis communis', 'Boyunda trakeanın iki yanında başa ve beyne oksijenli kan taşıyan ana atardamar.');
    const jg = pathLow(1, fr[4], c.neckR * .18, 0, 14).map(p => p.clone().add(V(0, 0, s * c.neckR * .72)));
    reg(tube(jg.concat([V(hx + hh * .1, hy + hh * .6, s * hh * .38)]), vr * .75, MAT.vein, 8, 4), 'vessel', sd(s) + 'eksternal juguler ven', 'Vena jugularis externa', 'Boyunda sulcus jugularis içinde yüzeyel seyreden ana toplardamar (veteriner klinikte kan alma ve IV kateter damarı).');
    const F = chain(c.fore, fz, s), H = chain(c.hind, hz, s);
    reg(tube([V(tx(.15), midY(.15, .65), s * rw * .28), F[1].clone().add(V(0, 0, -s * br * .9)), F[2].clone().add(V(-br, 0, -s * br * .9)), F[3].clone().add(V(0, 0, -s * br * .9)), F[4].clone().add(V(0, 0, -s * br * .9))], vr * .48, MAT.artery, 6, 6), 'vessel', sd(s) + 'aksiller ve brakiyal arter', 'Arteria axillaris / brachialis', 'Ön ekstremiteyi besleyen ana atardamar hattı.');
    reg(tube([V(tx(.15), midY(.15, .65) - vr, s * rw * .34), F[1].clone().add(V(0, 0, s * br * 1.3)), F[2].clone().add(V(-br, 0, s * br * 1.3)), F[3].clone().add(V(0, 0, s * br * 1.3)), F[4].clone().add(V(0, 0, s * br * 1.3))], vr * .52, MAT.vein, 6, 6), 'vessel', sd(s) + 'sefalik ven (Vena cephalica)', 'Vena cephalica', 'Ön kolun kraniyal yüzünde seyreden yüzeyel toplardamar.');
    reg(tube([V(sacX, yAtX(sacX) - vr * 4.5, s * vr), H[1].clone().add(V(0, 0, -s * br)), H[2].clone().add(V(-br, 0, -s * br)), H[3].clone().add(V(0, 0, -s * br)), H[4].clone().add(V(0, 0, -s * br))], vr * .58, MAT.artery, 6, 6), 'vessel', sd(s) + 'femoral arter', 'Arteria femoralis', 'Aorttan ayrılıp arka ekstremiteyi besleyen ana atardamar.');
    reg(tube([V(sacX, yAtX(sacX) - vr * 5.0, s * vr * 2), H[1].clone().add(V(0, 0, s * br * 1.4)), H[2].clone().add(V(-br, 0, s * br * 1.4)), H[3].clone().add(V(0, 0, s * br * 1.4)), H[4].clone().add(V(0, 0, s * br * 1.4))], vr * .62, MAT.vein, 6, 6), 'vessel', sd(s) + 'femoral ve safen ven', 'Vena femoralis / saphena', 'Arka ekstremiteden kan dönüşünü sağlayan toplardamar.');

    /* Sinirler: Brakiyal pleksus C6–T1 (vs.c[0] = C7, boyun tabanı!) seviyesinden çıkar */
    const cp0 = arch(vs.c[0]).setZ(0);
    [-1, 0, 1].forEach(k => reg(tube([cp0, V(lerp(cp0.x, F[1].x, .55), lerp(cp0.y, F[1].y, .55), s * rw * .75), F[1].clone().add(V(-br, 0, s * (br * 1.2 + k * br * .65))), F[2].clone().add(V(-br * 1.4, 0, s * (br * 1.2 + k * br * .65))), F[3].clone().add(V(0, 0, s * (br * 1.1 + k * br * .45))), F[4].clone().add(V(0, 0, s * (br * 1.1 + k * br * .45)))], vr * .22, MAT.nerve, 5, 6), 'nerve', sd(s) + (k < 0 ? 'ulnar' : k ? 'radial' : 'median') + ' sinir (Brakiyal Pleksus)', 'Nervus ' + (k < 0 ? 'ulnaris' : k ? 'radialis' : 'medianus'), 'Boyun tabanındaki brakiyal pleksustan (C6–T2) çıkıp ön bacağı innerve eden ana periferik sinirler.'));
    const sc0 = arch(vs.s[1]).setZ(0);
    reg(tube([sc0, V(sc0.x - br, lerp(sc0.y, H[1].y, .5), s * rw * .5), H[1].clone().add(V(-br * 2.2, 0, s * br * 1.4)), H[2].clone().add(V(-br * 2.2, 0, s * br * 1.4)), H[3].clone().add(V(-br * 1.2, 0, s * br * 1.2)), H[4].clone().add(V(0, 0, s * br))], vr * .38, MAT.nerve, 6, 6), 'nerve', sd(s) + 'siyatik sinir (N. ischiadicus)', 'Nervus ischiadicus', 'Lumbosakral pleksustan çıkıp arka bacağı innerve eden vücudun en kalın siniri.');
    const vg = pathLow(1, fr[4], c.neckR * .42, s * c.neckR * .28, 12);
    reg(tube([hp(cl * .1, -cH * .5, s * cW * .3)].concat(vg).concat([V(hx, hy + hh * .6, s * hh * .45)]), vr * .22, MAT.nerve, 5, 4), 'nerve', sd(s) + 'vagus siniri (CN X)', 'Nervus vagus (X)', 'Boyunda karotis arteriyle birlikte seyredip kalp, akciğer ve sindirim sistemini kontrol eden parasempatik sinir.');
  });

  // Kaudal vena kava: Pelvisten (sacX) karaciğere (tx(1.02)) ve diyaframdan geçerek sağ atriyuma (hx)
  const vcPts = [
    V(hx, hy - hh * .35, -hh * .12),
    V(tx(.95), midY(.95, .62), -rw * .12),
    V(tx(1.15), yAtX(tx(1.15)) - vr * 4.5, -vr * 1.4),
    V(sacX, yAtX(sacX) - vr * 5.2, -vr * 1.4)
  ];
  reg(tube(vcPts, vr * 1.05, MAT.vein, 8, 6), 'vessel', 'Kaudal vena kava', 'Vena cava caudalis', 'Karın ve pelvis organlarından gelen kanı karaciğer ve diyafram üzerinden sağ atriyuma taşıyan en büyük toplardamar.');

  const cordPts = []; ['cd', 's', 'l', 't', 'c'].forEach(k => vs[k].forEach((v, i) => { if (k === 'cd' && i < vs.cd.length - 3) return; cordPts.push(arch(v).setZ(0)); }));
  cordPts.push(hp(cl * -.02, -cH * .1)); cordPts.reverse();
  reg(tube(cordPts, vr * .54, MAT.nerve, 8, 3), 'nerve', 'Omurilik (Medulla spinalis)', 'Medulla spinalis', 'Beyin sapından omurga kanalı içinde lumbosakral bölgeye uzanan merkezi sinir kordonu.');
  Anat.skullCenter = hp(cl * .5, 0);

  /* ======================= DERİ SİLÜETİ (INTEGUMENTUM) ======================= */
  const us = []; for (let i = 0; i < 30; i++) us.push(lerp(fr[1] - .03, fr[4] + .03, i / 29));
  const tc = us.map(u => { const p = U(u), D = depthAt(u), top = p.y + vr * 2.8, bot = p.y - D - vr * 1.8; return { c: V(p.x, (top + bot) / 2, 0), ry: (top - bot) / 2, rz: widthAt(u) + vr * 2.4 }; });
  const tors = new T.Mesh(loft(tc.map(q => q.c), (u, i) => [tc[i].ry, tc[i].rz], 28), SK);
  reg(tors, 'skin', 'Gövde derisi', 'Integumentum commune', 'Epidermis, dermis ve subkutis katmanlarından oluşan koruyucu dış örtü.');
  const nc = []; for (let i = 0; i < 20; i++) { const p = U(lerp(fr[4] - .04, 1, i / 19)); nc.push(V(p.x, p.y - c.neckR * .28, 0)); }
  reg(new T.Mesh(loft(nc, u => [c.neckR * lerp(1.18, .62, u), c.neckR * lerp(.95, .52, u)], 22), SK), 'skin', 'Boyun derisi', 'Integumentum colli', 'Boyunu saran deri.');
  const tcn = []; for (let i = 0; i < 22; i++) tcn.push(U(lerp(0, fr[1] + .02, i / 21)));
  reg(new T.Mesh(loft(tcn, u => [c.tailR * (.12 + .88 * Math.pow(u, .8)), c.tailR * (.12 + .88 * Math.pow(u, .8))], 14), SK), 'skin', 'Kuyruk derisi', 'Integumentum caudae', 'Kuyruğu saran deri.');
  // Tek parça organik baş + burun derisi (silindir ve siyah plastik burun topu yok!)
  const hs = new T.Group();
  const hSkinPts = sampleCurve([
    hp(-cl * .08, -cH * .05), hp(cl * .25, cH * .12), hp(cl * .55, cH * .14),
    hp(cl * .80, -cH * .06), hp(cl + sl * .35, -sH * .32), hp(cl + sl * .85, -sH * .48), hp(cl + sl * 1.08, -sH * .50)
  ], 24);
  const hRy = interpR([cH * .55, cH * 1.15, cH * 1.18, cH * .95, sH * 1.24, sH * 1.05, sH * .52]);
  const hRz = interpR([cW * .58, cW * 1.18, cW * 1.24, cW * 1.05, sW * 1.26, sW * 1.08, sW * .56]);
  hs.add(new T.Mesh(loft(hSkinPts, u => [hRy(u), hRz(u)], 24), SK));
  SIDES.forEach(s => {
    const earPts = sampleCurve([
      hp(cl * .10, cH * .88, s * cW * .72),
      hp(cl * .08, cH * .95 + c.earH * .48, s * cW * .88),
      hp(cl * .14, cH * .95 + c.earH * .92, s * cW * .80)
    ], 10);
    hs.add(new T.Mesh(loft(earPts, u => [c.earH * .18 * (1 - .75 * u), c.earH * .07 * (1 - .7 * u)], 10), SK));
  });
  reg(hs, 'skin', 'Baş derisi ve kulak kepçeleri', 'Integumentum capitis et Auricula', 'Başı, kulakları ve burun aynasını saran deri.');
  if (c.mane) {
    const mg = new T.Group();
    for (let i = 0; i < 16; i++) { const u = lerp(fr[4] - .02, 1, i / 15), p = U(u), n = nrm(u); const m = ell(.012, .09, .06, hairMat, 8); m.position.copy(p.clone().add(n.multiplyScalar(c.neckR * 1.05))); m.rotation.z = -.4 + (i / 15) * .3; mg.add(m); }
    reg(mg, 'skin', 'Yele (Juba)', 'Juba', 'Boyun üstündeki yele kılları.');
    const tail = tube([U(.06), V(-1.12, 1.4, 0), V(-1.3, 1.0, 0), V(-1.4, .55, 0), V(-1.42, .3, 0)], .05, hairMat, 10, 8);
    reg(tail, 'skin', 'Kuyruk kılları', 'Cirrus caudae', 'Kuyruk ucundaki uzun kıllar.');
  }
  Anat.meta = { ground: 0 };
}
