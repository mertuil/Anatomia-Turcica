#!/bin/bash
# Dışa aktarılan GLB'yi sadeleştirir ve sıkıştırır (VERI-HATTI.md, model hattı
# 6. adım). İki ayrıntı düzeyi üretir:
#
#   site/modeller/iskelet-hafif.glb      telefon ve ilk açılış (üçgenlerin yarısı)
#   site/modeller/iskelet-ayrintili.glb  isteğe bağlı (sadeleştirme yok)
#
# gltfpack seçenekleri:
#   -kn     adlı düğümleri korur; her kemik ayrı seçilebilir kalır
#   -ke     düğümlerdeki ek bilgiyi (yapı kimliği, taraf) korur
#   -cc     meshopt sıkıştırması (yüksek oran)
#   -vp 16  konumlar 16 bit: bütün iskelet tek ızgarada, adım yaklaşık 0,03 mm.
#           14 bitte kulak kemikçikleri gibi küçük yapılar basamaklı görünür.
#   -si R   üçgen sayısını R oranına indirir
#
# Kullanım (depo kökünde):  bash veri-hatti/sikistir.sh
set -euo pipefail

KOK="$(cd "$(dirname "$0")/.." && pwd)"
GIRDI="$KOK/ham/z-anatomy/disa-aktarim/iskelet.glb"
HEDEF="$KOK/site/modeller"
GLTFPACK="$KOK/node_modules/.bin/gltfpack"

if [ ! -x "$GLTFPACK" ]; then
  echo "gltfpack yok. Önce depo kökünde 'npm install' çalıştır." >&2
  exit 1
fi
if [ ! -f "$GIRDI" ]; then
  echo "Girdi yok: $GIRDI. Önce veri-hatti/disa-aktar.py çalıştırılır." >&2
  exit 1
fi

mkdir -p "$HEDEF"
ORTAK=(-kn -ke -cc -vp 16)

"$GLTFPACK" -i "$GIRDI" -o "$HEDEF/iskelet-ayrintili.glb" "${ORTAK[@]}"
"$GLTFPACK" -i "$GIRDI" -o "$HEDEF/iskelet-hafif.glb" "${ORTAK[@]}" -si 0.5

echo
for d in iskelet-hafif.glb iskelet-ayrintili.glb; do
  printf '%s  %s bayt  sha256 %s\n' "$d" "$(stat -f '%z' "$HEDEF/$d")" "$(shasum -a 256 "$HEDEF/$d" | cut -d' ' -f1)"
done
echo
echo "Boyutlar değiştiyse site/js/ayar.js içindeki modelBoyutu ve veri-hatti/KAYNAK-SURUM.md güncellenir; 'npm run dogrula' farkı gösterir."
