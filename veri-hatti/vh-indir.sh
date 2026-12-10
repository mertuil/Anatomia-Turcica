#!/bin/sh
# Visible Human Female kaynaklarını özgün sunucularından ham/vh-kadin/ altına indirir.
# Bkz. belgeler/VERI-HATTI.md ve belgeler/KARARLAR.md (Görüntüleme verisi).
#   a. BoneHub/visible-human-3d-models (Hugging Face, CC BY 4.0): kadın BT'si ve 143 kemik etiketi
#   b. NLM Visible Human kesit fotoğrafları (PNG), yaklaşık her dördüncü kesit
#   c. Denver Üniversitesi alt ekstremite etiketleri (Digital Commons @ DU, CC BY 4.0)
# Yarıda kalırsa yeniden çalıştırmak yeter: inmiş dosyalar atlanır, yarım olanlar sürdürülür.
set -eu
KOK="$(cd "$(dirname "$0")/.." && pwd)/ham/vh-kadin"
mkdir -p "$KOK/bonehub" "$KOK/nlm-png" "$KOK/du"

indir() { # indir <adres> <hedef>
  if [ -f "$2" ] && [ ! -f "$2.yarim" ]; then return 0; fi
  touch "$2.yarim"
  curl -sSfL --retry 5 --retry-delay 5 -C - -o "$2" "$1"
  rm -f "$2.yarim"
}

echo "a. BoneHub"
HF=https://huggingface.co/datasets/BoneHub/visible-human-3d-models/resolve/main
indir "$HF/README.md" "$KOK/bonehub/README.md"
indir "$HF/visible_human_3d_models/CT/metadata.json" "$KOK/bonehub/metadata.json"
indir "$HF/visible_human_3d_models/CT/Image/02_Female.nii.gz" "$KOK/bonehub/02_Female.nii.gz"
for b in FOOT_LEFT FOOT_RIGHT HAND_LEFT HAND_RIGHT LOWER_EXTREMITY_LEFT LOWER_EXTREMITY_RIGHT \
         SKULL SPINAL_COLUMN THORAX UPPER_EXTREMITY_LEFT UPPER_EXTREMITY_RIGHT; do
  indir "$HF/visible_human_3d_models/CT/Segmentation/02_Female/$b.seg.nrrd" "$KOK/bonehub/$b.seg.nrrd"
done

echo "c. Denver Üniversitesi"
# Digital Commons otomatik indirmeyi geri çeviriyor (403). Şu üç dosya
# https://digitalcommons.du.edu/visiblehuman/1/ sayfasından tarayıcıyla indirilip
# ham/vh-kadin/du/ altına konur: Metadata, Aligned Cryosection DICOM,
# Final Segmentation Masks and Aligned Scans (3D Slicer).
rm -f "$KOK/du/"*.yarim
ls "$KOK/du/" | grep -q . || echo "  du/ boş: dosyalar tarayıcıyla indirilecek"

echo "b. NLM kesitleri"
NLM=https://data.lhncbc.nlm.nih.gov/public/Visible-Human/Female-Images/PNG_format
LISTE="$KOK/nlm-png/liste.tsv"
if [ ! -s "$LISTE" ]; then
  for d in head thorax abdomen pelvis thighs legs; do
    curl -sSfL "$NLM/$d/index.html" | grep -o "href='avf[0-9]*[a-c]\.png'" | sed "s/href='//;s/'//;s|^|$d\t|"
  done | sort -t "$(printf '\t')" -k2,2 -u | sort -t "$(printf '\t')" -k2,2 | awk 'NR % 4 == 1' > "$LISTE"
fi
echo "$(wc -l < "$LISTE") kesit"
export KOK NLM
tr '\t' ' ' < "$LISTE" | xargs -P 4 -n 2 sh -c '
  h="$KOK/nlm-png/$2"
  if [ -f "$h" ] && [ ! -f "$h.yarim" ]; then exit 0; fi
  touch "$h.yarim"
  curl -sSfL --retry 5 --retry-delay 5 -C - -o "$h" "$NLM/$1/$2" && rm -f "$h.yarim"
' sh
echo "bitti"
