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
from functools import lru_cache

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
ARA_Z = 16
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


def exact_zoom(arr, olcek=TABAN, order=1):
    """Ölçek kaymasını önlemek için ndimage.zoom yerine exact affine_transform ile ölçekler."""
    h_out = int(round(arr.shape[0] * olcek))
    w_out = int(round(arr.shape[1] * olcek))
    return ndimage.affine_transform(
        arr.astype(np.float32),
        [1.0 / olcek, 1.0 / olcek],
        offset=0.0,
        output_shape=(h_out, w_out),
        order=order,
    )


@lru_cache(maxsize=256)
def _bt_verisi(z):
    a = bt()[z].astype(np.float32) - 1024
    m_bt = ndimage.binary_fill_holes(ndimage.binary_opening(a > -300, iterations=2))[::-1]
    y_bt = ((a > -190) & (a < -30)).astype(np.float32)[::-1]
    M = exact_zoom(m_bt, TABAN, order=1) > 0.5
    Cy = exact_zoom(y_bt, TABAN, order=1)
    Gct = ndimage.gaussian_gradient_magnitude(exact_zoom(np.clip(a, -300, 500)[::-1], TABAN, order=1), 0.8)
    return M, Cy, Gct


def bt_dilim(z, olcek=TABAN):
    """BT kesiti, fotoğrafın yönünde (dikey çevrilmiş) ve ölçeğinde: (maske, yağ)."""
    if abs(olcek - TABAN) < 1e-9:
        M, Cy, _ = _bt_verisi(z)
        return M, Cy
    a = bt()[z].astype(np.float32) - 1024
    m = ndimage.binary_fill_holes(ndimage.binary_opening(a > -300, iterations=2))[::-1]
    y = ((a > -190) & (a < -30)).astype(np.float32)[::-1]
    return exact_zoom(m, olcek, order=1) > 0.5, exact_zoom(y, olcek, order=1)


