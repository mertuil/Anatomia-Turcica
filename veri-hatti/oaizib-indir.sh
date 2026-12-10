#!/bin/sh
# OAIZIB-CM diz MR seti (Zenodo 14934086, CC BY-NC 4.0) indirilir: önce bilgi, etiketler ve
# test görüntüleri (imagesTs, 2,5 GB). Eğitim görüntüleri (imagesTr, 10 GB) yalnız test
# kümesinde uygun diz çıkmazsa indirilir: IMAGESTR=1 sh veri-hatti/oaizib-indir.sh
# Dosyalar ham/oaizib-cm/indirilen/ altına iner, md5 ile denetlenir; depoya girmez.
# Bkz. belgeler/VERI-HATTI.md ve belgeler/KARARLAR.md (Görüntüleme verisi).
set -eu
HEDEF="$(dirname "$0")/../ham/oaizib-cm/indirilen"
mkdir -p "$HEDEF"
TABAN=https://zenodo.org/api/records/14934086/files
indir() { # ad md5
  dosya="$HEDEF/$1"
  if [ -f "$dosya" ] && [ "$(md5 -q "$dosya")" = "$2" ]; then echo "$1 zaten var"; return; fi
  curl -fL --retry 5 -C - -o "$dosya" "$TABAN/$1/content"
  [ "$(md5 -q "$dosya")" = "$2" ] || { echo "$1: md5 tutmadı" >&2; exit 1; }
  echo "$1 indi"
}
indir info.zip 6e6f6827e7766b8115aaace579bf8e79
indir labelsTs.zip f68973a29e0d57fdcab0f847556bf957
indir labelsTr.zip 30950573ede8ddad2f82f4a330186b11
indir imagesTs.zip 0c57b204ca07ca6be656a188b2971827
if [ "${IMAGESTR:-0}" = 1 ]; then indir imagesTr.zip 5d83ce6dcd10a71a330a1cd792710dfa; fi
