/* ==========================================================================
   bird.js – Altın Kartal (Aquila chrysaetos) anatomi üreticisi
   ========================================================================== */
const BIRD = {
  id: 'eagle', name: 'Kartal', latin: 'Aquila chrysaetos', skinOpacity: .18,
  facts: [
    'Omur formülü: C13–14 (heterosöl esnek S-boyun), T6 (kaynaşık Notarium), Sinsakrum (14+ omur), Cd6 + Pigostil',
    'Pnömatik iskelet: Humerus ve vertebra içi hava keseleriyle (sacci pneumatici) bağlantılı olup korteksi yüksek mukavemetlidir',
    'Furkula (çatal kemik / kaynaşık klavikulalar) ve güçlü Korakoid kemik kanat çırpışında elastik yay ve destek sütunu oluşturur',
    'Sternum karinası (Carina sterni / Keel), vücut ağırlığının %20\'sini aşan m. pectoralis ve m. supracoracoideus uçuş kaslarını taşır',
    'Çift odalı mide (Proventriculus + Ventriculus/Taşlık) ve tek yönlü parabronşiyal hava akışlı sabit akciğer + 9 hava kesesi sistemi vardır'
  ],
  view: { d: 2.8, t: [0, .5, 0] }
};

let _featherGeo = null;
function featherGroup() { return new T.Group(); }
function addFeather(group, root, dir, len, mat, roll = 0) {
  if (!_featherGeo) {
    const w = .15, sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(w, .1, w * 1.05, .78, .01, 1); sh.bezierCurveTo(-w * .9, .75, -w, .12, 0, 0);
    _featherGeo = new T.ShapeGeometry(sh, 10);
  }
  const g = new T.Group(), v = new T.Mesh(_featherGeo, mat); v.scale.set(len, len, 1); g.add(v);
  const ra = new T.Mesh(new T.CylinderGeometry(.0006, .0012, len, 5), MAT.tendon); ra.position.y = len / 2; g.add(ra);
  const Y = dir.clone().normalize(), upv = V(0, 1, 0).addScaledVector(Y, -Y.y).normalize();
  if (upv.lengthSq() < .01) upv.set(0, 0, 1);
  const X = new T.Vector3().crossVectors(Y, upv).normalize(), Z = new T.Vector3().crossVectors(X, Y).normalize();
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)); g.rotateY(roll);
  g.position.copy(root); group.add(g);
}

