/* Penghubung tampilan (gym.js) dengan server Laravel: login staf dan member, data gym, dan foto.
   Menyediakan window.claude.use('db' | 'user' | 'assets' | 'pendaftaran' | 'akses' | 'coach') yang dipakai gym.js. */
(() => {
  const lihat = new URLSearchParams(location.search).has('member');
  if (window.claude) return;
  const root = document.documentElement, el = i => document.getElementById(i);
  /* ---------- permintaan ke server ---------- */
  const meta = n => document.querySelector(`meta[name="${n}"]`)?.content || '', API = meta('alamat') + '/api/';
  let token = meta('csrf-token');
  /* Gagal: {code, status, kode}. 'invalid_argument' berarti ditolak server, 'jaringan' berarti boleh dicoba lagi. */
  async function api(cara, alamat, isi, ulang) {
    /* Sebagian hosting hanya mengizinkan GET dan POST, jadi PUT dan DELETE dikirim sebagai POST bertanda _method. */
    const lain = cara !== 'GET' && cara !== 'POST', tujuan = API + alamat + (lain ? (alamat.includes('?') ? '&' : '?') + '_method=' + cara : '');
    const berkas = isi instanceof Blob; let r;
    try { r = await fetch(tujuan, { method: lain ? 'POST' : cara, credentials: 'same-origin', headers: { accept: 'application/json', ...(cara !== 'GET' && { 'x-csrf-token': token }), ...(isi !== undefined && { 'content-type': berkas ? 'image/jpeg' : 'application/json' }) }, body: berkas ? isi : isi === undefined ? undefined : JSON.stringify(isi) }); }
    catch { throw { code: 'jaringan', status: 0 }; }
    /* Token kedaluwarsa karena halaman lama terbuka: ambil yang baru, lalu ulangi sekali. */
    if (r.status === 419 && !ulang) { await siapaSaya(); return api(cara, alamat, isi, 1); }
    /* Login sudah berakhir. Catatan yang belum terkirim tetap aman di browser ini. */
    if (r.status === 401 && saya) { if (!keluarSaya) { keluarSaya = true; location.reload(); } }
    let d = null; try { d = await r.clone().json(); } catch { }
    if (!r.ok) throw { code: [401, 403, 422].includes(r.status) ? 'invalid_argument' : 'jaringan', status: r.status, kode: d?.kode };
    return /^(profil\/)?foto(\/|$)/.test(alamat) && cara === 'GET' ? r.blob() : d;
  }
  const siapaSaya = async () => { const d = await api('GET', 'saya', undefined, 1); token = d.token; return d.akun; };
  /* Umum hanya melihat Gerakan dan Tips; halaman staf meminta login. #masuk dan #daftar selalu membuka halaman akun. */
  let staf = false, anggota = false;
  const keMember = () => location.replace(location.pathname + '?member' + (/^#(progres|kehadiran|nutrisi|program-member)$/.test(location.hash) ? location.hash : '#progres'));
  const jaga = () => {
    if (lihat) return;
    const m = /^#(masuk|daftar)$/.test(location.hash);
    if (staf) { if (m) location.hash = 'kehadiran'; return; }
    const h = m || /^#(program|progres|kehadiran|nutrisi|program-member)$/.test(location.hash);
    if (h && anggota) { keMember(); return; }
    root.classList.add('publik'); root.classList.toggle('terkunci', h);
    mode(); if (h) el('wb-e')?.focus();
  };
  /* Satu formulir untuk Masuk dan Daftar. */
  let baru = false, kabar = '';
  const mode = () => {
    const d = location.hash === '#daftar'; if (!el('wb-f') || !el('wb-lain').hidden) return;
    if (d !== baru) el('wb-err').textContent = ''; if (d) kabar = ''; baru = d;
    el('wb-jd').textContent = el('wb-ok').textContent = d ? 'Daftar' : 'Masuk'; el('wb-sh').hidden = el('wb-lj').hidden = !d; el('wb-s').autocomplete = d ? 'new-password' : 'current-password';
    el('wb-ket').textContent = kabar || (d ? 'Buat akun untuk staff atau member gym. Akun bisa dipakai setelah disetujui pihak gym.' : 'Untuk staff dan member gym.');
    el('wb-tk').firstChild.textContent = d ? 'Sudah punya akun? ' : 'Belum punya akun? '; el('wb-al').textContent = d ? 'Masuk' : 'Daftar'; el('wb-al').href = d ? '#masuk' : '#daftar';
  };
  jaga(); addEventListener('hashchange', jaga);
  const dom = new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r, { once: true }) : r());
  let saya, buka, keluarSaya = false;
  const pesan = t => el('wb-err').textContent = t;
  const htmlSandi = `<dialog id="wb-sandi" aria-labelledby="wb-pj"><form id="wb-pf" novalidate><h2 id="wb-pj" style="flex:1 1 100%;margin:0">Ganti kata sandi</h2><label style="flex:1 1 100%">Kata sandi baru<input class="isian" id="wb-p1" type="password" autocomplete="new-password"></label><label style="flex:1 1 100%">Ulangi kata sandi baru<input class="isian" id="wb-p2" type="password" autocomplete="new-password"></label><span class="salah" id="wb-pe" role="alert"></span><button class="go">Simpan</button><button type="button" class="o" id="wb-pb">Tutup</button></form></dialog>`;
  const htmlAkun = isi => `<div id="wb-akun"><button type="button" id="wb-ak" aria-expanded="false" aria-controls="wb-am"><span id="wb-nm"></span><span class="wb-hp">Akun</span><span class="wb-n" id="wb-an" hidden></span></button><div id="wb-am" hidden><p id="wb-ne"></p>${isi}</div></div>`;
  let namaAkun = '';
  if (lihat) { modeMember(); return; }
  const siap = new Promise(r => buka = r);
  window.claude = { use: async n => { await siap; return { db, assets, pendaftaran, akses, coach, user: { id: async () => saya.id, can: async () => true } }[n] || null; } };


  /* ---------- data gym ---------- */
  const salin = x => JSON.parse(JSON.stringify(x)), dengar = new Set(), induk = p => p.slice(0, p.lastIndexOf('/')), Q = encodeURIComponent;
  const baca = async p => ({ metadata: { fromCache: false }, docs: (await api('GET', 'dokumen?koleksi=' + Q(p))).map(x => ({ id: x.id, data: () => salin(x.data) })) });
  /* Nomor urut membuang hasil baca yang sudah usang karena ada perubahan sesudahnya. */
  async function ambil(l) {
    const n = ++l.n;
    try { const s = await baca(l.p); if (n === l.n && !l.mati) l.f(s); }
    catch (e) { if (n !== l.n || l.mati) return; if (e?.code === 'invalid_argument') l.no?.(e); else l.t = setTimeout(() => ambil(l), 5000); }
  }
  const segar = l => { l.n++; clearTimeout(l.t); l.t = setTimeout(() => ambil(l), 120); };
  const kena = p => { for (const l of dengar) if (l.p === p) segar(l); };
  const tulis = (alamat, isi, ganti) => api('POST', 'dokumen', { alamat, isi, ganti }).then(() => kena(induk(alamat)));
  const db = {
    collection: p => ({
      get: () => baca(p),
      doc: i => db.doc(p + '/' + i),
      onSnapshot: (f, no) => { const l = { p, f, no, n: 0 }; dengar.add(l); ambil(l); return () => { l.mati = true; clearTimeout(l.t); dengar.delete(l); }; }
    }),
    doc: p => ({
      get: async () => { const { data } = await api('GET', 'dokumen/satu?alamat=' + Q(p)); return { exists: !!data, data: () => data && salin(data) }; },
      set: v => tulis(p, v, true),
      /* Hanya bagian yang dikirim yang berubah, jadi dua staf yang menyimpan bersamaan tidak saling menimpa. */
      update: v => tulis(p, v, false),
      delete: async () => { await api('DELETE', 'dokumen', { alamat: p }); kena(induk(p)); },
      acquire: async () => ({ acquired: true })
    })
  };
  /* ---------- pendaftaran mandiri dari halaman /daftar ---------- */
  const pd = { n: 0 };
  const pendaftaran = {
    dengar: f => { pd.f = f; pendaftaran.muat(); },
    muat: async () => { if (!pd.f) return; const n = ++pd.n; try { const d = await api('GET', 'pendaftaran'); if (n === pd.n) pd.f(d); } catch { } },
    klaim: id => api('POST', `pendaftaran/${id}/klaim`),
    hapus: async id => { await api('DELETE', 'pendaftaran/' + id); pendaftaran.muat(); }
  };
  /* Login dan tautan pribadi member. */
  const akses = {
    kode: (id, baru) => api('POST', `member/${id}/tautan`, { baru: !!baru }),
    cabut: id => api('DELETE', `member/${id}/tautan`),
    akun: async id => (await api('GET', `member/${id}/akun`)).email,
    hubungkan: (id, email) => api('PUT', `member/${id}/akun`, { email }),
    putus: id => api('DELETE', `member/${id}/akun`)
  };
  /* Akun staf yang bisa dipilih sebagai coach. */
  const coach = { daftar: () => api('GET', 'coach') };
  /* Perubahan dari staf lain: tiap beberapa detik tanya bagian mana yang berubah, lalu muat ulang bagian itu saja. */
  let nomor = null, tanya = false;
  async function cekPerubahan() {
    if (document.hidden || tanya) return; tanya = true;
    try {
      const d = await api('GET', 'perubahan?sejak=' + (nomor ?? 0)), awal = nomor === null; nomor = d.nomor;
      if (!awal) for (const k of d.koleksi) if (k === 'pendaftaran') pendaftaran.muat(); else if (k === 'permintaan_akun') muatMinta(); else kena(k);
    } catch { }
    tanya = false;
  }
  function sambungLangsung() {
    cekPerubahan(); setInterval(cekPerubahan, 5000);
    document.addEventListener('visibilitychange', cekPerubahan); addEventListener('online', cekPerubahan);
  }

  /* ---------- foto ---------- */
  const foto = p => p.catch(e => { throw { code: e.status === 403 ? 'not_granted' : e.status === 413 || e.status === 507 ? 'quota_or_state' : 'jaringan' }; });
  const assets = { web: 1, upload: b => foto(api('POST', 'foto', b)), delete: id => foto(api('DELETE', 'foto/' + id)) };
  window.FotoWeb = { src: async id => URL.createObjectURL(await foto(api('GET', 'foto/' + id))) };

  /* ---------- akun ---------- */
  const antre = () => { let n = 0; for (const k of ['gym1hadir', 'gym1log']) try { n += JSON.parse(localStorage.getItem(k))?.Q?.length || 0; } catch { } return n; };
  const bersih = () => { for (const k of ['gym1hadir', 'gym1log']) localStorage.removeItem(k); };
  async function keluar() {
    const n = antre();
    if (n && !confirm(`${n} catatan belum terkirim ke database dan akan hilang bila Anda keluar sekarang. Tetap keluar?`)) return;
    keluarSaya = true; try { await api('POST', 'keluar'); } catch (e) { if (e.status !== 401) { keluarSaya = false; alert('Belum bisa keluar. Periksa internet, lalu coba lagi.'); return; } } bersih(); location.reload();
  }
  function tampil() {
    document.body.insertAdjacentHTML('afterbegin', `<div id="wb-masuk"><form id="wb-f" novalidate><h1 style="font-size:28px" id="wb-jd">Masuk</h1><p id="wb-ket" class="soft" role="status"></p>
<label id="wb-le">Email<input class="isian" id="wb-e" type="email" autocomplete="username"></label><label id="wb-ls">Password<input class="isian" id="wb-s" type="password" autocomplete="current-password"><small id="wb-sh" hidden style="color:var(--soft)">Minimal 8 karakter</small></label><label id="wb-lj">Jenis Anggota<select class="isian" id="wb-j"><option value="">Pilih</option><option value="staf">Staff</option><option value="member">Member</option></select></label>
<span class="salah" id="wb-err" role="alert"></span><button class="go" id="wb-ok">Masuk</button><button type="button" class="go" id="wb-lagi" hidden>Periksa lagi</button><button type="button" class="o" id="wb-lain" hidden>Pakai akun lain</button><p id="wb-tk" style="margin:0"><span>Belum punya akun? </span><a href="#daftar" id="wb-al" style="color:inherit;font-weight:700">Daftar</a></p><a href="#gerakan" style="color:inherit">Kembali ke Gerakan</a></form></div>`);
    el('wb-f').addEventListener('submit', async ev => {
      ev.preventDefault(); const email = el('wb-e').value.trim(), password = el('wb-s').value, jenis = el('wb-j').value;
      if (!email || !password) { pesan('Isi email dan password.'); return; } if (baru && !jenis) { pesan('Pilih jenis anggota.'); return; }
      if (baru && password.length < 8) { pesan('Password minimal 8 karakter.'); return; }
      pesan(''); if (baru) { daftar(email, password, jenis); return; }
      el('wb-ok').disabled = true; el('wb-ok').textContent = 'Memeriksa…';
      let u, g; try { const d = await api('POST', 'masuk', { email, password }); token = d.token; u = d.akun; } catch (e) { g = e; }
      el('wb-ok').disabled = false; mode();
      if (g) { pesan(g.kode === 'salah' ? 'Email atau password salah.' : g.status === 429 ? 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.' : 'Tidak bisa masuk. Periksa internet, lalu coba lagi.'); return; }
      el('wb-s').value = ''; masuk(u, true);
    });
    el('wb-lain').addEventListener('click', keluar); el('wb-lagi').addEventListener('click', () => location.reload()); mode();
  }
  /* Mendaftar hanya membuat akun dan permintaan. Hak akses baru ada setelah disetujui di "Permintaan akun". */
  async function daftar(email, password, jenis) {
    el('wb-ok').disabled = true; el('wb-ok').textContent = 'Mendaftarkan…';
    let u, g; try { const d = await api('POST', 'daftar', { email, password, jenis }); token = d.token; u = d.akun; } catch (e) { g = e; }
    el('wb-ok').disabled = false; mode();
    if (g) { pesan({ sudah_ada: 'Email ini sudah terdaftar. Silakan masuk.', email_tidak_sah: 'Email tidak valid. Periksa penulisannya.', password_tidak_sah: 'Password harus 8 sampai 72 karakter.' }[g.kode] || (g.status === 429 ? 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.' : 'Pendaftaran gagal. Periksa internet, lalu coba lagi.')); return; }
    el('wb-s').value = ''; masuk(u, true);
  }
  function menuMasuk() { document.querySelector('nav').insertAdjacentHTML('beforeend', '<span id="wb-kn"><a href="#daftar" id="wb-dm">Daftar</a><a href="#masuk" id="wb-ms">Masuk</a></span>'); }
  /* barusan: baru saja mengisi formulir, bukan melanjutkan login sebelumnya. Staff atau Member selalu ditentukan server. */
  function masuk(u, barusan) {
    const peran = u.peran;
    if (!peran && u.member) {
      localStorage.removeItem('gym1tautan'); anggota = true; root.classList.add('anggota');
      if (barusan) keMember(); else { el('wb-dm').remove(); el('wb-ms').textContent = 'Data saya'; jaga(); }
      return;
    }
    if (!peran) {
      try { if (JSON.parse(localStorage.getItem('gym1hadir'))?.uid === u.id) bersih(); } catch { }
      const s = u.menunggu;
      el('wb-jd').textContent = s === 'ditolak' ? 'Belum disetujui' : s === 'belum' ? 'Belum terhubung' : 'Menunggu persetujuan';
      el('wb-ket').textContent = s === 'ditolak' ? `Permintaan akun ${u.email} tidak disetujui. Hubungi staff gym bila ini keliru.` : s === 'belum' ? `Akun ${u.email} belum terhubung ke data gym. Minta staff gym menghubungkannya, lalu ketuk Periksa lagi.` : `Akun ${u.email} sudah terdaftar dan menunggu persetujuan ${s === 'staf' ? 'admin' : 'staff'} gym. Setelah disetujui, ketuk Periksa lagi.`;
      for (const i of ['wb-le', 'wb-ls', 'wb-lj', 'wb-ok', 'wb-tk']) el(i).hidden = true; el('wb-lain').hidden = el('wb-lagi').hidden = false; el('wb-dm').remove(); pesan(''); return;
    }
    saya = u; staf = true; panel(peran === 'admin'); el('wb-kn').remove(); root.classList.remove('terkunci', 'publik'); buka(); sambungLangsung(); jaga();
  }
  /* ---------- tombol akun: satu tombol di baris menu, pilihannya terbuka ke bawah ---------- */
  function labelAkun(n = 0) { el('wb-an').hidden = !n; el('wb-an').textContent = n || ''; el('wb-ak').setAttribute('aria-label', `Akun ${namaAkun}` + (n ? `, ${n} permintaan akun` : '')); }
  function namai(t) { namaAkun = el('wb-nm').textContent = el('wb-ne').textContent = t; labelAkun(); }
  function pasangAkun() {
    const t = el('wb-ak'), m = el('wb-am'), atur = b => { m.hidden = !b; t.setAttribute('aria-expanded', b); };
    t.addEventListener('click', () => atur(m.hidden));
    /* Fokus kembali ke tombol akun lebih dulu, supaya dialog mengembalikannya ke sana saat ditutup. */
    m.addEventListener('click', ev => { if (ev.target.closest('button')) { atur(false); t.focus(); } }, true);
    document.addEventListener('pointerdown', ev => { if (!m.hidden && !el('wb-akun').contains(ev.target)) atur(false); });
    el('wb-akun').addEventListener('focusout', ev => { if (ev.relatedTarget && !el('wb-akun').contains(ev.relatedTarget)) atur(false); });
    el('wb-akun').addEventListener('keydown', ev => { if (ev.key === 'Escape' && !m.hidden) { ev.stopPropagation(); atur(false); t.focus(); } });
  }
  function pasangSandi() {
    el('wb-bp').addEventListener('click', () => { el('wb-pf').reset(); el('wb-pe').textContent = ''; el('wb-sandi').showModal(); });
    el('wb-pb').addEventListener('click', () => el('wb-sandi').close());
    el('wb-pf').addEventListener('submit', async ev => {
      ev.preventDefault(); const a = el('wb-p1').value, e = t => el('wb-pe').textContent = t;
      if (a.length < 8) { e('Kata sandi minimal 8 karakter.'); return; } if (a !== el('wb-p2').value) { e('Kedua kata sandi tidak sama.'); return; }
      try { token = (await api('POST', 'sandi', { password: a })).token; }
      catch (x) { e(x.kode === 'sama' ? 'Pakai kata sandi yang berbeda dari sekarang.' : x.kode ? 'Kata sandi harus 8 sampai 72 karakter.' : x.status === 429 ? 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.' : 'Kata sandi gagal diganti. Periksa internet, lalu coba lagi.'); return; }
      el('wb-pf').reset(); e('Kata sandi sudah diganti.');
    });
  }
  /* ---------- profil admin dan staf ---------- */
  const SPESIAL = ['Pembentukan otot', 'Penurunan berat badan', 'Latihan kekuatan', 'Kardio dan HIIT', 'Latihan fungsional', 'Mobilitas dan kelenturan', 'Pemulihan cedera', 'Pemula', 'Lansia'];
  const htmlProfil = `<dialog id="wb-profil" aria-labelledby="wb-rj"><form id="wb-rf" novalidate><h2 id="wb-rj">Profil</h2>
<fieldset><legend>Identitas</legend><div id="wb-rg"><span id="wb-rx" role="img" aria-label="Foto profil"></span><div><button type="button" class="o" id="wb-ru">Pilih foto</button><button type="button" class="o" id="wb-rh" hidden>Hapus foto</button><input type="file" id="wb-ri" accept="image/*" hidden></div></div>
<label class="penuh">Nama lengkap<input class="isian" id="wb-rn" maxlength="60" autocomplete="name"></label>
<label>Jenis kelamin<select class="isian" id="wb-rk"><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label><label>No WhatsApp<input class="isian" id="wb-rw" type="tel" maxlength="22" autocomplete="tel" placeholder="0812…"></label>
<label>Tanggal lahir<input class="isian" id="wb-rt" type="date" min="1900-01-01" autocomplete="bday"></label><label>Usia<output class="isian" id="wb-ra" for="wb-rt"></output></label></fieldset>
<fieldset><legend>Pengalaman dan sertifikasi</legend><label class="penuh">Pengalaman<textarea class="isian" id="wb-rp" rows="3" maxlength="1000" placeholder="Misalnya personal trainer di gym X, 2021 sampai sekarang"></textarea></label><label class="penuh">Sertifikasi<textarea class="isian" id="wb-rs" rows="3" maxlength="1000" placeholder="Satu sertifikat per baris, dengan tahunnya"></textarea></label></fieldset>
<fieldset><legend>Spesialisasi latihan</legend><div id="wb-rc" class="penuh">${SPESIAL.map(s => `<label><input type="checkbox" value="${s}"><span>${s}</span></label>`).join('')}</div><label class="penuh">Lainnya<input class="isian" id="wb-rl" maxlength="200" placeholder="Pisahkan dengan koma"></label></fieldset>
<div id="wb-rb"><span class="salah" id="wb-re" role="alert"></span><button class="go" id="wb-ro">Simpan</button><button type="button" class="o" id="wb-rq">Tutup</button></div></form></dialog>`;
  /* Sama dengan bacaWa di daftar.js: 0812… menjadi 62812…; nomor luar negeri ditulis dengan + di depan. */
  const nomorWa = t => { if (!/^\+?[\d\s().-]+$/.test(t)) return null; const a = t.replace(/\D/g, ''), z = t[0] === '+' ? a : a[0] === '0' ? '62' + a.slice(1) : a[0] === '8' ? '62' + a : a; return /^62/.test(z) ? /^628\d{7,11}$/.test(z) ? z : null : t[0] === '+' && /^[1-9]\d{7,14}$/.test(z) ? z : null; };
  const hariIni = () => new Date().toLocaleDateString('sv');
  const usia = t => { if (!/^\d{4}-\d\d-\d\d$/.test(t) || t > hariIni()) return ''; const h = hariIni(); return h.slice(0, 4) - t.slice(0, 4) - (h.slice(5) < t.slice(5)) + ' tahun'; };
  /* Dipotong persegi dari tengah dan dikecilkan, supaya ringan dan data lokasi di foto ikut terbuang. */
  async function kecilkan(b) {
    const g = await createImageBitmap(b, { imageOrientation: 'from-image' }), s = Math.min(g.width, g.height), n = Math.min(512, s), c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(g, (g.width - s) / 2, (g.height - s) / 2, s, s, 0, 0, n, n); g.close();
    return new Promise((r, j) => c.toBlob(h => h ? r(h) : j(), 'image/jpeg', .86));
  }
  function pasangProfil() {
    const e = t => el('wb-re').textContent = t, ganti = (i, u) => { i.classList.toggle('foto', !!u); i.style.setProperty('--fp', u ? `url(${u})` : ''); };
    /* foto: alamat foto tersimpan; pilih: undefined tidak berubah, null dihapus, Blob diganti. */
    let foto = '', pilih, sementara = '', siapIsi = false;
    const gambar = () => { if (sementara) URL.revokeObjectURL(sementara); sementara = pilih ? URL.createObjectURL(pilih) : ''; const u = pilih === undefined ? foto : sementara; ganti(el('wb-rx'), u); el('wb-rh').hidden = !u; el('wb-ru').textContent = u ? 'Ganti foto' : 'Pilih foto'; };
    const kepala = d => {
      namai(d.nama || saya.email); labelAkun(minta.length); ganti(el('wb-ak'), foto);
      if (d.nama) { const k = document.createElement('small'); k.textContent = saya.email; el('wb-ne').append(k); }
    };
    const muatFoto = async d => { const lama = foto; foto = ''; if (d.foto) try { foto = URL.createObjectURL(await api('GET', 'profil/foto')); } catch { } if (lama) URL.revokeObjectURL(lama); };
    const isi = d => {
      el('wb-rn').value = d.nama; el('wb-rk').value = d.jk; el('wb-rt').value = d.tl; el('wb-rt').max = hariIni(); el('wb-ra').textContent = usia(d.tl) || '-'; el('wb-rw').value = d.wa ? '+' + d.wa : ''; el('wb-rp').value = d.pengalaman; el('wb-rs').value = d.sertifikasi;
      for (const c of el('wb-rc').querySelectorAll('input')) c.checked = d.spesialisasi.includes(c.value);
      el('wb-rl').value = d.spesialisasi.filter(s => !SPESIAL.includes(s)).join(', '); pilih = undefined; gambar();
    };
    const kunci = b => { siapIsi = !b; el('wb-ro').disabled = b; };
    api('GET', 'profil').then(async d => { await muatFoto(d); kepala(d); }).catch(() => { });
    el('wb-br').addEventListener('click', async () => {
      e(''); el('wb-rf').reset(); el('wb-ra').textContent = '-'; pilih = undefined; gambar(); kunci(true); el('wb-profil').showModal(); el('wb-rf').scrollTop = 0;
      try { const d = await api('GET', 'profil'); if (d.foto && !foto) await muatFoto(d); isi(d); kunci(false); } catch { e('Profil gagal dimuat. Tutup, lalu coba lagi.'); }
    });
    el('wb-rq').addEventListener('click', () => el('wb-profil').close());
    el('wb-rt').addEventListener('input', () => el('wb-ra').textContent = usia(el('wb-rt').value) || '-');
    el('wb-ru').addEventListener('click', () => el('wb-ri').click());
    el('wb-rh').addEventListener('click', () => { pilih = null; gambar(); el('wb-ru').focus(); });
    el('wb-ri').addEventListener('change', async () => { const b = el('wb-ri').files[0]; el('wb-ri').value = ''; if (!b) return; try { pilih = await kecilkan(b); e(''); gambar(); } catch { e('Foto tidak bisa dibaca. Pilih foto JPG atau PNG.'); } });
    el('wb-rf').addEventListener('submit', async ev => {
      ev.preventDefault(); if (!siapIsi) return;
      const salah = (i, t) => { e(t); el(i).focus(); }, nama = el('wb-rn').value.trim(), tl = el('wb-rt').value, w = el('wb-rw').value.trim(), wa = w && nomorWa(w), lain = el('wb-rl').value.split(',').map(s => s.trim()).filter(Boolean);
      if (nama.length < 2) return salah('wb-rn', 'Isi nama lengkap.');
      if (w && !wa) return salah('wb-rw', 'Nomor WhatsApp belum benar. Contoh: 081234567890.');
      if (el('wb-rt').validity.badInput || (tl && (tl < '1900-01-01' || tl > hariIni()))) return salah('wb-rt', 'Tanggal lahir belum benar.');
      if (lain.length > 6 || lain.some(s => s.length > 40)) return salah('wb-rl', 'Isian Lainnya paling banyak 6, masing-masing 40 huruf.');
      e(''); kunci(true); el('wb-ro').textContent = 'Menyimpan…';
      try {
        let d = await api('PUT', 'profil', { nama, jk: el('wb-rk').value, tl, wa, pengalaman: el('wb-rp').value, sertifikasi: el('wb-rs').value, spesialisasi: [...[...el('wb-rc').querySelectorAll(':checked')].map(c => c.value), ...lain] });
        if (pilih !== undefined) { d = pilih ? await api('POST', 'profil/foto', pilih) : await api('DELETE', 'profil/foto'); await muatFoto(d); pilih = undefined; }
        kepala(d); el('wb-profil').close();
      } catch (x) { e(x.kode === 'tidak_valid' ? 'Ada isian yang belum benar. Periksa lagi.' : 'Profil belum tersimpan semua. Periksa internet, lalu coba lagi.'); }
      kunci(false); el('wb-ro').textContent = 'Simpan';
    });
  }
  /* ---------- permintaan akun dari halaman Daftar ----------
     Server hanya memberi permintaan Staff kepada admin; permintaan Member terlihat semua staf. */
  let minta = [], nMinta = 0, capMinta = '';
  async function muatMinta() {
    if (!staf) return; const n = ++nMinta;
    let r; try { r = await api('GET', 'permintaan'); } catch { return; }
    if (n !== nMinta) return; minta = r; el('wb-bm').textContent = 'Permintaan akun'; if (minta.length) { const b = document.createElement('span'); b.className = 'wb-n'; b.textContent = minta.length; el('wb-bm').append(' ', b); } labelAkun(minta.length);
    if (el('wb-minta').open) isiMinta();
  }
  async function isiMinta() {
    const kab = t => el('wb-mr').textContent = t, daftarku = minta, bk = (t, c, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; b.addEventListener('click', () => f(b)); return b; };
    let anggotaBebas = [];
    if (daftarku.some(x => x.jenis === 'member')) try {
      const [s, a] = await Promise.all([baca('gym/data/member'), api('GET', 'member/terhubung')]), pakai = new Set(a);
      anggotaBebas = s.docs.map(d => ({ i: d.id, ...d.data() })).filter(m => m.n && !+m.x && !pakai.has(m.i)).sort((p, q) => p.n.localeCompare(q.n));
    } catch { kab('Daftar member gagal dimuat. Periksa internet, lalu buka lagi.'); return; }
    if (daftarku !== minta) return;
    /* Jangan menggambar ulang bila tidak ada yang berubah, supaya pilihan yang sedang diisi tidak hilang. */
    const cap = JSON.stringify([daftarku, anggotaBebas.map(m => [m.i, m.n])]); if (cap === capMinta) return; capMinta = cap;
    const lama = Object.fromEntries([...el('wb-mi').querySelectorAll('select')].map(s => [s.dataset.u, s.value]));
    const beres = async (b, f, t) => { b.disabled = true; let r, g; try { r = await f(); } catch { g = 'Belum berhasil. Periksa internet, lalu coba lagi.'; } b.disabled = false; g ||= { tidak_ada: 'Akun ini sudah tidak ada.', staf: 'Email ini sudah menjadi staff.', dipakai: 'Email ini sudah terhubung ke member lain.', member_tidak_ada: 'Data member ini belum terkirim ke database.' }[r]; kab(g || t); capMinta = ''; await muatMinta(); };
    el('wb-mi').replaceChildren(...daftarku.map(x => {
      const li = document.createElement('li'), s = document.createElement('span'), k = document.createElement('small'), st = x.jenis === 'staf';
      s.textContent = x.email; k.textContent = `${st ? 'Staff' : 'Member'}, mendaftar ${new Date(x.dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`; s.append(k); li.append(s);
      let p;
      if (!st) {
        const l = document.createElement('label'); p = document.createElement('select'); p.className = 'isian'; p.dataset.u = x.user_id; l.append('Hubungkan ke data member', p);
        p.append(new Option(anggotaBebas.length ? 'Pilih member' : 'Belum ada member tanpa akun', ''), ...anggotaBebas.map(m => new Option(m.em ? `${m.n} (${m.em})` : m.n, m.i))); p.value = lama[x.user_id] || ''; if (!p.value) p.value = ''; li.append(l);
      }
      li.append(bk('Setujui', 'go', b => {
        if (st) return beres(b, () => api('POST', 'staf', { email: x.email }), `${x.email} sekarang bisa masuk sebagai Staff.`);
        if (!p.value) { kab('Pilih dulu data membernya. Kalau belum ada, tambahkan di halaman Member.'); p.focus(); return; }
        return beres(b, () => akses.hubungkan(p.value, x.email), `${x.email} sekarang bisa melihat datanya sendiri.`);
      }), bk('Tolak', 'bahaya', b => { if (b.textContent === 'Tolak') { b.textContent = 'Ketuk lagi untuk menolak'; return; } return beres(b, () => api('POST', `permintaan/${x.user_id}/tolak`), `Permintaan ${x.email} ditolak.`); }));
      return li;
    }));
    if (!daftarku.length) { const li = document.createElement('li'); li.textContent = 'Tidak ada permintaan yang menunggu.'; el('wb-mi').append(li); }
  }
  function pasangMinta() {
    el('wb-bm').addEventListener('click', () => { el('wb-mr').textContent = ''; capMinta = ''; el('wb-mi').replaceChildren(); el('wb-minta').showModal(); isiMinta(); muatMinta(); });
    el('wb-mc').addEventListener('click', () => el('wb-minta').close()); el('wb-mf').addEventListener('submit', ev => ev.preventDefault());
  }
  function panel(admin) {
    el('wb-masuk').insertAdjacentHTML('afterend', `${htmlAkun(`<button type="button" id="wb-br">Profil</button><button type="button" id="wb-bm">Permintaan akun</button>${admin ? '<button type="button" id="wb-bs">Kelola staf</button>' : ''}<button type="button" id="wb-bp">Ganti kata sandi</button><button type="button" id="wb-bk">Keluar</button>`)}
${htmlSandi}
${htmlProfil}
<dialog id="wb-minta" class="wb-d" aria-labelledby="wb-mt"><form id="wb-mf" novalidate><h2 id="wb-mt" style="flex:1 1 100%;margin:0">Permintaan akun</h2><p class="soft">Orang yang mendaftar lewat menu Daftar. Setujui hanya bila Anda mengenalnya dan emailnya benar milik orang itu.</p><ul id="wb-mi"></ul><p id="wb-mr" role="status"></p><button type="button" class="o" id="wb-mc">Tutup</button></form></dialog>
<dialog id="wb-staf" class="wb-d" aria-labelledby="wb-sj"><form id="wb-sf" novalidate><h2 id="wb-sj" style="flex:1 1 100%;margin:0">Kelola staf</h2><p class="soft">Staf hanya bisa melihat dan mengubah member yang coach-nya dia. Admin melihat semuanya. Minta orangnya mendaftar lewat menu Daftar, lalu setujui di Permintaan akun atau tambahkan emailnya di sini.</p><ul id="wb-sl"></ul><label style="flex:1 1 100%">Email staf<input class="isian" id="wb-se" type="email" autocomplete="off"></label><span class="salah" id="wb-sr" role="alert"></span><button class="go">Tambahkan</button><button type="button" class="o" id="wb-sb">Tutup</button></form></dialog>`);
    pasangAkun(); namai(saya.email); el('wb-bk').addEventListener('click', keluar);
    pasangSandi(); pasangProfil(); pasangMinta(); muatMinta();
    if (!admin) return;
    const isi = async () => {
      let data; try { data = await api('GET', 'staf'); } catch { el('wb-sr').textContent = 'Daftar staf gagal dimuat.'; return; }
      el('wb-sl').replaceChildren(...data.map(x => {
        const li = document.createElement('li'), s = document.createElement('span'), k = document.createElement('small'); s.textContent = x.email; k.textContent = String(x.id) === saya.id ? 'Admin, akun ini' : x.peran === 'admin' ? 'Admin' : 'Staf'; s.append(k); li.append(s);
        if (String(x.id) !== saya.id) { const b = document.createElement('button'); b.type = 'button'; b.className = 'bahaya'; b.textContent = 'Cabut akses'; b.addEventListener('click', async () => { if (b.textContent === 'Cabut akses') { b.textContent = 'Ketuk lagi untuk mencabut'; return; } try { await api('DELETE', 'staf/' + x.id); el('wb-sr').textContent = ''; } catch { el('wb-sr').textContent = 'Akses gagal dicabut.'; } isi(); }); li.append(b); }
        return li;
      }));
    };
    el('wb-bs').addEventListener('click', () => { el('wb-sr').textContent = ''; el('wb-se').value = ''; el('wb-staf').showModal(); isi(); });
    el('wb-sb').addEventListener('click', () => el('wb-staf').close());
    el('wb-sf').addEventListener('submit', async ev => {
      ev.preventDefault(); const m = el('wb-se').value.trim(), e = t => el('wb-sr').textContent = t; if (!m) { e('Isi email staf.'); return; }
      let r; try { r = await api('POST', 'staf', { email: m }); } catch { e('Staf gagal ditambahkan. Periksa internet, lalu coba lagi.'); return; }
      e({ tidak_ada: 'Akun dengan email ini belum ada. Minta orangnya mendaftar dulu lewat menu Daftar.', sudah: 'Email ini sudah terdaftar.' }[r] || ''); if (r === 'ok') el('wb-se').value = ''; isi();
    });
  }
  /* ---------- mode member: ?member ----------
     Kode pribadi datang dari tautan (#k=...). Data dibaca lewat satu alamat di server.
     Member yang login bisa mengubah data dirinya, nutrisi, catatan harian, dan ukuran; lewat tautan hanya melihat. */
  function modeMember() {
    window.GYM_LIHAT = true; root.classList.add('lihat', 'terkunci');
    const K = 'gym1tautan', t = location.hash.match(/^#k=([0-9a-f]{32})$/)?.[1];
    if (t) localStorage.setItem(K, t);
    if (!/^#(beranda|progres|kehadiran|nutrisi|program-member)$/.test(location.hash)) history.replaceState(null, '', '#progres');
    const boleh = '[data-it],[data-ib],[data-av],[data-ap],[data-kv],[data-kp],#kv-c,#kv-t,[data-pm],[data-w],[data-qm],[data-qn],[data-jv],[data-jc],#p-lagi,[data-hb],#av-c,#av-t,#jv-c,#jv-t,#balik', diam = '[data-pe]:not([data-pe=""]),[data-qc],[data-qr]', diamBaca = '[data-ih],[data-ut]';
    /* Tambahan untuk member yang login. Pemegang tautan pribadi tetap hanya melihat. */
    const bolehIsi = '[data-me],[data-ih],[data-ut],#i-ok,#i-sama,#i-hapus,#n-auto,#n-dmp,#n-f .go,#uk-atur,#uk-g .go,#uk-ghapus,#uk-ok,#uk-hapus,#p-ukb,#mb-f .go,#mb-batal,#urung';
    const g = document.createElement('style');
    g.textContent = `.lihat:not(.isi) main button:not(${boleh},${diam},${diamBaca}),.lihat.isi main button:not(${boleh},${diam},${bolehIsi}),.lihat #mb :is(label:has(#mb-co),label:has(#mb-pk),#mb-pj,#mb-nu,#mb-pg,#mb-tm,#mb-x,#mb-hp),.lihat #sesi,.lihat #v-nutrisi .sub,.lihat #n-isi>div:first-child,.lihat #n-status,.lihat #p-pil,.lihat #p-tanpa,.lihat #p-kosong a,.lihat #p-lat>div:last-child>p,.lihat:not(.isi) :is(#i-f,#n-dm,#uk-isi details:has(#uk-f)),.lihat #uk-isi details:has(#ft-isi),.lihat #as-f,.lihat #as-r em,.lihat #ak-f,.lihat #ak-r em,.lihat #q-cd.soft,.lihat #q-pil,.lihat #q-f,.lihat #q-ling,.lihat #q-cat,.lihat #p-log u,.lihat #q-log u{display:none!important}
.lihat main :is(${diam}),.lihat:not(.isi) main :is(${diamBaca}){pointer-events:none;text-decoration:none!important;color:inherit!important}.lihat #q-tab td [data-qc]{color:#fff!important}.lihat #n-isi{grid-template-columns:minmax(0,1fr)}.lihat #n-f :disabled{opacity:1;color:inherit;-webkit-text-fill-color:currentColor;background:#0d1726;border-color:var(--line)}`;
    document.head.append(g);
    /* Pengaman kedua: ketukan dan kiriman selain yang diizinkan dihentikan sebelum sampai ke aplikasi. */
    const tolak = ev => { ev.preventDefault(); ev.stopImmediatePropagation(); };
    document.addEventListener('click', ev => { const b = ev.target.closest?.('button'); if (b && !b.closest('#wb-akun,#wb-masuk,#wb-sandi') && !b.matches(boleh) && !(window.GYM_ISI && b.matches(bolehIsi))) tolak(ev); }, true);
    document.addEventListener('submit', ev => { if (ev.target.id !== 'wb-pf' && !(window.GYM_ISI && ['i-f', 'n-f', 'uk-f', 'uk-g', 'mb-f'].includes(ev.target.id))) tolak(ev); }, true);

    let isi = {}, id = null, buka; const siap = new Promise(r => buka = r), D = new Set(), salin = x => JSON.parse(JSON.stringify(x)), no = async () => { throw { code: 'invalid_argument' }; };
    const foto = p => ({ metadata: { fromCache: false }, docs: Object.keys(isi).filter(k => k.slice(0, k.lastIndexOf('/')) === p).sort().map(k => ({ id: k.slice(p.length + 1), data: () => salin(isi[k]) })) });
    const db = { collection: p => ({ get: async () => foto(p), onSnapshot: f => { const l = { p, f }; D.add(l); setTimeout(() => D.has(l) && f(foto(p))); return () => D.delete(l); } }), doc: p => ({ get: async () => ({ exists: p in isi, data: () => isi[p] && salin(isi[p]) }), set: v => simpanSaya(p, v), update: v => simpanSaya(p, v), delete: no, acquire: async () => ({ acquired: true }) }) };
    window.claude = { use: async n => { await siap; return { db, user: { id: async () => 'member', can: async () => true } }[n] || null; } };
    /* Hanya untuk member yang login. Server menyaring alamat dan isiannya, lalu data dibaca ulang. */
    const simpanSaya = async (alamat, v) => { if (!window.GYM_ISI) return no(); await api('POST', 'lihat/simpan', { alamat, isi: v }); muat(); };
    let nMuat = 0;
    const ket = (j, k, ulang) => { el('wb-mj').textContent = j; el('wb-mk').textContent = k; el('wb-mu').hidden = !ulang; el('wb-ml').hidden = !!ulang; };
    const keMasuk = async () => { localStorage.removeItem(K); keluarSaya = true; if (akunku) try { await api('POST', 'keluar'); } catch { } location.replace(location.pathname + '#masuk'); };
    let akunku = false;
    const namaiSaya = () => namai((isi['gym/data/member/' + id]?.n || 'Member') + (window.GYM_ISI ? '' : ', hanya lihat'));
    async function muat() {
      const k = localStorage.getItem(K), nomorku = ++nMuat;
      let r;
      if (!k) try {
        if (!akunku) { akunku = !!await siapaSaya(); if (!akunku) return ket('Belum masuk', 'Masuk dengan email dan password, atau buka lewat tautan pribadi dari staf gym.'); }
        r = (await api('GET', 'lihat')).isi;
        if (!r && !id) return ket('Data belum tersedia', 'Akun ini tidak terhubung ke member yang aktif. Hubungi staf gym.');
        if (r) el('wb-bp').hidden = false;
      } catch (e) { if (e.status === 401) location.reload(); else if (!id) ket('Tidak bisa memuat', 'Periksa internet, lalu coba lagi.', true); return; }
      else try { r = (await api('POST', 'lihat', { kode: k })).isi; }
      catch { if (!id) ket('Tidak bisa memuat', 'Periksa internet, lalu coba lagi.', true); return; }
      if (nomorku !== nMuat) return;
      if (!r) { if (id) { location.reload(); return; } return ket('Tautan tidak berlaku', 'Tautan ini sudah diganti atau dicabut. Minta tautan baru ke staf gym.'); }
      isi = r.dok; if (id) { namaiSaya(); for (const l of D) l.f(foto(l.p)); return; }
      id = r.id; window.GYM_ISI = !k; root.classList.toggle('isi', !k); namaiSaya(); root.classList.remove('terkunci'); buka();
    }
    dom.then(() => {
      document.body.insertAdjacentHTML('afterbegin', `<div id="wb-masuk"><form><h1 style="font-size:28px" id="wb-mj">Memuat…</h1><p id="wb-mk" role="status"></p><button type="button" class="go" id="wb-mu" hidden>Coba lagi</button><button type="button" class="go" id="wb-ml" hidden>Ke halaman Masuk</button></form></div>${htmlAkun('<button type="button" id="wb-bp" hidden>Ganti kata sandi</button><button type="button" id="wb-mx">Keluar</button>')}${htmlSandi}`);
      pasangAkun(); el('wb-mu').addEventListener('click', muat); el('wb-mx').addEventListener('click', keMasuk); el('wb-ml').addEventListener('click', keMasuk); pasangSandi();
      muat(); document.addEventListener('visibilitychange', () => { if (!document.hidden && id) muat(); });
    });
  }
  (async () => {
    await dom; tampil(); menuMasuk();
    try { const u = await siapaSaya(); if (u) masuk(u); else jaga(); } catch { pesan('Server belum bisa dihubungi. Periksa internet, lalu muat ulang halaman.'); jaga(); }
  })();
})();
