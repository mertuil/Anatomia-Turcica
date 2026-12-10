"""
Lüsebrink ve ark. (2021) 7T veri setinden (OpenNeuro ds003563, CC0) beyin MR setinin girdisini hazırlar
(VERI-HATTI.md, "Beyin MR, 7T (Lüsebrink 2021)").

Görüntü: ses-4496 oturumunun dört T1 çekiminin gürültüsü giderilmiş ortalaması (0,7 mm). Bu dosyanın
başlığında konum yoktur (öteleme sıfır) ve dizi eksenleri run-01'e göre yer değiştirmiştir; betik dizi
düzenini run-01'e (ilişki ölçülerek bulundu: ortalama[i, j, k] = run01[k - 1, 318 - i, j]) bağlar ve
run-01'in başlığındaki konumu kullanır.
Etiketler: aynı oturumun run-01 çekimi için yayımlanmış FreeSurfer çıktısı (aparc+aseg, 1 mm). Etiketler
dünya koordinatlarıyla, en yakın komşuyla görüntünün ızgarasına taşınır.
Yüz: beynin (FreeSurfer etiketlerinin) BOSLUK mm genişletilmiş çevresi dışındaki her şey sıfırlanır;
yüz, kulaklar ve saçlı deri kalkar.

Kullanım (depo kökünde; Python 3, numpy, scipy):

  python3 -I veri-hatti/lusebrink-ayir.py <indirilen klasör> <çıktı klasörü>
"""
import gzip
import os
import struct
import sys

import numpy as np
from scipy import ndimage

BOSLUK = 5.0  # mm, beynin çevresinde bırakılan pay
ORTALAMA = "t1-700-ort-denoised.nii.gz"
RUN01 = "sub-yv98_ses-4496_run-01_T1w_biasCorrected.nii.gz"
ETIKET = "fs-aparc+aseg.mgz"

# FreeSurfer aseg (sol, sağ) -> sınıf
ASEG = {
    "thalamus": (10, 49),
    "caudate_nucleus": (11, 50),
    "putamen": (12, 51),
    "globus_pallidus": (13, 52),
    "hippocampus": (17, 53),
    "amygdala": (18, 54),
    "nucleus_accumbens": (26, 58),
    "lateral_ventricle": ((4, 5), (43, 44)),
    "cerebral_white_matter": ((2, 77), (41,)),
    "choroid_plexus": (31, 63),
}
TEK = {
    "third_ventricle": (14,),
    "fourth_ventricle": (15,),
    "brainstem": (16,),
    "cerebellum": (7, 8, 46, 47),
    "corpus_callosum": (251, 252, 253, 254, 255),
    "optic_chiasm": (85,),
}
# Desikan-Killiany bölgeleri (aparc; sol 1000 +, sağ 2000 +) -> sınıf
DK = {
    "precentral_gyrus": (24,),
    "postcentral_gyrus": (22,),
    "superior_frontal_gyrus": (28,),
    "middle_frontal_gyrus": (3, 27),
    "inferior_frontal_gyrus": (18, 19, 20),
    "orbital_gyri": (12, 14),
    "frontal_pole": (32,),
    "paracentral_lobule": (17,),
    "precuneus": (25,),
    "superior_parietal_lobule": (29,),
    "supramarginal_gyrus": (31,),
    "angular_gyrus": (8,),
    "cuneus": (5,),
    "lingual_gyrus": (13,),
    "calcarine_cortex": (21,),
    "lateral_occipital_cortex": (11,),
    "superior_temporal_gyrus": (30, 1),
    "transverse_temporal_gyri": (34,),
    "middle_temporal_gyrus": (15,),
    "inferior_temporal_gyrus": (9,),
    "fusiform_gyrus": (7,),
    "parahippocampal_gyrus": (16, 6),
    "temporal_pole": (33,),
    "cingulate_gyrus": (2, 10, 23, 26),
    "insula": (35,),
}


