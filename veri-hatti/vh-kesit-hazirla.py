"""
Visible Human kadın: kesit fotoğraflarını (NLM, her dördüncü kesit) Denver Üniversitesi'nin hizaladığı
BT'ye (BoneHub'daki NIfTI kopyası) oturtur ve "gerçek kesitler" setinin dosyalarını yazar
(VERI-HATTI.md, "Gerçek kesitler (Visible Human kadın)").

Aşamalar (depo kökünde; Python 3, numpy, scipy, Pillow):

  python3 -I veri-hatti/vh-kesit-hazirla.py uyum   # kesit başına z, satır, sütun kayması -> ham/vh-kadin/hizalama.json
  python3 -I veri-hatti/vh-kesit-hazirla.py bt     # fotoğraf ızgarasında BT -> ham/vh-kadin/hazir/ct.nii.gz
  python3 -I veri-hatti/vh-kesit-hazirla.py etiket # BoneHub kemik etiketleri -> ham/vh-kadin/hazir/segmentations/
  python3 -I veri-hatti/vh-kesit-hazirla.py ts     # TotalSegmentator'ın organ, damar ve kas etiketleri (ham/vh-kadin/ts-total/)
                                                   # -> aynı klasöre, listesi ham/vh-kadin/hazir/otomatik.json
  python3 -I veri-hatti/vh-kesit-hazirla.py foto   # hizalı fotoğraflar -> site/goruntuleme/vh-kadin-kesit/{a,k,s}/NNNN.webp

Hizalama:
  - BT kesiti z ile fotoğraf numarası N arasında doğrusal ilişki (BT'nin 1 mm'lik kesitleri, fotoğrafların
    1 mm'lik numaraları; z = Z0 - (N - 1001)), üstüne her kesitte yağ dokusu eşleşmesiyle bulunan ve
    dondurma bloğu içinde düzleştirilen küçük bir z düzeltmesi.
  - Düzlem içinde ölçek sabittir (BT vokseli 0,7227 mm, fotoğraf pikseli 0,33 mm); fotoğraf dikey
    çevrilir. Her kesitin satır ve sütun kayması önce beden dış hattıyla (çapraz ilinti), sonra yağ
    dokusu eşleşmesiyle bulunur ve blok içinde aykırı değerleri ayıklayan bir medyanla düzleştirilir.
"""
import glob
import gzip
import json
import os
import re
import struct
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HAM = os.path.join(KOK, "ham/vh-kadin")
FOTO = os.path.join(HAM, "nlm-png")
CIKTI = os.path.join(KOK, "site/goruntuleme/vh-kadin-kesit")
BT_ADIM = 0.7226560115814209  # mm, BT'nin düzlem içi vokseli
FOTO_ADIM = 0.33  # mm, fotoğraf pikseli
K = 4  # hizalamada fotoğraf küçültmesi
TABAN = BT_ADIM / (FOTO_ADIM * K)
Z0 = 1726  # N = 1001 kesitinin BT'deki z'si (kaba)
ARA_Z = 10
BT_KUCULT = 2  # setin BT hacmi fotoğraf ızgarasından bu kadar kaba (düzlem içinde)
FOTO_KAT = 4  # aksiyel fotoğraf, BT setinin düzlem içi vokselinin bu kadar katı ince (0,36 mm)
WEBP_KALITE = 80


def liste():
    satirlar = [l.split("\t") for l in open(os.path.join(FOTO, "liste.tsv")) if l.strip()]
    return [(b, f.strip(), int(re.search(r"avf(\d+)", f).group(1))) for b, f in satirlar]


_bt = None


def bt():
    global _bt
    if _bt is None:
        b = gzip.open(os.path.join(HAM, "bonehub/02_Female.nii.gz")).read()
        d = struct.unpack("<8h", b[40:56])[1:4]
        _bt = np.frombuffer(b[352:], "<u2").reshape(d[::-1])  # (z, y, x); değer = HU + 1024
    return _bt


def foto_oku(ad, k=K):
    return np.asarray(Image.open(os.path.join(FOTO, ad)).convert("RGB").reduce(k)).astype(np.float32)


