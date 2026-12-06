#!/bin/bash
# three.js'in depoda tutulan kopyasını üretir.
#
# Sayfa hiçbir dış sunucuya istek atmaz; bu yüzden kitaplık CDN'den değil,
# site/kitaplik/three/ altındaki kopyadan yüklenir. Bu betik o kopyayı npm
# paketinden yeniden çıkarır. Sürüm değiştirilecekse aşağıdaki SURUM değişir,
# betik çalıştırılır, sayfa yerelde denenir ve LISANSLAR.md güncellenir.
#
# Kullanım (depo kökünde):  bash veri-hatti/kitaplik-guncelle.sh
set -euo pipefail

SURUM="0.187.0"

KOK="$(cd "$(dirname "$0")/.." && pwd)"
HAM="$KOK/ham/npm"
HEDEF="$KOK/site/kitaplik/three"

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
  cp "three-$SURUM/package/$d" "$HEDEF/$d"
done

{
  echo "three.js $SURUM"
  echo "Kaynak: https://registry.npmjs.org/three/-/three-$SURUM.tgz"
  echo "Paketin sha256 özeti: $(shasum -a 256 "three-$SURUM.tgz" | cut -d' ' -f1)"
  echo "Lisans: MIT (LICENSE dosyası). meshopt_decoder.module.js, meshoptimizer"
  echo "kitaplığının parçasıdır (MIT, Arseny Kapoulkine)."
  echo "Bu klasör veri-hatti/kitaplik-guncelle.sh ile üretilir; elle değiştirilmez."
} > "$HEDEF/SURUM.txt"

echo "three.js $SURUM -> $HEDEF"
find "$HEDEF" -type f -exec stat -f '%z %N' {} \; | sed "s#$KOK/##" | sort -k2
