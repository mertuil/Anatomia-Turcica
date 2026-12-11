"""
OpenNeuro ds005616'dan ("whole-spine", CC0) bir katılımcının baştan bele T1 MR'ını görüntüleme hattının
girdisine çevirir (VERI-HATTI.md, "Bütün omurga MR (whole-spine)").

Girdi klasörü: sub-XX_T1w.nii.gz (1 mm), türetilmiş etiketlerden sub-XX_T1w_label-spine_dseg.nii.gz
(omurlar ve diskler) ve sub-XX_T1w_label-SC_seg.nii.gz (omurilik); ikisi de veri setinde elle yapılmış ya da
düzeltilmiş ("Manual") olarak işaretlidir. Otomatik yapılmış akciğer ve trachea etiketleri alınmaz.

Omur ve disk değerleri: dosyada yazmıyor. Değerler aşağıdan yukarı artar; en üstteki omur (41) atlasın,
altındaki (40, dens dahil) axis'in yerindedir. Buna göre omur değeri v, C1'den sayılınca 41 - v'inci
omurdur; disk değeri d, C2-C3'ten sayılınca 224 - d'inci disktir. Betik her diskin iki omurunun arasında
durduğunu denetler.

Yüz: C3'ün üstünde, başın ön kısmında (ön-arka boyunun önden YUZ_ORANI kadarı) deri yüzeyinin YUZ_PAYI mm
içine kadar olan kısım ve önündeki boşluk silinir; burun, dudaklar, göz kapakları ve yüz derisi kalmaz. Baş maskesi
baş kesitlerinden alınan Otsu eşiğiyle kurulur (gövde koyu ve gürültülüdür).

Kullanım (depo kökünde; Python 3, numpy, scipy):

  python3 -I veri-hatti/omurga-ayir.py <girdi klasörü> <katılımcı, örn. sub-amuAL> <çıktı klasörü>
"""
import gzip
import os
import struct
import sys

import numpy as np
from scipy import ndimage

YUZ_ORANI = 0.4
YUZ_PAYI = 15.0  # mm
DUZEYLER = [f"C{i}" for i in range(1, 8)] + [f"T{i}" for i in range(1, 13)] + [f"L{i}" for i in range(1, 6)] + ["S1"]
OMUR_UST = 41  # atlas
DISK_UST = 224  # C2-C3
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
    return v, b[:348]


def yaz(v, yol, baslik):
    """Kaynağın başlığıyla (aynı ızgara ve srow), yalnız veri tipi değiştirilerek yazar."""
    kod, bit, tip = (4, 16, "<i2") if v.dtype == np.int16 else (2, 8, "u1")
    h = bytearray(baslik)
    h[70:74] = struct.pack("<2h", kod, bit)
    h[108:120] = struct.pack("<3f", 352, 1, 0)
    with open(yol, "wb") as f:
        f.write(gzip.compress(bytes(h) + b"\0\0\0\0" + v.astype(tip).tobytes(), compresslevel=6, mtime=0))


def otsu(d):
    h, k = np.histogram(d, 256)
    m = (k[:-1] + k[1:]) / 2
    w = np.cumsum(h)
    mu = np.cumsum(h * m)
    ara = (mu[-1] * w / w[-1] - mu) ** 2 / np.maximum(w * (w[-1] - w), 1)
    return m[int(np.argmax(ara))]


def srow(baslik):
    A = np.eye(4)
    A[:3] = np.array(struct.unpack("<12f", baslik[280:328])).reshape(3, 4)
    return A


