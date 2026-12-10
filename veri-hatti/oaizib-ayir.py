"""
OAIZIB-CM'nin tek bir dizini görüntüleme hattının girdisine çevirir (VERI-HATTI.md, "Diz MR").

OAIZIB-CM etiketleri tek bir hacimde durur (1 femur, 2 femur kıkırdağı, 3 tibia, 4 medial ve
5 lateral tibia kıkırdağı). Betik görüntüyü mri.nii.gz olarak kopyalar ve her etiketi
segmentations/<sınıf>_right.nii.gz dosyasına ayırır (setteki dizlerin hepsi sağ dizdir),
yani TotalSegmentator'ın klasör düzenini kurar; sonra goruntu-hazirla.py çalışır.

Kullanım (depo kökünde; Python 3 ve numpy):

  python3 -I veri-hatti/oaizib-ayir.py <görüntü .nii.gz> <etiket .nii.gz> <çıktı klasörü>
"""
import gzip
import os
import shutil
import struct
import sys

import numpy as np

SINIFLAR = {1: "femur", 2: "femoral_cartilage", 3: "tibia", 4: "medial_tibial_cartilage", 5: "lateral_tibial_cartilage"}


def main():
    goruntu, etiket, cikti = sys.argv[1:4]
    os.makedirs(os.path.join(cikti, "segmentations"), exist_ok=True)
    shutil.copyfile(goruntu, os.path.join(cikti, "mri.nii.gz"))
    b = gzip.open(etiket).read()
    if struct.unpack("<h", b[70:72])[0] != 2:
        raise SystemExit("etiket hacmi 8 bit (uint8) değil")
    konum = int(struct.unpack("<f", b[108:112])[0])
    nx, ny, nz = struct.unpack("<8h", b[40:56])[1:4]
    v = np.frombuffer(b[konum:konum + nx * ny * nz], dtype="u1")
    for no, ad in SINIFLAR.items():
        veri = b[:konum] + (v == no).astype(np.uint8).tobytes()
        with open(os.path.join(cikti, "segmentations", f"{ad}_right.nii.gz"), "wb") as f:
            f.write(gzip.compress(veri, compresslevel=6, mtime=0))
        print(f"{ad}_right: {int((v == no).sum())} voksel")


if __name__ == "__main__":
    main()