def nifti(yol):
    b = gzip.open(yol).read()
    boy = struct.unpack("<8h", b[40:56])[1:4]
    tip = {512: "<u2", 4: "<i2", 16: "<f4", 2: "u1"}[struct.unpack("<h", b[70:72])[0]]
    bas = int(struct.unpack("<f", b[108:112])[0])
    v = np.frombuffer(b[bas:], tip, count=boy[0] * boy[1] * boy[2]).reshape(boy[::-1]).transpose(2, 1, 0)
    srow = np.array(struct.unpack("<12f", b[280:328]), dtype=np.float64).reshape(3, 4)
    return v, np.vstack([srow, [0, 0, 0, 1]])


def mgz(yol):
    b = gzip.open(yol).read()
    w, h, d = struct.unpack(">3i", b[4:16])
    tip = struct.unpack(">i", b[20:24])[0]
    adim = np.array(struct.unpack(">3f", b[30:42]))
    mdc = np.array(struct.unpack(">9f", b[42:78])).reshape(3, 3).T  # sütunlar x, y, z yönleri
    c = np.array(struct.unpack(">3f", b[78:90]))
    dt = {0: "u1", 1: ">i4", 3: ">f4", 4: ">i2"}[tip]
    n = w * h * d
    v = np.frombuffer(b[284:284 + n * np.dtype(dt).itemsize], dt).reshape(d, h, w).transpose(2, 1, 0)
    M = mdc * adim
    P0 = c - M @ (np.array([w, h, d]) / 2.0)
    A = np.eye(4)
    A[:3, :3] = M
    A[:3, 3] = P0
    return v.astype(np.int32), A


