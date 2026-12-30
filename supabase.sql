-- Skema aplikasi gym. Tempel seluruhnya di Supabase > SQL Editor, ganti email admin di BAGIAN PALING BAWAH, lalu Run.
-- Aman dijalankan ulang; data yang sudah ada tidak dihapus.

create schema if not exists privat;
revoke all on schema privat from public;
grant usage on schema privat to authenticated;

-- Hanya akun yang terdaftar di tabel ini yang bisa membuka data.
create table if not exists public.staf (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  peran text not null default 'staf' check (peran in ('admin', 'staf')),
  dibuat timestamptz not null default now()
);

-- Satu baris per dokumen, misalnya gym/data/member/<id> atau gym/data/asesmen-<id>/2026.
create table if not exists public.dokumen (
  path text primary key check (length(path) between 3 and 200 and path like '%/%'),
  koleksi text generated always as (regexp_replace(path, '/[^/]+$', '')) stored,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  diubah timestamptz not null default now(),
  oleh uuid
);
create index if not exists dokumen_koleksi on public.dokumen (koleksi, path);

create or replace function privat.is_staf() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staf where user_id = auth.uid()) $$;

create or replace function privat.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staf where user_id = auth.uid() and peran = 'admin') $$;

-- Mencatat siapa dan kapan terakhir mengubah.
create or replace function privat.cap() returns trigger
language plpgsql set search_path = ''
as $$ begin new.diubah := now(); new.oleh := auth.uid(); return new; end $$;
drop trigger if exists dokumen_cap on public.dokumen;
create trigger dokumen_cap before insert or update on public.dokumen for each row execute function privat.cap();

-- Menggabung isi satu tingkat di bawah tiap kunci, supaya dua staf yang menyimpan bersamaan tidak saling menimpa.
create or replace function privat.gabung(a jsonb, b jsonb) returns jsonb
language sql immutable set search_path = ''
as $$
  select a || coalesce((
    select jsonb_object_agg(e.key, case
      when jsonb_typeof(a -> e.key) = 'object' and jsonb_typeof(e.value) = 'object' then (a -> e.key) || e.value
      else e.value end)
    from jsonb_each(b) e), '{}'::jsonb)
$$;

-- Mengembalikan false bila dokumennya belum ada (atau tidak boleh diubah).
create or replace function public.gabung_dokumen(p_path text, p_data jsonb) returns boolean
language plpgsql security invoker set search_path = ''
as $$ begin
  update public.dokumen set data = privat.gabung(data, p_data) where path = p_path;
  return found;
end $$;

create or replace function public.tambah_staf(p_email text, p_peran text default 'staf') returns text
language plpgsql security definer set search_path = ''
as $$ declare v_id uuid; v_email text; begin
  if not privat.is_admin() then raise exception 'bukan admin' using errcode = '42501'; end if;
  select id, email into v_id, v_email from auth.users where lower(email) = lower(trim(p_email));
  if v_id is null then return 'tidak_ada'; end if;
  insert into public.staf (user_id, email, peran) values (v_id, v_email, p_peran) on conflict (user_id) do nothing;
  if not found then return 'sudah'; end if;
  return 'ok';
end $$;

create or replace function public.hapus_staf(p_user uuid) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if not privat.is_admin() then raise exception 'bukan admin' using errcode = '42501'; end if;
  if p_user = auth.uid() then raise exception 'tidak bisa menghapus akun sendiri' using errcode = '42501'; end if;
  delete from public.staf where user_id = p_user;
end $$;

-- Hak akses
alter table public.staf enable row level security;
alter table public.dokumen enable row level security;
revoke all on public.staf, public.dokumen from anon, authenticated;
grant select on public.staf to authenticated;
grant select, insert, update, delete on public.dokumen to authenticated;
revoke execute on all functions in schema privat from public;
grant execute on function privat.is_staf(), privat.is_admin(), privat.gabung(jsonb, jsonb), privat.cap() to authenticated;
revoke execute on function public.gabung_dokumen(text, jsonb), public.tambah_staf(text, text), public.hapus_staf(uuid) from public, anon;
grant execute on function public.gabung_dokumen(text, jsonb), public.tambah_staf(text, text), public.hapus_staf(uuid) to authenticated;