def xcorr(A, B):
    H = max(A.shape[0], B.shape[0]) * 2
    W = max(A.shape[1], B.shape[1]) * 2
    c = np.fft.irfft2(np.fft.rfft2(A.astype(np.float32), (H, W)) * np.conj(np.fft.rfft2(B.astype(np.float32), (H, W))), (H, W))
    i = np.unravel_index(np.argmax(c), c.shape)
    return (i[0] if i[0] < H // 2 else i[0] - H), (i[1] if i[1] < W // 2 else i[1] - W)


def yerlestir(B, shape, dy, dx):
    H, W = shape
    if abs(dy - round(dy)) < 1e-6 and abs(dx - round(dx)) < 1e-6:
        dy_i, dx_i = int(round(dy)), int(round(dx))
        out = np.zeros(shape, np.float32)
        h, w = B.shape
        ys = slice(max(0, dy_i), min(H, dy_i + h))
        xs = slice(max(0, dx_i), min(W, dx_i + w))
        if ys.start < ys.stop and xs.start < xs.stop:
            out[ys, xs] = B[ys.start - dy_i:ys.stop - dy_i, xs.start - dx_i:xs.stop - dx_i]
        return out
    return ndimage.affine_transform(B.astype(np.float32), [1.0, 1.0], offset=(-dy, -dx), output_shape=shape, order=1, mode="constant", cval=0.0)


def coklu_skor(F, Y, gp, M, Cy, Gct, dy, dx):
    Mp = yerlestir(M, F.shape, dy, dx) > 0.5
    alan_f = int(F.sum())
    alan_m = int(Mp.sum())
    if alan_f == 0 or alan_m == 0:
        return -2.0, -2.0, 0.0, 0.0
    dice = 2.0 * float(np.logical_and(F, Mp).sum()) / float(alan_f + alan_m)
    m = F | Mp
    ym = Y[m]
    cm = yerlestir(Cy, Y.shape, dy, dx)[m]
    dy_v = ym - ym.mean()
    dc_v = cm - cm.mean()
    denom_f = float(np.sqrt((dy_v * dy_v).sum() * (dc_v * dc_v).sum()))
    rf = float((dy_v * dc_v).sum()) / denom_f if denom_f > 1e-6 else 0.0
    if gp is not None and Gct is not None:
        Gco = yerlestir(Gct, gp.shape, dy, dx)[m]
        gm = gp[m]
        denom_g = float(np.sqrt((gm * gm).sum() * (Gco * Gco).sum()))
        rg = float((gm * Gco).sum()) / denom_g if denom_g > 1e-6 else 0.0
    else:
        rg = 0.0
    skor = 0.50 * dice + 0.25 * max(0.0, rf) + 0.25 * rg
    return skor, rf, dice, rg


def on_hazirla(kayit):
    blok, ad, N = kayit
    p = foto_oku(ad)
    if float(p.max()) < 5.0:
        return None
    F = foto_maske(p)
    if int(F.sum()) < 200:
        return None
    Y = foto_yag(p)
    gp = ndimage.gaussian_gradient_magnitude(p.mean(axis=2) * ndimage.binary_dilation(F, iterations=2), 0.8)
    z0 = Z0 - (N - 1001)
    zc = min(1726, max(0, z0))
    return blok, ad, N, F, Y, gp, z0, zc


def kaba_uyum(kayit):
    h_ = on_hazirla(kayit)
    blok, ad, N = kayit
    if h_ is None:
        return {"N": N, "ad": ad, "blok": blok, "r": -2.0, "dice": 0.0, "skor": -2.0, "dz": 0, "dy": 0.0, "dx": 0.0, "alan": 0}
    _, _, _, F, Y, gp, z0, zc = h_
    M, Cy, g_bt = _bt_verisi(zc)
    dy, dx = xcorr(F, M)
    en = (-2.0, -2.0, 0.0, zc - z0, float(dy), float(dx))
    for ey in range(-2, 3, 2):
        for ex in range(-2, 3, 2):
            sc, rf, dc, _ = coklu_skor(F, Y, gp, M, Cy, g_bt, dy + ey, dx + ex)
            if sc > en[0]:
                en = (sc, rf, dc, zc - z0, float(dy + ey), float(dx + ex))
    return {"N": N, "ad": ad, "blok": blok, "r": round(en[1], 4), "dice": round(en[2], 4), "skor": round(en[0], 4), "dz": en[3], "dy": en[4], "dx": en[5], "alan": int(F.sum())}


def ince_uyum(args):
    kayit, dy_ref, dx_ref, dz_ref = args
    blok, ad, N = kayit
    h_ = on_hazirla(kayit)
    if h_ is None:
        return {"N": N, "ad": ad, "blok": blok, "r": -2.0, "dice": 0.0, "skor": -2.0, "dz": 0, "dy": float(dy_ref), "dx": float(dx_ref), "alan": 0}
    _, _, _, F, Y, gp, z0, zc = h_
    z_bas = min(1726, max(0, int(round(z0 + dz_ref))))
    M0, Cy0, Gct0 = _bt_verisi(z_bas)
    dy_x, dx_x = xcorr(F, M0)
    sc_x, _, _, _ = coklu_skor(F, Y, gp, M0, Cy0, Gct0, dy_x, dx_x)
    sc_r, _, _, _ = coklu_skor(F, Y, gp, M0, Cy0, Gct0, dy_ref, dx_ref)
    if abs(dy_x - dy_ref) <= 22 and abs(dx_x - dx_ref) <= 22 and sc_x > sc_r:
        dy0, dx0 = float(dy_x), float(dx_x)
    else:
        dy0, dx0 = float(dy_ref), float(dx_ref)

    # Kaba -> orta yanal tarama (±10 px, 2 px adım, sonra ±2 px, 1 px adım)
    en_xy = (-2.0, -2.0, 0.0, dy0, dx0)
    for ey in range(-10, 11, 2):
        for ex in range(-10, 11, 2):
            sc, rf, dc, _ = coklu_skor(F, Y, gp, M0, Cy0, Gct0, dy0 + ey, dx0 + ex)
            if sc > en_xy[0]:
                en_xy = (sc, rf, dc, dy0 + ey, dx0 + ex)
    dy1, dx1 = en_xy[3], en_xy[4]
    for ey in range(-2, 3):
        for ex in range(-2, 3):
            sc, rf, dc, _ = coklu_skor(F, Y, gp, M0, Cy0, Gct0, dy1 + ey, dx1 + ex)
            if sc > en_xy[0]:
                en_xy = (sc, rf, dc, dy1 + ey, dx1 + ex)
    dy1, dx1 = en_xy[3], en_xy[4]

    # Z taraması (-ARA_Z .. +ARA_Z, 2 mm adım + +-1 yanal)
    en_z = (-2.0, -2.0, 0.0, int(round(dz_ref)), dy1, dx1)
    for dz in range(-ARA_Z, ARA_Z + 1, 2):
        z = z0 + dz
        if not 0 <= z < 1727:
            continue
        Mz, Cyz, Gctz = _bt_verisi(z)
        for ey, ex in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)):
            sc, rf, dc, _ = coklu_skor(F, Y, gp, Mz, Cyz, Gctz, dy1 + ey, dx1 + ex)
            if sc > en_z[0]:
                en_z = (sc, rf, dc, z - z0, dy1 + ey, dx1 + ex)

    # En iyi Z çevresinde +-1 Z seçimi + alt-piksel koordinat arama (0.5 -> 0.25 px = 1 tam foto px)
    z_en = min(1726, max(0, z0 + en_z[3]))
    en = en_z
    for z in (z_en - 1, z_en, z_en + 1):
        if not 0 <= z < 1727:
            continue
        Mz, Cyz, Gctz = _bt_verisi(z)
        sc, rf, dc, _ = coklu_skor(F, Y, gp, Mz, Cyz, Gctz, en_z[4], en_z[5])
        if sc > en[0]:
            en = (sc, rf, dc, z - z0, en_z[4], en_z[5])
    Mz, Cyz, Gctz = _bt_verisi(min(1726, max(0, z0 + en[3])))
    cy, cx = en[4], en[5]
    for adim in (0.5, 0.25):
        cy0, cx0 = cy, cx
        for ey in (-adim, 0.0, adim):
            for ex in (-adim, 0.0, adim):
                sc, rf, dc, _ = coklu_skor(F, Y, gp, Mz, Cyz, Gctz, cy0 + ey, cx0 + ex)
                if sc > en[0]:
                    en = (sc, rf, dc, en[3], round(float(cy0 + ey), 2), round(float(cx0 + ex), 2))
                    cy, cx = en[4], en[5]
    return {"N": N, "ad": ad, "blok": blok, "r": round(en[1], 4), "dice": round(en[2], 4), "skor": round(en[0], 4), "dz": int(en[3]), "dy": float(en[4]), "dx": float(en[5]), "alan": int(F.sum())}


