"""
TopBrain 2025 veri setinden (Zenodo 16878417; açık kullanım, ticari kullanım izne bağlı) bir beyin MR
anjiyografisini (TOF MRA) görüntüleme hattının girdisine çevirir (VERI-HATTI.md, "Beyin arterleri MRA
(TopBrain)").

Girdi: topcow_mr_NNN_0000.nii.gz (görüntü, 0,3 x 0,3 x 0,6 mm) ve topcow_mr_NNN.nii.gz (42 sınıflık elle
yapılmış arter etiketi). Kaynağın ızgarası hasta eksenlerinden yaklaşık 8 derece eğiktir; görüntü ve
etiketler eksenlere hizalı, 0,6 mm'lik eş kenarlı bir ızgaraya yeniden örneklenir (görüntü doğrusal,
etiket en yakın komşu).
Yüz: başın ön kısmında (ön-arka boyunun önden YUZ_ORANI kadarı) deri yüzeyinin YUZ_PAYI mm içine kadar
olan kısım silinir; burun, göz kapakları ve yüz derisi kalmaz. Şakak ve kulak önündeki damarlar kalır.

Kullanım (depo kökünde; Python 3, numpy, scipy):

  python3 -I veri-hatti/topbrain-ayir.py <görüntü.nii.gz> <etiket.nii.gz> <çıktı klasörü>
"""
import gzip
import os
import struct
import sys

import numpy as np
from scipy import ndimage

ADIM = 0.6  # mm, hedef ızgara
YUZ_ORANI = 0.35
YUZ_PAYI = 12.0  # mm

# TopBrain MRA etiket değeri -> sınıf (yan soneki _right/_left; hazırlayıcı yanı buradan okur). Aynı arterin
# parçaları (P1-P2 ile P3-P4, M1 ile M3, A1-A2 ile A3) tek sınıfta birleşir; M2 TA2'de ayrı daldır (Rami insulares).
SINIFLAR = {
    1: "basilar_artery",
    2: "posterior_cerebral_artery_right", 3: "posterior_cerebral_artery_left",
    4: "internal_carotid_artery_cranial_right", 6: "internal_carotid_artery_cranial_left",
    5: "middle_cerebral_artery_right", 7: "middle_cerebral_artery_left",
    8: "posterior_communicating_artery_right", 9: "posterior_communicating_artery_left",
    10: "anterior_communicating_artery",
    11: "anterior_cerebral_artery_right", 12: "anterior_cerebral_artery_left",
    13: "anterior_cerebral_artery_right", 14: "anterior_cerebral_artery_left",
    15: "third_a2", 16: "third_a3",
    17: "mca_m2_right", 19: "mca_m2_left",
    18: "middle_cerebral_artery_right", 20: "middle_cerebral_artery_left",
    21: "posterior_cerebral_artery_right", 22: "posterior_cerebral_artery_left",
    23: "vertebral_artery_right", 24: "vertebral_artery_left",
    25: "superior_cerebellar_artery_right", 26: "superior_cerebellar_artery_left",
    27: "anterior_inferior_cerebellar_artery_right", 28: "anterior_inferior_cerebellar_artery_left",
    29: "posterior_inferior_cerebellar_artery_right", 30: "posterior_inferior_cerebellar_artery_left",
    31: "anterior_choroidal_artery_right", 32: "anterior_choroidal_artery_left",
    33: "ophthalmic_artery_right", 34: "ophthalmic_artery_left",
    35: "external_carotid_artery_right", 36: "external_carotid_artery_left",
    37: "superficial_temporal_artery_right", 38: "superficial_temporal_artery_left",
    39: "maxillary_artery_right", 40: "maxillary_artery_left",
    41: "middle_meningeal_artery_right", 42: "middle_meningeal_artery_left",
}

TIPLER = {2: "u1", 4: "<i2", 8: "<i4", 16: "<f4", 64: "<f8", 256: "i1", 512: "<u2"}


def nifti(yol):
    b = gzip.open(yol).read()
    boyut = struct.unpack("<8h", b[40:56])[1:4]
    tip = TIPLER[struct.unpack("<h", b[70:72])[0]]
    ofset = int(struct.unpack("<f", b[108:112])[0])
    egim, kesisim = struct.unpack("<2f", b[112:120])
    v = np.frombuffer(b[ofset:], tip, count=int(np.prod(boyut))).reshape(boyut[::-1])  # [k][j][i]
    if egim not in (0, 1) or kesisim:
        v = v * (egim or 1) + kesisim
    A = np.eye(4)
    A[:3] = np.array(struct.unpack("<12f", b[280:328])).reshape(3, 4)
    return v, A