drop policy if exists staf_baca on public.staf;
create policy staf_baca on public.staf for select to authenticated
  using (user_id = (select auth.uid()) or (select privat.is_admin()));

-- Data gym untuk semua staf; catatan latihan pribadi hanya untuk pemilik akunnya.
drop policy if exists dokumen_staf on public.dokumen;
create policy dokumen_staf on public.dokumen for all to authenticated
  using ((select privat.is_staf()) and (path like 'gym/data/%' or path like 'data/users/' || (select auth.uid())::text || '/%'))
  with check ((select privat.is_staf()) and (path like 'gym/data/%' or path like 'data/users/' || (select auth.uid())::text || '/%'));

-- Perubahan dari staf lain muncul langsung di layar.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'dokumen') then
    alter publication supabase_realtime add table public.dokumen;
  end if;
end $$;

-- Foto perkembangan: tertutup untuk umum, hanya staf.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto', 'foto', false, 5242880, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists foto_baca on storage.objects;
drop policy if exists foto_tambah on storage.objects;
drop policy if exists foto_hapus on storage.objects;
create policy foto_baca on storage.objects for select to authenticated using (bucket_id = 'foto' and (select privat.is_staf()));
create policy foto_tambah on storage.objects for insert to authenticated with check (bucket_id = 'foto' and (select privat.is_staf()));
create policy foto_hapus on storage.objects for delete to authenticated using (bucket_id = 'foto' and (select privat.is_staf()));

-- ---------- pendaftaran mandiri (daftar.html) ----------
-- Pengunjung hanya bisa mengirim lewat fungsi kirim_pendaftaran; isi tabel hanya bisa dibuka staf.
create table if not exists public.pendaftaran (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  wa text not null,
  data jsonb not null,
  dibuat timestamptz not null default now(),
  diproses timestamptz,
  diproses_oleh uuid
);
create unique index if not exists pendaftaran_ganda on public.pendaftaran (wa, lower(nama));
create index if not exists pendaftaran_dibuat on public.pendaftaran (dibuat);

create or replace function public.kirim_pendaftaran(p jsonb) returns text
language plpgsql security definer set search_path = ''
as $$ declare v_nama text; v_wa text; v_tl date; v_ta numeric; v_ba numeric; v_wali text; begin
  begin
    v_nama := trim(regexp_replace(coalesce(p ->> 'nama', ''), '\s+', ' ', 'g'));
    v_wali := trim(regexp_replace(coalesce(p ->> 'wali', ''), '\s+', ' ', 'g'));
    v_wa := coalesce(p ->> 'wa', '');
    v_tl := (p ->> 'tl')::date; v_ta := (p ->> 'ta')::numeric; v_ba := (p ->> 'ba')::numeric;
  exception when others then return 'tidak_valid'; end;
  if (length(v_nama) between 2 and 60) is not true or length(v_wali) > 60 or v_wa !~ '^[1-9][0-9]{7,14}$'
    or coalesce(p ->> 'jk', '') not in ('L', 'P') or coalesce(p ->> 'pk', '') not in ('1', '2', '3')
    or (v_tl between date '1900-01-01' and current_date + 1) is not true
    or (v_ta is not null and (v_ta between 100 and 230) is not true) or (v_ba is not null and (v_ba between 25 and 300) is not true)
    or length(coalesce(p ->> 'rk', '')) > 500 or length(coalesce(p ->> 'rc', '')) > 500
    or (p -> 'setuju') is distinct from 'true'::jsonb
    or (v_tl > current_date - interval '18 years' and length(v_wali) < 2) then return 'tidak_valid'; end if;
  -- Pembatas kiriman massal: 40 per jam, 300 menunggu.
  perform pg_advisory_xact_lock(7401);
  if (select count(*) from public.pendaftaran where dibuat > now() - interval '1 hour') >= 40
    or (select count(*) from public.pendaftaran) >= 300 then return 'penuh'; end if;
  insert into public.pendaftaran (nama, wa, data) values (v_nama, v_wa, jsonb_build_object(
    'jk', p ->> 'jk', 'tl', to_char(v_tl, 'YYYY-MM-DD'), 'ta', v_ta, 'ba', v_ba, 'pk', p ->> 'pk',
    'rk', trim(coalesce(p ->> 'rk', '')), 'rc', trim(coalesce(p ->> 'rc', '')), 'wali', v_wali))
  on conflict do nothing;
  return 'ok'; -- kiriman ganda dijawab sama, supaya tidak membocorkan siapa yang sudah mendaftar
