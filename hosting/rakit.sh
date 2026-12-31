#!/usr/bin/env bash
# Merakit isi folder htdocs untuk InfinityFree. Pemakaian: rakit.sh <commit> <folder tujuan>
set -euo pipefail
tujuan="$2"
mkdir -p "$tujuan"
git archive "$1" | tar -x -C "$tujuan"
cp hosting/htaccess "$tujuan/.htaccess"
cd "$tujuan"
rm -rf tests hosting .github phpunit.xml README.md .editorconfig ./*.bat
composer install --no-dev --optimize-autoloader --no-interaction --no-progress
rm -f .env storage/logs/*.log

# InfinityFree menghapus berkas .php, .js, dan .html di atas 1 MB, serta berkas lain di atas 10 MB.
besar=$(find . -type f \( \( \( -name '*.php' -o -name '*.js' -o -name '*.html' \) -size +999999c \) -o -size +9999999c \))
if [ -n "$besar" ]; then
  echo "Berkas ini terlalu besar untuk InfinityFree:"
  echo "$besar"
  exit 1
fi
echo "Siap dikirim: $(find . -type f | wc -l) berkas"
