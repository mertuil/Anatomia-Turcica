"""
OpenEar'ın bir temporal kemik örneğini (ZETA) görüntüleme hattının girdisine çevirir
(VERI-HATTI.md, "Kulak KIBT (OpenEar)").

Örnek kadavradan çıkarılmış bir sağ temporal kemiktir; tarayıcıda gelişigüzel bir açıyla durur.
Betik hacmi yer işaretleriyle yaklaşık anatomik eksenlere oturtur:
  - lateral (sağ kulakta +x, hastanın sağı): n. vestibulocochlearis'in ortasından dış kulak
    yolunun ortasına,
  - ön (+y): kemiğin ortasından a. carotis interna etiketinin ortasına (laterale dik bileşeni),
  - üst (+z): ikisinin vektörel çarpımı.
Sonra görüntüyü (doğrusal) ve etiketleri (en yakın komşu) ARALIK mm'lik eş yönlü ızgaraya yeniden
örnekler, kemiğin çevresine kırpar ve ct.nii.gz ile segmentations/ klasörünü yazar; sonra
goruntu-hazirla.py çalışır. Yönler yaklaşıktır (yer işaretlerinin ortaları birkaç derece oynayabilir).

Segmentasyon dosyası (06_Segmentation/Segmentation.seg.nrrd) 13 katmanlıdır ve KIBT'den
farklı bir ızgarada durur; iki ızgaranın kayması tam sayı vokseldir ve başlıklardan hesaplanır.
"Sinus Dura" katmanı alınmaz: benzetim için çizilmiş kaba bir bölgedir, anatomik bir yapı değildir.

Kullanım (depo kökünde; Python 3, numpy, scipy):

  python3 -I veri-hatti/openear-ayir.py <ZETA klasörü> <çıktı klasörü>
"""
import gzip
import os
import re
import struct
import sys

import numpy as np
from scipy import ndimage

ARALIK = 0.2  # mm, çıktı vokseli
PAY = 2.0  # mm, kemiğin çevresinde bırakılan kenar

# Segmentasyon katmanının adı -> çıktı sınıfı (sonraki öncekinin üstüne yazılır)
SINIFLAR = [
    ("Bone", "temporal_bone"),
    ("External Auditory Canal", "external_acoustic_meatus"),
    ("Carotis Interna", "internal_carotid_artery"),
    ("Cochleovestibular nerve", "vestibulocochlear_nerve"),
    ("Facial Nerve", "facial_nerve"),
    ("Chorda Tympani", "chorda_tympani"),
    ("Tympanic Membrane", "tympanic_membrane"),
    ("Malleus", "malleus"),
    ("Incus", "incus"),
    ("Stapes", "stapes"),
    ("Scala Vestibuli", "scala_vestibuli"),
    ("Scala Tympani", "scala_tympani"),
]


def nrrd(yol):
    b = open(yol, "rb").read()
    i = b.index(b"\n\n")
    h = b[:i].decode("latin1")
    alan = dict(re.findall(r"^([^:#\n]+?):=?\s*(.*)$", h, re.M))
    boy = [int(x) for x in alan["sizes"].split()]
    tip = {"short": "<i2", "unsigned char": "u1"}[alan["type"]]
    if alan.get("encoding") != "gzip":
        raise SystemExit(f"{yol}: beklenmeyen kodlama")
    v = np.frombuffer(gzip.decompress(b[i + 2:]), tip).reshape(boy[::-1])
    yonler = [tuple(float(x) for x in m) for m in re.findall(r"\(([-\d.e]+),([-\d.e]+),([-\d.e]+)\)", alan["space directions"])]
    koken = [float(x) for x in re.findall(r"[-\d.e]+", alan["space origin"])]
    return v, alan, yonler, koken, h


def ras_kosegen(alan, yonler, koken):
    """Köşegen yönelimli bir ızgaranın RAS kökeni ve adımı (x, y, z)."""
    isaret = {"left-posterior-superior": (-1, -1, 1), "right-anterior-superior": (1, 1, 1)}[alan["space"]]
    adim, kok = [], []
    for e in range(3):
        d = yonler[e]
        if any(abs(d[k]) > 1e-9 for k in range(3) if k != e):
            raise SystemExit("köşegen olmayan ızgara desteklenmiyor")
        adim.append(d[e] * isaret[e])
        kok.append(koken[e] * isaret[e])
    return np.array(kok), np.array(adim)


