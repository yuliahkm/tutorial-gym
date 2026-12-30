/* Lapisan online: login staf dan member, database, dan foto lewat Supabase. Tanpa config.js hanya halaman Masuk yang tampil.
   Menyediakan window.claude.use('db' | 'user' | 'assets') yang sudah dipakai index.html. */
(() => {
  const C = window.GYM_CLOUD || {};
  const lihat = new URLSearchParams(location.search).has('member');
  const ada = !!(C.url && C.key);
  if (window.claude) return;
  const root = document.documentElement, el = i => document.getElementById(i);
  /* Database tersambung: umum hanya melihat Gerakan dan Tips, halaman staf meminta login.
     Tanpa database semua menu terbuka dan data hanya di browser masing-masing. #masuk dan #daftar selalu membuka halaman akun. */
  let staf = false, anggota = false;
  const keMember = () => location.replace(location.pathname + '?member' + (/^#(progres|nutrisi|program-member)$/.test(location.hash) ? location.hash : '#progres'));
  const jaga = () => {
    if (lihat) return;
    const m = /^#(masuk|daftar)$/.test(location.hash);
    if (staf) { if (m) location.hash = 'kehadiran'; return; }
    const h = m || ada && /^#(program|progres|kehadiran|nutrisi|program-member)$/.test(location.hash);
    if (h && anggota) { keMember(); return; }
    root.classList.toggle('publik', ada); root.classList.toggle('terkunci', h);
    mode(); if (h) el('wb-e')?.focus();
  };
  /* Satu formulir untuk Masuk dan Daftar. */
  let baru = false, kabar = '';
  const mode = () => {
    const d = location.hash === '#daftar'; if (!el('wb-f') || !el('wb-lain').hidden) return;
    if (d !== baru) el('wb-err').textContent = ''; if (d) kabar = ''; baru = d;
    el('wb-jd').textContent = el('wb-ok').textContent = d ? 'Daftar' : 'Masuk'; el('wb-sh').hidden = el('wb-lj').hidden = !d; el('wb-s').autocomplete = d ? 'new-password' : 'current-password';
    el('wb-ket').textContent = kabar || (ada ? d ? 'Buat akun untuk staff atau member gym. Akun bisa dipakai setelah disetujui pihak gym.' : 'Untuk staff dan member gym.' : (d ? 'Pendaftaran' : 'Login') + ' belum aktif karena database belum disambungkan. Untuk sementara semua menu bisa dibuka tanpa login.');
    el('wb-tk').firstChild.textContent = d ? 'Sudah punya akun? ' : 'Belum punya akun? '; el('wb-al').textContent = d ? 'Masuk' : 'Daftar'; el('wb-al').href = d ? '#masuk' : '#daftar';
  };
  jaga(); addEventListener('hashchange', jaga);
  const gaya = document.createElement('style');
  gaya.textContent = `nav.band:has(#wb-ms){position:relative;padding-right:150px}#wb-kn{position:absolute;top:10px;right:clamp(12px,1.6vw,28px);display:flex;gap:8px}#wb-kn #wb-dm{display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 18px 6px 14px;border:1.5px solid #ffffff73;border-radius:99px;background:none;box-shadow:none;line-height:1.2;transition:background-color .2s,color .2s}#wb-kn #wb-dm::before{content:"";width:18px;height:18px;margin:0;background:currentColor;transform:none;-webkit-mask:var(--org) center/contain no-repeat;mask:var(--org) center/contain no-repeat;--org:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='9.5' cy='8' r='4.2'/%3E%3Cpath d='M1.8 20.5c.8-4 3.8-6 7.7-6s6.900 2 7.700 6M19 6v6.500M15.800 9.200h6.400'/%3E%3C/svg%3E")}#wb-kn #wb-dm:is(:hover,[aria-current]){background:#fff;color:#17349c;border-color:#fff}@media(min-width:901px){nav.band:has(#wb-dm){padding-right:275px}}@media(max-width:900px){#wb-kn #wb-dm{display:none}}#wb-ms{display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 18px 6px 14px;border:1.5px solid #ffffff73;border-radius:99px;line-height:1.2;transition:background-color .2s,color .2s}#wb-ms::before{content:"";width:18px;height:18px;background:currentColor;-webkit-mask:var(--org) center/contain no-repeat;mask:var(--org) center/contain no-repeat;--org:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='8' r='4.2'/%3E%3Cpath d='M4 20.5c.8-4 4-6 8-6s7.2 2 8 6'/%3E%3C/svg%3E")}#wb-ms:hover,#wb-ms[aria-current]{background:#fff;color:#17349c;border-color:#fff}@media(max-width:720px){nav.band:has(#wb-ms){padding-right:8px}#wb-kn{display:contents}#wb-ms{flex:0 1 auto;flex-direction:column;justify-content:center;gap:3px;min-width:44px;padding:6px 4px 7px;border:0;border-radius:12px;font-size:12px;white-space:nowrap}#wb-ms::before{width:20px;height:20px;margin:3px}}
.publik nav a:is([href="#program"],[href="#progres"],[href="#kehadiran"]):not(#wb-ms),.publik #sesi,.publik :is(#kecatat,#lalu,#sets,#catat,#pp,#t-ket){display:none!important}
.terkunci body>*:not(#wb-masuk){display:none!important}#wb-masuk{display:none}.terkunci{scrollbar-color:#3d4a86 #070a22}.terkunci #wb-masuk{display:grid;align-items:center;justify-items:end;min-height:100vh;padding:28px clamp(28px,8.5vw,190px);color-scheme:dark;background:#070a22 url(masuk-lebar.jpg) left center/cover no-repeat}
#wb-masuk form{display:grid;gap:16px;width:min(400px,37vw);padding:34px 30px 30px;border-radius:18px;background:#0a1038d1;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px #ffffff24,0 30px 70px -24px #000;color:#eef1ff}#wb-masuk h1{display:grid;gap:12px;color:#fff}#wb-masuk h1::before{content:"";width:44px;height:3px;background:var(--emas)}#wb-masuk .soft,#wb-masuk small{color:#c3ccf2!important}#wb-masuk .isian{background:#ffffff12;border-color:#ffffff40;color:#fff}#wb-masuk option{background:#101746;color:#fff}#wb-masuk .isian:focus-visible{outline:2px solid var(--emas);outline-offset:1px;border-color:var(--emas)}#wb-masuk .go{background:#1f45c8;color:#fff;font-weight:700;border-radius:99px;box-shadow:inset 0 0 0 1px #ffffff2e,0 14px 30px -14px #1f45c8;transition:background-color .2s,color .2s}#wb-masuk .go:hover{background:#fff;color:#17349c}#wb-masuk .o{color:#fff;border-color:#ffffff73;border-radius:99px}#wb-masuk .salah{color:#ff9d8f}#wb-masuk a{text-underline-offset:4px}#wb-masuk a:hover{color:var(--emas)!important}@media(max-width:900px){.terkunci #wb-masuk{align-items:start;justify-items:center;padding:max(200px,60vw) 16px 28px;background:linear-gradient(#070a2200 70vw,#070a22 122vw) no-repeat,#070a22 url(masuk-hp.jpg) 50% 0/100vw auto no-repeat}#wb-masuk form{width:min(440px,100%);padding:26px 20px 24px}}#wb-masuk [hidden]{display:none}#wb-masuk label{flex:none}
#wb-akun{display:flex;flex-wrap:wrap;gap:0 18px;align-items:center;justify-content:flex-end;padding:0 max(16px,calc((100% - 1240px)/2),4vw);background:#0a1038;color:#d5deff;font-size:14px}#wb-akun span{margin-right:auto;overflow-wrap:anywhere}#wb-akun button{min-height:36px;padding:4px 0;font-size:14px;color:#fff;text-decoration:underline;text-underline-offset:3px}
.wb-d ul{flex:1 1 100%;list-style:none;margin:0;padding:0}.wb-d li{display:flex;gap:10px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)}.wb-d li span{overflow-wrap:anywhere}.wb-d small{display:block;color:var(--soft)}.wb-d p,#wb-sandi p{flex:1 1 100%}.wb-d{width:min(520px,calc(100vw - 32px))}#wb-minta li{flex-wrap:wrap;gap:8px 10px;padding:14px 0}#wb-minta li span,#wb-minta li label{flex:1 1 100%}#wb-minta li button{flex:1 1 120px}`;
  document.head.append(gaya);

  const dom = new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r, { once: true }) : r());
  /* Hanya boleh kunci publik. Kunci rahasia melewati semua aturan akses. */
  const rahasia = k => { if (/^sb_secret_/.test(k)) return true; try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; } catch { return false; } };
  let sb, saya, buka, keluarSaya = false;
  const pesan = t => el('wb-err').textContent = t;
  const muatPustaka = () => new Promise((ok, no) => { const n = document.createElement('script'); n.src = 'supabase.js'; n.onload = ok; n.onerror = no; document.head.append(n); });
  const htmlSandi = `<dialog id="wb-sandi" aria-labelledby="wb-pj"><form id="wb-pf" novalidate><h2 id="wb-pj" style="flex:1 1 100%;margin:0">Ganti kata sandi</h2><label style="flex:1 1 100%">Kata sandi baru<input class="isian" id="wb-p1" type="password" autocomplete="new-password"></label><label style="flex:1 1 100%">Ulangi kata sandi baru<input class="isian" id="wb-p2" type="password" autocomplete="new-password"></label><span class="salah" id="wb-pe" role="alert"></span><button class="go">Simpan</button><button type="button" class="o" id="wb-pb">Tutup</button></form></dialog>`;
  if (lihat) { modeMember(); return; }
  if (!ada) { dom.then(() => { tampil(); menuMasuk(); jaga(); }); return; }
  const pustaka = muatPustaka();
  const siap = new Promise(r => buka = r);
  window.claude = { use: async n => { await siap; return { db, assets, pendaftaran, akses, user: { id: async () => saya.id, can: async () => true } }[n] || null; } };


  /* ---------- database ---------- */
  const galat = (e, status) => ({ code: e?.code === '42501' || status === 401 || status === 403 ? 'invalid_argument' : 'jaringan', pesan: e?.message });
  const cek = r => { if (r.error) throw galat(r.error, r.status); return r.data; };
  const T = () => sb.from('dokumen'), salin = x => JSON.parse(JSON.stringify(x));
  const dengar = new Set(), induk = p => p.slice(0, p.lastIndexOf('/'));
  let langsung = false;
  async function baca(p) {
    const o = [];
    for (let a = 0; ; a += 1000) { const l = cek(await T().select('path,data').eq('koleksi', p).order('path').range(a, a + 999)); o.push(...l); if (l.length < 1000) break; }
    return { metadata: { fromCache: false }, docs: o.map(x => ({ id: x.path.slice(p.length + 1), data: () => salin(x.data) })) };
  }
  /* Nomor urut membuang hasil baca yang sudah usang karena ada perubahan sesudahnya. */
  async function ambil(l) {
    const n = ++l.n;
    try { const s = await baca(l.p); if (n === l.n && !l.mati) l.f(s); }
    catch (e) { if (n !== l.n || l.mati) return; if (e?.code === 'invalid_argument') l.no?.(e); else l.t = setTimeout(() => ambil(l), 5000); }
  }
  const segar = l => { l.n++; clearTimeout(l.t); l.t = setTimeout(() => ambil(l), 120); };
  const kena = p => { for (const l of dengar) if (l.p === induk(p)) segar(l); };
  const semua = () => { for (const l of dengar) segar(l); pendaftaran.muat(); muatMinta(); };
  const db = {
    collection: p => ({
      get: () => baca(p),
      doc: i => db.doc(p + '/' + i),
      onSnapshot: (f, no) => { const l = { p, f, no, n: 0 }; dengar.add(l); ambil(l); return () => { l.mati = true; clearTimeout(l.t); dengar.delete(l); }; }
    }),
    doc: p => ({
      get: async () => { const r = cek(await T().select('data').eq('path', p).maybeSingle()); return { exists: !!r, data: () => r && salin(r.data) }; },
      set: async v => { cek(await T().upsert({ path: p, data: v }, { onConflict: 'path' })); kena(p); },
      update: async v => { if (!cek(await sb.rpc('gabung_dokumen', { p_path: p, p_data: v }))) throw { code: 'invalid_argument' }; kena(p); },
      delete: async () => { cek(await T().delete().eq('path', p)); kena(p); },
      /* Membuat dokumen bila belum ada. Penggabungannya sendiri sudah aman di database, jadi tidak perlu kunci. */
      acquire: async o => { cek(await T().upsert({ path: p, data: { ...o.data } }, { onConflict: 'path', ignoreDuplicates: true })); return { acquired: true }; }
    })
  };
  /* ---------- pendaftaran mandiri dari daftar.html ---------- */
  const pd = { p: 'pendaftaran', n: 0 };
  const P = () => sb.from('pendaftaran');
  const pendaftaran = {
    dengar: f => { pd.f = f; pendaftaran.muat(); },
    muat: async () => { if (!pd.f) return; const n = ++pd.n; try { const d = cek(await P().select('id,nama,wa,data,dibuat').order('dibuat').limit(300)); if (n === pd.n) pd.f(d); } catch { } },
    klaim: async id => cek(await sb.rpc('klaim_pendaftaran', { p_id: id })),
    hapus: async id => { cek(await P().delete().eq('id', id)); pendaftaran.muat(); }
  };
  /* Tautan pribadi member. */
  const akses = {
    kode: async (id, baru) => cek(await sb.rpc('tautan_member', { p_member: id, p_baru: !!baru })),
    cabut: async id => { cek(await sb.from('akses_member').delete().eq('member_id', id)); },
    akun: async id => cek(await sb.from('akun_member').select('email').eq('member_id', id).maybeSingle())?.email || '',
    hubungkan: async (id, email) => cek(await sb.rpc('hubungkan_akun', { p_member: id, p_email: email })),
    putus: async id => { cek(await sb.from('akun_member').delete().eq('member_id', id)); }
  };
  function sambungLangsung() {
    sb.channel('dokumen').on('postgres_changes', { event: '*', schema: 'public', table: 'dokumen' }, x => { const p = x.new?.path || x.old?.path; if (p) kena(p); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pendaftaran' }, () => pendaftaran.muat())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'permintaan_akun' }, () => muatMinta())
      .subscribe(s => { langsung = s === 'SUBSCRIBED'; if (langsung) semua(); });
    setInterval(() => { if (!langsung && !document.hidden) semua(); }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) semua(); });
    addEventListener('online', semua);
  }

  /* ---------- foto ---------- */
  const F = () => sb.storage.from('foto'), okFoto = r => { if (r.error) throw { code: /quota|exceeded/i.test(r.error.message) ? 'quota_or_state' : +r.error.statusCode === 403 || r.error.status === 403 ? 'not_granted' : 'jaringan' }; return r.data; };
  const assets = {
    web: 1,
    upload: async b => { const id = crypto.randomUUID(); okFoto(await F().upload(id, b, { contentType: 'image/jpeg' })); return { id }; },
    delete: async id => { okFoto(await F().remove([id])); }
  };
  window.FotoWeb = { src: async id => URL.createObjectURL(okFoto(await F().download(id))) };

  /* ---------- akun ---------- */
  const antre = () => { let n = 0; for (const k of ['gym1hadir', 'gym1log']) try { n += JSON.parse(localStorage.getItem(k))?.Q?.length || 0; } catch { } return n; };
  const bersih = () => { for (const k of ['gym1hadir', 'gym1log', 'gym1peran']) localStorage.removeItem(k); };
  async function keluar() {
    const n = antre();
    if (n && !confirm(`${n} catatan belum terkirim ke database dan akan hilang bila Anda keluar sekarang. Tetap keluar?`)) return;
    keluarSaya = true; await sb.auth.signOut({ scope: 'local' }); bersih(); location.reload();
  }
  function tampil() {
    document.body.insertAdjacentHTML('afterbegin', `<div id="wb-masuk"><form id="wb-f" novalidate><h1 style="font-size:28px" id="wb-jd">Masuk</h1><p id="wb-ket" class="soft" role="status"></p>
<label id="wb-le">Email<input class="isian" id="wb-e" type="email" autocomplete="username"></label><label id="wb-ls">Password<input class="isian" id="wb-s" type="password" autocomplete="current-password"><small id="wb-sh" hidden style="color:var(--soft)">Minimal 8 karakter</small></label><label id="wb-lj">Jenis Anggota<select class="isian" id="wb-j"><option value="">Pilih</option><option value="staf">Staff</option><option value="member">Member</option></select></label>
<span class="salah" id="wb-err" role="alert"></span><button class="go" id="wb-ok">Masuk</button><button type="button" class="go" id="wb-lagi" hidden>Periksa lagi</button><button type="button" class="o" id="wb-lain" hidden>Pakai akun lain</button><p id="wb-tk" style="margin:0"><span>Belum punya akun? </span><a href="#daftar" id="wb-al" style="color:inherit;font-weight:700">Daftar</a></p><a href="#gerakan" style="color:inherit">Kembali ke Gerakan</a></form></div>`);
    el('wb-f').addEventListener('submit', async ev => {
      ev.preventDefault(); const email = el('wb-e').value.trim(), password = el('wb-s').value, jenis = el('wb-j').value;
      if (!email || !password) { pesan('Isi email dan password.'); return; } if (baru && !jenis) { pesan('Pilih jenis anggota.'); return; }
      if (baru && password.length < 8) { pesan('Password minimal 8 karakter.'); return; }
      if (!ada) { pesan((baru ? 'Pendaftaran' : 'Login') + ' belum aktif karena database belum disambungkan.'); return; } if (!sb) return;
      pesan(''); if (baru) { daftar(email, password, jenis); return; }
      el('wb-ok').disabled = true; el('wb-ok').textContent = 'Memeriksa…';
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      el('wb-ok').disabled = false; mode();
      if (error) { pesan(error.code === 'invalid_credentials' || /invalid login/i.test(error.message) ? 'Email atau password salah.' : error.status === 429 ? 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.' : 'Tidak bisa masuk. Periksa internet, lalu coba lagi.'); return; }
      el('wb-s').value = ''; masuk(data.user, true);
    });
    el('wb-lain').addEventListener('click', keluar); el('wb-lagi').addEventListener('click', () => location.reload()); mode();
  }
  /* Mendaftar hanya membuat akun dan permintaan. Hak akses baru ada setelah disetujui di "Permintaan akun". */
  async function daftar(email, password, jenis) {
    el('wb-ok').disabled = true; el('wb-ok').textContent = 'Mendaftarkan…';
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { jenis }, ...(location.protocol !== 'file:' && { emailRedirectTo: location.origin + location.pathname }) } });
    el('wb-ok').disabled = false; mode();
    const k = error?.code || '', ganda = 'Email ini sudah terdaftar. Silakan masuk.';
    if (error) {
      pesan(/user_already_exists|email_exists/.test(k) ? ganda : k === 'weak_password' ? 'Password terlalu mudah ditebak. Pakai yang lebih panjang.' : /email_address_invalid|validation_failed/.test(k) ? 'Email tidak valid. Periksa penulisannya.'
        : /signup_disabled|email_provider_disabled/.test(k) ? 'Pendaftaran akun sedang ditutup. Hubungi staff gym.' : /not_authorized/.test(k) ? 'Email konfirmasi tidak bisa dikirim. Hubungi staff gym.' : error.status === 429 ? 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.' : 'Pendaftaran gagal. Periksa internet, lalu coba lagi.'); return;
    }
    if (!data.session && !data.user?.identities?.length) { pesan(ganda); return; }
    el('wb-s').value = '';
    if (data.session) { masuk(data.user, true); return; }
    location.hash = 'masuk'; mode(); el('wb-ket').textContent = kabar = `Hampir selesai. Buka email ${email}, ketuk tautan konfirmasinya, lalu masuk di sini.`;
  }
  function menuMasuk() { document.querySelector('nav').insertAdjacentHTML('beforeend', '<span id="wb-kn"><a href="#daftar" id="wb-dm">Daftar</a><a href="#masuk" id="wb-ms">Masuk</a></span>'); }
  /* barusan: baru saja mengisi formulir, bukan melanjutkan login sebelumnya. Staff atau Member selalu ditentukan database. */
  async function masuk(u, barusan) {
    const r = await sb.from('staf').select('peran').eq('user_id', u.id).maybeSingle();
    let peran = r.data?.peran;
    /* Tanpa internet, pakai peran terakhir. Database tetap memeriksa haknya sendiri. */
    if (r.error) { try { const c = JSON.parse(localStorage.getItem('gym1peran')); if (c?.id === u.id) peran = c.p; } catch { } if (!peran) { pesan('Database belum bisa dihubungi. Periksa internet, lalu muat ulang halaman.'); return; } }
    if (!peran && (await sb.rpc('member_saya')).data) {
      localStorage.removeItem('gym1tautan'); anggota = true;
      if (barusan) keMember(); else { el('wb-dm').remove(); el('wb-ms').textContent = 'Data saya'; jaga(); }
      return;
    }
    if (!peran) {
      try { if (JSON.parse(localStorage.getItem('gym1hadir'))?.uid === u.id) bersih(); } catch { }
      const j = u.user_metadata?.jenis, m = await sb.rpc('minta_akun', { p_jenis: /^(staf|member)$/.test(j) ? j : null });
      if (m.error) { pesan('Database belum bisa dihubungi. Periksa internet, lalu muat ulang halaman.'); return; }
      const s = m.data;
      if (s === 'aktif') { location.reload(); return; }
      el('wb-jd').textContent = s === 'ditolak' ? 'Belum disetujui' : s === 'belum' ? 'Belum terhubung' : 'Menunggu persetujuan';
      el('wb-ket').textContent = s === 'ditolak' ? `Permintaan akun ${u.email} tidak disetujui. Hubungi staff gym bila ini keliru.` : s === 'belum' ? `Akun ${u.email} belum terhubung ke data gym. Minta staff gym menghubungkannya, lalu ketuk Periksa lagi.` : `Akun ${u.email} sudah terdaftar dan menunggu persetujuan ${s === 'staf' ? 'admin' : 'staff'} gym. Setelah disetujui, ketuk Periksa lagi.`;
      for (const i of ['wb-le', 'wb-ls', 'wb-lj', 'wb-ok', 'wb-tk']) el(i).hidden = true; el('wb-lain').hidden = el('wb-lagi').hidden = false; el('wb-dm').remove(); pesan(''); return;
    }
    localStorage.setItem('gym1peran', JSON.stringify({ id: u.id, p: peran }));
    saya = u; staf = true; panel(peran === 'admin'); el('wb-kn').remove(); root.classList.remove('terkunci', 'publik'); buka(); sambungLangsung(); jaga();
  }
  function pasangSandi() {
    el('wb-bp').addEventListener('click', () => { el('wb-pf').reset(); el('wb-pe').textContent = ''; el('wb-sandi').showModal(); });
    el('wb-pb').addEventListener('click', () => el('wb-sandi').close());
    el('wb-pf').addEventListener('submit', async ev => {
      ev.preventDefault(); const a = el('wb-p1').value, e = t => el('wb-pe').textContent = t;
      if (a.length < 8) { e('Kata sandi minimal 8 karakter.'); return; } if (a !== el('wb-p2').value) { e('Kedua kata sandi tidak sama.'); return; }
      const { error } = await sb.auth.updateUser({ password: a });
      if (error) { e(error.code === 'same_password' ? 'Pakai kata sandi yang berbeda dari sekarang.' : error.code === 'weak_password' ? 'Kata sandi terlalu lemah. Pakai yang lebih panjang.' : 'Kata sandi gagal diganti. Coba keluar, masuk lagi, lalu ulangi.'); return; }
      el('wb-pf').reset(); e('Kata sandi sudah diganti.');
    });
  }
  /* ---------- permintaan akun dari halaman Daftar ----------
     Database hanya menampilkan permintaan Staff kepada admin; permintaan Member terlihat semua staf. */
  let minta = [], nMinta = 0, capMinta = '';
  async function muatMinta() {
    if (!staf) return; const n = ++nMinta;
    const r = await sb.from('permintaan_akun').select('user_id,email,jenis,dibuat').eq('ditolak', false).order('dibuat').limit(300);
    if (r.error || n !== nMinta) return; minta = r.data; el('wb-bm').textContent = 'Permintaan akun' + (minta.length ? ` (${minta.length})` : '');
    if (el('wb-minta').open) isiMinta();
  }
  async function isiMinta() {
    const kab = t => el('wb-mr').textContent = t, daftarku = minta, bk = (t, c, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; b.addEventListener('click', () => f(b)); return b; };
    let anggotaBebas = [];
    if (daftarku.some(x => x.jenis === 'member')) try {
      const [s, a] = await Promise.all([baca('gym/data/member'), sb.from('akun_member').select('member_id').limit(5000)]), pakai = new Set(cek(a).map(x => x.member_id));
      anggotaBebas = s.docs.map(d => ({ i: d.id, ...d.data() })).filter(m => m.n && !+m.x && !pakai.has(m.i)).sort((p, q) => p.n.localeCompare(q.n));
    } catch { kab('Daftar member gagal dimuat. Periksa internet, lalu buka lagi.'); return; }
    if (daftarku !== minta) return;
    /* Jangan menggambar ulang bila tidak ada yang berubah, supaya pilihan yang sedang diisi tidak hilang. */
    const cap = JSON.stringify([daftarku, anggotaBebas.map(m => [m.i, m.n])]); if (cap === capMinta) return; capMinta = cap;
    const lama = Object.fromEntries([...el('wb-mi').querySelectorAll('select')].map(s => [s.dataset.u, s.value]));
    const beres = async (b, f, t) => { b.disabled = true; let r; try { r = await f(); } catch { r = { error: 1 }; } b.disabled = false; const g = r.error ? 'Belum berhasil. Periksa internet, lalu coba lagi.' : { tidak_ada: 'Akun ini sudah tidak ada.', staf: 'Email ini sudah menjadi staff.', dipakai: 'Email ini sudah terhubung ke member lain.', member_tidak_ada: 'Data member ini belum terkirim ke database.' }[r.data]; kab(g || t); capMinta = ''; await muatMinta(); };
    el('wb-mi').replaceChildren(...daftarku.map(x => {
      const li = document.createElement('li'), s = document.createElement('span'), k = document.createElement('small'), st = x.jenis === 'staf';
      s.textContent = x.email; k.textContent = `${st ? 'Staff' : 'Member'}, mendaftar ${new Date(x.dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`; s.append(k); li.append(s);
      let p;
      if (!st) {
        const l = document.createElement('label'); p = document.createElement('select'); p.className = 'isian'; p.dataset.u = x.user_id; l.append('Hubungkan ke data member', p);
        p.append(new Option(anggotaBebas.length ? 'Pilih member' : 'Belum ada member tanpa akun', ''), ...anggotaBebas.map(m => new Option(m.em ? `${m.n} (${m.em})` : m.n, m.i))); p.value = lama[x.user_id] || ''; if (!p.value) p.value = ''; li.append(l);
      }
      li.append(bk('Setujui', 'go', b => {
        if (st) return beres(b, () => sb.rpc('tambah_staf', { p_email: x.email }), `${x.email} sekarang bisa masuk sebagai Staff.`);
        if (!p.value) { kab('Pilih dulu data membernya. Kalau belum ada, tambahkan di halaman Member.'); p.focus(); return; }
        return beres(b, () => sb.rpc('hubungkan_akun', { p_member: p.value, p_email: x.email }), `${x.email} sekarang bisa melihat datanya sendiri.`);
      }), bk('Tolak', 'bahaya', b => { if (b.textContent === 'Tolak') { b.textContent = 'Ketuk lagi untuk menolak'; return; } return beres(b, () => sb.rpc('tolak_akun', { p_user: x.user_id }), `Permintaan ${x.email} ditolak.`); }));
      return li;
    }));
    if (!daftarku.length) { const li = document.createElement('li'); li.textContent = 'Tidak ada permintaan yang menunggu.'; el('wb-mi').append(li); }
  }
  function pasangMinta() {
    el('wb-bm').addEventListener('click', () => { el('wb-mr').textContent = ''; capMinta = ''; el('wb-mi').replaceChildren(); el('wb-minta').showModal(); isiMinta(); muatMinta(); });
    el('wb-mc').addEventListener('click', () => el('wb-minta').close()); el('wb-mf').addEventListener('submit', ev => ev.preventDefault());
  }
  function panel(admin) {
    el('wb-masuk').insertAdjacentHTML('afterend', `<div id="wb-akun"><span id="wb-nm"></span><button type="button" id="wb-bm">Permintaan akun</button>${admin ? '<button type="button" id="wb-bs">Kelola staf</button>' : ''}<button type="button" id="wb-bp">Ganti kata sandi</button><button type="button" id="wb-bk">Keluar</button></div>
${htmlSandi}
<dialog id="wb-minta" class="wb-d" aria-labelledby="wb-mt"><form id="wb-mf" novalidate><h2 id="wb-mt" style="flex:1 1 100%;margin:0">Permintaan akun</h2><p class="soft">Orang yang mendaftar lewat menu Daftar. Setujui hanya bila Anda mengenalnya dan emailnya benar milik orang itu.</p><ul id="wb-mi"></ul><p id="wb-mr" role="status"></p><button type="button" class="o" id="wb-mc">Tutup</button></form></dialog>
<dialog id="wb-staf" class="wb-d" aria-labelledby="wb-sj"><form id="wb-sf" novalidate><h2 id="wb-sj" style="flex:1 1 100%;margin:0">Kelola staf</h2><p class="soft">Semua staf bisa melihat dan mengubah data member. Minta orangnya mendaftar lewat menu Daftar, lalu setujui di Permintaan akun atau tambahkan emailnya di sini.</p><ul id="wb-sl"></ul><label style="flex:1 1 100%">Email staf<input class="isian" id="wb-se" type="email" autocomplete="off"></label><span class="salah" id="wb-sr" role="alert"></span><button class="go">Tambahkan</button><button type="button" class="o" id="wb-sb">Tutup</button></form></dialog>`);
    el('wb-nm').textContent = saya.email; el('wb-bk').addEventListener('click', keluar);
    pasangSandi(); pasangMinta(); muatMinta();
    if (!admin) return;
    const isi = async () => {
      const { data, error } = await sb.from('staf').select('user_id,email,peran').order('email'); if (error) { el('wb-sr').textContent = 'Daftar staf gagal dimuat.'; return; }
      el('wb-sl').replaceChildren(...data.map(x => {
        const li = document.createElement('li'), s = document.createElement('span'), k = document.createElement('small'); s.textContent = x.email; k.textContent = x.user_id === saya.id ? 'Admin, akun ini' : x.peran === 'admin' ? 'Admin' : 'Staf'; s.append(k); li.append(s);
        if (x.user_id !== saya.id) { const b = document.createElement('button'); b.type = 'button'; b.className = 'bahaya'; b.textContent = 'Cabut akses'; b.addEventListener('click', async () => { if (b.textContent === 'Cabut akses') { b.textContent = 'Ketuk lagi untuk mencabut'; return; } const r = await sb.rpc('hapus_staf', { p_user: x.user_id }); el('wb-sr').textContent = r.error ? 'Akses gagal dicabut.' : ''; isi(); }); li.append(b); }
        return li;
      }));
    };
    el('wb-bs').addEventListener('click', () => { el('wb-sr').textContent = ''; el('wb-se').value = ''; el('wb-staf').showModal(); isi(); });
    el('wb-sb').addEventListener('click', () => el('wb-staf').close());
    el('wb-sf').addEventListener('submit', async ev => {
      ev.preventDefault(); const m = el('wb-se').value.trim(), e = t => el('wb-sr').textContent = t; if (!m) { e('Isi email staf.'); return; }
      const r = await sb.rpc('tambah_staf', { p_email: m }); if (r.error) { e('Staf gagal ditambahkan. Periksa internet, lalu coba lagi.'); return; }
      e({ tidak_ada: 'Akun dengan email ini belum ada. Minta orangnya mendaftar dulu lewat menu Daftar.', sudah: 'Email ini sudah terdaftar.' }[r.data] || ''); if (r.data === 'ok') el('wb-se').value = ''; isi();
    });
  }
  /* ---------- mode member: ?member, hanya lihat ----------
     Kode pribadi datang dari tautan (#k=...). Data dibaca lewat satu fungsi database; tidak ada jalur untuk menulis. */
  function modeMember() {
    window.GYM_LIHAT = true; root.classList.add('lihat', 'terkunci');
    const K = 'gym1tautan', t = location.hash.match(/^#k=([0-9a-f]{32})$/)?.[1];
    if (t) localStorage.setItem(K, t);
    if (!/^#(progres|nutrisi|program-member)$/.test(location.hash)) history.replaceState(null, '', '#progres');
    const boleh = '[data-it],[data-ib],[data-av],[data-ap],[data-kv],[data-kp],#kv-c,#kv-t,[data-pm],[data-w],[data-qm],[data-qn],[data-jv],[data-jc],#p-lagi,#av-c,#av-t,#jv-c,#jv-t,#balik', diam = '[data-pe]:not([data-pe=""]),[data-ih],[data-qc],[data-qr],[data-ut]';
    const g = document.createElement('style');
    g.textContent = `.lihat main button:not(${boleh},${diam}),.lihat #sesi,.lihat #v-nutrisi .sub,.lihat #n-isi>div:first-child,.lihat #n-status,.lihat #p-pil,.lihat #p-tanpa,.lihat #p-kosong a,.lihat #p-lat>div:last-child>p,.lihat #i-f,.lihat #n-dm,.lihat #uk-isi details:has(#uk-f),.lihat #uk-isi details:has(#ft-isi),.lihat #as-f,.lihat #as-r em,.lihat #ak-f,.lihat #ak-r em,.lihat #q-cd.soft,.lihat #q-pil,.lihat #q-f,.lihat #q-ling,.lihat #q-cat,.lihat #p-log u,.lihat #q-log u{display:none!important}
.lihat main :is(${diam}){pointer-events:none;text-decoration:none!important;color:inherit!important}.lihat #q-tab td [data-qc]{color:#fff!important}.lihat #n-isi{grid-template-columns:minmax(0,1fr)}.lihat #n-f :disabled{opacity:1;color:inherit;-webkit-text-fill-color:currentColor;background:light-dark(#f5f7fd,#10183e);border-color:var(--line)}`;
    document.head.append(g);
    /* Pengaman kedua: ketukan dan kiriman selain yang diizinkan dihentikan sebelum sampai ke aplikasi. */
    const tolak = ev => { ev.preventDefault(); ev.stopImmediatePropagation(); };
    document.addEventListener('click', ev => { const b = ev.target.closest?.('button'); if (b && !b.closest('#wb-akun,#wb-masuk,#wb-sandi') && !b.matches(boleh)) tolak(ev); }, true);
    document.addEventListener('submit', ev => { if (ev.target.id !== 'wb-pf') tolak(ev); }, true);

    let isi = {}, id = null, buka; const siap = new Promise(r => buka = r), D = new Set(), salin = x => JSON.parse(JSON.stringify(x)), no = async () => { throw { code: 'invalid_argument' }; };
    const foto = p => ({ metadata: { fromCache: false }, docs: Object.keys(isi).filter(k => k.slice(0, k.lastIndexOf('/')) === p).sort().map(k => ({ id: k.slice(p.length + 1), data: () => salin(isi[k]) })) });
    const db = { collection: p => ({ get: async () => foto(p), onSnapshot: f => { const l = { p, f }; D.add(l); setTimeout(() => D.has(l) && f(foto(p))); return () => D.delete(l); } }), doc: p => ({ get: async () => ({ exists: p in isi, data: () => isi[p] && salin(isi[p]) }), set: no, update: no, delete: no, acquire: no }) };
    window.claude = { use: async n => { await siap; return { db, user: { id: async () => 'member', can: async () => true } }[n] || null; } };
    const ket = (j, k, ulang) => { el('wb-mj').textContent = j; el('wb-mk').textContent = k; el('wb-mu').hidden = !ulang; el('wb-ml').hidden = !!ulang; };
    const keMasuk = async () => { localStorage.removeItem(K); if (sb) { keluarSaya = true; await sb.auth.signOut({ scope: 'local' }); } location.replace(location.pathname + '#masuk'); };
    async function muat() {
      const k = localStorage.getItem(K);
      if (!C.url || !C.key || rahasia(C.key)) return ket('Belum dibuka', 'Halaman member belum tersambung ke database. Hubungi staf gym.');
      let r;
      if (!k) try {
        if (!sb) { await muatPustaka(); sb = supabase.createClient(C.url, C.key); sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && id && !keluarSaya) location.reload(); }); }
        const { data } = await sb.auth.getSession(); if (!data.session) return ket('Belum masuk', 'Masuk dengan email dan password, atau buka lewat tautan pribadi dari staf gym.');
        const x = await sb.rpc('lihat_saya'); if (x.error) throw 0; r = x.data;
        if (!r && !id) return ket('Data belum tersedia', 'Akun ini tidak terhubung ke member yang aktif. Hubungi staf gym.');
        if (r) el('wb-bp').hidden = false;
      } catch { if (!id) ket('Tidak bisa memuat', 'Periksa internet, lalu coba lagi.', true); return; }
      else try { const x = await fetch(C.url.replace(/\/+$/, '') + '/rest/v1/rpc/lihat_member', { method: 'POST', headers: { 'content-type': 'application/json', apikey: C.key, ...(C.key.startsWith('ey') && { authorization: 'Bearer ' + C.key }) }, body: JSON.stringify({ p_kode: k }) }); if (!x.ok) throw 0; r = await x.json(); }
      catch { if (!id) ket('Tidak bisa memuat', 'Periksa internet, lalu coba lagi.', true); return; }
      if (!r) { if (id) { location.reload(); return; } return ket('Tautan tidak berlaku', 'Tautan ini sudah diganti atau dicabut. Minta tautan baru ke staf gym.'); }
      isi = r.dok; if (id) { for (const l of D) l.f(foto(l.p)); return; }
      id = r.id; el('wb-nm').textContent = (isi['gym/data/member/' + id]?.n || 'Member') + ', hanya lihat'; root.classList.remove('terkunci'); buka();
    }
    dom.then(() => {
      document.body.insertAdjacentHTML('afterbegin', `<div id="wb-masuk"><form><h1 style="font-size:28px" id="wb-mj">Memuat…</h1><p id="wb-mk" role="status"></p><button type="button" class="go" id="wb-mu" hidden>Coba lagi</button><button type="button" class="go" id="wb-ml" hidden>Ke halaman Masuk</button></form></div><div id="wb-akun"><span id="wb-nm"></span><button type="button" id="wb-bp" hidden>Ganti kata sandi</button><button type="button" id="wb-mx">Keluar</button></div>${htmlSandi}`);
      el('wb-mu').addEventListener('click', muat); el('wb-mx').addEventListener('click', keMasuk); el('wb-ml').addEventListener('click', keMasuk); pasangSandi();
      muat(); document.addEventListener('visibilitychange', () => { if (!document.hidden && id) muat(); });
    });
  }
  (async () => {
    await dom; tampil(); menuMasuk();
    if (rahasia(C.key)) { pesan('config.js berisi kunci rahasia. Ganti dengan Publishable key, lalu buat ulang kunci rahasianya di Supabase.'); return; }
    try { await pustaka; } catch { pesan('File supabase.js tidak ditemukan.'); return; }
    sb = supabase.createClient(C.url, C.key);
    sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && saya && !keluarSaya) location.reload(); });
    const { data } = await sb.auth.getSession(); if (data.session) masuk(data.session.user); else jaga();
  })();
})();