def main():
    kaynak, cikti = sys.argv[1:3]
    ort, _ = nifti(os.path.join(kaynak, ORTALAMA))
    run01, Ar = nifti(os.path.join(kaynak, RUN01))
    nr = run01.shape
    if ort.shape != (nr[1], nr[2], nr[0]):
        raise SystemExit(f"beklenmeyen boyut: {ort.shape}")
    # ortalama[i, j, k] = run01[k - 1, 318 - i, j] -> RAS sırasına çevrilmiş yeni dizi: yeni[a, b, c] = ortalama[318 - b + 1 ... ]
    # Yeni dizi run01'in eksen sırasında: yeni[x, y, z] = run01 ızgarasında (x, y, z) ile hizalı.
    # run01 (x, y, z) <- ortalama (i = 318 - y, j = z, k = x + 1)
    nx, ny, nz = nr
    yeni = np.zeros(nr, dtype=np.float32)
    x0, x1 = 0, nx - 1  # k = x + 1 geçerli: x <= nx - 2
    i_y = 318 - np.arange(ny)
    gecerli_y = (i_y >= 0) & (i_y < ort.shape[0])
    for x in range(x0, x1):
        dilim = ort[:, :, x + 1]  # (i, j)
        yeni[x][gecerli_y, :] = dilim[i_y[gecerli_y], :nz]
    yeni = yeni.astype(np.float32)

    etiket, Ae = mgz(os.path.join(kaynak, ETIKET))
    # Her voksel için etiket: dünya -> etiket dizini
    Ters = np.linalg.inv(Ae) @ Ar
    lab = np.zeros(nr, dtype=np.int32)
    gx, gy = np.meshgrid(np.arange(nx), np.arange(ny), indexing="ij")
    for z in range(nz):
        p = np.stack([gx, gy, np.full_like(gx, z), np.ones_like(gx)], 0).reshape(4, -1)
        q = np.rint(Ters @ p)[:3].astype(int)
        ok = np.all((q >= 0) & (q < np.array(etiket.shape)[:, None]), 0)
        v = np.zeros(q.shape[1], np.int32)
        v[ok] = etiket[q[0, ok], q[1, ok], q[2, ok]]
        lab[:, :, z] = v.reshape(nx, ny)

    beyin = (lab > 0) & (lab != 24)
    adim = np.sqrt((Ar[:3, :3] ** 2).sum(0))
    mesafe = ndimage.distance_transform_edt(~beyin, sampling=adim)
    yeni[mesafe > BOSLUK] = 0
    olcek = 30000.0 / max(1.0, float(np.percentile(yeni[beyin], 99.9)))

    # Kaynağın ızgarası hasta eksenlerinden yaklaşık 6 derece eğiktir; görüntü ve etiketler eksenlere
    # hizalı, aynı voksel boyutlu bir ızgaraya yeniden örneklenir (görüntü doğrusal, etiket en yakın komşu).
    a = float(np.mean(adim))
    dolu = np.argwhere(mesafe <= BOSLUK)
    koseler = np.array([[x, y, z, 1] for x in (dolu[:, 0].min(), dolu[:, 0].max())
                        for y in (dolu[:, 1].min(), dolu[:, 1].max()) for z in (dolu[:, 2].min(), dolu[:, 2].max())]).T
    dunya = (Ar @ koseler)[:3]
    alt, ust = dunya.min(1) - a, dunya.max(1) + a
    n = np.ceil((ust - alt) / a).astype(int) + 1
    Ar_eski = Ar
    Ar = np.eye(4)
    Ar[:3, :3] = np.diag([a, a, a])
    Ar[:3, 3] = alt
    adim = np.array([a, a, a])
    donus = np.linalg.inv(Ar_eski) @ Ar
    img = np.zeros(tuple(n), dtype="<i2")
    lab2 = np.zeros(tuple(n), dtype=np.int32)
    gx, gy = np.meshgrid(np.arange(n[0]), np.arange(n[1]), indexing="ij")
    for z in range(n[2]):
        p = np.stack([gx, gy, np.full_like(gx, z), np.ones_like(gx)], 0).reshape(4, -1).astype(np.float64)
        q = (donus @ p)[:3]
        v = ndimage.map_coordinates(yeni, q, order=1, cval=0)
        img[:, :, z] = np.clip(np.rint(v * olcek), 0, 32767).reshape(n[0], n[1])
        lab2[:, :, z] = ndimage.map_coordinates(lab, q, order=0, cval=0).reshape(n[0], n[1])
    lab = lab2

    def yaz(v, yol, kod, bit):
        h = bytearray(348)
        h[0:4] = struct.pack("<i", 348)
        h[40:56] = struct.pack("<8h", 3, v.shape[0], v.shape[1], v.shape[2], 1, 1, 1, 1)
        h[70:72] = struct.pack("<h", kod)
        h[72:74] = struct.pack("<h", bit)
        h[76:108] = struct.pack("<8f", 1, *adim, 1, 1, 1, 1)
        h[108:112] = struct.pack("<f", 352)
        h[112:116] = struct.pack("<f", 1)
        h[254:256] = struct.pack("<h", 1)
        h[280:328] = struct.pack("<12f", *Ar[:3].ravel())
        h[344:348] = b"n+1\0"
        veri = np.ascontiguousarray(v.transpose(2, 1, 0)).tobytes()
        with open(yol, "wb") as f:
            f.write(gzip.compress(bytes(h) + b"\0\0\0\0" + veri, compresslevel=6, mtime=0))

    os.makedirs(os.path.join(cikti, "segmentations"), exist_ok=True)
    yaz(img, os.path.join(cikti, "mri.nii.gz"), 4, 16)

    def kodlar(x):
        return x if isinstance(x, tuple) else (x,)

    siniflar = {}
    for ad, (sol, sag) in ASEG.items():
        siniflar[f"{ad}_left"] = kodlar(sol)
        siniflar[f"{ad}_right"] = kodlar(sag)
    for ad, k in TEK.items():
        siniflar[ad] = k
    for ad, k in DK.items():
        siniflar[f"{ad}_left"] = tuple(1000 + n for n in k)
        siniflar[f"{ad}_right"] = tuple(2000 + n for n in k)
    for ad, k in siniflar.items():
        m = np.isin(lab, k).astype(np.uint8)
        yaz(m, os.path.join(cikti, "segmentations", f"{ad}.nii.gz"), 2, 8)
        print(f"{ad}: {int(m.sum())}")


if __name__ == "__main__":
    main()