def foto_maske(p):
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    m = (r > b + 15) & (r > 60)
    m = ndimage.binary_opening(m, iterations=2)
    lab, n = ndimage.label(m)
    if n:
        s = ndimage.sum(m, lab, range(1, n + 1))
        m = np.isin(lab, 1 + np.where(s > 0.02 * s.max())[0])
    return ndimage.binary_fill_holes(m)


def foto_yag(p):
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    return ((g > 0.75 * r) & (r > 120) & (r > b + 15)).astype(np.float32)


def bt_dilim(z, olcek):
    """BT kesiti, fotoğrafın yönünde (dikey çevrilmiş) ve ölçeğinde: (maske, yağ)."""
    a = bt()[z].astype(np.float32) - 1024
    m = ndimage.binary_fill_holes(ndimage.binary_opening(a > -300, iterations=2))[::-1]
    y = ((a > -190) & (a < -30)).astype(np.float32)[::-1]
    return ndimage.zoom(m.astype(np.float32), olcek, order=1) > 0.5, ndimage.zoom(y, olcek, order=1)


def xcorr(A, B):
    H = max(A.shape[0], B.shape[0]) * 2
    W = max(A.shape[1], B.shape[1]) * 2
    c = np.fft.irfft2(np.fft.rfft2(A.astype(np.float32), (H, W)) * np.conj(np.fft.rfft2(B.astype(np.float32), (H, W))), (H, W))
    i = np.unravel_index(np.argmax(c), c.shape)
    return (i[0] if i[0] < H // 2 else i[0] - H), (i[1] if i[1] < W // 2 else i[1] - W)


def yerlestir(B, shape, dy, dx):
    out = np.zeros(shape, np.float32)
    H, W = shape
    h, w = B.shape
    ys = slice(max(0, dy), min(H, dy + h))
    xs = slice(max(0, dx), min(W, dx + w))
    if ys.start < ys.stop and xs.start < xs.stop:
        out[ys, xs] = B[ys.start - dy:ys.stop - dy, xs.start - dx:xs.stop - dx]
    return out


def tek_uyum(kayit):
    blok, ad, N = kayit
    p = foto_oku(ad)
    F = foto_maske(p)
    Y = foto_yag(p)
    m = F > 0
    z0 = Z0 - (N - 1001)
    zc = min(1726, max(0, z0))
    M, _ = bt_dilim(zc, TABAN)
    dy, dx = xcorr(F, M)
    en = (-2.0, 0, dy, dx)
    for dz in range(-ARA_Z, ARA_Z + 1):
        z = zc + dz
        if not 0 <= z < 1727:
            continue
        _, Cy = bt_dilim(z, TABAN)
        for ey in (-2, -1, 0, 1, 2):
            for ex in (-2, -1, 0, 1, 2):
                o = yerlestir(Cy, Y.shape, dy + ey, dx + ex)
                if o[m].std() == 0 or Y[m].std() == 0:
                    continue
                r = float(np.corrcoef(Y[m], o[m])[0, 1])
                if r > en[0]:
                    en = (r, z - z0, dy + ey, dx + ex)
    return {"N": N, "ad": ad, "blok": blok, "r": round(en[0], 4), "dz": en[1], "dy": int(en[2]), "dx": int(en[3]), "alan": int(m.sum())}


def uyum():
    L = liste()
    with ThreadPoolExecutor(8) as ex:
        sonuc = list(ex.map(tek_uyum, L))
    json.dump({"K": K, "taban": TABAN, "Z0": Z0, "kesitler": sonuc}, open(os.path.join(HAM, "hizalama.json"), "w"), indent=0)
    duzlestir_yaz()


def duzlestir_yaz():
    """Kesit başına bulunan değerleri dondurma bloğu içinde düzleştirir (bloklar ayrı ayrı kesilmiştir).
    z: yağ eşleşmesi tek tek kesitlerde gürültülüdür (uyluk gibi kesiti boy boyunca az değişen yerlerde
    z iyi belirlenmez); blok içinde güvenilir kesitlerin ortancası alınır. Satır ve sütun: aykırıları
    ayıklayan 7 kesitlik ortanca."""
    h = hizalama()
    sonuc = h["kesitler"]
    for blok in dict.fromkeys(s["blok"] for s in sonuc):
        i = [j for j, s in enumerate(sonuc) if s["blok"] == blok]
        guvenilir = [sonuc[j]["dz"] for j in i if sonuc[j]["r"] > 0.3 and abs(sonuc[j]["dz"]) < ARA_Z]
        dz = float(np.median(guvenilir)) if guvenilir else 0.0
        for j in i:
            sonuc[j]["dz_d"] = dz
        for alan in ("dy", "dx"):
            d = ndimage.median_filter(np.array([sonuc[j][alan] for j in i], dtype=np.float64), size=min(7, len(i) | 1), mode="nearest")
            for j, v in zip(i, d):
                sonuc[j][alan + "_d"] = float(v)
        print(f"{blok}: {len(i)} kesit, z düzeltmesi {dz:+.1f} mm ({len(guvenilir)} güvenilir kesitten)")
    json.dump(h, open(os.path.join(HAM, "hizalama.json"), "w"), indent=0)
    r = np.array([s["r"] for s in sonuc])
    print(f"{len(sonuc)} kesit; yağ ilintisi ortanca {np.median(r):.3f}")


def hizalama():
    return json.load(open(os.path.join(HAM, "hizalama.json")))


def kutu(h):
    """Bedenin bütün kesitlerdeki BT ızgarasında sınır kutusu (x0, x1, y0, y1), kenar payıyla."""
    v = bt()
    m = (v[::8] > 724).any(axis=0)
    ys, xs = np.where(m)
    pay = 8
    return max(0, xs.min() - pay), min(v.shape[2], xs.max() + pay), max(0, ys.min() - pay), min(v.shape[1], ys.max() + pay)


def z_listesi(h):
    return [Z0 - (s["N"] - 1001) + s["dz_d"] for s in h["kesitler"]]


def nifti_yaz(yol, hacim, adim):
    """Sayfanın eksenlerindeki (z yukarıdan aşağı, y önden arkaya, x sağdan sola) hacmi RAS NIfTI olarak yazar."""
    nz, ny, nx = hacim.shape
    tip, kod, bit = ("<i2", 4, 16) if hacim.dtype == np.int16 else ("u1", 2, 8)
    hb = bytearray(348)
    hb[0:4] = struct.pack("<i", 348)
    hb[40:56] = struct.pack("<8h", 3, nx, ny, nz, 1, 1, 1, 1)
    hb[70:72] = struct.pack("<h", kod)
    hb[72:74] = struct.pack("<h", bit)
    hb[76:108] = struct.pack("<8f", 1, *adim, 1, 1, 1, 1)
    hb[108:112] = struct.pack("<f", 352)
    hb[112:116] = struct.pack("<f", 1)
    hb[254:256] = struct.pack("<h", 1)
    hb[280:328] = struct.pack("<12f", adim[0], 0, 0, 0, 0, adim[1], 0, 0, 0, 0, adim[2], 0)
    hb[344:348] = b"n+1\0"
    ras = np.ascontiguousarray(hacim[::-1, ::-1, ::-1]).astype(tip)
    with open(yol, "wb") as f:
        f.write(gzip.compress(bytes(hb) + b"\0\0\0\0" + ras.tobytes(), compresslevel=6, mtime=0))


def sinif_adi(ad):
    """BoneHub segment adı -> sınıf adı (eşleme kuralındaki TotalSegmentator adlarına yakın)."""
    a = ad.lower()
    if a == "skull_cranial_maxilla":
        return "skull"
    if a == "skull_mandible":
        return "mandible"
    if a == "sacrum":
        return "sacrum_coccyx"  # BoneHub'ın SACRUM etiketi os coccygis'i de içerir
    m = re.fullmatch(r"vertebra_([ctl])(\d+)", a)
    if m:
        return f"vertebrae_{m.group(1).upper()}{m.group(2)}"
    m = re.fullmatch(r"rib_(\d+)_(left|right)", a)
    if m:
        return f"rib_{m.group(2)}_{m.group(1)}"
    m = re.fullmatch(r"(lateral|intermediate|medial)_cuneiform_(left|right)", a)
    if m:
        return f"cuneiform_{m.group(1)}_{m.group(2)}"
    return a.replace("clavicle", "clavicula").replace("phalange_", "phalanges_")


def nrrd_oku(yol):
    """3D Slicer .seg.nrrd: (z, y, x, katman) dizisi ve {segment adı: (katman, değer)}."""
    b = open(yol, "rb").read()
    i = b.index(b"\n\n")
    h = b[:i].decode("latin1")
    if "space: left-posterior-superior" not in h or "space origin: (0,0,0)" not in h:
        raise SystemExit(f"{yol}: beklenmeyen uzay")
    boy = [int(x) for x in re.search(r"^sizes: (.*)$", h, re.M).group(1).split()]
    a = np.frombuffer(gzip.decompress(b[i + 2:]), np.uint8)
    a = a.reshape(boy[3], boy[2], boy[1], boy[0]) if len(boy) == 4 else a.reshape(boy[2], boy[1], boy[0], 1)
    alan = dict(re.findall(r"^(Segment\d+_\w+):=(.*)$", h, re.M))
    seg = {}
    for anahtar, ad in alan.items():
        if anahtar.endswith("_Name"):
            n = anahtar[: -len("_Name")]
            seg[ad] = (int(alan.get(f"{n}_Layer", 0)), int(alan[f"{n}_LabelValue"]))
    return a, seg


def etiket_yaz():
    """BoneHub'ın kemik segmentasyonlarını (BT ile aynı ızgara) fotoğrafların kesit yerlerinde örnekler,
    BT setinin ızgarasına indirir (2 x 2 vokselin en az yarısı) ve kemik başına bir NIfTI yazar."""
    h = hizalama()
    x0, x1, y0, y1 = kutu(h)
    nx = int(x1 - x0) // BT_KUCULT
    ny = int(y1 - y0) // BT_KUCULT
    k = BT_KUCULT
    zs = [int(round(min(1726.0, max(0.0, z)))) for z in z_listesi(h)]
    izgara = json.load(open(os.path.join(HAM, "hazir", "izgara.json")))
    hedef = os.path.join(HAM, "hazir", "segmentations")
    for eski in glob.glob(os.path.join(hedef, "*.nii.gz")):
        os.remove(eski)
    for yol in sorted(glob.glob(os.path.join(HAM, "bonehub", "*.seg.nrrd"))):
        a, seg = nrrd_oku(yol)
        alt = a[zs][:, y0:y0 + ny * k, x0:x0 + nx * k, :]
        del a
        for ad, (katman, deger) in sorted(seg.items()):
            m = (alt[..., katman] == deger).reshape(len(zs), ny, k, nx, k).mean((2, 4)) >= 0.5
            if not m.any():
                print(f"{ad}: bu ızgarada boş")
                continue
            nifti_yaz(os.path.join(hedef, sinif_adi(ad) + ".nii.gz"), m.astype(np.uint8), izgara["adim"])
        print(os.path.basename(yol), len(seg))


def ts_yaz():
    """TotalSegmentator'ın 'total' görevinin (açık görev) hizalı BT üzerindeki çıktısından kemik dışı
    sınıfları (organ, damar, kas, akciğer, sinir, kostal kıkırdak) etiket klasörüne ekler. Kemikler BoneHub'dan gelir;
    TotalSegmentator'ın kemik sınıfları alınmaz. Çıktı BT ile aynı ızgaradadır, dolayısıyla fotoğraflara da
    oturur. Eklenen sınıflar otomatik.json'a yazılır (goruntu-hazirla.py bunları otomatik diye işaretler)."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import importlib
    gh = importlib.import_module("goruntu-hazirla")
    kural = json.load(open(os.path.join(KOK, "veri-hatti/kurallar/goruntu-etiketleri.json"), encoding="utf-8"))
    kaynak = os.path.join(HAM, "ts-total")
    hedef = os.path.join(HAM, "hazir", "segmentations")
    eklenen = []
    for yol in sorted(glob.glob(os.path.join(kaynak, "*.nii.gz"))):
        sinif = os.path.basename(yol).removesuffix(".nii.gz")
        e = gh.eslestir(sinif, kural)
        if e is None or e["kategori"] in ("kemik", "dis"):
            continue
        if os.path.exists(os.path.join(hedef, os.path.basename(yol))):
            continue
        b = gzip.open(yol).read()
        if not np.frombuffer(b[352:], np.uint8).any():
            continue
        with open(os.path.join(hedef, os.path.basename(yol)), "wb") as f:
            f.write(gzip.compress(b, compresslevel=6, mtime=0))
        eklenen.append(sinif)
    json.dump(eklenen, open(os.path.join(HAM, "hazir", "otomatik.json"), "w"), indent=1)
    print(f"{len(eklenen)} otomatik etiket eklendi")


def bt_yaz():
    h = hizalama()
    v = bt()
    x0, x1, y0, y1 = kutu(h)
    # Düzlem içinde BT_KUCULT kat kaba; z'de fotoğrafların yeri (doğrusal ara değer)
    zs = z_listesi(h)
    nx = int(x1 - x0) // BT_KUCULT
    ny = int(y1 - y0) // BT_KUCULT
    hacim = np.zeros((len(zs), ny, nx), np.int16)
    for i, z in enumerate(zs):
        z = min(1726.0, max(0.0, z))
        a, t = int(np.floor(z)), z - np.floor(z)
        b = min(1726, a + 1)
        d = (1 - t) * v[a, y0:y1, x0:x1].astype(np.float32) + t * v[b, y0:y1, x0:x1].astype(np.float32)
        d = d[: ny * BT_KUCULT, : nx * BT_KUCULT].reshape(ny, BT_KUCULT, nx, BT_KUCULT).mean((1, 3))
        hacim[i] = np.rint(d - 1024).astype(np.int16)
    # NIfTI: dizi (x, y, z) RAS. BT dizisinde satır (y) arttıkça arkaya (P), sütun (x) arttıkça sola (L) gidilir
    # (radyolojik görünüm: hastanın sağı ekranın solunda, ön yukarıda); kesitler fotoğraf sırasıyla yukarıdan aşağı.
    # RAS'a çevirmek için x, y ve z (aşağıdan yukarı) ters çevrilir (nifti_yaz).
    dz = abs(zs[0] - zs[-1]) / (len(zs) - 1)  # ortalama kesit aralığı, mm (BT kesiti 1 mm)
    adim = (BT_ADIM * BT_KUCULT, BT_ADIM * BT_KUCULT, dz)
    yol = os.path.join(HAM, "hazir")
    os.makedirs(os.path.join(yol, "segmentations"), exist_ok=True)
    nifti_yaz(os.path.join(yol, "ct.nii.gz"), hacim, adim)
    json.dump({"kutu": [int(x0), int(x1), int(y0), int(y1)], "bt_boyut": [int(nx), int(ny), len(zs)], "adim": adim}, open(os.path.join(yol, "izgara.json"), "w"))
    print(f"BT: {nx} x {ny} x {len(zs)}, adım {adim}")


def arka_plan_sil(r, beden):
    """Hizalanmış fotoğrafta bedenin dışını (mavi jel, gri kart, numara etiketi) siyaha boyar. Numara
    kartı sarı olduğu için renkle ayrılmaz; BT'nin beden maskesiyle (birkaç mm genişletilmiş) kesiştirilir."""
    p = np.asarray(r).astype(np.float32)
    m = foto_maske(p) & beden
    m = ndimage.binary_dilation(m, iterations=2) & beden
    out = np.asarray(r).copy()
    out[~m] = 0
    return out


def foto_yaz():
    """Aksiyel fotoğraflar BT setinin düzlem içi ızgarasının FOTO_KAT katı inceliğinde; koronal ve sagital
    resimler aksiyel yığından, BT setinin her satırı ve sütunu için birer tane kurulur (BT ile aynı sayıda)."""
    h = hizalama()
    x0, x1, y0, y1 = kutu(h)
    nx = int(x1 - x0) // BT_KUCULT
    ny = int(y1 - y0) // BT_KUCULT
    W, H = nx * BT_KUCULT, ny * BT_KUCULT  # BT'nin 0,72 mm'lik ızgarasında
    nz = len(h["kesitler"])
    a = BT_ADIM / FOTO_ADIM
    f = FOTO_KAT // BT_KUCULT  # 0,72 mm'lik piksel başına aksiyel fotoğraf pikseli
    for ad in ("a", "k", "s"):
        os.makedirs(os.path.join(CIKTI, ad), exist_ok=True)
        for eski in glob.glob(os.path.join(CIKTI, ad, "*")):
            os.remove(eski)
    yigin = np.zeros((nz, ny, nx, 3), np.uint8)  # BT setinin ızgarasında (yan düzlemler için)
    ny_bt = bt().shape[1]
    zs = z_listesi(h)

    def tek(i):
        s = h["kesitler"][i]
        p = Image.open(os.path.join(FOTO, s["ad"])).convert("RGB")
        dy, dx = s["dy_d"] * K, s["dx_d"] * K
        # çıktı pikseli (u, v) -> BT (x0 + u / f, y0 + v / f) -> fotoğraf: sütun = dx + a x, satır = dy + a (ny - 1 - y)
        veri = (a / f, 0, dx + a * x0, 0, -a / f, dy + a * (ny_bt - 1 - y0))
        r = p.transform((W * f, H * f), Image.AFFINE, veri, resample=Image.BILINEAR, fillcolor=(0, 0, 0))
        z = int(round(min(1726.0, max(0.0, zs[i]))))
        b = ndimage.binary_fill_holes(bt()[z, y0:y0 + H, x0:x0 + W] > 724)
        b = ndimage.binary_dilation(b, iterations=6)
        d = arka_plan_sil(r, np.repeat(np.repeat(b, f, 0), f, 1))
        Image.fromarray(d).save(os.path.join(CIKTI, "a", f"{i:04d}.webp"), quality=WEBP_KALITE, method=6)
        k = BT_KUCULT * f
        yigin[i] = d.reshape(ny, k, nx, k, 3).mean((1, 3)).astype(np.uint8)

    with ThreadPoolExecutor(8) as ex:
        list(ex.map(tek, range(nz)))
    # Koronal (sabit satır) ve sagital (sabit sütun): yukarıdan aşağı kesit sırası
    for ad, eksen, n in (("k", 1, ny), ("s", 2, nx)):
        for j in range(n):
            dilim = yigin[:, j, :, :] if eksen == 1 else yigin[:, :, j, :]
            Image.fromarray(np.ascontiguousarray(dilim)).save(os.path.join(CIKTI, ad, f"{j:04d}.webp"), quality=WEBP_KALITE, method=6)
    bayt = {ad: sum(os.path.getsize(x) for x in glob.glob(os.path.join(CIKTI, ad, "*.webp"))) for ad in "aks"}
    bilgi = {"boyut": [nx, ny, nz], "kat": f, "bayt": bayt}
    json.dump(bilgi, open(os.path.join(HAM, "hazir", "foto.json"), "w"))
    print(f"fotoğraflar: {bilgi}, toplam {sum(bayt.values()) / 1e6:.1f} MB")
    # Setin bilgi dosyasına fotoğrafların yeri ve boyu (goruntu-hazirla.py kayda geçirir)
    yol = os.path.join(KOK, "veri-hatti/kurallar/goruntu-setleri/vh-kadin-kesit.json")
    set_bilgi = json.load(open(yol, encoding="utf-8"))
    set_bilgi["foto"] = {"klasor": "vh-kadin-kesit", "bicim": "webp", "bayt": sum(bayt.values())}
    with open(yol, "w", encoding="utf-8") as f:
        f.write(json.dumps(set_bilgi, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    {"uyum": uyum, "duzlestir": duzlestir_yaz, "bt": bt_yaz, "etiket": etiket_yaz, "ts": ts_yaz, "foto": foto_yaz}[sys.argv[1]]()
