"""
STS-Tooth'un bir tam KIBT'sini görüntüleme hattının girdisine çevirir (VERI-HATTI.md, "Yüz iskeleti KIBT").

İki adımı vardır:

  hu     STS-Tooth görüntüsü 0-1 arasına ölçeklidir ve voksel boyu kayıtlı değildir. Bu adım değerleri
         HU benzeri sayılara çevirir (HU ≈ 4000 × değer − 1000: hava 0 → −1000) ve vokseli eş yönlü
         ARALIK mm sayar. Böylece TotalSegmentator modelleri çalışabilir. Değerler gerçek HU değildir;
         ARALIK varsayımdır (512 vokselde 16 cm'lik görüntü alanı) ve sitede ölçü olarak yazılmaz.

  ayir   TotalSegmentator'ın iki açık görevinin (craniofacial_structures, teeth) çıktılarını bu
         platformun sınıflarına çevirir, yüz yüzeyini kaldırır ve ct.nii.gz ile segmentations/
         klasörünü kurar; sonra goruntu-hazirla.py çalışır.
         - Dişler: her diş, pulpasıyla birlikte tek etiket; FDI çeyreğinden taraf ve çene çıkar
           (1 üst sağ, 2 üst sol, 3 alt sol, 4 alt sağ).
         - Mandibula ve maksiller sinüs craniofacial_structures'tan (teeth görevininkiler yalnız
           dişlerin çevresini kapsar); üst çene, iki canalis mandibulae ve farinks teeth'ten.
         - Üst çene ve sinüs orta düzlemden ikiye ayrılır; orta düzlem karşılıklı dişlerin
           (11-21, 16-26, 31-41 gibi) ortalarının ortalamasıdır.
         - Kafatasının geri kalanı (skull) Cranium olarak eklenir.
         - Etiketler üst üste binmez: diş > kanal > sinüs > farinks > üst çene > mandibula > kafatası.
         - Yüz yüzeyi: her aksiyel kesitte yüzün orta bandındaki en öndeki kemiğin YUZ_PAYI voksel
           önünden koronal bir çizgiyle kesilir; önü havaya çevrilir (burun, dudaklar gider; kemik kalır).

Kullanım (depo kökünde; Python 3, numpy, scipy):

  python3 -I veri-hatti/sts-ayir.py hu <STS görüntüsü .nii.gz> <çıktı .nii.gz>
  python3 -I veri-hatti/sts-ayir.py ayir <hu .nii.gz> <craniofacial klasörü> <teeth klasörü> <çıktı klasörü>
"""
import gzip
import os
import struct
import sys

import numpy as np
from scipy import ndimage

ARALIK = 0.3125  # mm, varsayım (512 voksel × 0,3125 = 16 cm)
YUZ_PAYI = 3  # voksel; en öndeki kemiğin önünde bırakılan yumuşak doku

DISLER = {1: "central_incisor", 2: "lateral_incisor", 3: "canine", 4: "first_premolar",
          5: "second_premolar", 6: "first_molar", 7: "second_molar", 8: "third_molar"}
CEYREK = {1: ("upper", "right"), 2: ("upper", "left"), 3: ("lower", "left"), 4: ("lower", "right")}


def oku(yol):
    b = gzip.open(yol).read()
    konum = int(struct.unpack("<f", b[108:112])[0])
    tip = {2: "u1", 4: "<i2", 16: "<f4"}[struct.unpack("<h", b[70:72])[0]]
    nx, ny, nz = struct.unpack("<8h", b[40:56])[1:4]
    v = np.frombuffer(b[konum:konum + nx * ny * nz * np.dtype(tip).itemsize], dtype=tip).reshape(nz, ny, nx)
    return bytearray(b[:konum]), v


def yaz(yol, baslik, v, kod, bit):
    h = bytearray(baslik)
    h[70:72] = struct.pack("<h", kod)
    h[72:74] = struct.pack("<h", bit)
    h[112:120] = struct.pack("<ff", 1.0, 0.0)
    with open(yol, "wb") as f:
        f.write(gzip.compress(bytes(h) + np.ascontiguousarray(v).tobytes(), compresslevel=6, mtime=0))


def hu(girdi, cikti):
    baslik, v = oku(girdi)
    deger = np.clip(np.rint(v.astype(np.float32) * 4000 - 1000), -1024, 3071).astype("<i2")
    h = bytearray(baslik)
    h[76:108] = struct.pack("<8f", 1.0, ARALIK, ARALIK, ARALIK, 1.0, 1.0, 1.0, 1.0)
    srow = np.array(struct.unpack("<12f", bytes(h[280:328]))).reshape(3, 4)
    if list(np.sign(np.diag(srow[:, :3]))) != [-1, -1, 1] or np.count_nonzero(srow[:, :3]) != 3:
        raise SystemExit("beklenmeyen yönelim (STS-Tooth başlığı köşegen -1, -1, 1 yazar)")
    srow[:, :3] *= ARALIK / np.abs(np.diag(srow[:, :3]))
    h[280:328] = struct.pack("<12f", *srow.ravel())
    h[252:254] = struct.pack("<h", 0)  # qform kapalı, yalnız sform geçerli
    yaz(cikti, h, deger, 4, 16)
    print(f"{cikti}: {v.shape[::-1]} voksel, {ARALIK} mm varsayıldı")


