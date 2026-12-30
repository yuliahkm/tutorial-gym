/* Ruang gym di belakang peragaan. 124 satuan = 1 meter. Tiap dinding satu grup dengan koordinat lokal:
   x sepanjang dinding, y ke atas, z masuk ke ruangan. Dinding dan alat di sisi kamera disembunyikan. */
window.GymRoom = (THREE) => {
  const PI = Math.PI, HX = 540, HZ = 470, H = 430, lin = c => new THREE.Color(c).convertSRGBToLinear();
  const std = (c, r = .7, m = 0, x = {}) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: r, metalness: m, envMapIntensity: .6, ...x });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const canvas = (w, h, f, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry) } return t };
  const dots = (g, w, h, n, cs, s) => { for (let i = 0; i < n; i++) { g.fillStyle = cs[Math.floor(rnd() * cs.length)]; g.fillRect(rnd() * w, rnd() * h, s * (.5 + rnd()), s * (.5 + rnd())) } };

  /* lantai karet berbintik, ubin 1 m */
  const floorT = canvas(512, 512, (g, w, h) => { g.fillStyle = '#4a4744'; g.fillRect(0, 0, w, h); dots(g, w, h, 5200, ['#57534f', '#3f3c3a', '#6b645c', '#45413e'], 3); g.strokeStyle = '#383532'; g.lineWidth = 3; g.strokeRect(0, 0, w, h) }, 32, 32);
  /* dinding: plester krem hangat, panel kayu walnut di bawah, lis kuningan; satu ulangan = 4 m */
  const wallT = canvas(1024, 896, (g, w, h) => {
    const y = v => h - v / H * h; g.fillStyle = '#a59b8e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const r = 30 + rnd() * 130, x = rnd() * w, v = rnd() * h, q = g.createRadialGradient(x, v, 0, x, v, r), a = rnd() < .5 ? '255,255,255' : '96,84,72'; q.addColorStop(0, `rgba(${a},.07)`); q.addColorStop(1, `rgba(${a},0)`); g.fillStyle = q; g.fillRect(x - r, v - r, 2 * r, 2 * r) }
    g.strokeStyle = 'rgba(70,58,48,.35)'; g.lineWidth = 2; g.beginPath(); for (const x of [0, w / 2]) { g.moveTo(x + 1, 0); g.lineTo(x + 1, h) } g.stroke();
    g.fillStyle = '#5a3d2a'; g.fillRect(0, y(122), w, h); for (let i = 0; i < 64; i++) { const x = i * w / 64; g.fillStyle = `rgba(${rnd() < .5 ? '255,214,170' : '20,10,4'},${.03 + rnd() * .09})`; g.fillRect(x, y(122), w / 64, h); g.fillStyle = 'rgba(18,9,4,.6)'; g.fillRect(x, y(122), 4, h) } g.fillStyle = '#c8a464'; g.fillRect(0, y(125), w, y(122) - y(125));
    let q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(20,26,50,.35)'); q.addColorStop(.25, 'rgba(20,26,50,0)'); q.addColorStop(.86, 'rgba(10,14,34,0)'); q.addColorStop(1, 'rgba(10,14,34,.6)'); g.fillStyle = q; g.fillRect(0, 0, w, h)
  }, 6, 1);
  const skyT = canvas(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fa3c4'); q.addColorStop(.62, '#f6e3c8'); q.addColorStop(.66, '#8c8f86'); q.addColorStop(1, '#5d6459'); g.fillStyle = q; g.fillRect(0, 0, w, h) });
  const aoT = canvas(128, 128, (g, w) => { g.filter = 'blur(12px)'; g.fillStyle = '#000'; g.fillRect(26, 26, w - 52, w - 52) });

  const M = { frame: std('#1d1c1f', .5, .3), rubber: std('#17191f', .75), steel: std('#cfd6e6', .3, .8), blue: std('#2c3a5e', .5), red: std('#7d3238', .5), yellow: std('#b8924e', .5), green: std('#45604f', .55), pad: std('#33261f', .7), wood: std('#8a5f3d', .6), white: std('#d9d3ca', .6),
    mirror: std('#b9b2aa', .06, 1, { envMapIntensity: .75 }), glass: new THREE.MeshBasicMaterial({ map: skyT }), screen: new THREE.MeshBasicMaterial({ color: lin('#c9a56a') }), led: new THREE.MeshBasicMaterial({ color: lin('#ffe6bd') }), ao: new THREE.MeshBasicMaterial({ map: aoT, transparent: true, opacity: .62, depthWrite: false }) };

  /* pengumpul bentuk: semua benda satu bahan digabung jadi satu mesh per dinding */
  const root = new THREE.Group(), e3 = new THREE.Euler(), q4 = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const Wall = (px, pz, ry, nx, nz, half) => {
    const g = new THREE.Group(), props = new THREE.Group(), bag = {}; g.position.set(px, 0, pz); g.rotation.y = ry; root.add(g); g.add(props);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(496 * 6, H).translate(0, H / 2, 0), std('#ffffff', .9, 0, { map: wallT })); g.add(wall);
    const put = (m, geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const k = geo.index ? geo.toNonIndexed() : geo.clone(); k.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz)), one)); (bag[m] = bag[m] || []).push(k) };
    const box = (m, x, y, z, w, h, d, rx, ry, rz) => put(m, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
    const cyl = (m, x, y, z, r, h, ax = 'y', s = 20) => put(m, new THREE.CylinderGeometry(r, r, h, s), x, y, z, ax === 'z' ? PI / 2 : 0, 0, ax === 'x' ? PI / 2 : 0);
    const ao = (x, z, w, d) => put('ao', new THREE.PlaneGeometry(w * 1.7, d * 1.7), x, .35, z, -PI / 2);
    const done = () => { for (const m in bag) { const L = bag[m], n = L.reduce((a, b) => a + b.attributes.position.count, 0), o = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let i = 0; for (const b of L) { a.set(b.attributes[k].array, i); i += b.attributes[k].array.length } o.setAttribute(k, new THREE.BufferAttribute(a, s)) } props.add(new THREE.Mesh(o, M[m])) } };
    return { g, props, box, cyl, put, ao, done, nx, nz, half };
  };

  const dumbbells = (w, x0, wide = 330) => { w.ao(x0, 48, wide, 70); for (const s of [-1, 1]) { w.box('frame', x0 + s * wide / 2, 62, 30, 9, 124, 9); w.box('frame', x0 + s * wide / 2, 4, 48, 9, 8, 84); w.box('frame', x0 + s * wide / 2, 62, 58, 7, 116, 7, -.3) }
    [[26, 64, 9.5], [66, 50, 8.2], [106, 36, 7]].forEach(([y, z, r], j) => { w.box('frame', x0, y - 6, z, wide, 4, 40, .22); const n = 8 + j, st = wide / n; for (let i = 0; i < n; i++) { const x = x0 - wide / 2 + st * (i + .5), rr = r * (.8 + .32 * i / n); w.cyl('steel', x, y + rr - 1, z, 1.7, 22, 'z', 10); for (const s of [-1, 1]) { w.cyl('rubber', x, y + rr - 1 - s * 2.4, z + s * 12.5, rr, 11, 'z', 6); w.cyl('steel', x, y + rr - 1 - s * 3.6, z + s * 18.3, rr * .5, .8, 'z', 14) } } }) };
  const plates = (w, x, y, z, s, ax = 'x') => { let o = 0; for (const [m, r, t] of [['blue', 26, 6], ['yellow', 23, 5], ['green', 18, 4]]) { w.cyl(m, ax === 'x' ? x + s * (o + t / 2) : x, y, ax === 'x' ? z : z + s * (o + t / 2), r, t, ax, 36); o += t + .6 } w.cyl('steel', ax === 'x' ? x + s * (o + 5) : x, y, ax === 'x' ? z : z + s * (o + 5), 3.2, 10, ax, 14) };
  const powerRack = (w, x) => { w.ao(x, 90, 190, 170); for (const s of [-1, 1]) { for (const z of [30, 150]) w.box('frame', x + s * 66, 143, z, 9, 286, 9); w.box('frame', x + s * 66, 282, 90, 9, 9, 120); w.box('frame', x + s * 66, 5, 90, 9, 9, 150); w.box('yellow', x + s * 66, 92, 90, 6, 6, 116); w.box('steel', x + s * 66, 186, 160, 7, 5, 16) } for (const z of [30, 150]) w.box('blue', x, 282, z, 132, 11, 9); w.cyl('steel', x, 262, 150, 2, 128, 'x', 12); w.cyl('steel', x, 191, 162, 1.7, 246, 'x', 14); for (const s of [-1, 1]) plates(w, x + s * 84, 191, 162, s) };
  const treadmill = (w, x) => { w.ao(x, 130, 100, 200); w.box('frame', x, 13, 130, 92, 18, 200); w.box('rubber', x, 22.6, 136, 62, 1.4, 180); w.box('steel', x - 38, 23, 136, 8, 2, 184); w.box('steel', x + 38, 23, 136, 8, 2, 184); for (const s of [-1, 1]) { w.box('white', x + s * 41, 92, 40, 7, 150, 11, -.13); w.box('rubber', x + s * 41, 124, 72, 6, 6, 62) } w.box('frame', x, 164, 44, 96, 36, 9, -.35); w.box('screen', x, 165.5, 49.4, 60, 22, .8, -.35); w.box('blue', x, 26, 40, 92, 20, 26) };
  const kettles = (w, x0, n = 6) => { w.ao(x0, 40, n * 38, 50); for (const y of [16, 66]) w.box('wood', x0, y, 40, n * 38, 5, 44); for (const s of [-1, 1]) w.box('frame', x0 + s * n * 19, 46, 40, 6, 92, 40); ['blue', 'yellow', 'red', 'green', 'rubber', 'blue'].slice(0, n).forEach((m, i) => { for (const [y, k] of [[18.5, 1.15], [68.5, .85]]) { const x = x0 - n * 19 + 38 * (i + .5), r = 11.5 * k; w.put(m, new THREE.SphereGeometry(r, 22, 16), x, y + r * .93, 42); w.put(y > 50 ? 'steel' : 'rubber', new THREE.TorusGeometry(r * .62, 1.9 * k, 8, 22), x, y + r * 2.02, 42) } }) };
  const bench = (w, x, z, ry = 0) => { w.ao(x, z, ry ? 60 : 150, ry ? 150 : 60); const q = ry ? [34, 142] : [142, 34]; w.box('pad', x, 52, z, q[0], 10, q[1]); w.box('frame', x, 44, z, q[0] * .8, 6, q[1] * .8); for (const s of [-1, 1]) { w.box('frame', x + (ry ? 0 : s * 50), 22, z + (ry ? s * 50 : 0), 8, 44, 8); w.box('frame', x + (ry ? 0 : s * 50), 3, z + (ry ? s * 50 : 0), ry ? 52 : 8, 6, ry ? 8 : 52) } };
  const balls = (w, x) => { w.ao(x, 42, 90, 80); w.put('blue', new THREE.SphereGeometry(40, 32, 24), x, 40, 46); w.ao(x + 78, 40, 60, 60); w.put('yellow', new THREE.SphereGeometry(27, 28, 20), x + 78, 27, 38) };
  const windows = (w, x0, n, y0 = 150, h = 210) => { for (let i = 0; i < n; i++) { const x = x0 + (i - (n - 1) / 2) * 150; w.box('glass', x, y0 + h / 2, 1.5, 138, h, 1); for (const s of [-1, 1]) w.box('frame', x + s * 72, y0 + h / 2, 4, 7, h + 14, 8); for (const y of [y0 - 3, y0 + h + 3, y0 + h * .68]) w.box('frame', x, y, 4, 150, 6, 8) } w.box('white', x0, y0 - 9, 9, n * 150 + 20, 6, 20) };
  const mirror = (w, x0, n, wd = 150) => { for (let i = 0; i < n; i++) w.box('mirror', x0 + (i - (n - 1) / 2) * wd, 228, 2, wd - 3, 178, 2); w.box('frame', x0, 319, 3, n * wd + 6, 5, 6); w.box('frame', x0, 137, 3, n * wd + 6, 5, 6) };
  const clock = (w, x, y) => { w.cyl('frame', x, y, 4, 25, 6, 'z', 40); w.cyl('white', x, y, 7.4, 22, 1, 'z', 40); for (let i = 0; i < 12; i++) w.box('frame', x + Math.sin(i * PI / 6) * 18, y + Math.cos(i * PI / 6) * 18, 8.4, 1.6, 5, .6, 0, 0, -i * PI / 6); w.box('frame', x - 5, y + 4, 8.8, 2.4, 13, .6, 0, 0, .9); w.box('red', x + 5, y + 5, 9.4, 1.5, 17, .6, 0, 0, -.8) };
  const bars = (w, x) => { for (let i = 0; i < 4; i++) { const u = x + i * 17; w.cyl('steel', u, 150, 14, 1.6, 270, 'y', 12); for (const y of [30, 272]) w.cyl(['blue', 'yellow', 'red', 'green'][i], u, y, 14, 3, 40, 'y', 14) } w.box('frame', x + 25, 200, 8, 80, 7, 12); w.box('frame', x + 25, 6, 12, 84, 12, 26) };
  const leds = w => { w.box('led', 0, 372, 5, 2600, 5, 5) };

  const N = Wall(0, -HZ, 0, 0, -1, HZ), S = Wall(0, HZ, PI, 0, 1, HZ), W = Wall(-HX, 0, PI / 2, -1, 0, HX), E = Wall(HX, 0, -PI / 2, 1, 0, HX);
  mirror(N, 0, 6); dumbbells(N, -10, 360); kettles(N, -330, 5); balls(N, 290); bars(N, 400); 
  windows(W, 20, 4); treadmill(W, -80); treadmill(W, 60); treadmill(W, 200); clock(W, -350, 285);
  powerRack(E, 60); bench(E, 60, 100, 1); powerRack(E, -190); clock(E, 230, 280); kettles(E, 290, 5);
  windows(S, 0, 5); dumbbells(S, 120, 330); balls(S, -190); bench(S, -330, 90);
  for (const w of [N, S, W, E]) { leds(w); w.done() }

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3968, 3968).rotateX(-PI / 2), std('#ffffff', .78, 0, { map: floorT, envMapIntensity: .55 })); floor.receiveShadow = true; root.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(3968, 3968).rotateX(PI / 2), std('#211e1d', 1)); ceil.position.y = H; root.add(ceil);
  return { root, look(p) { for (const w of [N, S, W, E]) { const d = p.x * w.nx + p.z * w.nz; w.props.visible = d < w.half - 190; w.g.visible = d < w.half } } };
};