end $$;

-- Menandai pendaftaran sedang diproses, supaya dua staf tidak menerima orang yang sama. Tanda kedaluwarsa setelah 10 menit.
create or replace function public.klaim_pendaftaran(p_id uuid) returns boolean
language plpgsql security invoker set search_path = ''
as $$ begin
  update public.pendaftaran set diproses = now(), diproses_oleh = auth.uid()
    where id = p_id and (diproses is null or diproses_oleh = auth.uid() or diproses < now() - interval '10 minutes');
  return found;
end $$;

alter table public.pendaftaran enable row level security;
revoke all on public.pendaftaran from anon, authenticated;
grant select, update, delete on public.pendaftaran to authenticated;
drop policy if exists pendaftaran_staf on public.pendaftaran;
create policy pendaftaran_staf on public.pendaftaran for all to authenticated using ((select privat.is_staf())) with check ((select privat.is_staf()));
revoke execute on function public.kirim_pendaftaran(jsonb), public.klaim_pendaftaran(uuid) from public, anon, authenticated;
grant execute on function public.kirim_pendaftaran(jsonb) to anon, authenticated;
grant execute on function public.klaim_pendaftaran(uuid) to authenticated;
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pendaftaran') then
    alter publication supabase_realtime add table public.pendaftaran;
  end if;
end $$;

-- ---------- tautan pribadi member (hanya lihat) ----------
-- Satu kode acak per member. Pemegang kode hanya bisa membaca data member itu lewat lihat_member; tidak ada jalur untuk mengubah.
create table if not exists public.akses_member (
  member_id text primary key check (member_id ~ '^s[a-z0-9]{1,30}$'),
  kode text not null unique default replace(gen_random_uuid()::text, '-', ''),
  dibuat timestamptz not null default now(),
  oleh uuid default auth.uid()
);
alter table public.akses_member enable row level security;
revoke all on public.akses_member from anon, authenticated;
grant select, insert, update, delete on public.akses_member to authenticated;
drop policy if exists akses_staf on public.akses_member;
create policy akses_staf on public.akses_member for all to authenticated using ((select privat.is_staf())) with check ((select privat.is_staf()));

-- Mengembalikan kode yang sudah ada, atau membuat yang baru. p_baru mengganti kode sehingga tautan lama mati.
create or replace function public.tautan_member(p_member text, p_baru boolean default false) returns text
language plpgsql security invoker set search_path = ''
as $$ declare v text; begin
  if not exists (select 1 from public.dokumen where path = 'gym/data/member/' || p_member) then return null; end if;
  insert into public.akses_member as a (member_id) values (p_member)
    on conflict (member_id) do update set kode = case when p_baru then excluded.kode else a.kode end
    returning kode into v;
  return v;
end $$;

-- Akun login member: satu akun untuk satu member, hanya bisa melihat datanya sendiri. Dihubungkan oleh staf.
create table if not exists public.akun_member (
  user_id uuid primary key references auth.users (id) on delete cascade,
  member_id text not null unique check (member_id ~ '^s[a-z0-9]{1,30}$'),
  email text not null,
  dibuat timestamptz not null default now()
);
alter table public.akun_member enable row level security;
revoke all on public.akun_member from anon, authenticated;
grant select, delete on public.akun_member to authenticated;
drop policy if exists akun_staf on public.akun_member;
create policy akun_staf on public.akun_member for all to authenticated using ((select privat.is_staf())) with check ((select privat.is_staf()));

