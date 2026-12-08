#!/bin/bash
# three.js'in depoda tutulan kopyasını üretir.
#
# Sayfa hiçbir dış sunucuya istek atmaz; bu yüzden kitaplık CDN'den değil,
# site/kitaplik/three/ altındaki kopyadan yüklenir. Bu betik o kopyayı npm
# paketinden yeniden çıkarır ve betik dosyalarını küçültür: three.js'in npm
# paketinde küçültülmüş yapım yoktur (belgeler/KARARLAR.md, 275). Küçültmeyi
# terser yapar; sürümü package.json'da sabittir. Dosya adları ve klasör düzeni
# paketteki gibi kalır; böylece içe aktarma haritası ve eklentilerin birbirini
# göreli yoldan içe aktarması değişmez. Lisans ve telif yorumları korunur.
#
# Sürüm değiştirilecekse aşağıdaki SURUM değişir, betik çalıştırılır, ardından
# "node veri-hatti/three-tipleri.mjs" çalıştırılır, sayfa yerelde denenir ve
# LISANSLAR.md güncellenir.
#
# Kullanım (depo kökünde, önce "npm ci"):  bash veri-hatti/kitaplik-guncelle.sh
set -euo pipefail

SURUM="0.187.0"

KOK="$(cd "$(dirname "$0")/.." && pwd)"
HAM="$KOK/ham/npm"
HEDEF="$KOK/site/kitaplik/three"
TERSER="$KOK/node_modules/.bin/terser"
# ES modülü olarak küçültülür; lisans ve telif yorumları kalır.
SECENEKLER=(--module --compress --mangle --comments '/@license|@preserve|copyright|license/i')

if [ ! -x "$TERSER" ]; then
  echo "terser bulunamadı: önce depo kökünde \"npm ci\" çalıştırın." >&2
  exit 1
fi
TERSER_SURUM="$("$TERSER" --version | awk '{print $2}')"

# Sayfanın kullandığı dosyalar. GLTFLoader, BufferGeometryUtils ile
# SkeletonUtils'i göreli yoldan içe aktarır; klasör düzeni bu yüzden korunur.
DOSYALAR=(
  "LICENSE"
  "build/three.module.js"
  "build/three.core.js"
  "examples/jsm/controls/OrbitControls.js"
  "examples/jsm/loaders/GLTFLoader.js"
  "examples/jsm/utils/BufferGeometryUtils.js"
  "examples/jsm/utils/SkeletonUtils.js"
  "examples/jsm/libs/meshopt_decoder.module.js"
)

mkdir -p "$HAM"
cd "$HAM"
if [ ! -f "three-$SURUM.tgz" ]; then
  npm pack "three@$SURUM" --silent
fi
rm -rf "three-$SURUM"
mkdir "three-$SURUM"
tar -xzf "three-$SURUM.tgz" -C "three-$SURUM"

rm -rf "$HEDEF"
for d in "${DOSYALAR[@]}"; do
  mkdir -p "$HEDEF/$(dirname "$d")"
  case "$d" in
    *.js) "$TERSER" "three-$SURUM/package/$d" "${SECENEKLER[@]}" -o "$HEDEF/$d" ;;
    *) cp "three-$SURUM/package/$d" "$HEDEF/$d" ;;
  esac
done

{
  echo "three.js $SURUM"
  echo "Kaynak: https://registry.npmjs.org/three/-/three-$SURUM.tgz"
  echo "Paketin sha256 özeti: $(shasum -a 256 "three-$SURUM.tgz" | cut -d' ' -f1)"
  echo "Lisans: MIT (LICENSE dosyası). meshopt_decoder.module.js, meshoptimizer"
  echo "kitaplığının parçasıdır (MIT, Arseny Kapoulkine)."
  echo "Betik dosyaları terser $TERSER_SURUM ile küçültüldü (${SECENEKLER[*]});"
  echo "lisans ve telif yorumları korundu. Küçültülmemiş hâlleri yukarıdaki pakettedir."
  echo "Bu klasör veri-hatti/kitaplik-guncelle.sh ile üretilir; elle değiştirilmez."
} > "$HEDEF/SURUM.txt"

echo "three.js $SURUM -> $HEDEF"
find "$HEDEF" -type f -exec stat -f '%z %N' {} \; | sed "s#$KOK/##" | sort -k2