function buildBird(c) {
  const SIDES = [1, -1], sd = s => s > 0 ? 'Sol ' : 'Sağ ';
  const vr = .0055;
  const spinePts = [[-.3, .3], [-.2, .36], [-.08, .44], [.04, .52], [.12, .6], [.14, .7], [.11, .8], [.14, .9], [.21, .96], [.27, .95]].map(p => V(p[0], p[1], 0));
  const curve = new T.CatmullRomCurve3(spinePts), total = curve.getLength();
  const U = u => curve.getPointAt(clamp(u, 0, 1)), TG = u => curve.getTangentAt(clamp(u, 0, 1));
  const nrm = u => { const t = TG(u); return V(-t.y, t.x, 0); };
  const fr = [0, .14, .33, .5, 1], keys = ['cd', 's', 't', 'c'], cnt = { cd: 6, s: 5, t: 6, c: 13 };
  const FM = newSkin(0xffffff, FEATHER_TEX), SK = FM;
  const vs = { cd: [], s: [], t: [], c: [] };
  const RN = { cd: ['Kuyruk omuru', 'Vertebra caudalis', 'Hareketli kuyruk omurları; kuyruk tüylerini yönlendirir.'], s: ['Sinsakral omur', 'Synsacrum', 'Lomber, sakral ve bazı kuyruk omurlarının pelvisle kaynaşmasıyla oluşan sağlam kemik; iniş şokunu emer.'], t: ['Torasik omur', 'Vertebra thoracica', 'Kaynaşık (notarium) göğüs omurları; kanat çırpışında gövdeyi sağlam tutar.'], c: ['Servikal omur', 'Vertebra cervicalis', 'Eyer şeklindeki eklem yüzleriyle çok esnek S-boyun oluşturan 13-14 omur; baş neredeyse 180° döner.'] };
  keys.forEach((k, ki) => {
    const n = cnt[k], u0 = fr[ki], u1 = fr[ki + 1], step = (u1 - u0) * total / n;
    for (let i = 0; i < n; i++) {
      const u = lerp(u0, u1, (i + .5) / n), p = U(u), tg = TG(u), ang = Math.atan2(tg.y, tg.x), f = i / Math.max(1, n - 1);
      let s;
      if (k === 'cd') s = { len: step * .9, r: vr * lerp(.9, .5, f), sp: vr * 1.2, tr: vr * 1.6, tilt: .3 };
      else if (k === 's') s = { len: step * 1.05, r: vr * 1.3, sp: vr * 1.8, tr: vr * 3.2, tilt: 0 };
      else if (k === 't') s = { len: step * .96, r: vr * 1.2, sp: vr * 3.2, tr: vr * 2.8, tilt: 0 };
      else s = { len: step * .92, r: vr * lerp(.8, 1.15, Math.sin(f * 3.14)), sp: vr * .6, tr: vr * 1.6, tilt: 0 };
      const g = vertebra(p, ang, s); let nm = RN[k][0] + ' ' + (k === 'cd' ? 'Co' : k.toUpperCase()) + (i + 1);
      if (k === 'cd' && i === cnt.cd - 1) { g.scale.set(2.2, 1.5, 1.2); nm = 'Pigostil'; }
      reg(g, 'bone', nm, k === 'cd' && i === cnt.cd - 1 ? 'Pygostylus' : RN[k][1], k === 'cd' && i === cnt.cd - 1 ? 'Son kuyruk omurlarının kaynaşmasıyla oluşan "dümen" kemik; kuyruk tüylerinin (rektriks) kök yeridir.' : RN[k][2]);
      vs[k].push({ p, ang, s, u });
    }
  });
  const arch = v => v.p.clone().add(V(-Math.sin(v.ang), Math.cos(v.ang), 0).multiplyScalar(v.s.r * 1.08));
  const o = U(.38), t0 = TG(.38), n0 = nrm(.38), ang0 = Math.atan2(t0.y, t0.x);
  const BF = (a, b, z = 0) => o.clone().addScaledVector(t0, a).addScaledVector(n0, b).setZ(z);
  const D = .09, W = .065;

  /* ---- Kaburga + sternum ---- */
  vs.t.forEach((v, i) => {
    const t = TG(v.u), n = nrm(v.u), p = v.p, sc = .75 + .25 * Math.sin(Math.PI * (i + 1) / 7);
    SIDES.forEach(s => {
      const P = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI * .88, k = (1 - Math.cos(a)) / (1 - Math.cos(Math.PI * .88)); P.push(p.clone().addScaledVector(n, -D * sc * k).addScaledVector(t, -.012 * k).setZ(s * (vr + W * sc * Math.sin(a)))); }
      const rb = new T.Group(); rb.add(ribMesh(P, vr * .42, MAT.bone));
      const un = new T.Mesh(new T.ConeGeometry(vr * .5, .03, 5), MAT.bone); un.position.copy(P[4]).addScaledVector(t, -.012).addScaledVector(n, -.006); un.rotation.z = ang0 - 1.2; rb.add(un);
      reg(rb, 'bone', 'Kaburga ' + (i + 1) + ' ' + (s > 0 ? 'sol' : 'sağ'), 'Costa', 'Her kaburgada arkaya uzanan unsinat çıkıntı (processus uncinatus) bir sonraki kaburgayı bağlayarak göğüs kafesini sertleştirir; kanat çırpma kaslarına destek olur.');
    });
  });
  const sa = U(.5).clone().addScaledVector(nrm(.5), -D * .98), sb = U(.2).clone().addScaledVector(nrm(.2), -D * .85);
  const stg = new T.Group(); const sl_ = sa.distanceTo(sb);
  const pl = ell(.012, sl_ * .52, .056, MAT.bone, 16); stg.add(pl);
  const kl = ell(.042, sl_ * .46, .0035, MAT.bone, 16); kl.position.set(.04, sl_ * .02, 0); stg.add(kl);
  span(stg, sb, sa); reg(stg, 'bone', 'Sternum ve karina (keel)', 'Sternum / Carina', 'Göğüs kemiği ve alt kenarındaki dikey "gemi omurgası" (keel); pektoral ve supraskoprakoid uçuş kaslarının geniş tutunma yüzeyi. Uçamayan kuşlarda keel yoktur.');
  const fu = [], fb = U(.5).clone().addScaledVector(nrm(.5), -D * .78).addScaledVector(TG(.5), .035);
  for (let i = 0; i <= 10; i++) { const a = i / 10; fu.push(V(lerp(fb.x, U(.52).x, Math.pow(Math.abs(a * 2 - 1), 2)) , lerp(fb.y, U(.52).y + .02, Math.pow(Math.abs(a * 2 - 1), 1.6)), (a * 2 - 1) * .07)); }
  reg(tube(fu, vr * .5, MAT.bone, 6, 5), 'bone', 'Furkula (çatal kemik)', 'Furcula', 'İki köprücük kemiğinin kaynaşmasıyla oluşan yay şekilli kemik; kanat çırpışında yay gibi esneyerek enerji depolar.');

  /* ---- Pelvis ---- */
  SIDES.forEach(s => {
    const il = ell(.07, .018, .028, MAT.bone, 14); il.position.copy(U(.23)).addScaledVector(nrm(.23), -.005); il.position.z = s * .036; il.rotation.z = Math.atan2(TG(.23).y, TG(.23).x); reg(il, 'bone', sd(s) + 'ilium', 'Os ilium', 'Sinsakruma kaynaşan geniş pelvik kemik; kalça ve uyluk kaslarının yüzeyi.');
    const hip = BF(-.06, -.045, s * .052);
    B(hip.clone().add(V(0, .02, 0)), hip.clone().add(V(-.1, -.055, -s * .01)), vr * .5, sd(s) + 'pubis / iskium', 'Os pubis / ischii', 'Kuşlarda geriye uzanan ince pelvik çubuklar; yumurta geçişine izin vermek için ventralde açıktır.', { k2: 1 });
  });

  /* ---- Kafatası & gaga ---- */
  const hb = spinePts[spinePts.length - 1].clone(), ha = -.35;
  const hf = V(Math.cos(ha), Math.sin(ha), 0), hu = V(-Math.sin(ha), Math.cos(ha), 0);
  const hp = (a, b, z = 0) => hb.clone().addScaledVector(hf, a).addScaledVector(hu, b).setZ(z);
  const cl = .085, cH = .036, cW = .035;
  const skull = new T.Group();
  const cr = ell(cl * .55, cH, cW, MAT.bone, 24); cr.position.copy(hp(cl * .42, 0)); cr.rotation.z = ha; skull.add(cr);
  SIDES.forEach(s => {
    const orb = new T.Mesh(new T.TorusGeometry(.027, .005, 8, 20), MAT.bone); orb.position.copy(hp(cl * .72, cH * .18, s * cW * .85)); orb.rotation.y = s * .5; skull.add(orb);
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, pl2 = ell(.0028, .0028, .0012, MAT.bluebone, 6); pl2.position.copy(hp(cl * .72 + Math.cos(a) * .019, cH * .18 + Math.sin(a) * .019, s * (cW * .92))); pl2.rotation.y = s * .5; skull.add(pl2); }
  });
  const ub = tube([hp(cl * .78, .004), hp(cl + .03, .004), hp(cl + .05, -.006), hp(cl + .062, -.03)], .011, MAT.bone, 8, 8); skull.add(ub);
  reg(skull, 'bone', 'Kafatası ve kemik gaga çekirdeği', 'Cranium / Os premaxillare', 'İnce, hafif kafatası; devasa göz çukurları (orbita) ve gaga çekirdeği. Kuşlarda kinetik (hareketli) kafatası eklemleri bulunur.');
  const lw = tube([hp(cl * .28, -cH * .7, .0), hp(cl * .6, -cH * .9), hp(cl + .03, -.032)], .006, MAT.bone, 8, 8);
  const lj = new T.Group(); lj.add(lw); SIDES.forEach(s => lj.add(tube([hp(cl * .22, -cH * .55, s * cW * .8), hp(cl * .55, -cH * .95, s * cW * .45), hp(cl + .02, -.032, s * .006)], .0045, MAT.bone, 6, 6)));
  reg(lj, 'bone', 'Alt gaga kemiği', 'Mandibula', 'Kuadrat kemik aracılığıyla kafatasına bağlanan çene.');
  const bk = tube([hp(cl * .8, -.005), hp(cl + .03, -.003), hp(cl + .055, -.014), hp(cl + .068, -.04)], .0145, new T.MeshStandardMaterial({ color: 0xd9a21a, roughness: .35, side: T.DoubleSide }), 10, 8);
  reg(bk, 'skin', 'Gaga (rhamphotheca)', 'Rhamphotheca', 'Kemik çekirdeği kaplayan sarı-siyah keratin kılıf; kartalda eti yırtmak için kancalıdır.');
  const eg = []; SIDES.forEach(s => { const e = eyeball(.021, 0x7a4a10); e.position.copy(hp(cl * .72, cH * .18, s * cW * .85)); e.rotation.y = s > 0 ? .7 : Math.PI - .7; reg(e, 'organ', sd(s) + 'göz', 'Bulbus oculi', 'Kuşlarda göz küresi kafaya göre çok büyüktür; sklera halkası (kemik plakalar) şekli korur. Yüksek çözünürlüklü çift fovea retinası vardır.'); });
  const brn = brainGroup(cl * .4, cH * .7, cW * .78); brn.position.copy(hp(cl * .4, .004)); brn.rotation.z = ha;
  reg(brn, 'nerve', 'Beyin', 'Encephalon', 'Küçük ama yoğun beyin: büyük optik loblar ve gelişmiş serebellum (uçuş dengesi).');
  const tg_ = ell(.025, .006, .012, MAT.pink, 10); tg_.position.copy(hp(cl + .01, -.022)); tg_.rotation.z = ha; reg(tg_, 'muscle', 'Dil', 'Lingua', 'Okla biçimli keratinli dil; yutmaya yardımcı.');
  SIDES.forEach(s => {
    const am = ell(.028, .018, .012, MAT.muscle, 12); am.position.copy(hp(cl * .28, -cH * .45, s * cW * 1.0)); am.rotation.z = ha; reg(am, 'muscle', sd(s) + 'çene kasları (adduktör)', 'Musculus adductor mandibulae', 'Gagayı kapatan güçlü çene kasları.');
  });

  /* ---- Omurilik ---- */
  const cord = []; ['cd', 's', 't', 'c'].forEach(k => vs[k].forEach(v => cord.push(arch(v).setZ(0)))); cord.push(hp(-.01, -.01)); cord.reverse();
  reg(tube(cord, vr * .5, MAT.nerve, 8, 3), 'nerve', 'Omurilik', 'Medulla spinalis', 'Omurga kanalı içindeki sinir demeti; beyin ile vücut arasında haberleşir.');

  /* ---- Kanatlar ---- */
  const shP = U(.48).clone().addScaledVector(nrm(.48), .0), feathers = { pr: featherGroup(), se: featherGroup(), te: featherGroup() };
  const F = new T.Group();
  const secs = [new T.Group(), new T.Group()], pris = [new T.Group(), new T.Group()], tert = [new T.Group(), new T.Group()];
  SIDES.forEach((s, si) => {
    const S = V(shP.x + .005, shP.y + .01, s * .06), E = S.clone().add(V(-.075, .015, s * .155)), Wr = E.clone().add(V(.075, -.005, s * .2)), H1 = Wr.clone().add(V(-.003, -.002, s * .06)), H2 = H1.clone().add(V(-.012, -.002, s * .07));
    const cor = U(.5).clone().addScaledVector(nrm(.5), -D * .85).addScaledVector(TG(.5), .03).setZ(s * .015);
    B(cor, S.clone().add(V(0, -.005, -s * .01)), vr * .8, sd(s) + 'korakoid', 'Os coracoideum', 'Sternumu omuz eklemine bağlayan güçlü destek kemik; kanat inişinde kuvveti iletir.', { k1: 1.4, k2: 1.7 });
    B(S.clone().add(V(0, 0, -s * .01)), U(.31).clone().addScaledVector(nrm(.31), .035).setZ(s * .05), vr * .6, sd(s) + 'kürek kemiği (skapula)', 'Scapula', 'Omurgaya paralel uzanan kılıç şeklinde ince kemik.', { r2: vr * .3, k1: 1.7 });
    B(S, E, vr * 1.25, sd(s) + 'pazu kemiği (humerus)', 'Humerus', 'Pnömatik (hava dolu) kanat kemiği; göğüs hava kesesiyle bağlantılıdır. Kanadın "kolu".', { k1: 1.8, k2: 1.5, cond: true });
    B(E, Wr, vr * .95, sd(s) + 'ön kol (ulna)', 'Ulna', 'Kuşlarda ana ön kol kemiği; ikincil uçuş tüyleri (sekonderler) üzerine bağlanır (papilla ulnaris).', { k1: 1.5, k2: 1.4 });
    B(E.clone().add(V(.012, 0, 0)), Wr.clone().add(V(.012, 0, 0)), vr * .55, sd(s) + 'ön kol (radius)', 'Radius', 'İnce yardımcı ön kol kemiği.', { k1: 1.3, k2: 1.3 });
    B(Wr, H1, vr * .75, sd(s) + 'karpometakarpus', 'Carpometacarpus', 'Bilek ve el kemiklerinin kaynaşmasıyla oluşan, birincil uçuş tüylerini taşıyan el kemiği.', { k1: 1.5, k2: 1.2 });
    B(H1.clone().add(V(0, 0, 0)), H2, vr * .5, sd(s) + 'ana parmak (digit II)', 'Digitus major', 'Kanat ucunu uzatan tek gelişmiş parmak.', { k1: 1.2, k2: .8, r2: vr * .25 });
    B(Wr.clone().add(V(.005, 0, 0)), Wr.clone().add(V(.025, .003, s * .02)), vr * .35, sd(s) + 'alula (digit I)', 'Alula', 'Düşük hızda türbülans kontrolü yapan "başparmak"; inişte kanat tutuşunu artırır.', { r2: vr * .2 });
    // uçuş tüyleri
    for (let i = 0; i < 10; i++) { const a = i / 9, root = H1.clone().lerp(H2, a * .9).add(V(0, 0, 0)), ang = lerp(.0, .75, a), dir = V(-Math.sin(ang) * .9 - .02, -.015 * a, s * Math.cos(ang)); addFeather(pris[si], root.clone().add(V(-.004, 0, 0)), dir, lerp(.26, .34, Math.sin(a * 2.4)), FM); }
    for (let j = 0; j < 12; j++) { const a = j / 11, root = Wr.clone().lerp(E, a), dir = V(-Math.cos(.35 + a * .1), -.01, s * Math.sin(.35 + a * .12)); addFeather(secs[si], root.clone().add(V(-.006, 0, 0)), dir, lerp(.2, .25, a), FM); }
    for (let k = 0; k < 6; k++) { const a = k / 5, root = E.clone().lerp(S, a * .9), dir = V(-Math.cos(.15 + a * .15), -.01, s * Math.sin(.18 + a * .1)); addFeather(tert[si], root.clone().add(V(-.006, 0, 0)), dir, lerp(.22, .15, a), FM); }
    // kaplama tüyleri (örtüler)
    for (let q = 0; q < 14; q++) { const a = q / 13, root = S.clone().lerp(Wr, a).add(V(-.006, .003, 0)); addFeather(tert[si], root, V(-.8, -.02, s * .6), .07 + .02 * Math.sin(a * 3), FM); }
    // Kaslar
    M(S.clone().add(V(.012, .008, 0)), E.clone().add(V(.008, .006, 0)), .011, sd(s) + 'biceps (pazu ön)', 'Musculus biceps brachii', 'Dirseği bükerek kanadı katlar.', { rz: .009 });
    M(S.clone().add(V(-.012, .01, 0)), E.clone().add(V(-.01, .008, 0)), .012, sd(s) + 'triceps (pazu arka)', 'Musculus triceps', 'Kanadı açarak dirseği uzatır.', { rz: .01 });
    M(E.clone().add(V(.01, .006, s * .005)), Wr.clone().add(V(.012, .005, 0)), .008, sd(s) + 'ön kol ekstansörü', 'Musculus extensor metacarpi radialis', 'Bileği uzatır; ön kanat çizgisini oluşturur (patagium).', { tf: .3 });
    M(E.clone().add(V(-.006, 0, 0)), Wr.clone().add(V(-.01, 0, 0)), .009, sd(s) + 'ön kol fleksörü', 'Musculus flexor carpi ulnaris', 'Bileği büker ve ikincil tüyleri hareket ettirir.', { tf: .3 });
    reg(tube([Wr.clone().add(V(.01, .004, 0)), H1.clone().add(V(.008, .004, 0)), H2.clone().add(V(.005, 0, 0))], .0012, MAT.tendon, 4, 4), 'muscle', sd(s) + 'el tendonu', 'Tendo', 'Parmak ve birincil tüyleri hareket ettiren tendon.');
    // damar & sinir
    reg(tube([U(.5).clone().addScaledVector(nrm(.5), -D * .5).setZ(s * .03), S.clone().add(V(0, -.006, 0)), E.clone().add(V(0, -.005, 0)), Wr.clone().add(V(0, -.005, 0)), H1.clone().add(V(0, -.004, 0))], vr * .4, MAT.artery, 5, 6), 'vessel', sd(s) + 'brakiyal arter', 'Arteria brachialis', 'Kanadı besleyen atardamar.');
    reg(tube([U(.45).clone().addScaledVector(nrm(.45), -.02).setZ(s * .025), S.clone().add(V(-.01, -.003, 0)), E.clone().add(V(-.01, -.003, 0)), Wr.clone().add(V(-.008, -.003, 0)), H1.clone().add(V(-.006, -.002, 0))], vr * .4, MAT.vein, 5, 6), 'vessel', sd(s) + 'kanat veni', 'Vena brachialis', 'Kanattan kan dönüşü.');
    reg(tube([arch(vs.c[10]).setZ(0), V(S.x - .01, S.y - .01, s * .03), E.clone().add(V(0, 0, 0)), Wr.clone().add(V(0, 0, 0))], vr * .3, MAT.nerve, 5, 6), 'nerve', sd(s) + 'brakiyal pleksus', 'Plexus brachialis', 'Omurilikten çıkıp kanadı innerve eden sinir ağı.');
    // Bacak
    const Hh = BF(-.02, -.05, s * .05), K = Hh.clone().add(V(.1, -.065, s * .02)), A = K.clone().add(V(-.12, -.17, s * .005)), Fb = A.clone().add(V(.04, -.14, 0));
    B(Hh, K, vr * 1.4, sd(s) + 'uyluk kemiği (femur)', 'Femur', 'Kısa ve kalın; kuşta neredeyse yatay durur, gövde yüzeyi altında saklıdır.', { k1: 1.6, k2: 1.5, cond: true });
    const pat = ell(.007, .009, .006, MAT.bone, 8); pat.position.copy(K).add(V(.012, .004, 0)); reg(pat, 'bone', sd(s) + 'diz kapağı', 'Patella', 'Diz üstündeki küçük sesamoid kemik.');
    B(K, A, vr * 1.2, sd(s) + 'tibiotarsus', 'Tibiotarsus', 'Kaval kemiği ile üst tarsal kemiklerin kaynaşmasıyla oluşan uzun "baget" kemik.', { k1: 1.6, k2: 1.5, cond: true });
    B(K.clone().add(V(-.005, -.005, s * .006)), A.clone().lerp(K, .35).add(V(0, 0, s * .005)), vr * .4, sd(s) + 'fibula', 'Fibula', 'İnce, körelmiş yan kemik.', { r2: vr * .1 });
    B(A, Fb, vr * .95, sd(s) + 'tarsometatarsus', 'Tarsometatarsus', 'Alt tarsal ve metatarsalların kaynaşmasıyla oluşan "ayak bileği"; kartalda tüysüz sarı kısım.', { k1: 1.5, k2: 1.6 });
    const toes = [[.1, .018, 3], [.12, 0, 4], [.1, -.018, 3], [-.065, 0, 2]];
    toes.forEach(([L, zz, np], ti) => {
      let prev = Fb.clone().add(V(ti === 3 ? -.004 : .004, 0, s * zz * .3));
      for (let k = 0; k < np; k++) {
        const nx = prev.clone().add(V(L / np * (ti === 3 ? -1 : 1) * (1 - k * .05), -.0035 + (k === np - 1 ? -.005 : 0), s * zz / np * .8));
        B(prev, nx, vr * (.6 - k * .08), sd(s) + (ti === 3 ? 'hallux' : 'ön parmak ' + (ti + 2)) + ' falanks ' + (k + 1), 'Phalanx', k === np - 1 ? 'Pençeyi (talon) taşıyan son parmak kemiği.' : 'Parmak kemiği (kartalda 2-3-4-5 falanks düzeni).', { k1: 1.4, k2: 1.1 });
        prev = nx;
      }
      const tl_ = ti === 3 ? .04 : .03, tal = new T.Mesh(new T.ConeGeometry(.0065, tl_, 8), MAT.claw), dd = V(ti === 3 ? -.35 : .35, -.9, 0).normalize();
      tal.position.copy(prev).addScaledVector(dd, tl_ * .45); tal.quaternion.setFromUnitVectors(UP, dd);
      reg(tal, 'skin', sd(s) + (ti === 3 ? 'hallux pençesi (talon)' : 'pençe (talon)'), 'Ungula', 'Kartalın avı kavrayıp öldürmek için kullandığı kıvrık keratin pençe; hallux (arka parmak) en güçlüsüdür.');
    });
    M(Hh.clone().add(V(.006, .012, s * .008)), K.clone().add(V(.005, .008, s * .008)), .026, sd(s) + 'iliotibial kas', 'Musculus iliotibialis', 'Uyluğun ön yüzündeki büyük kas; dizi uzatır, yürürken ayağı öne taşır.', { rz: .02 });
    M(Hh.clone().add(V(-.015, -.005, s * .01)), K.clone().add(V(-.01, -.015, s * .008)), .022, sd(s) + 'femorotibial kas', 'Musculus femorotibialis', 'Uyluk arka kaslarıyla birlikte dizi bükerek bacağı toplar.', { rz: .018 });
    M(K.clone().add(V(-.02, -.01, s * .012)), A.clone().add(V(-.006, .006, s * .008)), .016, sd(s) + 'gastroknemius', 'Musculus gastrocnemius', 'Baldır kası; Aşil benzeri tendonu parmakları büker (tutma kuvveti).', { tf: .3 });
    M(K.clone().add(V(.015, -.01, s * .01)), A.clone().add(V(.01, .004, s * .008)), .012, sd(s) + 'tibialis cranialis', 'Musculus tibialis cranialis', 'Ayağı öne kaldırır.', { tf: .3 });
    reg(tube([A.clone().add(V(-.01, 0, s * .004)), Fb.clone().add(V(-.006, .004, s * .004))], .0016, MAT.tendon, 4, 4), 'muscle', sd(s) + 'parmak fleksör tendonu', 'Tendo flexorius', 'Tünemede kendiliğinden kilitlenen tutma mekanizmasını sağlar: bacak bükülünce tendon gerilir ve parmaklar dalı sıkar.');
    reg(tube([BF(-.03, -.07, s * .02), Hh.clone().add(V(0, -.01, -s * .005)), K.clone().add(V(-.005, -.012, -s * .005)), A.clone().add(V(0, 0, -s * .006)), Fb.clone().add(V(0, 0, -s * .004))], vr * .4, MAT.artery, 5, 6), 'vessel', sd(s) + 'bacak arteri', 'Arteria femoralis / tibialis', 'Bacağı besleyen atardamar.');
    reg(tube([BF(-.035, -.075, s * .025), Hh.clone().add(V(0, -.012, s * .009)), K.clone().add(V(-.005, -.014, s * .01)), A.clone().add(V(0, 0, s * .01)), Fb.clone().add(V(0, 0, s * .008))], vr * .4, MAT.vein, 5, 6), 'vessel', sd(s) + 'bacak veni', 'Vena femoralis', 'Bacak kanını kalbe taşır.');
    reg(tube([arch(vs.s[3]).setZ(0), V(Hh.x - .02, Hh.y + .01, s * .02), K.clone().add(V(-.02, 0, s * .004)), A.clone().add(V(-.004, 0, s * .004)), Fb], vr * .35, MAT.nerve, 5, 6), 'nerve', sd(s) + 'siyatik sinir', 'Nervus ischiadicus', 'Bacak kaslarını ve ayağı innerve eden ana sinir.');
    // derisi / tüylü pantolon
    const th = ell(.05, .082, .042, SK, 16); th.position.copy(Hh).add(V(.04, -.045, s * .008)); th.rotation.z = -.6; reg(th, 'skin', sd(s) + 'but tüyleri ("pantolon")', 'Pennae femorales', 'Bacaktaki sıcak tutan tüylü kaplama.');
    reg(new T.Mesh(loft(sampleCurve([K.clone().lerp(A, .5), A, Fb], 10), u => [.012 - .003 * u, .012 - .003 * u], 12), new T.MeshStandardMaterial({ color: 0xe0b020, roughness: .35, transparent: true, opacity: .4, side: T.DoubleSide, depthWrite: false })), 'skin', sd(s) + 'ayak derisi (skutelat)', 'Scutellae', 'Tarsusu kaplayan sarı pullu (skutelat) deri; tüysüzdür.');
  });
  reg((() => { const g = new T.Group(); pris.forEach(p => g.add(p)); return g; })(), 'skin', 'Birincil uçuş tüyleri (primerler)', 'Remiges primariae', 'El kemiğine bağlı 10 uzun tüy; kanadın ileri itme (thrust) gücünü sağlar.');
  reg((() => { const g = new T.Group(); secs.forEach(p => g.add(p)); return g; })(), 'skin', 'İkincil uçuş tüyleri (sekonderler)', 'Remiges secundariae', 'Ulna boyunca sıralanan, kaldırma (lift) üreten geniş tüyler.');
  reg((() => { const g = new T.Group(); tert.forEach(p => g.add(p)); return g; })(), 'skin', 'Tersiyer ve örtü tüyleri', 'Tertiales / Tectrices', 'Kanat arkasını kapatan ve aerodinamik düzgün yüzey oluşturan tüyler.');

  /* ---- Kuyruk ---- */
  const tg0 = U(.04), tgd = TG(.04), tf = new T.Group();
  for (let i = 0; i < 12; i++) { const a = (i / 11 - .5) * 1.1, dir = V(-Math.cos(a), -.18, Math.sin(a)); addFeather(tf, tg0.clone().add(V(0, 0, Math.sin(a) * .02)), dir, .36 - Math.abs(a) * .05, FM); }
  reg(tf, 'skin', 'Kuyruk tüyleri (rektriksler)', 'Rectrices', 'Pigostile bağlı 12 tüy; fren ve yön verme dümeni görevi yapar.');
  M(U(.18).clone().add(V(0, -.02, 0)), U(.02).clone().add(V(0, -.01, 0)), .015, 'Kuyruk kasları', 'Musculi caudae', 'Kuyruk tüylerini açıp kapatan, yönlendiren kaslar.', { rz: .03 });

  /* ---- Gövde kasları ---- */
  SIDES.forEach(s => {
    const pec = ell(.1, .05, .03, MAT.muscle, 20); pec.position.copy(U(.4)).addScaledVector(nrm(.4), -D * .85).setZ(s * .045); pec.rotation.z = ang0; reg(pec, 'muscle', sd(s) + 'pektoral kas (büyük göğüs)', 'Musculus pectoralis', 'Vücut ağırlığının %15-20\'sini oluşturabilen dev kas: kanadı aşağı çırpar (güç vuruşu).');
    const sup = ell(.06, .028, .02, MAT.muscle, 14); sup.position.copy(U(.43)).addScaledVector(nrm(.43), -D * .65).setZ(s * .028); sup.rotation.z = ang0; reg(sup, 'muscle', sd(s) + 'supraskoprakoid kas', 'Musculus supracoracoideus', 'Pektoralisin altında; tendonunu omuzdaki makara-kanal (foramen triosseum) üzerinden geçirerek kanadı yukarı kaldırır!');
    const lg = [], u0 = .14, u1 = .6; for (let i = 0; i <= 12; i++) { const u = lerp(u0, u1, i / 12), p = U(u), n = nrm(u); lg.push(p.clone().addScaledVector(n, vr * 2).setZ(s * vr * 2.5)); }
    reg(tube(lg, vr * 2.4, MAT.muscle, 8, 3), 'muscle', sd(s) + 'sırt kasları', 'Musculus longissimus', 'Omurganın iki yanında uzanır; sinsakrum çevresinde kaynaşık omurgayı destekler.');
  });
  for (let i = 0; i < 4; i++) {
    const a = U(lerp(.5, .98, i / 4)), b = U(lerp(.52, 1, (i + 1) / 4)); 
    SIDES.forEach(s => M(a.clone().addScaledVector(nrm(.6), .01).setZ(s * .012), b.clone().addScaledVector(nrm(.7), .01).setZ(s * .012), .008, sd(s) + 'boyun kası ' + (i + 1), 'Musculus longus colli / splenius', 'Uzun boyun omurlarını bağlayan kaslar; esnek S-boynu tutar ve hareket ettirir.', { rz: .007 }));
  }

  /* ---- Organlar ---- */
  const heart = new T.Group(); const hm = ell(.022, .03, .02, MAT.heart, 20); hm.rotation.z = -.2; heart.add(hm);
  [-1, 1].forEach(s => { const a = ell(.012, .012, .011, new T.MeshStandardMaterial({ color: 0x7d1d24 }), 10); a.position.set(.002, .028, s * .013); heart.add(a); });
  heart.position.copy(BF(.065, -.052));
  reg(heart, 'organ', 'Kalp', 'Cor', 'Dört odacıklı kalp (kuşlar ve memeliler); vücut ağırlığına oranla çok büyüktür ve dakikada 400+ kez atabilir.'); Anat.anim.push({ obj: heart, type: 'heart' });
  SIDES.forEach(s => {
    const lg = ell(.045, .03, .022, MAT.lung, 16); noisify(lg.geometry, .05, 3, s); lg.position.copy(BF(.05, -.005, s * .036)); lg.rotation.z = ang0; reg(lg, 'organ', sd(s) + 'akciğer', 'Pulmo', 'Kuşların akciğerleri küçük, esnemeyen ve kaburgalara sabitlenmiştir; hava tek yönlü akar (parabronşlar) ve hava keseleriyle birlikte çalışır.'); Anat.anim.push({ obj: lg, type: 'lung' });
    const ab = ell(.06, .035, .028, MAT.sac, 14); ab.position.copy(BF(-.07, -.055, s * .035)); ab.rotation.z = ang0; reg(ab, 'organ', sd(s) + 'karın hava kesesi', 'Saccus abdominalis', 'Hava depolayan ince çeperli kese; soluk verirken bile akciğerde taze hava akışı sağlar.'); Anat.anim.push({ obj: ab, type: 'lung', k: 1.5 });
    const cs = ell(.02, .025, .013, MAT.sac, 12); cs.position.copy(BF(.115, -.045, s * .02)); reg(cs, 'organ', sd(s) + 'klavikular hava kesesi', 'Saccus clavicularis', 'Humerus ve diğer kemiklerin içine hava taşıyan kese.');
  });
  const tr0 = []; for (let i = 0; i <= 14; i++) { const u = lerp(1, .5, i / 14), p = U(u), n = nrm(u); tr0.push(p.clone().addScaledVector(n, -.022)); }
  const syr = BF(.075, -.032);
  reg(tube(tr0.concat([syr]), .0065, MAT.trachea, 10, 5), 'organ', 'Soluk borusu (trake)', 'Trachea', 'Tam kıkırdak halkalarla çevrili solunum borusu; kuşlarda memelilerden uzundur.');
  const syrx = ell(.011, .01, .011, MAT.bluebone, 10); syrx.position.copy(syr); reg(syrx, 'organ', 'Sirinks (ses organı)', 'Syrinx', 'Trakenin bronşlara ayrıldığı yerdeki ses organı; kuşlarda larinks değil sirinks ses üretir.');
  SIDES.forEach(s => reg(tube([syr, BF(.06, -.03, s * .012), BF(.052, -.02, s * .032)], .004, MAT.trachea, 8, 5), 'organ', sd(s) + 'bronş', 'Bronchus', 'Sirinksten akciğere uzanan ana hava yolu.'));
  const es = tr0.map(p => p.clone().add(V(0, 0, .009)));
  const crop = ell(.033, .028, .026, MAT.stomach, 14); crop.position.copy(BF(.14, -.03, .016)); crop.rotation.z = ang0;
  reg(tube(es.concat([BF(.13, -.03, .012), BF(.04, -.055, .01)]), .0055, MAT.pink, 8, 5), 'organ', 'Yemek borusu', 'Oesophagus', 'Besini proventrikülüse taşır; kartalda kursak (crop) yan çıkıntısı vardır.');
  reg(crop, 'organ', 'Kursak (crop)', 'Ingluvies', 'Yemek borusunun genişleyen kısmı; besini geçici depolar (kartalda av hemen yutulup burada bekletilir).');
  const pv = ell(.012, .026, .012, MAT.stomach, 10); pv.position.copy(BF(.03, -.055, .006)); pv.rotation.z = ang0 - .3; reg(pv, 'organ', 'Proventrikülüs (bez mide)', 'Proventriculus', 'Mide asidi ve pepsin salgılayan bez mide.');
  const gz = ell(.032, .028, .026, new T.MeshStandardMaterial({ color: 0x8a3a2c, roughness: .4 }), 16); gz.position.copy(BF(-.01, -.072, -.006)); reg(gz, 'organ', 'Taşlık (gizzard / ventrikülüs)', 'Ventriculus', 'Güçlü kas mide; dişi olmayan kuşlarda besini mekanik olarak ezer (kartalda kemik ve tüy peleti şekillenir).');
  [-1, 1].forEach((s, k) => { const lv = ell(.026, .028, .02, MAT.liver, 14); noisify(lv.geometry, .06, 2.5, k); lv.position.copy(BF(.052, -.075, s * .018)); lv.rotation.z = ang0; reg(lv, 'organ', 'Karaciğer lobu ' + (k + 1), 'Hepar', 'İki loblu; yağ sindirimi için safra üretir ve kanı süzer.'); });
  const ip = []; for (let i = 0; i < 140; i++) { const t = i / 139; ip.push(BF(-.075 + .035 * Math.sin(t * 6.28 * 5), -.07 + .02 * Math.sin(t * 6.28 * 3 + 2), .022 * Math.sin(t * 6.28 * 4 + 1))); }
  reg(tube(ip, .0045, MAT.gut, 8, 2), 'organ', 'Bağırsak', 'Intestinum', 'Kuşlarda kısa bağırsak: hafiflik için. İnce bağırsak (duodenal ilmik içinde pankreas) ve çok kısa kolon + kloaka.');
  const cl_ = ell(.012, .012, .012, MAT.gut2, 10); cl_.position.copy(BF(-.145, -.045)); reg(cl_, 'organ', 'Kloaka', 'Cloaca', 'Sindirim, boşaltım ve üreme sistemlerinin ortak çıkışı.');
  SIDES.forEach(s => { [0, 1, 2].forEach(k => { const kd = ell(.016, .007, .011, MAT.kidney, 10); kd.position.copy(BF(-.05 - k * .027, -.026, s * .02)); kd.rotation.z = ang0; reg(kd, 'organ', sd(s) + 'böbrek lobu ' + (k + 1), 'Ren', 'Kuş böbrekleri sinsakrumdaki çukurlara yerleşmiş üç loblu yapıdır; üriki asit ile idrarı yoğun atar.'); }); });
  const spl = ell(.006, .006, .006, MAT.spleen, 8); spl.position.copy(BF(.02, -.06, -.01)); reg(spl, 'organ', 'Dalak', 'Splen', 'Küçük yuvarlak bağışıklık organı.');

  /* ---- Ana damarlar ---- */
  reg(tube([BF(.065, -.032), BF(.04, .002), BF(.01, -.012, -.003), BF(-.06, -.025), BF(-.14, -.03)], vr * .8, MAT.artery, 8, 6), 'vessel', 'Aort', 'Aorta', 'Kuşlarda sağ aort kemeri kullanılır (memelilerde sol); omurganın altından kuyruğa iner.');
  SIDES.forEach(s => { reg(tube([BF(.06, -.03, s * .004)].concat(tr0.slice(0, 14).reverse().map(p => p.clone().add(V(0, 0, s * .012)))).concat([hp(cl * .5, -cH * .5, s * cW * .4)]), vr * .45, MAT.artery, 6, 4), 'vessel', sd(s) + 'karotis', 'Arteria carotis', 'Başı ve beyni besleyen arter.'); reg(tube(tr0.map(p => p.clone().add(V(0, 0, s * .02))).concat([BF(.075, -.05, s * .012)]), vr * .45, MAT.vein, 6, 4), 'vessel', sd(s) + 'juguler ven', 'Vena jugularis', 'Baştan kalbe kan dönüşü.'); });
  reg(tube([BF(.06, -.06), BF(.02, -.075, .004), BF(-.06, -.04), BF(-.12, -.035, .004)], vr * .9, MAT.vein, 8, 6), 'vessel', 'Arka vena kava', 'Vena cava caudalis', 'Gövde arkasından kalbe kan getiren ana toplardamar.');

  /* ---- Deri ---- */
  const bc = []; for (let i = 0; i < 24; i++) { const u = lerp(.1, .6, i / 23); bc.push(U(u).clone().addScaledVector(nrm(u), -.036)); }
  reg(new T.Mesh(loft(bc, u => { const e = Math.sin(Math.PI * clamp(u * .9 + .05, 0, 1)); return [.035 + .055 * Math.pow(e, .8), .028 + .056 * Math.pow(e, .8)]; }, 24), SK), 'skin', 'Gövde tüyleri (kontür tüyler)', 'Pennae contourae', 'Vücut şeklini düzgünleştiren, su geçirmez örtü oluşturan kontür tüyler; altında ısı yalıtımı sağlayan ince tüyler (down) vardır.');
  const nk = []; for (let i = 0; i < 18; i++) { const u = lerp(.55, 1, i / 17); nk.push(U(u).clone().addScaledVector(nrm(u), -.004)); }
  reg(new T.Mesh(loft(nk, u => [.03 - .012 * u, .027 - .011 * u], 16), SK), 'skin', 'Boyun tüyleri', 'Pennae colli', 'Boyunu saran tüyler; kartalda sivri "yele" tüyleri vardır.');
  const hd = ell(cl * .6, cH * 1.3, cW * 1.35, SK, 18); hd.position.copy(hp(cl * .42, 0)); hd.rotation.z = ha; reg(hd, 'skin', 'Baş tüyleri', 'Capitis', 'Başı saran tüyler.');
  Anat.meta = { ground: 0 };
}