def uyum():
    L = liste()
    with ThreadPoolExecutor(8) as ex:
        kaba = list(ex.map(kaba_uyum, L))
    # Blok başına güvenilir büyük kesitlerden referans (dy, dx, dz) bul
    blok_ref = {}
    for blok in dict.fromkeys(s["blok"] for s in kaba):
        sub = [s for s in kaba if s["blok"] == blok and s["alan"] > 6000 and s["dice"] > 0.80]
        if not sub:
            sub = [s for s in kaba if s["blok"] == blok and s["alan"] > 1000]
        dy_m = float(np.median([s["dy"] for s in sub]))
        dx_m = float(np.median([s["dx"] for s in sub]))
        blok_ref[blok] = (dy_m, dx_m, 6.0)
    with ThreadPoolExecutor(8) as ex:
        sonuc = list(ex.map(ince_uyum, [(k, *blok_ref[k[0]]) for k in L]))
    json.dump({"K": K, "taban": TABAN, "Z0": Z0, "merkez_duzeltme": True, "kesitler": sonuc}, open(os.path.join(HAM, "hizalama.json"), "w"), indent=0)
    duzlestir_yaz()


Z_BLOK = {"head": 8.0, "thorax": 6.0, "abdomen": 5.0, "pelvis": 4.0, "thighs": 6.0, "legs": 8.0}