def ayir(girdi, kf, dis, cikti):
    baslik, deger = oku(girdi)
    srow = np.array(struct.unpack("<12f", bytes(baslik[280:328]))).reshape(3, 4)
    if list(np.sign(np.diag(srow[:, :3]))) != [-1, -1, 1]:
        raise SystemExit("beklenmeyen yönelim; önce hu adımını çalıştırın")
    # Dizi [k][j][i]: i küçükken hastanın sağı, j küçükken ön, k büyükken üst.

    def maske(klasor, ad):
        yol = os.path.join(klasor, f"{ad}.nii.gz")
        if not os.path.exists(yol):
            raise SystemExit(f"yok: {yol}")
        m = oku(yol)[1]
        if m.shape != deger.shape:
            raise SystemExit(f"{yol}: boyut görüntüyle aynı değil")
        return m > 0

    siniflar = {}
    merkez_i = {}
    for c, (cene, taraf) in CEYREK.items():
        for n, tur in DISLER.items():
            fdi = c * 10 + n
            ad = f"{cene}_{taraf}_{tur}"
            m = maske(dis, f"{ad}_fdi{fdi}") | maske(dis, f"{ad}_pulp_fdi{fdi + 100}")
            if m.any():
                siniflar[f"{cene}_{tur}_{taraf}"] = m
                merkez_i[fdi] = float(np.nonzero(m)[2].mean())
    ciftler = [(a, a + 10) for a in range(11, 19)] + [(a + 10, a) for a in range(31, 39)]
    ortalar = [(merkez_i[a] + merkez_i[b]) / 2 for a, b in ciftler if a in merkez_i and b in merkez_i]
    if len(ortalar) < 3:
        raise SystemExit("orta düzlem için yeterli karşılıklı diş yok")
    orta = float(np.median(ortalar))
    print(f"orta düzlem i = {orta:.1f} ({len(ortalar)} diş çifti)")
    sag = np.arange(deger.shape[2]) < orta  # i küçük: hastanın sağı

    def bol(m, ad):
        siniflar[f"{ad}_right"] = m & sag
        siniflar[f"{ad}_left"] = m & ~sag

    siniflar["mandibular_canal_right"] = maske(dis, "right_inferior_alveolar_canal")
    siniflar["mandibular_canal_left"] = maske(dis, "left_inferior_alveolar_canal")
    bol(maske(kf, "sinus_maxillary"), "maxillary_sinus")
    siniflar["pharynx"] = maske(dis, "pharynx")
    bol(maske(dis, "upper_jawbone"), "maxilla")
    siniflar["mandible"] = maske(kf, "mandible")
    siniflar["skull"] = maske(kf, "skull")  # kafatasının geri kalanı (Cranium)

    # Öncelik: diş > kanal > sinüs > farinks > üst çene > mandibula > kafatası (sözlük sırası)
    dolu = np.zeros(deger.shape, dtype=bool)
    for ad, m in siniflar.items():
        siniflar[ad] = m & ~dolu
        dolu |= m

    # Yüz yüzeyi: her aksiyel kesitte yüzün orta bandındaki en öndeki kemiğin YUZ_PAYI voksel önünden
    # bir koronal çizgiyle kesilir; çizginin önü havaya çevrilir. Bant, dişlerin yanlara uzandığı
    # genişliğin 1,5 katıdır (yanaklardaki ramus gibi arkadaki kemikler çizgiyi geriye çekmesin).
    kemik = maske(kf, "skull") | maske(kf, "mandible") | maske(kf, "teeth_upper") | maske(kf, "teeth_lower") | maske(dis, "upper_jawbone")
    dis_i = np.nonzero(np.any([m for ad, m in siniflar.items() if ad.startswith(("upper_", "lower_"))], axis=0).any(axis=(0, 1)))[0]
    yari = 1.5 * max(orta - dis_i.min(), dis_i.max() - orta)
    bant = np.abs(np.arange(deger.shape[2]) - orta) <= yari
    kb = kemik[:, :, bant]
    var = kb.any(axis=(1, 2))  # kesitte bantta kemik var mı
    on = kb.any(axis=2).argmax(axis=1)  # kesitteki en öndeki kemik satırı
    cizgi = np.where(var, on, deger.shape[1])
    cizgi = ndimage.minimum_filter1d(cizgi, size=9)  # komşu kesitlerin en öndekiyle pürüzsüz
    cizgi = np.where(var, cizgi - YUZ_PAYI, 0)
    sil = np.arange(deger.shape[1])[None, :] < cizgi[:, None]  # (k, j)
    deger = deger.copy()
    deger[np.broadcast_to(sil[:, :, None], deger.shape)] = -1000
    print(f"yüz yüzeyi: bant i {orta - yari:.0f}-{orta + yari:.0f}, {int(var.sum())} kesitte kesildi")

    os.makedirs(os.path.join(cikti, "segmentations"), exist_ok=True)
    yaz(os.path.join(cikti, "ct.nii.gz"), baslik, deger, 4, 16)
    for ad, m in siniflar.items():
        yaz(os.path.join(cikti, "segmentations", f"{ad}.nii.gz"), baslik, m.astype(np.uint8), 2, 8)
        print(f"{ad}: {int(m.sum())} voksel")


def main():
    if len(sys.argv) == 4 and sys.argv[1] == "hu":
        hu(*sys.argv[2:4])
    elif len(sys.argv) == 6 and sys.argv[1] == "ayir":
        ayir(*sys.argv[2:6])
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