def yaz(v, yol, adim, koken):
    """[k][j][i] dizisini eksenlere hizalı NIfTI olarak yazar: i +x, j +y, k +z (RAS), srow köşegeni +adim."""
    nz, ny, nx = v.shape
    kod, bit, tip = (4, 16, "<i2") if v.dtype == np.int16 else (2, 8, "u1")
    h = bytearray(348)
    h[0:4] = struct.pack("<i", 348)
    h[40:56] = struct.pack("<8h", 3, nx, ny, nz, 1, 1, 1, 1)
    h[70:74] = struct.pack("<2h", kod, bit)
    h[76:108] = struct.pack("<8f", 1, adim, adim, adim, 1, 1, 1, 1)
    h[108:116] = struct.pack("<2f", 352, 1)
    h[254:256] = struct.pack("<h", 1)
    h[280:328] = struct.pack("<12f", adim, 0, 0, koken[0], 0, adim, 0, koken[1], 0, 0, adim, koken[2])
    h[344:348] = b"n+1\0"
    with open(yol, "wb") as f:
        f.write(gzip.compress(bytes(h) + b"\0\0\0\0" + v.astype(tip).tobytes(), compresslevel=6, mtime=0))


def main():
    goruntu_yolu, etiket_yolu, cikti = sys.argv[1:4]
    img, A = nifti(goruntu_yolu)
    etk, A2 = nifti(etiket_yolu)
    assert np.allclose(A, A2, atol=1e-3), "görüntü ve etiket aynı ızgarada değil"
    etk = etk.astype(np.uint8)
    # kaynak hacmin köşeleri -> RAS sınırları
    nk, nj, ni = img.shape
    koseler = np.array([[i, j, k, 1] for i in (0, ni - 1) for j in (0, nj - 1) for k in (0, nk - 1)]) @ A.T
    alt = koseler[:, :3].min(0)
    ust = koseler[:, :3].max(0)
    n = np.ceil((ust - alt) / ADIM).astype(int) + 1  # x, y, z
    print("hedef ızgara", n, "köken", np.round(alt, 1))
    Ainv = np.linalg.inv(A)
    yeni_img = np.zeros((n[2], n[1], n[0]), np.float32)
    yeni_etk = np.zeros((n[2], n[1], n[0]), np.uint8)
    xx, yy = np.meshgrid(np.arange(n[0]), np.arange(n[1]))
    for k in range(n[2]):
        P = np.stack([alt[0] + xx.ravel() * ADIM, alt[1] + yy.ravel() * ADIM, np.full(xx.size, alt[2] + k * ADIM), np.ones(xx.size)])
        ijk = (Ainv @ P)[:3][::-1]  # k, j, i
        yeni_img[k] = ndimage.map_coordinates(img, ijk, order=1, cval=0).reshape(n[1], n[0])
        yeni_etk[k] = ndimage.map_coordinates(etk, ijk, order=0, cval=0).reshape(n[1], n[0])
    # yüz: baş maskesi, ön kısımda deri yüzeyinin YUZ_PAYI mm içi silinir
    pur = ndimage.gaussian_filter(yeni_img, 1.5)
    bas = pur > 0.15 * np.percentile(pur[pur > 0], 50)
    bas = ndimage.binary_closing(bas, iterations=3)
    bas = np.stack([ndimage.binary_fill_holes(s) for s in bas])
    et, _ = ndimage.label(bas)
    bas = et == np.argmax(np.bincount(et.ravel())[1:]) + 1
    ic = ndimage.distance_transform_edt(bas, sampling=ADIM) > YUZ_PAYI
    ys = np.nonzero(bas.any((0, 2)))[0]  # dizi y'si +A yönünde (ön büyük)
    on_sinir = ys[-1] - YUZ_ORANI * (ys[-1] - ys[0])
    yuz = bas & ~ic
    yuz[:, : int(on_sinir), :] = False
    sil = yuz | ~bas
    print(f"yüz: {int(yuz.sum())} voksel silindi; ön sınır y={on_sinir:.0f}/{n[1]}; silinen etiketli voksel {int((yeni_etk[sil] > 0).sum())}")
    giden = np.bincount(yeni_etk[sil], minlength=43)
    toplam = np.bincount(yeni_etk.ravel(), minlength=43)
    for d in np.nonzero(giden[1:])[0] + 1:
        print(f"  {SINIFLAR[d]}: {giden[d]}/{toplam[d]} voksel silindi")
    yeni_img[sil] = 0
    yeni_etk[sil] = 0
    os.makedirs(os.path.join(cikti, "segmentations"), exist_ok=True)
    yaz(np.clip(np.round(yeni_img), 0, 32767).astype(np.int16), os.path.join(cikti, "mri.nii.gz"), ADIM, alt)
    yazilan = 0
    for ad in sorted(set(SINIFLAR.values())):
        m = np.isin(yeni_etk, [d for d, a in SINIFLAR.items() if a == ad])
        if m.any():
            yaz(m.astype(np.uint8), os.path.join(cikti, "segmentations", f"{ad}.nii.gz"), ADIM, alt)
            yazilan += 1
    print("sınıf", yazilan)


if __name__ == "__main__":
    main()
