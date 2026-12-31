/* Peragaan 3D. Memakai pose yang sama dengan gambar 2D di index.html (E),
   ditambah lebar genggaman, arah siku, dan alat. Sumbu: x depan, y atas, z samping. */
window.Gym3D = async (THREE, E, HM) => {
  const V = THREE.Vector3, PI = Math.PI;
  const W = (x, y, z = 0) => new V(x - 200, 282 - y, z);
  const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);

  /* g: genggaman di luar bahu, o: siku ke samping, f: jarak kaki, az/el: sudut kamera awal */
  const C = {
    squat: { g: 21, o: .95, f: 19, ko: .3, bk: [63, -13.5] }, deadlift: { dy: [-5.5, 0], g: 7, f: 11, az: -.7 }, rdl: { g: 7, f: 11, az: -.7 },
    'bench-press': { g: 15, o: .9, f: 22, ko: .3, el: .32 }, 'push-up': { g: 8, o: .6, flat: 2, f: 10, el: .22, p: [{ h: [201.6, 230.6], t: 73.35, A: [253, 277.5] }, { h: [206, 258], t: 88.4, A: [253, 277.5] }] },
    'overhead-press': { g: 6, o: .3 }, 'lateral-raise': { az: 1.2 }, 'barbell-row': { g: 9, o: .3, az: -.45, el: .3 },
    'lat-pulldown': { az: -.75, g: 24, o: .7, f: 17, ko: .1 }, 'seated-row': { az: -.6, g: -14, o: .15, f: 13, free: 1 },
    'bicep-curl': { arc: [30, -3], p: [{ a: [4, 73] }, { a: [27, -4] }], g: 5, o: .1, az: .85 }, 'triceps-pushdown': { arc: [17, 9], p: [{ a: [36, 6] }, { a: [10, 72] }], az: -.5, g: -10, o: .1 }, lunge: { g: 13, f: 10 },
    'hip-thrust': { g: 10, o: .3, f: 15, az: .85, el: .1 }, 'leg-extension': { g: 6, f: 12, free: 1 },
    'calf-raise': { g: 13, az: -.8, p: [{}, { h: [193, 154.7], f: [193, 260.5] }] },
    plank: { g: 0, flat: 1, f: 10, el: .22, p: [{ h: [205.5, 251.3], t: 84.8, A: [291, 277] }, { h: [205.5, 250.3], t: 85.4, A: [291, 277] }] }, crunch: { g: -6, o: .8, f: 13, pt: -90, up: 60, el: .3 },
    /* gp: lebar genggaman awal-akhir, hint: arah siku, th: arah ibu jari, sup: tangan yang bertumpu, gv: arah telapak kaki belakang, rig/grip: alat, to: ujung kabel */
    bulgarian: { g: 13, f: 9, rig: 'box', gv: [-20, 5] }, 'leg-press': { free: 1, f: 15, ko: .15, g: 12, o: .3, az: .5, el: .22 },
    'leg-curl': { free: 1, f: 11, g: 4, o: .5, ht: 78, az: .5, el: .25, lev: [141, 212], side: -1 }, 'kettlebell-swing': { g: -19.5, o: .25, f: 19, ko: .3, az: .75 },
    'incline-press': { rig: 'incline', gp: [4, 20], o: .9, th: 'z', f: 18, ko: .2, az: .8, el: .22 }, 'dumbbell-fly': { rig: 'flat', gp: [-10, 58], hint: [0, -.5, 1], f: 20, ko: .3, az: 1.05, el: .38 },
    dips: { g: 4, o: .15, th: 'x', free: 1, f: 6, az: .8, el: .12 }, 'shoulder-press': { rig: 'seat', gp: [22, 6], o: .9, th: 'z', f: 18, ko: .2, az: .9 },
    'front-raise': { g: 2, th: 'z', az: .8 }, 'rear-delt-fly': { gp: [-6, 60], hint: [0, .5, 1], ht: 60, az: 1, el: .28 }, 'face-pull': { gp: [-15, 8], hint: [-.2, .15, 1], rope: 1, to: [279, 86], az: -.6, f: 12 },
    'pull-up': { rig: 'palang', g: 15, o: .75, free: 1, f: 5, az: -.75, el: .08 }, 'dumbbell-row': { rig: 'rowbench', g: 0, sup: [232, 217], gv: [-20, 4], f: 13, one: 1, ht: 66, az: .55, el: .25 },
    'hammer-curl': { arc: [30, -3], p: [{ a: [4, 73] }, { a: [27, -4] }], g: 5, o: .1, th: 'ham', az: .7 }, 'skull-crusher': { rig: 'flat', g: 0, o: .1, f: 20, ko: .3, el: .28 },
    'leg-raise': { rig: 'crunch', flat: 2, free: 1, g: 5, f: 7, el: .28 }, 'hanging-knee-raise': { rig: 'palang', g: 6, o: .3, free: 1, f: 6, az: .6, el: .08 }, 'mountain-climber': { flat: 2, g: 5, o: .4, f: 9, el: .22 },
    /* pemanasan dan pendinginan. R/L: letak tangan kanan/kiri [x, y, z] di awal dan akhir (loc: relatif terhadap dada), ra/la: lengkung lintasannya, Rh/Lh: arah siku,
       fz: jarak kaki awal-akhir, fr/fl: arah telapak kaki kanan/kiri, tw: putar badan, ar: lengkung punggung, hts: arah kepala, open: tangan terbuka */
    'high-knees': { open: 1, th: 'x', f: 8, R: [[186, 160, 27], [220, 112, 17]], L: [[220, 112, -17], [186, 160, -27]], Rh: [-1, -.2, .15], Lh: [-1, -.2, -.15], fr: [[18, 10], [20, 6]], fl: [[20, 6], [18, 10]], az: .55 },
    'jumping-jack': { open: 1, th: 'x', R: [[192, 170, 28], [194, 38, 20]], L: [[192, 170, -28], [194, 38, -20]], ra: [6, 0, 62], la: [6, 0, -62], Rh: [-.6, -.2, 1], Lh: [-.6, -.2, -1], fz: [5, 36], az: 1.25, el: .1 },
    'ayunan-lengan': { open: 1, th: 'x', R: [[180, 103, 92], [232, 126, -24]], L: [[180, 103, -92], [240, 114, 24]], ra: [34, 0, 14], la: [34, 0, -14], Rh: [.1, -.45, 1], Lh: [.1, -.15, -1], az: 1.05, el: .15 },
    'ayunan-kaki': { open: 1, th: 'x', f: 8, R: [[196, 158, 23], [196, 158, 23]], L: [[196, 158, -23], [196, 158, -23]], Rh: [-.5, 0, 1], Lh: [-.5, 0, -1], fr: [[12, 16], [18, -4]], az: .4 },
    'squat-tanpa-beban': { open: 1, th: 'x', g: -4, o: .15, f: 19, ko: .3 },
    'lunge-putar': { open: 1, th: 'x', loc: 1, f: 10, tw: [0, -42], R: [[30, -14, 3], [30, -14, 3]], L: [[31, -13, -3], [31, -13, -3]], Rh: [-.2, -.7, 1], Lh: [-.2, -.7, -1], az: .75 },
    'cat-cow': { rig: 'matras', mx: [78, 252], flat: 2, g: 1, o: .1, f: 9, ar: [-30, 32], hts: [15, 128], fr: [[-20, 3], [-20, 3]], fl: [[-20, 3], [-20, 3]], el: .2, az: .35 },
    'glute-bridge': { rig: 'matras', mx: [72, 262], flat: 2, g: 14, o: .3, f: 11, ht: -90, el: .22, az: .45 },
    'regang-paha-depan': { open: 1, th: 'x', f: 7, R: [[170, 172, 20], [172, 169, 20]], L: [[222, 140, -56], [222, 140, -56]], Rh: [-1, 0, .4], Lh: [-.4, -1, -.3], fr: [[-8, -20], [-8, -20]], az: .35 },
    'regang-paha-belakang': { rig: 'matras', mx: [92, 262], open: 1, th: 'z', g: -6, o: .3, f: 7, free: 1, ar: [8, 14], hts: [50, 62], el: .2, az: .4 },
    'regang-betis': { rig: 'dinding', flat: 3, g: 2, o: .2, f: 8, az: -.55, el: .14 },
    'regang-pinggul': { rig: 'matras', mx: [84, 276], open: 1, th: 'z', g: -14, o: .5, f: 10, fr: [[-20, 3], [-20, 3]], fl: [[20, 6], [20, 6]], az: .4, el: .16 },
    'childs-pose': { rig: 'matras', mx: [118, 330], flat: 2, g: 2, o: .3, f: 12, ko: .25, ar: [16, 18], hts: [122, 126], fr: [[-20, 3], [-20, 3]], fl: [[-20, 3], [-20, 3]], az: .45, el: .26 },
    cobra: { rig: 'matras', mx: [30, 252], flat: 2, g: 8, o: .25, f: 8, pt: 84, hts: [24, 16], fr: [[-20, 3], [-20, 3]], fl: [[-20, 3], [-20, 3]], az: .45, el: .2 },
    'regang-bahu': { open: 1, th: 'x', loc: 1, R: [[36, 13, -36], [33, 13, -39]], L: [[37, 9, 0], [34, 9, -1]], Rh: [.3, -1, 0], Lh: [.3, -1, -.35], az: 1.1, el: .12 },
    'regang-trisep': { open: 1, th: 'x', loc: 1, R: [[-10, 24, 8], [-10, 22, 5]], L: [[-5, 54, 3], [-6, 53, -1]], Rh: [.1, 1, .15], Lh: [-.1, .3, -1], az: 1.1, el: .12 }
  };

  /* ---------- bahan ---------- */
  const mat = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ envMapIntensity: .42, color: new THREE.Color(c).convertSRGBToLinear(), roughness: r, metalness: m });
  const M = { body: mat('#ece8f8', .62), shoe: mat('#ffd23c', .5), hair: mat('#1b2a6b', .7), steel: mat('#d5dbee', .25, .8), dark: mat('#1a2452', .5, .15), pad: mat('#141f52', .75), plate: mat('#f7b90a', .5), rim: mat('#c99a10', .5), floor: mat('#1466b8', .9), mat2: mat('#1c2036', .7), edge: mat('#5cb0ff', .8) };
  const KEYS = { pec: 'dada', delt: 'bahu', tri: 'trisep', bi: 'bisep', back: 'punggung', abs: 'perut', glute: 'bokong', quad: 'paha depan', ham: 'paha belakang', calf: 'betis' };
  /* otot aktif diwarnai di permukaan tubuh: aH = 0..1 per titik, uUp = kuatnya kontraksi */
  const hot = { uRed: { value: new THREE.Color('#ff3b2b').convertSRGBToLinear() }, uUp: { value: 0 } }, skins = [];
  /* kulit: tekstur + celana dilukis per piksel (aP.x paha, aP.y pinggang) + otot aktif (aH) */
  const paint = m => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, hot);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; attribute vec2 aP; varying float vH; varying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = aH; vP = aP;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; varying vec2 vP; uniform vec3 uRed; uniform float uUp;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat pk = min(vP.x, vP.y), aa = fwidth(pk) + .001, sh = smoothstep(-aa, aa, pk); vec3 kain = vec3(.012, .02, .075); kain = mix(kain, vec3(.9, .56, .03), smoothstep(.0, aa, vP.x - .012) * (1. - smoothstep(.0, aa, vP.x - .04))); kain = mix(kain, vec3(.03, .045, .13), 1. - smoothstep(-aa, aa, vP.y - .07)); diffuseColor.rgb = mix(diffuseColor.rgb, kain, sh);\nfloat hh = smoothstep(.1, .85, vH); diffuseColor.rgb = mix(diffuseColor.rgb, uRed * (.55 + .6 * dot(diffuseColor.rgb, vec3(.33))), hh * .74);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .92, sh);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uRed * hh * uUp;') }; return m };

  /* ---------- pembentuk ---------- */
  const scene = new THREE.Scene(), fig = new THREE.Group(); scene.add(fig);
  /* normal yang sama untuk titik yang berhimpit, supaya tidak ada garis sambungan */
  const smooth = g => { g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, m = new Map(), k = i => [0, 1, 2].map(j => Math.round(P.array[i * 3 + j] * 50)).join(); for (let i = 0; i < P.count; i++) { const q = k(i), v = m.get(q) || new V(); v.x += N.getX(i); v.y += N.getY(i); v.z += N.getZ(i); m.set(q, v) } for (let i = 0; i < P.count; i++) { const v = m.get(k(i)).clone().normalize(); N.setXYZ(i, v.x, v.y, v.z) } return g };
  const add = (geo, m, par, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o };
  const cyl = (r, h, s = 32) => new THREE.CylinderGeometry(r, r, h, s), cylZ = (r, h, s) => cyl(r, h, s).rotateX(PI / 2), cylX = (r, h, s) => cyl(r, h, s).rotateZ(PI / 2);
  const ext = (pts, d, b) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 8 }).translate(0, 0, -d / 2) };

  /* ---------- tubuh manusia (MakeHuman, CC0) ---------- */
  const K = 12.92, KT = 1.05, YH = .65, XH = -.12, B = {};
  const un = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer };
  const rest = q => new V((q[0] - XH) * K, (q[1] - YH) * K, q[2] * K);
  HM.names.forEach((n, i) => { const b = HM.bones[n]; B[n] = { i, h: rest(b.h), t: rest(b.t) } });
  const tex = {}; await Promise.all(Object.entries(HM.tex).map(async ([k, u]) => { const im = new Image(); im.src = u; await im.decode(); const t = tex[k] = new THREE.Texture(im); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.needsUpdate = true }));
  const mesh = {}, bonesArr = HM.names.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b }), skel = new THREE.Skeleton(bonesArr, bonesArr.map(() => new THREE.Matrix4()));
  const human = (k, m) => { const d = HM.parts[k], p = new Uint16Array(un(d.p)), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) { const j = i % 3, v = HM.lo[j] + p[i] / 65535 * (HM.hi[j] - HM.lo[j]); P[i] = (v - (j === 0 ? XH : j === 1 ? YH : 0)) * K }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(un(d.u)), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(un(d.i)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(un(d.w)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(un(d.x)), 1)); smooth(g);
    const o = mesh[k] = new THREE.SkinnedMesh(g, m); o.bindMode = 'detached'; o.bind(skel, new THREE.Matrix4()); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; fig.add(o); return o };
  const std = o => new THREE.MeshStandardMaterial(o), lin = c => new THREE.Color(c).convertSRGBToLinear();
  const body = human('body', paint(std({ map: tex.skin, color: lin('#eecbae'), roughness: .56, envMapIntensity: .75 })));
  human('shoes', std({ map: tex.shoes, roughness: .7, color: lin('#ffffff') }));
  human('hair', std({ map: tex.hair, roughness: .7, envMapIntensity: .5, side: THREE.DoubleSide, alphaTest: .6, color: lin('#b9aaa0') }));
  { const h = new THREE.SkinnedMesh(mesh.hair.geometry, std({ map: tex.hair, roughness: .7, envMapIntensity: .5, side: THREE.DoubleSide, transparent: true, depthWrite: false, color: lin('#b9aaa0') })); h.bindMode = 'detached'; h.bind(skel, new THREE.Matrix4()); h.frustumCulled = false; h.renderOrder = 2; fig.add(h) }
  human('brow', std({ map: tex.brow, roughness: .9, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })).castShadow = false;
  human('eyes', std({ map: tex.eyes, roughness: .12 }));

  /* daerah otot di permukaan tubuh, dihitung dari letak titik terhadap tulang */
  const zone = {}; {
    const g = body.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.attributes.skinIndex, n = P.count, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
    for (const k in KEYS) zone[k] = new Float32Array(n);
    const aP = new Float32Array(n * 2), seg = (v, a, b) => { const d = b.clone().sub(a), l = d.length(); d.divideScalar(l); const r = v.clone().sub(a), t = r.dot(d); return { t: t / l, o: r.addScaledVector(d, -t) } };
    const win = (t, a, b, f = .12) => sm(a - f, a + f, t) * (1 - sm(b - f, b + f, t)), ell = (v, c, r) => 1 - sm(.7, 1.25, Math.hypot((v.x - c[0]) / r[0], (v.y - c[1]) / r[1], (v.z - c[2]) / r[2]));
    const names = HM.names, sk = body.geometry.attributes.skinWeight, off = [];
    for (let i = 0; i < n; i++) {
      const v = new V(P.getX(i), P.getY(i), P.getZ(i)), nn = new V(N.getX(i), N.getY(i), N.getZ(i)), S = v.z > 0 ? '.R' : '.L', az = new V(v.x, v.y, Math.abs(v.z)), wt = { arm: 0, fore: 0, leg: 0, shin: 0, tor: 0, head: 0 };
      for (let j = 0; j < 4; j++) { const b = names[I.array[i * 4 + j]], w = sk.array[i * 4 + j] / 255; wt[/^(upperarm|shoulder)/.test(b) ? 'arm' : /^(lowerarm|wrist|finger)/.test(b) ? 'fore' : /^upperleg/.test(b) ? 'leg' : /^(lowerleg|foot|toe)/.test(b) ? 'shin' : /^(neck|head)/.test(b) ? 'head' : 'tor'] += w }
      const L = seg(v, B['upperleg01' + S].h, B['lowerleg01' + S].h), C = seg(v, B['lowerleg01' + S].h, B['foot' + S].h), A = seg(v, B['upperarm01' + S].h, B['lowerarm01' + S].h), thigh = Math.min(1, wt.leg + wt.shin * .6);
      zone.quad[i] = thigh * win(L.t, .16, .88, .1) * sm(-.15, .4, nn.x);
      zone.ham[i] = thigh * win(L.t, .24, .92, .1) * sm(.05, .5, -nn.x);
      zone.glute[i] = ell(az, [-9, -1, 9.5], [12, 12.5, 12]) * sm(-.2, .2, -nn.x);
      zone.calf[i] = Math.min(1, wt.shin * 1.4) * win(C.t, .1, .56, .1) * sm(-.05, .45, -nn.x);
      const up = B['upperarm01' + S].h, el = B['lowerarm01' + S].h.clone().sub(up).normalize(), out = new V(0, 0, v.z > 0 ? 1 : -1).addScaledVector(el, -el.z * (v.z > 0 ? 1 : -1)).normalize();
      zone.delt[i] = Math.min(1, (wt.arm + wt.tor * .5) * 1.5) * win(A.t, -.22, .4, .13) * sm(-.55, .1, nn.dot(out)) * (1 - wt.fore) * (1 - sm(9, 13.5, A.o.length()));
      zone.bi[i] = Math.min(1, wt.arm + wt.fore * .5) * win(A.t, .36, .92, .1) * sm(-.1, .45, nn.x);
      zone.tri[i] = Math.min(1, wt.arm + wt.fore * .5) * win(A.t, .26, .9, .1) * sm(-.1, .45, -nn.x);
      const ch = Math.min(1, wt.tor + wt.arm * .6) * (1 - wt.head);
      zone.pec[i] = ch * ell(az, [9, 43, 11.5], [14, 10.5, 13.5]) * sm(0, .35, nn.x) * sm(0, 2.2, az.z);
      zone.abs[i] = ch * ell(az, [11, 25, 0], [17, 23, 11.5]) * sm(.15, .55, nn.x);
      zone.back[i] = ch * Math.max(ell(az, [-9, 32, 13], [13, 19, 13]), ell(az, [-8, 55, 8], [10, 13, 14])) * sm(-.1, .35, -nn.x) * sm(-.4, 1.8, az.z);
      const legish = wt.leg + wt.shin > .02, no = wt.arm + wt.fore > .4;
      aP[i * 2] = no ? -1 : legish || v.y < -8 ? (.5 - L.t) : 1; aP[i * 2 + 1] = no ? -1 : (15.5 - v.y) / 55;
      off.push(sm(0, .035, Math.min(aP[i * 2], aP[i * 2 + 1])) * .38);
    }
    for (let i = 0; i < n; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * off[i], P.getY(i) + N.getY(i) * off[i], P.getZ(i) + N.getZ(i) * off[i]);
    g.setAttribute('aP', new THREE.BufferAttribute(aP, 2)); g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(n), 1));
  }

  /* ---------- alat ---------- */
  const barbell = new THREE.Group(); scene.add(barbell);
  add(cylZ(1.5, 176, 16), M.steel, barbell);
  for (const s of [1, -1]) { add(cylZ(26, 6, 56), M.plate, barbell, 0, 0, s * 72); add(new THREE.TorusGeometry(20, 1.1, 10, 56), M.rim, barbell, 0, 0, s * 75.2); add(cylZ(18, 5, 48), M.dark, barbell, 0, 0, s * 78); add(cylZ(4, 8, 24), M.steel, barbell, 0, 0, s * 83) }
  const db = [1, -1].map(() => { const g = new THREE.Group(); scene.add(g); add(cylX(1.7, 16, 14), M.steel, g); for (const s of [1, -1]) { add(cylX(8, 9, 6), M.plate, g, s * 10.5); add(cylX(5, 1.5, 24), M.dark, g, s * 15.6) } return g });
  const kb = new THREE.Group(); scene.add(kb); add(new THREE.SphereGeometry(12.5, 36, 26).scale(1, .94, 1), M.plate, kb, 0, -21, 0); add(cylX(12.6, .1), M.plate, kb, 0, -21, 0).visible = false; add(new THREE.TorusGeometry(8.2, 1.9, 12, 36, PI * 1.25).rotateZ(-PI * .125).rotateY(PI / 2), M.dark, kb, 0, -7.4, 0); add(cyl(8, 2, 36), M.dark, kb, 0, -32.4, 0);
  const ropes = [0, 1, 2].map(i => add(cyl(i ? 1.5 : .7, 1, 12).translate(0, .5, 0), i ? M.pad : M.steel, scene)), knob = [0, 1].map(() => add(new THREE.SphereGeometry(3.2, 18, 14), M.dark, scene));
  const cable = add(cyl(.7, 1, 10).translate(0, .5, 0), M.steel, scene), grips = {};
  const gr = (n, len) => { const g = grips[n] = new THREE.Group(); scene.add(g); add(cylZ(1.7, len, 16), M.steel, g); for (const s of [1, -1]) add(cylZ(2.4, 14, 16), M.dark, g, 0, 0, s * (len / 2 - 7)) };
  gr('lat-pulldown', 108); gr('triceps-pushdown', 38); gr('seated-row', 30);
  const rigs = {}, movers = {};
  const rig = (id, f) => { const g = rigs[id] = new THREE.Group(); scene.add(g); f((x, y, w, h, d, m = M.dark, z = 0) => { const b = Math.min(1.6, w / 3, h / 3); return add(ext([[-w / 2 + b, -h / 2 + b], [w / 2 - b, -h / 2 + b], [w / 2 - b, h / 2 - b], [-w / 2 + b, h / 2 - b]], d - 2 * b, b), m, g, x + w / 2 - 200, 282 - y - h / 2, z) }, g) };
  const tower = (box, id, x) => { for (const s of [1, -1]) box(x, 14, 7, 268, 7, M.dark, s * 17); box(x, 8, 7, 7, 41); box(x - 3, 276, 30, 6, 48); for (let i = 0; i < 6; i++) box(x - 1, 232 + i * 7, 9, 6, 25, M.pad); movers[id] = box(x - 1, 218, 9, 13, 25, M.plate) };
  rig('bench-press', box => { box(105, 224, 135, 9, 30, M.pad); box(108, 233, 128, 4, 12); for (const x of [120, 216]) { box(x, 236, 7, 42, 7); box(x - 1, 277, 9, 5, 44) } for (const s of [1, -1]) { box(112, 146, 6, 134, 6, M.dark, s * 46); box(104, 277, 34, 5, 7, M.dark, s * 46); box(116, 146, 9, 4, 6, M.steel, s * 46) } });
  rig('hip-thrust', box => { box(80, 226, 62, 11, 124, M.pad); for (const s of [1, -1]) { box(90, 236, 40, 5, 7, M.dark, s * 45); box(107, 240, 7, 38, 7, M.dark, s * 45); box(88, 277, 44, 5, 7, M.dark, s * 45) } });
  rig('crunch', box => box(92, 277, 205, 5, 76, M.pad));
  rig('lat-pulldown', (box, g) => { tower(box, 'lat-pulldown', 306); box(198, 8, 112, 7, 8); add(cylZ(7, 4, 28), M.steel, g, 4, 266, 0); box(154, 227, 56, 9, 36, M.pad); box(178, 235, 8, 44, 8); box(160, 277, 150, 5, 10); box(224, 197, 84, 6, 7); add(cylZ(7.5, 58, 28), M.pad, g, 30, 84, 0) });
  rig('seated-row', (box, g) => { tower(box, 'seated-row', 330); add(cylZ(6, 4, 28), M.steel, g, 126, 74, 0); box(134, 249, 86, 8, 34, M.pad); box(146, 256, 8, 23, 24); box(150, 266, 182, 6, 8); box(276, 222, 6, 46, 60) });
  rig('triceps-pushdown', (box, g) => { tower(box, 'triceps-pushdown', 284); box(214, 8, 76, 7, 8); add(cylZ(7, 4, 28), M.steel, g, 20, 266, 0) });
  const rod = (g, a, b, rr, m, z = 0, z2 = z) => { const A = W(...a, z), B = W(...b, z2), o = add(cyl(rr, A.distanceTo(B), 18), m, g, ...A.clone().add(B).multiplyScalar(.5).toArray()); o.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize()); return o };
  /* bantalan miring: titik tengah, panjang, sudut */
  const pad = (box, x, y, l, a, d = 30, t = 9) => { const o = box(x - l / 2, y - t / 2, l, t, d, M.pad); o.rotation.z = a; return o };
  const kaki2 = (box, x1, x2, y) => { for (const x of [x1, x2]) { box(x, y, 7, 278 - y, 7); box(x - 1, 277, 9, 5, 44) } };
  rig('flat', box => { box(105, 224, 135, 9, 30, M.pad); box(108, 233, 128, 4, 12); kaki2(box, 120, 216, 236) });
  rig('box', box => { box(78, 224, 54, 9, 84, M.pad); box(82, 233, 46, 4, 60); for (const s of [1, -1]) for (const x of [84, 118]) box(x, 236, 7, 46, 7, M.dark, s * 30) });
  rig('rowbench', box => { box(98, 224, 150, 9, 30, M.pad, -19); box(102, 233, 142, 4, 12, M.dark, -19); for (const x of [112, 226]) { box(x, 236, 7, 42, 7, M.dark, -19); box(x - 1, 277, 9, 5, 36, M.dark, -19) } });
  rig('incline', (box, g) => { box(170, 226, 52, 9, 30, M.pad); pad(box, 141, 192, 92, -.695); box(182, 235, 9, 42, 9); box(110, 277, 105, 5, 9); box(108, 277, 9, 5, 44); box(208, 277, 9, 5, 44); rod(g, [140, 200], [150, 278], 2.6, M.steel) });
  rig('seat', (box, g) => { box(170, 226, 52, 9, 30, M.pad); pad(box, 165, 180, 84, -1.466); box(182, 235, 9, 42, 9); box(132, 277, 84, 5, 9); box(130, 277, 9, 5, 44); box(208, 277, 9, 5, 44); rod(g, [160, 200], [140, 278], 2.6, M.steel) });
  rig('dips', (box, g) => { for (const s of [1, -1]) { rod(g, [150, 154], [254, 154], 2.4, M.steel, s * 27.5); for (const x of [150, 254]) rod(g, [x, 153], [x, 280], 2.8, M.dark, s * 27.5, s * 34); box(140, 277, 124, 5, 9, M.dark, s * 34) } box(136, 277, 9, 5, 77) });
  let matras; rig('matras', box => { matras = box(150, 277, 100, 5, 76, M.pad) });
  rig('dinding', box => { box(276, 72, 8, 210, 130, M.pad); box(270, 277, 22, 5, 136); box(275, 68, 10, 5, 134, M.steel) });
  rig('palang', (box, g) => { add(cylZ(1.7, 150, 16), M.steel, g, 4, 260, 0); for (const s of [1, -1]) { box(200, 12, 8, 268, 8, M.dark, s * 78); box(160, 277, 88, 5, 9, M.dark, s * 78) } box(200, 10, 8, 8, 160) });
  rig('face-pull', (box, g) => { tower(box, 'face-pull', 292); box(280, 82, 14, 8, 10); add(cylZ(6, 4, 28), M.steel, g, 79, 196, 0) });
  let sled; rig('leg-press', (box, g) => { box(128, 247, 58, 9, 40, M.pad); pad(box, 109, 217, 86, -.61, 40); pad(box, 78, 190, 26, -.61, 24); box(150, 256, 9, 24, 30); rod(g, [104, 228], [120, 279], 3, M.dark); box(96, 277, 214, 5, 60); for (const s of [1, -1]) { rod(g, [196, 262], [318, 140], 3, M.steel, s * 34); rod(g, [312, 146], [304, 279], 3.4, M.dark, s * 34); rod(g, [152, 230], [152, 258], 2, M.steel, s * 34); rod(g, [138, 230], [166, 230], 2.4, M.dark, s * 34) }
    sled = new THREE.Group(); g.add(sled); add(new THREE.BoxGeometry(6, 58, 74), M.dark, sled, 4, 0, 0); add(new THREE.BoxGeometry(2, 54, 70), M.pad, sled, .6, 0, 0); add(new THREE.BoxGeometry(34, 8, 60), M.dark, sled, 22, -26, 0); for (const s of [1, -1]) { add(cylZ(20, 6, 48), M.plate, sled, 26, 0, s * 47); add(cylZ(2.4, 30, 16), M.steel, sled, 26, 0, s * 38) } });
  let lever2, roller2; rig('leg-curl', (box, g) => { box(152, 224, 144, 9, 36, M.pad); box(156, 233, 136, 4, 12); kaki2(box, 168, 272, 236); for (const s of [1, -1]) { rod(g, [264, 247], [280, 247], 2.2, M.dark, s * 27.5); rod(g, [272, 247], [272, 236], 2, M.steel, s * 27.5, s * 14) } box(137, 209, 24, 6, 6, M.dark, 26); box(152, 212, 7, 20, 6, M.dark, 26); lever2 = add(cyl(2.4, 1, 16).translate(0, .5, 0), M.steel, g); add(cylZ(5, 6, 24), M.dark, g, -59, 70, 26); roller2 = new THREE.Group(); g.add(roller2); add(cylZ(6, 44, 28), M.pad, roller2); add(cylZ(1.8, 58, 14), M.steel, roller2) });
  let lever, roller;
  rig('leg-extension', (box, g) => { box(144, 220, 76, 10, 48, M.pad); const b = box(136, 138, 9, 82, 42, M.pad); b.rotation.z = .16; box(172, 229, 10, 50, 10); box(140, 277, 80, 5, 48); for (const s of [1, -1]) { box(164, 204, 12, 4, 4, M.steel, s * 30); box(168, 206, 4, 24, 4, M.steel, s * 30) } lever = add(cyl(2.4, 1, 16).translate(0, .5, 0), M.steel, g, 29, 76, 26); add(cylZ(5, 6, 24), M.dark, g, 29, 76, 26); roller = new THREE.Group(); g.add(roller); add(cylZ(6, 44, 28), M.pad, roller); add(cylZ(1.8, 58, 14), M.steel, roller) });

  const floor = add(cyl(1, 5, 96), M.floor, scene, 0, -2.6, 0), edge = add(new THREE.TorusGeometry(1, .006, 8, 128).rotateX(PI / 2), M.edge, scene, 0, 0, 0); edge.castShadow = floor.castShadow = false;

  /* ---------- kerangka ---------- */
  const m4 = new THREE.Matrix4(), Q = THREE.Quaternion, X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
  const place = (g, a, b, hint) => { const y = b.clone().sub(a).normalize(), x = hint.clone().addScaledVector(y, -hint.dot(y)).normalize(); g.position.copy(a); g.quaternion.setFromRotationMatrix(m4.makeBasis(x, y, new V().crossVectors(x, y))) };
  const ik = (A, B, l1, l2, hint) => { const u = B.clone().sub(A), D = u.length() || 1; u.divideScalar(D); const d = Math.min(D, l1 + l2 - .12), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), n = hint.clone().addScaledVector(u, -hint.dot(u)).normalize(); return { J: A.clone().addScaledVector(u, a).addScaledVector(n, h), B: A.clone().addScaledVector(u, d), n } };
  const bend = (dx, dy, dir, z) => { const l = Math.hypot(dx, dy) || 1; return new V(-dy / l * dir, -dx / l * dir, z) };
  const basis = (y, h) => { const x = h.clone().addScaledVector(y, -h.dot(y)).normalize(); return new Q().setFromRotationMatrix(m4.makeBasis(x, y, new V().crossVectors(x, y))) };
  const rot = (ax, a) => new Q().setFromAxisAngle(ax, a), lean = T => rot(Z, -T), sub = (a, b) => a.clone().sub(b), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t) };
  /* putaran di sekitar sumbu u saja, sebanyak f bagian */
  const twist = (q, u, f) => { const d = q.x * u.x + q.y * u.y + q.z * u.z; let a = 2 * Math.atan2(d, q.w); if (a > PI) a -= 2 * PI; if (a < -PI) a += 2 * PI; return rot(u, a * f) };
  const SPINE = [['root', 0], ['spine05', .12], ['spine04', .36], ['spine03', .62], ['spine02', .86], ['spine01', 1]], NECK = [['neck01', .25], ['neck02', .5], ['neck03', .75], ['head', 1]];
  const len = (a, b) => B[a].h.distanceTo(B[b].h), FT = sub(B['toe.R'].h, B['foot.R'].h), R = Math.hypot(FT.x, FT.y), BASE = Math.atan2(-FT.y, FT.x), BALL = 5.5, AH = 10.8;
  const RS = {}; for (const S of ['.R', '.L']) {
    const u = B['upperarm01' + S].h, j = B['lowerarm01' + S].h, w = B['wrist' + S].h, hp = B['upperleg01' + S].h, kn = B['lowerleg01' + S].h, an = B['foot' + S].h, pole = (a, b, c) => { const d = sub(c, a).normalize(), r = sub(b, a); return r.addScaledVector(d, -r.dot(d)).normalize() };
    const a1 = sub(j, u).normalize(), a2 = sub(w, j).normalize(), n = pole(u, j, w), b1 = sub(kn, hp).normalize(), b2 = sub(an, kn).normalize(), f = sub(B['finger3-1' + S].h, w).normalize(), t = sub(B['finger2-1' + S].h, B['finger5-1' + S].h);
    RS[S] = { a1, a2, qa1: basis(a1, n).invert(), qa2: basis(a2, n).invert(), b1, b2, qb1: basis(b1, X).invert(), qb2: basis(b2, X).invert(), qh: basis(f, t).invert(), gA: len('wrist' + S, 'finger3-1' + S) * .92 };
  }

  function solve(e, p) {
    const c = C[e.id] || {}, a = { ...e.p[0], ...c.p?.[0] }, b = { ...e.p[1], ...c.p?.[1] }, k = 4 * p * (1 - p), rad = PI / 180, T = (a.t + ((c.up ? -c.up : b.t) - a.t) * p) * rad, Pt = c.pt ? c.pt * rad : T;
    const H = mix(a.h, b.h, p); if (c.dy) H[1] += c.dy[0] + (c.dy[1] - c.dy[0]) * p;
    const D = {}, pos = {}, put = (n, q, x) => { D[n] = q; pos[n] = x }, O = W(...H), pts = [];
    /* tulang belakang dan leher */
    const ht = c.ht !== undefined ? c.ht * rad : T > 0 && !c.flat ? T * .62 : c.pt ? T * .8 : T, PR = v => v ? (v[0] + (v[1] - v[0]) * p) * rad : 0, TW = PR(c.tw), AR = PR(c.ar), HT = c.hts ? PR(c.hts) : ht; let prev = null;
    for (const [n, f] of [...SPINE, ...NECK.map(([n, f]) => [n, f, 1])]) { const nk = n.startsWith('neck') || n === 'head', ang = nk ? T + AR + (HT - T - AR) * f : Pt + (T - Pt) * f + AR * (2 * f - 1), q = TW ? lean(ang).multiply(rot(Y, TW * (nk ? 1 - .4 * f : f))) : lean(ang); let x; if (!prev) x = O.clone().add(B[n].h.clone().applyQuaternion(q)); else { const d = sub(B[n].h, B[prev].h); if (!nk) d.y *= KT; x = pos[prev].clone().add(d.applyQuaternion(D[prev])) } put(n, q, x); prev = n }
    pts.push(pos.head.clone().add(new V(0, 21, 0).applyQuaternion(D.head)), O);
    const RT = D.spine01, sh0 = s => { const d = sub(B['upperarm01' + (s > 0 ? '.R' : '.L')].h, B.spine01.h); return pos.spine01.clone().add(d.applyQuaternion(RT)) };
    const at = (l, o) => [H[0] + Math.sin(T) * l + Math.cos(T) * o, H[1] - Math.cos(T) * l + Math.sin(T) * o];
    const S2 = sh0(1), sx = S2.x + 200, sy = 282 - S2.y; let rel = a.A ? null : mix(a.a, b.a, p); const ar = c.arc || e.arc; if (rel && ar && !e.front) rel = rel.map((v, i) => v + ar[i] * k);
    if (rel && !e.bar) { const d = Math.hypot(...rel), g = 1 + .12 * ss(58, 71, d); rel = rel.map(v => v * g) }
    const ha = e.bar === 'back' ? at(...(c.bk || [62.5, -15])) : e.bar === 'hip' ? at(3, 16.5) : a.A ? mix(a.A, b.A, p) : [sx + rel[0], sy + rel[1]];
    let F = mix(a.f, b.f, p); if (e.farc) F = F.map((v, i) => v + e.farc[i] * k); const fv = mix(a.v || [20, 6], b.v || [20, 6], p);
    const grip = [], out = { th: [] }, gw = c.gp ? c.gp[0] + (c.gp[1] - c.gp[0]) * p : c.g ?? 4, gm = a.g && mix(a.g, b.g || a.g, p);
    for (const s of [1, -1]) {
      const S = s > 0 ? '.R' : '.L', r = RS[S];
      const sup = c.sup && s < 0, fl = sup ? 2 : c.flat; let G, hint;
      if (e.front) { const q = mix(a.a, b.a, p).map((x, i) => x + e.arc[i] * k); G = new V(S2.x + 5, S2.y - q[1] * 1.08, s * (25 + q[0] * 1.08)); hint = new V(-1, -.15, 0) }
      else if (c.R) { const q = mix(...c[s > 0 ? 'R' : 'L'], p), o = c[s > 0 ? 'ra' : 'la'], hh = c[s > 0 ? 'Rh' : 'Lh']; if (o) o.forEach((v, i) => q[i] += v * k); G = c.loc ? pos.spine01.clone().add(new V(...q).applyQuaternion(RT)) : W(...q); hint = new V(...(Array.isArray(hh[0]) ? mix(...hh, p) : hh)); if (c.loc) hint.applyQuaternion(RT) }
      else if (sup) { G = W(...c.sup, s * 24); hint = new V(-1, .2, s * .2) }
      else { G = W(...ha, s * (22 + gw + 1.5)); hint = c.hint ? new V(c.hint[0], c.hint[1], s * c.hint[2]) : bend(ha[0] - sx, ha[1] - sy, e.eb, s * (c.o ?? .08)) }
      /* tulang belikat ikut terangkat dan maju bersama lengan */
      const dl = sub(G, sh0(s)).normalize().applyQuaternion(RT.clone().invert()), ev = Math.acos(cl(-dl.y, -1, 1)) / rad, lift = ss(35, 175, ev) * 30 * rad, fwd = dl.x * 9 * rad * ss(10, 60, ev);
      const qc = RT.clone().multiply(rot(X, -s * lift)).multiply(rot(Y, s * fwd)), cx = pos.spine01.clone().add(sub(B['clavicle' + S].h, B.spine01.h).applyQuaternion(RT)); put('clavicle' + S, qc, cx);
      const A = cx.clone().add(sub(B['upperarm01' + S].h, B['clavicle' + S].h).applyQuaternion(qc));
      /* pergelangan dicari dari titik genggam: jari mengikuti lengan bawah, ibu jari sejajar batang */
      const l1 = len('upperarm01' + S, 'lowerarm01' + S), l2 = len('lowerarm01' + S, 'wrist' + S); let th = e.id === 'bicep-curl' ? new V(0, 0, s) : c.th === 'z' || sup ? new V(0, 0, -s) : c.th ? X : e.prop === 'db' || e.id === 'leg-extension' ? X : new V(0, 0, -s), arm, f, t, pn, w = G.clone();
      for (let i = 0; i < 5; i++) { arm = ik(A, w, l1, l2, hint); const u = sub(arm.B, arm.J).normalize(); if (c.th === 'ham') th = new V(-u.y, u.x, 0).normalize(); if (c.open) { f = u; t = th.clone().addScaledVector(f, -th.dot(f)).normalize() } else if (fl === 3) { f = Y.clone(); t = new V(0, 0, -s) } else if (fl === 2) { f = X.clone(); t = th.clone() } else if (e.id === 'crunch') { f = u; t = new V(-u.y, u.x, 0).normalize() } else { f = u.clone().addScaledVector(th, -u.dot(th)).normalize(); f = f.lerp(u, .25).normalize(); t = th.clone().addScaledVector(f, -th.dot(f)).normalize() } pn = new V().crossVectors(t, f).multiplyScalar(s); if (fl || c.open || e.id === 'crunch') break; w = G.clone().addScaledVector(f, -r.gA).addScaledVector(pn, -3.1) }
      const u1 = sub(arm.J, A).normalize(), u2 = sub(arm.B, arm.J).normalize(), dU = basis(u1, arm.n).multiply(r.qa1), dF = basis(u2, arm.n).multiply(r.qa2), dH = basis(f, t).multiply(r.qh);
      const sw = new Q().setFromUnitVectors(r.a1.clone().applyQuaternion(qc), u1).multiply(qc), tu = twist(dU.clone().multiply(sw.clone().invert()), u1, .45);
      put('shoulder01' + S, qc.clone().slerp(sw, .3), cx.clone().add(sub(B['shoulder01' + S].h, B['clavicle' + S].h).applyQuaternion(qc)));
      put('upperarm01' + S, tu.multiply(sw), A); put('upperarm02' + S, dU, A.clone().addScaledVector(u1, len('upperarm01' + S, 'upperarm02' + S)));
      const tw = dH.clone().multiply(dF.clone().invert()); put('lowerarm01' + S, twist(tw, u2, .22).multiply(dF), arm.J); put('lowerarm02' + S, twist(tw, u2, .68).multiply(dF), arm.J.clone().addScaledVector(u2, len('lowerarm01' + S, 'lowerarm02' + S)));
      put('wrist' + S, dH, arm.B);
      out.th.push(t); out.fore = u2; const flat = fl || c.open || e.id === 'crunch', cu = c.open ? [14, 20, 12] : flat ? [4, 6, 4] : [58, 84, 46], ax = new V().crossVectors(f, pn).normalize(), tx = new V().crossVectors(t, pn).normalize();
      for (let n = 1; n <= 5; n++) { let q = dH, pr = 'wrist' + S, an = 0; for (let j = 1; j <= 3; j++) { const nm = `finger${n}-${j}${S}`, x = pos[pr].clone().add(sub(B[nm].h, B[pr].h).applyQuaternion(D[pr])); an += n === 1 ? (flat ? 2 : [26, 34, 38][j - 1]) : cu[j - 1]; q = rot(n === 1 ? tx : ax, an * rad).multiply(dH); put(nm, q, x); pr = nm } }
      grip.push(flat ? arm.B.clone() : arm.B.clone().addScaledVector(f, r.gA).addScaledVector(pn, 3.1)); pts.push(arm.J, grip[grip.length - 1]);
      /* kaki */
      const bk = s < 0 && a.g, g = bk ? gm : F, fr = bk && c.gv, hp = O.clone().add(B['upperleg01' + S].h.clone().applyQuaternion(D.root)), an = W(...g, s * ((c.fz ? c.fz[0] + (c.fz[1] - c.fz[0]) * p : c.f ?? 11) + 3)), ft = c[s > 0 ? 'fr' : 'fl'], fd = ft && mix(...ft, p); an.y += AH - 10;
      const L1 = len('upperleg01' + S, 'lowerleg01' + S), L2 = len('lowerleg01' + S, 'foot' + S), leg = ik(hp, an, L1, L2, bend(g[0] - H[0], g[1] - H[1], -1, s * (c.ko ?? .06))), v1 = sub(leg.J, hp).normalize(), v2 = sub(leg.B, leg.J).normalize(), dT = basis(v1, leg.n).multiply(r.qb1), dS = basis(v2, leg.n).multiply(r.qb2);
      const sl = new Q().setFromUnitVectors(r.b1.clone().applyQuaternion(D.root), v1).multiply(D.root); put('upperleg01' + S, twist(dT.clone().multiply(sl.clone().invert()), v1, .45).multiply(sl), hp); put('upperleg02' + S, dT, hp.clone().addScaledVector(v1, len('upperleg01' + S, 'upperleg02' + S)));
      put('lowerleg01' + S, dS, leg.J); put('lowerleg02' + S, dS, leg.J.clone().addScaledVector(v2, len('lowerleg01' + S, 'lowerleg02' + S)));
      const ra = fd ? Math.atan2(-fd[1], fd[0]) + .2915 : fr ? Math.atan2(-c.gv[1], c.gv[0]) + .2915 : c.free ? Math.atan2(-fv[1], fv[0]) + .2915 : BASE - Math.asin(cl((leg.B.y - BALL) / R, -1, .97)), qf = rot(Y, -s * (c.ko ? .22 : .05)).multiply(rot(Z, ra)); put('foot' + S, qf, leg.B);
      put('toe' + S, c.free || fr || fd ? qf : rot(Y, -s * (c.ko ? .22 : .05)), leg.B.clone().add(sub(B['toe' + S].h, B['foot' + S].h).applyQuaternion(qf))); pts.push(leg.J, leg.B.clone().add(new V(24, -9, 0)), leg.B.clone().add(new V(-10, -9, 0)));
      if (s > 0) out.leg = leg;
    }
    const bar = grip[0].clone().add(grip[1]).multiplyScalar(.5);
    if (e.bar) { const q = W(...ha); bar.x = q.x; bar.y = q.y }
    return { ...out, grip, bar, pts, apply() { for (const n in D) { const o = B[n], M = bonesArr[o.i].matrixWorld; M.makeRotationFromQuaternion(D[n]); if (/^(spine)/.test(n)) M.scale(new V(1, KT, 1)); M.setPosition(pos[n]); M.multiply(m4.makeTranslation(-o.h.x, -o.h.y, -o.h.z)) } } };
  }

  let cur = null, act = {}, shown = null;
  function use(e) {
    if (cur === e) return; cur = e; const o = e.o.toLowerCase();
    for (const k in KEYS) act[k] = o.includes(KEYS[k]);
    { const a = body.geometry.attributes.aH; a.array.fill(0); for (const k in KEYS) if (act[k]) for (let i = 0; i < a.count; i++) a.array[i] = Math.max(a.array[i], zone[k][i]); a.needsUpdate = true }
    const c = C[e.id] || {}, rk = c.rig || e.id; for (const k in rigs) rigs[k].visible = k === rk; for (const k in grips) grips[k].visible = k === e.id; kb.visible = e.prop === 'kb'; for (const o of [...ropes, ...knob]) o.visible = !!c.rope;
    barbell.visible = e.prop === 'bar'; db.forEach((g, i) => g.visible = e.prop === 'db' && !(i && c.one)); cable.visible = !!grips[e.id];
    const bx = new THREE.Box3(), pts = []; for (const p of [0, .25, .5, .75, 1]) { const q = solve(e, p); pts.push(...q.pts); if (e.prop === 'bar') for (const z of [80, -80]) pts.push(new V(q.bar.x, q.bar.y + 22, z), new V(q.bar.x, q.bar.y - 22, z)) }
    if (c.mx) { const [a, b] = c.mx; matras.scale.x = (b - a) / 100; matras.position.x = (a + b) / 2 - 200; pts.push(W(a, 279, 38), W(b, 279, 38)) } if (rk === 'dinding') pts.push(W(292, 280, 66), W(286, 66, 66), W(286, 66, -66)); if (rk === 'palang') pts.push(W(204, 10, 82), W(204, 10, -82)); if (rk === 'leg-press') pts.push(W(312, 140, 40), W(312, 280, 40), W(78, 180, 12)); if (rk === 'box') pts.push(W(78, 280, 40), W(78, 224, -40)); if (rk === 'dips') pts.push(W(140, 280, 38), W(264, 280, 38)); if (movers[e.id]) pts.push(W(322, 10, 20), W(322, 282, 20)); pts.forEach(q => bx.expandByPoint(q));
    const ce = bx.getCenter(new V()); 
    const pr = Math.max(...pts.map(q => Math.hypot(q.x - ce.x, q.z))) + 16; fr = { x: ce.x, pr, q: pts.map(q => [Math.hypot(q.x - ce.x, q.z), q.y]) }; floor.scale.set(pr, 1, pr); floor.position.x = edge.position.x = ce.x; edge.scale.set(pr, 1, pr);
    key.position.set(ce.x + 130, 330, 210); key.target.position.set(ce.x, 60, 0); shown = null;
  }

  function pose(e, p) {
    use(e); if (shown === p) return; shown = p; dirty = true;
    const s = solve(e, p), up = e.br[0] === 'Tarik napas' ? 1 - p : p, h = s.bar; s.apply();
    const c = C[e.id] || {};
    s.grip.forEach((q, i) => { db[i].position.copy(q); db[i].rotation.set(0, e.id === 'bicep-curl' || c.th === 'z' ? PI / 2 : 0, c.th === 'ham' ? Math.atan2(s.th[i].y, s.th[i].x) : 0) });
    if (e.prop === 'kb') { kb.position.set(h.x, h.y, 0); const u = s.fore.clone().setZ(0).normalize(); kb.rotation.z = Math.atan2(u.x, -u.y) }
    if (c.rope) { const K = new V(Math.max(h.x + 14, s.grip[0].x + 14), h.y + (282 - c.to[1] - h.y) * .15, 0), T0 = W(...c.to), ln = (o, a, b) => { place(o, a, b, new V(0, .3, 1)); o.scale.y = a.distanceTo(b) }; ln(ropes[0], K, T0); s.grip.forEach((q, i) => { ln(ropes[i + 1], K, q); knob[i].position.copy(q).addScaledVector(q.clone().sub(K).normalize(), 5) }); movers[e.id].position.y = 282 - 224.5 + 46 * p }
    if (e.id === 'leg-press') { const B = s.leg.B; sled.position.set(B.x + 7.5, B.y + 7.5, 0); sled.rotation.z = PI / 4 }
    if (e.id === 'leg-curl') { const an = s.leg.B, sh = an.clone().sub(s.leg.J).normalize(), q = an.clone().add(new V(sh.y, -sh.x, 0).multiplyScalar(12.5)).addScaledVector(sh, -7), A = new V(-59, 70, 26), B = new V(q.x, q.y, 26); roller2.position.set(q.x, q.y, 0); place(lever2, A, B, new V(0, 0, 1)); lever2.scale.y = A.distanceTo(B) }
    barbell.position.set(h.x, h.y, 0); barbell.rotation.z = -h.x * .02;
    const g = grips[e.id]; if (g) { g.position.set(h.x, h.y, 0); const to = { 'lat-pulldown': [204, 16], 'seated-row': [326, 208], 'triceps-pushdown': [220, 16] }[e.id], A = new V(h.x, h.y, 0), B = W(...to); place(cable, A, B, new V(0, 0, 1)); cable.scale.y = A.distanceTo(B); const m = movers[e.id]; m.position.y = 282 - 224.5 + 46 * p }
    if (e.id === 'leg-extension') { const an = s.leg.B, sh = an.clone().sub(s.leg.J).normalize(), q = an.clone().add(new V(-sh.y, sh.x, 0).multiplyScalar(12.5)).addScaledVector(sh, -9); roller.position.set(q.x, q.y, 0); const A = new V(29, 76, 26), B = new V(q.x, q.y, 26); place(lever, A, B, new V(0, 0, 1)); lever.scale.y = A.distanceTo(B) }
    hot.uUp.value = .01 + .1 * up;
  }

  /* ---------- cahaya, kamera, tampilan ---------- */
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.outputEncoding = THREE.sRGBEncoding; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = .92; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  /* pantulan studio: ruangan gelap dengan panel lampu */
  { const st = new THREE.Scene(), pn = (c, k, w, h, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); st.add(o) }; st.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x3b4468, side: THREE.BackSide }))); pn('#ffffff', 7, 9, 6, 3, 13, 4); pn('#ffeedd', 5, 5, 9, 11, 4, 9); pn('#bcd0ff', 4, 5, 10, -12, 3, -8); pn('#ffffff', 2.5, 4, 9, -9, 4, 11); const pg = new THREE.PMREMGenerator(ren); scene.environment = pg.fromScene(st, .03).texture; pg.dispose() }
  scene.add(new THREE.HemisphereLight(0xffffff, 0x5a6bc0, .1));
  const key = new THREE.DirectionalLight(0xfff1e0, 1.25), rim = new THREE.DirectionalLight(0xa9c0ff, .8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = 1.2; key.shadow.radius = 5; Object.assign(key.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, near: 60, far: 760 }); rim.position.set(-220, 160, -200); scene.add(key, key.target, rim);
  const room = window.GymRoom ? GymRoom(THREE) : null, fog = scene.fog = new THREE.Fog(new THREE.Color('#8a8077').convertSRGBToLinear(), 1e6, 2e6); let gym = true;
  if (room) scene.add(room.root);
  /* ruang hanya untuk tampilan besar; gambar kecil di daftar tetap polos */
  const mode = on => { if (!room) return; room.root.visible = on; floor.material = on ? M.mat2 : M.floor; edge.material = on ? M.rim : M.edge; floor.position.y = on ? -2.3 : -2.6; edge.position.y = on ? .3 : 0; if (!on) { fog.near = 1e6; fog.far = 2e6 } dirty = true };
  const cam = new THREE.PerspectiveCamera(26, 10 / 9, 20, 5000), cv = ren.domElement; let fr = null, dirty = true, az = .65, el = .17, taz = az, tel = el, vaz = 0, host = null, live = true, seen = true;
  /* jarak kamera: tubuh, alat, dan lantai selalu utuh dari semua sudut */
  const aim = (a, l) => { const c = Math.cos(l), n = Math.sin(l), hi = Math.max(...fr.q.map(q => q[1] * c + q[0] * n * .5)) + 3, lo = -fr.pr * n - 6, y = (hi + lo) / 2 / c, tn = Math.tan(cam.fov * PI / 360), d = Math.max((hi - lo) / 2, (fr.pr + 2) / cam.aspect) / tn * 1.03 + fr.pr * .55; cam.position.set(fr.x + Math.sin(a) * c * d, y + n * d, Math.cos(a) * c * d); cam.lookAt(fr.x, y, 0); if (room?.root.visible) { room.look(cam.position); fog.near = d + 120; fog.far = d + 2100 } };
  const size = (w, h, dpr) => { ren.setPixelRatio(dpr); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true };
  const fit = () => { if (host?.clientWidth) size(host.clientWidth, host.clientHeight, Math.min(devicePixelRatio || 1, cap)) };
  let cap = 2, slow = 0, cnt = 0; const pace = dt => { slow += dt; if (++cnt < 45) return; const a = slow / cnt; slow = cnt = 0; if (a > .03 && cap > 1) { cap = cap > 1.5 ? 1.5 : 1; fit() } };
  const ro = new ResizeObserver(fit), io = new IntersectionObserver(x => { seen = x[x.length - 1].isIntersecting; dirty = true }); io.observe(cv);
  const home = e => ({ az: C[e.id]?.az ?? .65, el: C[e.id]?.el ?? .17 });
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
  let grab = null; const spin = f => { taz += f; dirty = true };
  cv.addEventListener('pointerdown', ev => { if (!live) return; grab = [ev.clientX, ev.clientY]; vaz = 0; cv.setPointerCapture(ev.pointerId); cv.style.cursor = 'grabbing' });
  cv.addEventListener('pointermove', ev => { if (!grab) return; const dx = ev.clientX - grab[0], dy = ev.clientY - grab[1]; grab = [ev.clientX, ev.clientY]; taz -= dx * .011; vaz = -dx * .011; if (ev.pointerType === 'mouse') tel = Math.max(.02, Math.min(1.2, tel + dy * .007)) });
  const drop = () => { grab = null; cv.style.cursor = 'grab' }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  cv.addEventListener('keydown', ev => { const d = { ArrowLeft: -.25, ArrowRight: .25 }[ev.key]; if (d && live) { spin(d); ev.preventDefault() } });

  return {
    canvas: cv, pose,
    attach(h, e, still) { if (host) ro.unobserve(host); host = h; live = !still; mode(live && gym); h.append(cv); ro.observe(h); use(e); const v = home(e); az = taz = v.az; el = tel = v.el; vaz = 0; seen = true; fit(); if (still) cv.removeAttribute('tabindex'); else cv.tabIndex = 0 },
    hasRoom: !!room, room(on) { gym = on; mode(live && gym) },
    detach() { if (host) ro.unobserve(host); host = null; cv.remove() },
    view(n) { const v = { serong: home(cur), samping: { az: 0, el: .1 }, depan: { az: PI / 2, el: .14 }, belakang: { az: -PI / 2, el: .14 } }[n]; taz = v.az + Math.round((taz - v.az) / (2 * PI)) * 2 * PI; tel = v.el; vaz = 0 },
    tick(dt, now) { if (!host || !seen) return; if (!grab && Math.abs(vaz) > 1e-4) { taz += vaz; vaz *= Math.exp(-dt * 5) } const k = now ? 1 : 1 - Math.exp(-dt * 11); if (Math.abs(taz - az) + Math.abs(tel - el) > 1e-4) { az += (taz - az) * k; el += (tel - el) * k; dirty = true } if (!dirty) return; dirty = false; pace(dt); aim(az, el); ren.render(scene, cam) },
    thumb(e, p, w = 400, h = 360) { mode(false); size(w, h, 1); pose(e, p); const v = home(e); aim(v.az, v.el); ren.render(scene, cam); return cv.toDataURL('image/webp', .9) }
  };
};