create or replace function public.hubungkan_akun(p_member text, p_email text) returns text
language plpgsql security definer set search_path = ''
as $$ declare v_id uuid; v_email text; begin
  if not privat.is_staf() then raise exception 'bukan staf' using errcode = '42501'; end if;
  if not exists (select 1 from public.dokumen where path = 'gym/data/member/' || p_member) then return 'member_tidak_ada'; end if;
  select id, email into v_id, v_email from auth.users where lower(email) = lower(trim(p_email));
  if v_id is null then return 'tidak_ada'; end if;
  if exists (select 1 from public.staf where user_id = v_id) then return 'staf'; end if;
  if exists (select 1 from public.akun_member where user_id = v_id and member_id <> p_member) then return 'dipakai'; end if;
  delete from public.akun_member where member_id = p_member;
  insert into public.akun_member (user_id, member_id, email) values (v_id, p_member, v_email);
  return 'ok';
end $$;

-- Member yang terhubung dengan akun yang sedang login, atau null.
create or replace function public.member_saya() returns text
language sql stable security definer set search_path = ''
as $$ select member_id from public.akun_member where user_id = auth.uid() $$;

-- Semua data satu member. Hanya dipanggil dari lihat_member dan lihat_saya, yang memeriksa haknya dulu.
create or replace function privat.isi_member(v text) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$ declare m jsonb; begin
  if v is null then return null; end if;
  select data into m from public.dokumen where path = 'gym/data/member/' || v;
  if m is null or coalesce(m ->> 'x', '0') = '1' then return null; end if; -- member yang sudah keluar
  return jsonb_build_object('id', v, 'dok', (
    select coalesce(jsonb_object_agg(t.path, t.isi), '{}'::jsonb) from (
      select path, data as isi from public.dokumen
        where path in ('gym/data/member/' || v, 'gym/data/nutrisi/' || v, 'gym/data/program/' || v)
          or koleksi in ('gym/data/asupan-' || v, 'gym/data/ukuran-' || v, 'gym/data/asesmen-' || v, 'gym/data/sesi')
      union all
      -- kehadiran dan latihan disimpan per hari untuk semua member, jadi hanya bagian member ini yang diambil
      select path, jsonb_build_object('h', jsonb_build_object(v, data -> 'h' -> v)) from public.dokumen
        where (koleksi like 'gym/data/hadir-%' or koleksi like 'gym/data/latihan-%') and (data -> 'h') ? v
    ) t));
end $$;

create or replace function public.lihat_member(p_kode text) returns jsonb
language sql stable security definer set search_path = ''
as $$ select privat.isi_member((select member_id from public.akses_member where kode = p_kode)) $$;

create or replace function public.lihat_saya() returns jsonb
language sql stable security definer set search_path = ''
as $$ select privat.isi_member((select member_id from public.akun_member where user_id = auth.uid())) $$;

-- Tautan dan akun login ikut mati saat member dihapus permanen.
create or replace function privat.hapus_akses() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin
  if old.koleksi = 'gym/data/member' then
    delete from public.akses_member where member_id = substr(old.path, length('gym/data/member/') + 1);
    delete from public.akun_member where member_id = substr(old.path, length('gym/data/member/') + 1);
  end if;
  return old;
end $$;
drop trigger if exists dokumen_hapus_akses on public.dokumen;
create trigger dokumen_hapus_akses after delete on public.dokumen for each row execute function privat.hapus_akses();
revoke execute on function privat.hapus_akses(), privat.isi_member(text) from public;
revoke execute on function public.tautan_member(text, boolean), public.lihat_member(text) from public, anon, authenticated;
grant execute on function public.tautan_member(text, boolean) to authenticated;
grant execute on function public.lihat_member(text) to anon, authenticated;
revoke execute on function public.hubungkan_akun(text, text), public.member_saya(), public.lihat_saya() from public, anon, authenticated;
grant execute on function public.hubungkan_akun(text, text), public.member_saya(), public.lihat_saya() to authenticated;