def duzlestir_yaz():
    """Aykırıları eleyip eksik kesitleri doğrusal ara değerleyerek düzleştirir."""
    h = hizalama()
    sonuc = h["kesitler"]
    z_oto = "--z-oto" in sys.argv
    for blok in dict.fromkeys(s["blok"] for s in sonuc):
        idx = [j for j, s in enumerate(sonuc) if s["blok"] == blok]
        guv_z = [sonuc[j]["dz"] for j in idx if sonuc[j].get("dice", 0) >= 0.88 and sonuc[j]["alan"] > 5000 and abs(sonuc[j]["dz"]) < ARA_Z]
        dz_oto = float(np.median(guv_z)) if guv_z else 0.0
        dz = dz_oto if (z_oto or blok not in Z_BLOK) else Z_BLOK[blok]
        for j in idx:
            sonuc[j]["dz_d"] = dz

        # Yalnız geçerli ve blok içi ani sıçrama göstermeyen kesitleri al
        aday = [j for j in idx if sonuc[j]["alan"] >= 1500 and sonuc[j].get("dice", 0) >= 0.78]
        if not aday:
            aday = [j for j in idx if sonuc[j]["alan"] > 0]
        for alan in ("dy", "dx"):
            med_b = float(np.median([sonuc[j][alan] for j in aday]))
            gecerli = [k for k, j in enumerate(idx) if j in aday and abs(sonuc[j][alan] - med_b) <= 18.0]
            if not gecerli:
                gecerli = [k for k, j in enumerate(idx) if sonuc[j]["alan"] > 0]
            ham_d = np.array([sonuc[idx[k]][alan] for k in gecerli], dtype=np.float64)
            # Aykırı tekil sıçramaları 7'li ortanca ile temizle
            loc_med = ndimage.median_filter(ham_d, size=min(7, len(ham_d) | 1), mode="nearest")
            temiz_mask = np.abs(ham_d - loc_med) <= 6.0
            if temiz_mask.sum() >= 3:
                gk = np.array(gecerli)[temiz_mask]
                gv = ham_d[temiz_mask]
            else:
                gk = np.array(gecerli)
                gv = loc_med
            tum = np.interp(np.arange(len(idx)), gk, gv)
            # Yumuşak hareketli pencere: alt piksel akıcılığı
            d = ndimage.gaussian_filter1d(ndimage.median_filter(tum, size=min(5, len(tum) | 1), mode="nearest"), sigma=1.2, mode="nearest")
            for j, v in zip(idx, d):
                sonuc[j][alan + "_d"] = round(float(v), 2)
        print(f"{blok}: {len(idx)} kesit, z düzeltmesi {dz:+.1f} mm ({len(guv_z)} güvenilir kesitten)")
    json.dump(h, open(os.path.join(HAM, "hizalama.json"), "w"), indent=0)
    r = np.array([s["r"] for s in sonuc if s["alan"] > 0])
    d_all = np.array([s.get("dice", 0) for s in sonuc if s["alan"] > 0])
    print(f"{len(sonuc)} kesit; geçerli {len(r)} kesitte Dice ortanca {np.median(d_all):.4f}, yağ r ortanca {np.median(r):.3f}")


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
    from bisect import bisect_right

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
    k = BT_KUCULT * f

    def kesit_hazirla(idx):
        s = h["kesitler"][idx]
        p = Image.open(os.path.join(FOTO, s["ad"])).convert("RGB")
        # reduce(K) merkez düzeltmesi +(K-1)/2 ve Image.AFFINE yarım piksel merkez düzeltmesi (0.00 px sapma)
        ofset = (K - 1) / 2.0 if h.get("merkez_duzeltme") else 0.0
        dy = s["dy_d"] * K + ofset
        dx = s["dx_d"] * K + ofset
        if h.get("merkez_duzeltme"):
            veri = (a / f, 0, dx + a * (x0 - 0.5) + 0.5, 0, -a / f, dy + a * (ny_bt - 1 - y0) + 0.5 * a + 0.5)
        else:
            veri = (a / f, 0, dx + a * x0, 0, -a / f, dy + a * (ny_bt - 1 - y0))
        r = p.transform((W * f, H * f), Image.AFFINE, veri, resample=Image.BILINEAR, fillcolor=(0, 0, 0))
        z = int(round(min(1726.0, max(0.0, zs[idx]))))
        b = ndimage.binary_fill_holes(bt()[z, y0:y0 + H, x0:x0 + W] > 724)
        b = ndimage.binary_dilation(b, iterations=6)
        return arka_plan_sil(r, np.repeat(np.repeat(b, f, 0), f, 1))

    bos_kume = {i for i, s in enumerate(h["kesitler"]) if s.get("alan", 0) == 0 or s.get("r", 0) <= -1.5}
    gecerli_ilk = [i for i in range(nz) if i not in bos_kume]
    doluluk = [0.0] * nz

    def tek(i):
        d = kesit_hazirla(i)
        z = int(round(min(1726.0, max(0.0, zs[i]))))
        b_s = np.repeat(np.repeat(bt()[z, y0:y0 + H, x0:x0 + W] > 724, f, 0), f, 1)
        doluluk[i] = 1.0 if b_s.sum() < 200 else float((d[b_s].max(axis=1) > 12).mean())
        Image.fromarray(d).save(os.path.join(CIKTI, "a", f"{i:04d}.webp"), quality=WEBP_KALITE, method=6)
        yigin[i] = d.reshape(ny, k, nx, k, 3).mean((1, 3)).astype(np.uint8)

    with ThreadPoolExecutor(8) as ex:
        list(ex.map(tek, gecerli_ilk))

    # Kısmen testere izli / buzlu kesitleri (gövde içi doluluk < %72) de ara değerle
    for i in gecerli_ilk:
        if 10 <= i < nz - 15 and doluluk[i] < 0.72:
            bos_kume.add(i)
    gecerli = [i for i in range(nz) if i not in bos_kume]

    # Testere boşluğu / eksik kesitler komşu geçerli kesitlerden doğrusal ara değerlenir (koronal/sagital siyah şeritleri önler)
    ara_onbellek = {}
    for i in sorted(bos_kume):
        pos = bisect_right(gecerli, i)
        i0 = gecerli[max(0, pos - 1)]
        i1 = gecerli[min(len(gecerli) - 1, pos)]
        for u in (i0, i1):
            if u not in ara_onbellek:
                ara_onbellek[u] = kesit_hazirla(u).astype(np.float32)
        w = 0.0 if i1 == i0 else (i - i0) / (i1 - i0)
        d = np.rint((1.0 - w) * ara_onbellek[i0] + w * ara_onbellek[i1]).astype(np.uint8)
        z = int(round(min(1726.0, max(0.0, zs[i]))))
        b = ndimage.binary_fill_holes(bt()[z, y0:y0 + H, x0:x0 + W] > 724)
        b = ndimage.binary_dilation(b, iterations=6)
        b_f = np.repeat(np.repeat(b, f, 0), f, 1)
        d[~b_f] = 0
        Image.fromarray(d).save(os.path.join(CIKTI, "a", f"{i:04d}.webp"), quality=WEBP_KALITE, method=6)
        yigin[i] = d.reshape(ny, k, nx, k, 3).mean((1, 3)).astype(np.uint8)
    print(f"eksik kesit ara değerleme: {len(bos_kume)} kesit dolduruldu {sorted(bos_kume)}")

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
