#!/bin/bash
# Dışa aktarılan GLB'yi sadeleştirir ve sıkıştırır (VERI-HATTI.md, model hattı
# 6. adım). Her model için iki ayrıntı düzeyi üretir:
#
#   site/modeller/<ad>-hafif.glb      telefon ve ilk açılış (sadeleştirilmiş)
#   site/modeller/<ad>-ayrintili.glb  isteğe bağlı
#
# gltfpack seçenekleri:
#   -kn     adlı düğümleri korur; her yapı ayrı seçilebilir kalır
#   -ke     düğümlerdeki ek bilgiyi (yapı kimliği, taraf) korur
#   -cc     meshopt sıkıştırması (yüksek oran)
#   -vp 16  konumlar 16 bit: bütün vücut tek ızgarada, adım yaklaşık 0,03 mm.
#           14 bitte kulak kemikçikleri gibi küçük yapılar basamaklı görünür.
#   -si R   üçgen sayısını R oranına indirir
#   -slb    sadeleştirmede açık kenarları kilitler. Yan yana duran yüzey parçalarından
#           (beyin korteksinin bölgeleri) oluşan modelde parçalar arasında çatlak açılmaz.
#           Yalnız "kenar" seçeneğiyle eklenir; kapalı ağlarda etkisi yoktur.
#
# Kullanım (depo kökünde):
#   bash veri-hatti/sikistir.sh <ad> [hafif oranı] [ayrıntılı oranı] [kenar]
#   Örnek: bash veri-hatti/sikistir.sh iskelet 0.5
#          bash veri-hatti/sikistir.sh beyin 0.25 1 kenar
# Oran verilmezse hafif düzey 0.5, ayrıntılı düzey 1 (sadeleştirme yok) alınır.
#
# Ham dosyalar (ham/) depoya girmez. Betik bir çalışma kopyasında (git worktree)
# çalışıyorsa ve orada ham/ yoksa ana kopyadaki ham/ klasörünü kullanır; HAM
# ortam değişkeniyle başka bir klasör gösterilebilir.
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Kullanım: bash veri-hatti/sikistir.sh <ad> [hafif oranı] [ayrıntılı oranı] [kenar]" >&2
  exit 2
fi
AD="$1"
HAFIF_ORAN="${2:-0.5}"
AYRINTILI_ORAN="${3:-1}"
KENAR="${4:-}"
if [ -n "$KENAR" ] && [ "$KENAR" != "kenar" ]; then
  echo "4. seçenek yalnız 'kenar' olabilir (verilen: $KENAR)" >&2
  exit 2
fi

KOK="$(cd "$(dirname "$0")/.." && pwd)"
if [ -z "${HAM:-}" ]; then
  HAM="$KOK/ham"
  if [ ! -d "$HAM" ]; then
    ORTAK_GIT="$(git -C "$KOK" rev-parse --path-format=absolute --git-common-dir 2>/dev/null || true)"
    if [ -n "$ORTAK_GIT" ] && [ -d "$(dirname "$ORTAK_GIT")/ham" ]; then HAM="$(dirname "$ORTAK_GIT")/ham"; fi
  fi
fi
GIRDI="$HAM/z-anatomy/disa-aktarim/$AD.glb"
# Ek kaynaklardan gelen modeller (veri-hatti/ek-aktar.py) kendi klasöründedir.
if [ ! -f "$GIRDI" ] && [ -f "$HAM/eksik-yapilar/disa-aktarim/$AD.glb" ]; then GIRDI="$HAM/eksik-yapilar/disa-aktarim/$AD.glb"; fi
HEDEF="$KOK/site/modeller"
GLTFPACK="$KOK/node_modules/.bin/gltfpack"

if [ ! -x "$GLTFPACK" ]; then
  echo "gltfpack yok. Önce depo kökünde 'npm install' çalıştır." >&2
  exit 1
fi
if [ ! -f "$GIRDI" ]; then
  echo "Girdi yok: $GIRDI. Önce veri-hatti/disa-aktar.py (ek kaynaklar için veri-hatti/ek-aktar.py) çalıştırılır." >&2
  exit 1
fi

mkdir -p "$HEDEF"
ORTAK=(-kn -ke -cc -vp 16)
SADELESTIRME=()
if [ "$KENAR" = "kenar" ]; then SADELESTIRME=(-slb); fi

sikistir() { # <çıktı> <oran>
  if [ "$2" = "1" ]; then "$GLTFPACK" -i "$GIRDI" -o "$1" "${ORTAK[@]}"
  else "$GLTFPACK" -i "$GIRDI" -o "$1" "${ORTAK[@]}" -si "$2" ${SADELESTIRME[@]+"${SADELESTIRME[@]}"}; fi
}
sikistir "$HEDEF/$AD-ayrintili.glb" "$AYRINTILI_ORAN"
sikistir "$HEDEF/$AD-hafif.glb" "$HAFIF_ORAN"

echo
for d in "$AD-hafif.glb" "$AD-ayrintili.glb"; do
  printf '%s  %s bayt  sha256 %s\n' "$d" "$(stat -f '%z' "$HEDEF/$d")" "$(shasum -a 256 "$HEDEF/$d" | cut -d' ' -f1)"
done
echo
echo "Boyutlar değiştiyse site/js/ayar.js içindeki modelBoyutu ve veri-hatti/KAYNAK-SURUM.md güncellenir; 'npm run dogrula' farkı gösterir."