-- ---------- permintaan akun (halaman Daftar) ----------
-- Siapa pun boleh mendaftar, jadi mendaftar TIDAK memberi hak apa pun. Hak baru ada setelah admin menyetujui Staff
-- (tambah_staf) atau staf menghubungkan Member ke datanya (hubungkan_akun).
create table if not exists public.permintaan_akun (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  jenis text not null check (jenis in ('staf', 'member')),
  ditolak boolean not null default false,
  dibuat timestamptz not null default now()
);
alter table public.permintaan_akun enable row level security;
revoke all on public.permintaan_akun from anon, authenticated;
grant select on public.permintaan_akun to authenticated;
drop policy if exists permintaan_baca on public.permintaan_akun;
create policy permintaan_baca on public.permintaan_akun for select to authenticated
  using ((select privat.is_admin()) or (jenis = 'member' and (select privat.is_staf())));

-- Mencatat permintaan akun yang sedang login. Jawaban: staf atau member (menunggu), ditolak, aktif, atau belum.
create or replace function public.minta_akun(p_jenis text default null) returns text
language plpgsql security definer set search_path = ''
as $$ declare v public.permintaan_akun; begin
  if auth.uid() is null then raise exception 'belum login' using errcode = '42501'; end if;
  if exists (select 1 from public.staf where user_id = auth.uid()) or exists (select 1 from public.akun_member where user_id = auth.uid()) then return 'aktif'; end if;
  if p_jenis in ('staf', 'member') then
    insert into public.permintaan_akun as a (user_id, email, jenis) select id, email, p_jenis from auth.users where id = auth.uid()
      on conflict (user_id) do update set jenis = excluded.jenis where not a.ditolak and a.jenis <> excluded.jenis;
  end if;
  select * into v from public.permintaan_akun where user_id = auth.uid();
  return case when v.user_id is null then 'belum' when v.ditolak then 'ditolak' else v.jenis end;
end $$;

create or replace function public.tolak_akun(p_user uuid) returns void
language plpgsql security definer set search_path = ''
as $$ begin
  if not privat.is_staf() then raise exception 'bukan staf' using errcode = '42501'; end if;
  update public.permintaan_akun set ditolak = true where user_id = p_user and (jenis = 'member' or privat.is_admin());
end $$;

-- Permintaan selesai begitu akunnya menjadi staf atau terhubung ke member.
create or replace function privat.selesai_minta() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin delete from public.permintaan_akun where user_id = new.user_id; return new; end $$;
drop trigger if exists staf_selesai_minta on public.staf;
create trigger staf_selesai_minta after insert on public.staf for each row execute function privat.selesai_minta();
drop trigger if exists akun_selesai_minta on public.akun_member;
create trigger akun_selesai_minta after insert on public.akun_member for each row execute function privat.selesai_minta();
revoke execute on function privat.selesai_minta() from public;
revoke execute on function public.minta_akun(text), public.tolak_akun(uuid) from public, anon, authenticated;
grant execute on function public.minta_akun(text), public.tolak_akun(uuid) to authenticated;
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'permintaan_akun') then
    alter publication supabase_realtime add table public.permintaan_akun;
  end if;
end $$;

-- ADMIN PERTAMA: ganti alamat di bawah dengan email akun yang sudah dibuat di Authentication > Users.
-- Saat menjalankan ulang, biarkan saja: admin yang sudah ada tetap dipakai.
do $$ declare v_email text := 'GANTI@EMAIL.ANDA'; begin
  if v_email like 'GANTI@%' and exists (select 1 from public.staf where peran = 'admin') then return; end if;
  insert into public.staf (user_id, email, peran)
    select id, email, 'admin' from auth.users where lower(email) = lower(v_email)
    on conflict (user_id) do update set peran = 'admin';
  if not found then raise exception 'Akun % belum ada. Buat dulu di Authentication > Users, lalu jalankan ulang.', v_email; end if;
end $$;
