#!/usr/bin/env bash
# Mengirim folder hasil rakit.sh ke InfinityFree lewat FTPS. Pemakaian: kirim.sh <folder>
# Daftar sidik berkas disimpan di server (.kiriman), jadi hanya berkas yang berubah yang dikirim dan
# pengiriman yang terputus dilanjutkan. .env, foto, dan log di server tidak pernah masuk daftar itu.
set -euo pipefail
cd "$1"
: "${FTP_SERVER:?belum diisi}" "${FTP_USERNAME:?belum diisi}" "${FTP_PASSWORD:?belum diisi}"
export LFTP_PASSWORD="$FTP_PASSWORD"
JEDA="${JEDA:-20}"; ISI="${ISI:-100}"; COBA="${COBA:-6}"
k=$(mktemp -d); trap 'rm -rf "$k"' EXIT

# Menjalankan perintah lftp dari stdin, diulang bila koneksi terputus.
ftp() {
  { echo 'set cmd:fail-exit true
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate true
set net:timeout 60
set net:max-retries 4
set net:reconnect-interval-base 5'
    echo "open --user \"$FTP_USERNAME\" --env-password \"ftp://$FTP_SERVER\""
    cat; } > "$k/perintah"
  local n
  for n in $(seq "$COBA"); do
    if lftp -f "$k/perintah"; then return 0; fi
    echo "Terputus, percobaan $n dari $COBA."
    sleep "$JEDA"
  done
  echo "Pengiriman gagal. Jalankan lagi, nanti dilanjutkan dari yang belum terkirim."
  return 1
}

find . -type f ! -name .env -printf '%P\0' | sort -z | xargs -0 sha256sum | sed 's/ \*/  /' > "$k/baru"
ftp <<< "cls -1 -a htdocs/ > \"$k/isi\""
: > "$k/lama"
if grep -qE '(^|/)\.kiriman$' "$k/isi"; then
  ftp <<< "set xfer:clobber true
get htdocs/.kiriman -o \"$k/lama\""
  echo "Catatan di server: $(wc -c < "$k/lama") byte."
  # Baris yang rusak dibuang. Berkasnya hanya dikirim ulang, tidak pernah dihapus.
  tr -d '\r' < "$k/lama" | { grep -E '^[0-9a-f]{64}  .' || true; } > "$k/l"; mv "$k/l" "$k/lama"
fi
if [ "$(wc -l < "$k/lama")" -lt $(( $(wc -l < "$k/baru") / 2 )) ]; then
  echo "Catatan di server kosong atau belum ada. Pustaka disamakan menurut ukuran, berkas aplikasi dikirim semua."
  # Gambar JPG dan PNG diolah ulang oleh server, jadi ukurannya selalu beda. Hanya dikirim bila belum ada.
  ftp <<< "mirror --reverse --ignore-time --no-perms --verbose vendor htdocs/vendor
mirror --reverse --only-missing --no-perms --verbose public/img htdocs/public/img"
  grep -E '^.{66}(vendor/|public/img/.*\.(jpe?g|png)$)' "$k/baru" > "$k/lama" || true
fi

LC_ALL=C sort "$k/baru" > "$k/b"; LC_ALL=C sort "$k/lama" > "$k/l"
LC_ALL=C comm -23 "$k/b" "$k/l" | cut -c67- > "$k/beda"
# Aplikasi dulu, pustaka belakangan, supaya situs tidak lama memakai campuran versi lama dan baru.
{ grep -v '^vendor/' "$k/beda" || true; grep '^vendor/' "$k/beda" || true; } > "$k/kirim"
LC_ALL=C comm -13 <(cut -c67- "$k/b" | LC_ALL=C sort) <(cut -c67- "$k/l" | LC_ALL=C sort) > "$k/hapus"
echo "Dikirim: $(wc -l < "$k/kirim"), dihapus: $(wc -l < "$k/hapus")"

if [ "$(wc -l < "$k/hapus")" -gt 1000 ]; then
  echo "Terlalu banyak berkas yang akan dihapus. Dihentikan supaya situs tidak rusak."
  exit 1
fi

split -l "$ISI" "$k/kirim" "$k/bagian."
for b in "$k"/bagian.*; do
  [ -e "$b" ] || continue
  # Catatan ikut diperbarui tiap bagian, supaya pengiriman berikutnya tahu sampai mana.
  awk 'NR==FNR{b[$0];next} !(substr($0,67) in b)' "$b" "$k/lama" > "$k/sisa"
  awk 'NR==FNR{b[$0];next} (substr($0,67) in b)' "$b" "$k/baru" | cat "$k/sisa" - > "$k/lama"
  { echo 'set cmd:fail-exit false'
    sed -n 's|/[^/]*$||p' "$b" | sort -u | sed 's|.*|mkdir -p -f "htdocs/&"|'
    echo 'set cmd:fail-exit true'
    while IFS= read -r f; do
      d=$(dirname "$f"); [ "$d" = . ] && d=
      echo "put -O \"htdocs/$d\" \"$f\""
    done < "$b"
    echo "put -O htdocs \"$k/lama\" -o .kiriman"; } | ftp
  echo "Terkirim: $(wc -l < "$b") berkas"
done

if [ -s "$k/hapus" ]; then
  { echo 'set cmd:fail-exit false'
    sed 's|.*|rm -f "htdocs/&"|' "$k/hapus"
    echo 'set cmd:fail-exit true'
    echo "put -O htdocs \"$k/baru\" -o .kiriman"; } | ftp
fi
# Dibaca ulang supaya ketahuan bila server tidak menyimpan catatannya dengan utuh.
ftp <<< "set xfer:clobber true
get htdocs/.kiriman -o \"$k/cek\""
if [ "$(sort "$k/cek" | sha256sum)" = "$(sort "$k/baru" | sha256sum)" ]; then
  echo "Catatan tersimpan utuh."
else
  echo "Peringatan: catatan di server $(wc -c < "$k/cek") byte, seharusnya $(wc -c < "$k/baru") byte."
fi
echo "Selesai."