def main():
    girdi, kisi, cikti = sys.argv[1:4]
    yol = lambda ek: os.path.join(girdi, f"{kisi}_T1w{ek}.nii.gz")
    img, bas = nifti(yol(""))
    omurga, _ = nifti(yol("_label-spine_dseg"))
    omurilik, _ = nifti(yol("_label-SC_seg"))
    A = srow(bas)
    adim = np.sqrt((A[:3, :3] ** 2).sum(0))  # i, j, k
    # dünya koordinatında S (yukarı) ve A (ön) eksenleri dizinin hangi eksenleri
    k_s = int(np.argmax(np.abs(A[2, :3])))  # 0: i, 1: j, 2: k
    k_a = int(np.argmax(np.abs(A[1, :3])))
    eks = {0: 2, 1: 1, 2: 0}  # srow ekseni -> dizi ekseni ([k][j][i])

    def dunya_s(maske):
        idx = np.argwhere(maske)[:, ::-1]  # i, j, k
        return (idx @ A[:3, :3].T + A[:3, 3])[:, 2]

    # omur ve disk düzeyleri, denetimle
    omurlar = {}
    for v in np.unique(omurga):
        if 0 < v <= OMUR_UST and OMUR_UST - v < len(DUZEYLER):
            omurlar[DUZEYLER[OMUR_UST - v]] = int(v)
    diskler = {}
    for d in np.unique(omurga):
        if 200 <= d <= DISK_UST:
            n = DISK_UST - d
            diskler[(DUZEYLER[n + 1], DUZEYLER[n + 2])] = int(d)
    merkez = {ad: np.median(dunya_s(omurga == v)) for ad, v in omurlar.items()}
    for (ust, alt), d in diskler.items():
        s = np.median(dunya_s(omurga == d))
        if ust in merkez and alt in merkez:
            assert merkez[alt] < s < merkez[ust], f"disk {d} ({ust}-{alt}) omurlarının arasında değil"
    print("omurlar", ", ".join(f"{k}={v}" for k, v in omurlar.items()))
    print("diskler", ", ".join(f"{u}-{a}={d}" for (u, a), d in diskler.items()))

    # yüz: yalnız C3'ün üstünde çalışılır; gövde koyu ve gürültülü olduğu için eşik baş kesitlerinden alınır
    s_ekseni = eks[k_s]
    a_ekseni = eks[k_a]
    s_deger = A[2, k_s] * np.arange(img.shape[s_ekseni]) + A[2, 3]
    a_deger = A[1, k_a] * np.arange(img.shape[a_ekseni]) + A[1, 3]
    c3_alt = dunya_s(omurga == omurlar["C3"]).min()
    sec = [slice(None)] * 3
    sec[s_ekseni] = s_deger > c3_alt
    sec = tuple(sec)
    yumusak = ndimage.gaussian_filter(img.astype(np.float32), 1.0)
    bas_deger = yumusak[sec]
    esik = otsu(np.clip(bas_deger, 0, np.percentile(bas_deger, 99.5)))
    beden = np.zeros(img.shape, bool)
    b = ndimage.binary_opening(yumusak[sec] > esik, iterations=2)
    b = ndimage.binary_closing(b, iterations=5)
    et, _ = ndimage.label(b)
    b = et == np.argmax(np.bincount(et.ravel())[1:]) + 1
    dolu = ndimage.binary_fill_holes(b)
    for e in range(3):  # deri çizgisi bir kesitte açık kalsa da öbür yönlerde kapanır
        dolu |= np.moveaxis(np.stack([ndimage.binary_fill_holes(d) for d in np.moveaxis(b, e, 0)]), 0, e)
    beden[sec] = dolu
    ic = ndimage.distance_transform_edt(np.pad(beden, 1), sampling=adim[::-1])[1:-1, 1:-1, 1:-1] > YUZ_PAYI
    a_dolu = np.nonzero(beden.any(axis=tuple(e for e in range(3) if e != a_ekseni)))[0]
    a_on = a_deger[a_dolu].max()
    a_arka = a_deger[a_dolu].min()
    on_sinir = a_on - YUZ_ORANI * (a_on - a_arka)
    on = np.zeros(img.shape, bool)
    sec2 = [slice(None)] * 3
    sec2[a_ekseni] = a_deger > on_sinir
    on[tuple(sec2)] = True
    dis = np.zeros(img.shape, bool)
    dis[sec] = True
    yuz = on & dis & ~ic  # yüz derisi ve önündeki boşluk
    sil = yuz
    print(f"yüz: eşik {esik:.0f}; {int((yuz & beden).sum())} beden vokseli silindi (C3'ün üstü, A > {on_sinir:.0f} mm)")
    img = np.where(sil, 0, img)

    # parlaklık: sargılardan uzaklaştıkça (gövdenin alt kısmı) sinyal düşer; her yatay kesit, dokunun
    # parlak yüzdeliği komşu kesitlerle yumuşatılarak aynı düzeye çekilir
    img = img.astype(np.float32)
    duzey = np.zeros(img.shape[s_ekseni])
    for z in range(len(duzey)):
        d = np.take(img, z, axis=s_ekseni)
        d = d[d > 0]
        duzey[z] = np.percentile(d, 95) if d.size > 100 else 0
    dolu = duzey > 0
    duzey = np.interp(np.arange(len(duzey)), np.nonzero(dolu)[0], duzey[dolu])
    duzey = ndimage.gaussian_filter1d(duzey, 15 / adim[k_s], mode="nearest")
    carpan = np.clip(np.median(duzey) / duzey, 0.5, 8)
    sekil = [1, 1, 1]
    sekil[s_ekseni] = -1
    img = img * carpan.reshape(sekil)
    # üst sınır: omurganın 30 mm çevresindeki dokunun %99,5 yüzdeliği (parlak yağ ve damarlar
    # 8 bitlik aralığı yutmasın; goruntu-hazirla.py aralığı bedenin yüzdeliklerinden alır)
    cevre = ndimage.distance_transform_edt(omurga == 0, sampling=adim[::-1]) < 30
    ust = np.percentile(img[cevre & (img > 0)], 99.5)
    img = np.minimum(img, ust)
    print(f"parlaklık çarpanı {carpan.min():.2f}-{carpan.max():.2f}, üst sınır {ust:.0f}")

    os.makedirs(os.path.join(cikti, "segmentations"), exist_ok=True)
    yaz(np.clip(np.round(img), 0, 32767).astype(np.int16), os.path.join(cikti, "mri.nii.gz"), bas)
    siniflar = {f"vertebrae_{d}": omurga == v for d, v in omurlar.items()}
    siniflar.update({f"intervertebral_disc_{u}_{a}": omurga == d for (u, a), d in diskler.items()})
    siniflar["spinal_cord_proper"] = omurilik > 0
    for ad, m in siniflar.items():
        m = m & ~sil
        if m.any():
            yaz(m.astype(np.uint8), os.path.join(cikti, "segmentations", f"{ad}.nii.gz"), bas)
    print("sınıf", len(siniflar))


if __name__ == "__main__":
    main()
