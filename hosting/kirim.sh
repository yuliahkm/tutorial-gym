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
if grep -qE '(^|/)\.kiriman$' "$k/isi"; then
  ftp <<< "set xfer:clobber true
get htdocs/.kiriman -o \"$k/lama\""
else
  echo "Belum ada catatan di server. Menyamakan berkas yang ukurannya berbeda."
  # Server menyimpan ulang setiap gambar, jadi ukurannya selalu beda. Gambar hanya dikirim bila belum ada.
  ftp <<< "mirror --reverse --ignore-time --no-perms --verbose --exclude-glob .env --exclude ^public/img/ ./ htdocs/
mirror --reverse --only-missing --no-perms --verbose public/img htdocs/public/img"
  cp "$k/baru" "$k/lama"
  ftp <<< "put -O htdocs \"$k/lama\" -o .kiriman"
fi

LC_ALL=C sort "$k/baru" > "$k/b"; LC_ALL=C sort "$k/lama" > "$k/l"
LC_ALL=C comm -23 "$k/b" "$k/l" | cut -c67- > "$k/kirim"
LC_ALL=C comm -13 <(cut -c67- "$k/b" | LC_ALL=C sort) <(cut -c67- "$k/l" | LC_ALL=C sort) > "$k/hapus"
echo "Dikirim: $(wc -l < "$k/kirim"), dihapus: $(wc -l < "$k/hapus")"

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
echo "Selesai."