def main():
    kaynak, cikti = sys.argv[1:3]
    ct, a1, y1, k1, _ = nrrd(os.path.join(kaynak, "05_Registred_Slicer_Volumes/CBCT_Unembedded.nrrd"))
    seg, a2, y2, k2, h2 = nrrd(os.path.join(kaynak, "06_Segmentation/Segmentation.seg.nrrd"))
    kok1, adim1 = ras_kosegen(a1, y1, k1)
    kok2, adim2 = ras_kosegen(a2, [y for y in y2], k2)
    if not np.allclose(np.abs(adim1), np.abs(adim2)) or not np.allclose(adim1, adim2):
        raise SystemExit("ızgaraların adımları farklı")
    kayma = np.rint((kok2 - kok1) / adim1).astype(int)  # (x, y, z): seg dizini + kayma = ct dizini
    if not np.allclose(kok1 + kayma * adim1, kok2, atol=1e-3):
        raise SystemExit("ızgaralar tam sayı vokselle kaymıyor")
    adlar = {int(n): v for n, v in re.findall(r"Segment(\d+)_Name:=(.*)", h2)}
    katman = {v: n for n, v in adlar.items()}

    # Etiketler KIBT ızgarasında tek hacimde (dizi sırası z, y, x)
    etiket = np.zeros(ct.shape, np.uint8)
    kx, ky, kz = kayma
    sz, sy, sx = seg.shape[:3]
    hedef = (slice(kz, kz + sz), slice(ky, ky + sy), slice(kx, kx + sx))
    if any(s.start < 0 or s.stop > n for s, n in zip(hedef, ct.shape)):
        raise SystemExit("segmentasyon KIBT ızgarasının dışına taşıyor")
    for no, (ad, _) in enumerate(SINIFLAR, 1):
        m = np.asarray(seg[..., katman[ad]]) > 0
        etiket[hedef][m] = no
    del seg

    def orta(no):
        z, y, x = np.nonzero(etiket == no)
        return kok1 + adim1 * np.array([x.mean(), y.mean(), z.mean()])

    no = {s: i for i, (_, s) in enumerate(SINIFLAR, 1)}
    lat = orta(no["external_acoustic_meatus"]) - orta(no["vestibulocochlear_nerve"])
    lat /= np.linalg.norm(lat)
    on = orta(no["internal_carotid_artery"]) - orta(no["temporal_bone"])
    on -= lat * (on @ lat)
    on /= np.linalg.norm(on)
    ust = np.cross(lat, on)
    M = np.stack([lat, on, ust], axis=1)  # sütunlar: çıktının x, y, z eksenleri (RAS'ta)
    print("eksenler (RAS):", np.round(M.T, 3).tolist())

    # Çıktı ızgarası: kemiğin yeni eksenlerdeki sınır kutusu
    z, y, x = np.nonzero(etiket[::4, ::4, ::4] == no["temporal_bone"])
    q = kok1 + adim1 * (np.stack([x, y, z], 1) * 4)
    merkez = q.mean(0)
    u = (q - merkez) @ M
    alt, ust_s = u.min(0) - PAY, u.max(0) + PAY
    n = np.ceil((ust_s - alt) / ARALIK).astype(int)
    print("çıktı:", n.tolist(), "voksel")
    # Çıktı (k, j, i) -> u -> RAS -> KIBT dizini (z, y, x)
    gi, gj, gk = [alt[e] + ARALIK * np.arange(n[e]) for e in range(3)]
    U = np.stack(np.meshgrid(gi, gj, gk, indexing="ij"), -1)  # (nx, ny, nz, 3)
    Q = merkez + U @ M.T
    idx = (Q - kok1) / adim1  # (x, y, z) dizinleri
    koord = [idx[..., 2], idx[..., 1], idx[..., 0]]
    yeni_ct = ndimage.map_coordinates(ct, koord, order=1, cval=-1000).astype("<i2")
    yeni_et = ndimage.map_coordinates(etiket, koord, order=0, cval=0).astype(np.uint8)
    yeni_ct = np.ascontiguousarray(yeni_ct.transpose(2, 1, 0))  # (z, y, x)
    yeni_et = np.ascontiguousarray(yeni_et.transpose(2, 1, 0))

    def nifti(v, tip_kodu, bit):
        h = bytearray(348)
        h[0:4] = struct.pack("<i", 348)
        h[40:56] = struct.pack("<8h", 3, v.shape[2], v.shape[1], v.shape[0], 1, 1, 1, 1)
        h[70:72] = struct.pack("<h", tip_kodu)
        h[72:74] = struct.pack("<h", bit)
        h[76:108] = struct.pack("<8f", 1, ARALIK, ARALIK, ARALIK, 1, 1, 1, 1)
        h[108:112] = struct.pack("<f", 352)
        h[112:116] = struct.pack("<f", 1)
        h[254:256] = struct.pack("<h", 1)  # sform: dizi eksenleri RAS eksenleri
        h[280:328] = struct.pack("<12f", ARALIK, 0, 0, 0, 0, ARALIK, 0, 0, 0, 0, ARALIK, 0)
        h[344:348] = b"n+1\0"
        return bytes(h) + b"\0\0\0\0" + v.tobytes()

    os.makedirs(os.path.join(cikti, "segmentations"), exist_ok=True)
    with open(os.path.join(cikti, "ct.nii.gz"), "wb") as f:
        f.write(gzip.compress(nifti(yeni_ct, 4, 16), compresslevel=6, mtime=0))
    for i, (_, ad) in enumerate(SINIFLAR, 1):
        m = (yeni_et == i).astype(np.uint8)
        with open(os.path.join(cikti, "segmentations", f"{ad}_right.nii.gz"), "wb") as f:
            f.write(gzip.compress(nifti(m, 2, 8), compresslevel=6, mtime=0))
        print(f"{ad}_right: {int(m.sum())} voksel")


if __name__ == "__main__":
    main()
