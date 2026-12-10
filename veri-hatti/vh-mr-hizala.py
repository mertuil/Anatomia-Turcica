"""
Visible Human kadın: NLM'nin 1993 tarihli 1,5 T MR'ını (GE Signa; baş aksiyel, gövde ve bacaklar
koronal; T1 ve T2) gerçek kesit setinin BT'sine oturtmayı dener (KARARLAR.md, 326).

  python3 -I veri-hatti/vh-mr-hizala.py oku     # ham/vh-kadin/mr/{z,bas} -> seriler.json, seri başına .npy
  python3 -I veri-hatti/vh-mr-hizala.py hizala  # istasyon başına katı dönüşüm (karşılıklı bilgi) -> mr-hiza.json
  python3 -I veri-hatti/vh-mr-hizala.py yaz     # BT setinin ızgarasında T1 ve T2 -> ham/vh-kadin/hazir-mr/{t1,t2}.npy
  python3 -I veri-hatti/vh-mr-hizala.py bak     # denetim: MR üstüne BT kemik ve deri kenarları -> ham/vh-kadin/mr/bak-*.png

Yöntem: dört koronal T1 istasyonu (boyun, göğüs, pelvis, bacak) aynı masa koordinatındadır; önce birlikte
tek bir katı dönüşümle BT'ye oturtulur, sonra her istasyon ayrı inceltilir. Bacak istasyonu ve uyluklar her
yan için ayrı dönüşüm alır. Baş aksiyel çekimi ayrı masa işaretiyle çekilmiştir (248,4 mm). Ayak çekimi
oturmadı, kullanılmaz. T2 aynı istasyonun T1 dönüşümünü kullanır. Benzerlik ölçüsü karşılıklı bilgidir.

Girdi: ham/vh-kadin/mr/z/*.Z (NLM radiological/mri; 7900 baytlık başlık, ardından 256 x 256 büyük
sonlu 16 bit) ve ham/vh-kadin/mr/bas/*.txt (radiological/mriHeaders; köşe koordinatları).
"""
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np
from scipy import ndimage, optimize

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MR = os.path.join(KOK, "ham/vh-kadin/mr")
HAZIR = os.path.join(KOK, "ham/vh-kadin/hazir")

ALANLAR = {
    "seri": r"Series number for this image",
    "aciklama": r"Series Description",
    "konum": r"Image location",
    "piksel": r"Image pixel size - X",
    "kalinlik": r"Slice Thickness \(mm\)",
}
KOSELER = ["Top Left Hand Corner", "Top Right Hand Corner", "Bottom Right Hand Corner"]


def baslik(yol):
    t = open(yol, "rb").read().replace(b"\0", b"").decode("latin1")
    d = {}
    for ad, desen in ALANLAR.items():
        m = re.search(desen + r"\.*: *(.*)", t)
        d[ad] = m.group(1).strip()
    for k in KOSELER:
        d[k] = [float(re.search(rf"{c} Coord of {k}\.*: *(.*)", t).group(1)) for c in "RAS"]
    d["seri"] = int(d["seri"].split()[0])
    d["konum"] = float(d["konum"])
    return d


def oku():
    seriler = {}
    for yol in sorted(glob.glob(os.path.join(MR, "bas", "m_vf*.txt"))):
        ad = os.path.basename(yol)[:-4]  # m_vf1014.t1
        d = baslik(yol)
        seriler.setdefault(f"{d['seri']}.{ad.split('.')[1]}", []).append((ad, d))
    ozet = {}
    for anahtar, liste in sorted(seriler.items()):
        liste.sort(key=lambda x: x[1]["konum"])
        dilimler = []
        for ad, d in liste:
            b = subprocess.run(["gzip", "-dc", os.path.join(MR, "z", ad + ".Z")], capture_output=True, check=True).stdout
            dilimler.append(np.frombuffer(b[7900:7900 + 256 * 256 * 2], ">u2").reshape(256, 256))
        v = np.stack(dilimler).astype(np.float32)
        np.save(os.path.join(MR, f"seri-{anahtar}.npy"), v)
        koseler = [[d[k] for k in KOSELER] for _, d in liste]
        ozet[anahtar] = {"aciklama": liste[0][1]["aciklama"], "dosyalar": [a for a, _ in liste], "koseler": koseler,
                         "kalinlik": float(liste[0][1]["kalinlik"])}
        tl, tr, br = np.array(koseler[0])
        print(anahtar, ozet[anahtar]["aciklama"], len(liste), "satır yönü", np.round((br - tr) / np.linalg.norm(br - tr), 2),
              "sütun yönü", np.round((tr - tl) / np.linalg.norm(tr - tl), 2), "S", min(min(k[0][2], k[2][2]) for k in koseler), max(max(k[0][2], k[2][2]) for k in koseler))
    json.dump(ozet, open(os.path.join(MR, "seriler.json"), "w"))




# ---------------------------------------------------------------------------------------------
# Hizalama: BT setinin sayfa koordinatları p (mm; x hastanın soluna, y arkaya, z aşağıya) ile MR'ın
# tarayıcı koordinatları q (RAS, mm) arasında p = F (Rot q) + t, F = diag(-1, -1, -1).
# ---------------------------------------------------------------------------------------------

def bt_seti():
    import gzip
    import struct
    b = gzip.open(os.path.join(HAZIR, "ct.nii.gz")).read()
    nx, ny, nz = struct.unpack("<8h", b[40:56])[1:4]
    adim = struct.unpack("<8f", b[76:108])[1:4]
    v = np.frombuffer(b[352:], "<i2").reshape(nz, ny, nx)[::-1, ::-1, ::-1].astype(np.float32)
    return v, np.array(adim, dtype=np.float64)  # v[z, y, x]


def seri_afin(s):
    """MR dizini (k dilim, j satır, i sütun) -> RAS. Dilimler paraleldir; dilim yönü ilk ve son dilimden."""
    k = np.array(s["koseler"], dtype=np.float64)  # (n, 3 köşe, RAS)
    tl, tr, br = k[0]
    sutun = (tr - tl) / 256.0
    satir = (br - tr) / 256.0
    n = len(k)
    dilim = (k[-1][0] - k[0][0]) / max(1, n - 1)
    # piksel merkezi: köşe + yarım piksel
    O = tl + 0.5 * sutun + 0.5 * satir
    A = np.stack([dilim, satir, sutun], axis=1)  # RAS = O + A [k, j, i]
    return O, A


def rot(a, b, c):
    ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c)
    Rx = np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]])
    Ry = np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]])
    Rz = np.array([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx


F = np.diag([-1.0, -1.0, -1.0])


def mr_ornekle(mr, O, A, prm, P, merkez):
    """Sayfa noktalarında (P, n x 3 mm; sıra x, y, z) MR değeri. prm: üç açı (derece), üç kayma (mm).
    Dönme MR istasyonunun merkezi çevresindedir."""
    R = rot(*np.radians(prm[:3]))
    t = np.asarray(prm[3:], dtype=np.float64)
    # p = F (R (q - merkez) + merkez) + t  =>  q = R^T (F p - F t - merkez) + merkez
    q = (R.T @ ((P - t) @ F.T - merkez).T).T + merkez
    idx = np.linalg.solve(A, (q - O).T)  # (3, n): k, j, i
    return ndimage.map_coordinates(mr, idx, order=1, mode="constant", cval=-1.0), idx


def karsilikli_bilgi(a, b, kutu=32):
    h, _, _ = np.histogram2d(a, b, bins=kutu)
    p = h / h.sum()
    px = p.sum(1, keepdims=True)
    py = p.sum(0, keepdims=True)
    nz = p > 0
    return float((p[nz] * np.log(p[nz] / (px @ py)[nz])).sum())


def ornek_noktalar(govde, adim, adimla=2):
    zz, yy, xx = np.nonzero(govde[:, ::adimla, ::adimla])
    yy *= adimla
    xx *= adimla
    return np.stack([xx * adim[0], yy * adim[1], zz * adim[2]], 1), (zz, yy, xx)


def seri_yukle(S, a):
    mr = np.load(os.path.join(MR, f"seri-{a}.npy"))
    return mr / np.percentile(mr, 99.5), *seri_afin(S[a])


def mi_amac(mr, O, A, merkez, P, C):
    def f(p, sec):
        v, _ = mr_ornekle(mr, O, A, p, P[sec], merkez)
        ok = v >= 0
        if ok.sum() < 2000:
            return 0.0
        return -karsilikli_bilgi(C[sec][ok], np.clip(v[ok], 0, 1.2), 32) * min(1, ok.mean() / 0.5)
    return f


def kapsanan(mr, O, A, p, P, merkez, rng, n):
    v, _ = mr_ornekle(mr, O, A, p, P, merkez)
    i = np.nonzero(v >= 0)[0]
    return rng.choice(i, min(len(i), n), replace=False) if len(i) else i


ORTAK = ["7.t1", "9.t1", "12.t1", "15.t1"]
# istasyon, masa işaretine göre S kayması, z tarama yarıçapı (mm)
ISTASYONLAR = [("7.t1", 0, 40), ("9.t1", 0, 40), ("12.t1", 0, 40), ("15.t1", 0, 60), ("3.t1", -248.4, 80)]
# her yan için ayrı dönüşüm: istasyon, BT z alt sınırı (kesit indisi; uyluklar)
YANLAR = [("15.t1", 0), ("12.t1", 700)]
T2 = {"3.t1": "2.t2", "7.t1": "6.t2", "9.t1": "10.t2", "12.t1": "13.t2", "15.t1": "16.t2"}


def hizala():
    S = json.load(open(os.path.join(MR, "seriler.json")))
    ct, adim = bt_seti()
    nz, ny, nx = ct.shape
    govde = ndimage.binary_dilation(ct > -500, iterations=3)
    P, (zz, yy, xx) = ornek_noktalar(govde, adim)
    C = np.clip(ct[zz, yy, xx], -1000, 1500)
    rng = np.random.default_rng(0)
    # 1. ortak çerçeve
    veri = [seri_yukle(S, a) for a in ORTAK]
    mr, O, A = veri[0]
    k, j, i = np.nonzero(mr > 0.15)
    q = O + np.stack([k, j, i], 1) @ A.T
    ilk = np.nonzero(govde.any((1, 2)))[0][0]
    x0 = np.array([0, 0, 0, nx * adim[0] / 2 + q[:, 0].mean(), ny * adim[1] / 2 + q[:, 1].mean(), ilk * adim[2] + q[:, 2].max()])
    secler = [rng.choice(len(P), 60000, replace=False) for _ in veri]
    sifir = np.zeros(3)

    def ortak_f(p):
        return sum(mi_amac(m, o, a_, sifir, P, C)(p, s) for (m, o, a_), s in zip(veri, secler))
    en = min(((ortak_f(p), tuple(p)) for p in (x0 + np.array([0, 0, 0, 0, dy, dz]) for dz in range(-120, 121, 10) for dy in (-30, 0, 30))))
    ortak = optimize.minimize(ortak_f, np.array(en[1]), method="Powell", options={"xtol": 0.5, "ftol": 1e-4, "maxfev": 800}).x
    print("ortak", np.round(ortak, 1), flush=True)
    # 2. istasyonlar
    sonuc = {"ortak": ortak.tolist()}
    for a, dz0, ara in ISTASYONLAR:
        mr, O, A = seri_yukle(S, a)
        tl = np.array(S[a]["koseler"][0][0])
        br = np.array(S[a]["koseler"][-1][2])
        merkez = (tl + br) / 2
        f = mi_amac(mr, O, A, merkez, P, C)
        p0 = ortak.copy()
        p0[5] += dz0
        en = None
        for dz in np.arange(-ara, ara + 1, 8):
            p = p0.copy()
            p[5] += dz
            sec = kapsanan(mr, O, A, p, P, merkez, rng, 80000)
            if len(sec) < 3000:
                continue
            d = f(p, sec)
            if en is None or d < en[0]:
                en = (d, p)
        x = en[1]
        for _ in range(2):
            sec = kapsanan(mr, O, A, x, P, merkez, rng, 80000)
            x = optimize.minimize(f, x, args=(sec,), method="Powell", options={"xtol": 0.25, "ftol": 1e-5, "maxfev": 1500}).x
        sonuc[a] = {"prm": x.tolist(), "merkez": merkez.tolist(), "mi": -f(x, sec)}
        print(a, S[a]["aciklama"], "MI", round(sonuc[a]["mi"], 3), flush=True)
    # 3. yanlar
    for a, zmin in YANLAR:
        mr, O, A = seri_yukle(S, a)
        merkez = np.array(sonuc[a]["merkez"])
        for yan, (xa, xb) in {"sag": (0, nx // 2), "sol": (nx // 2, nx)}.items():
            g = govde.copy()
            g[:zmin] = False
            g[:, :, :xa] = False
            g[:, :, xb:] = False
            Py, (z2, y2, x2) = ornek_noktalar(g, adim)
            f = mi_amac(mr, O, A, merkez, Py, np.clip(ct[z2, y2, x2], -1000, 1500))
            p0 = np.array(sonuc[a]["prm"])
            sec = kapsanan(mr, O, A, p0, Py, merkez, rng, 60000)
            x = optimize.minimize(f, p0, args=(sec,), method="Powell", options={"xtol": 0.2, "ftol": 1e-5, "maxfev": 2000}).x
            sonuc[f"{a}-{yan}"] = {"prm": x.tolist(), "merkez": merkez.tolist(), "mi": -f(x, sec), "x": [xa, xb], "zmin": zmin}
            print(a, yan, "MI", round(-f(p0, sec), 3), "->", round(sonuc[f"{a}-{yan}"]["mi"], 3), flush=True)
    json.dump(sonuc, open(os.path.join(MR, "mr-hiza.json"), "w"), indent=1)


KOL_KEMIKLERI = ("humerus", "radius", "ulna", "capitate", "hamate", "lunate", "metacarpal", "phalanges_hand", "pisiform",
                 "scaphoid", "trapezium", "trapezoid", "triquetrum")
GOVDE_KEMIKLERI = ("rib", "vertebra", "sternum", "scapula", "clavicula", "hip", "sacrum", "femur", "skull", "mandible")


def etiket_oku(ad):
    import gzip
    b = gzip.open(os.path.join(HAZIR, "segmentations", ad)).read()
    import struct
    nx, ny, nz = struct.unpack("<8h", b[40:56])[1:4]
    return np.frombuffer(b[352:], "u1").reshape(nz, ny, nx)[::-1, ::-1, ::-1] > 0


def kol_maskesi(adim):
    """Her yan için: bedenin, kol kemiklerine gövde kemiklerinden daha yakın olan ve kol kemiğine 40 mm'den
    yakın kısmı. Sonuç: 0 yok, 1 sağ kol, 2 sol kol (sayfanın ızgarasında)."""
    ct, _ = bt_seti()
    govde = ct > -500
    adlar = os.listdir(os.path.join(HAZIR, "segmentations"))
    kol = {"right": np.zeros(ct.shape, bool), "left": np.zeros(ct.shape, bool)}
    gov = np.zeros(ct.shape, bool)
    for ad in adlar:
        if ad.startswith(KOL_KEMIKLERI):
            kol["left" if "_left" in ad else "right"] |= etiket_oku(ad)
        elif ad.startswith(GOVDE_KEMIKLERI):
            gov |= etiket_oku(ad)
    k = 2
    d_gov = ndimage.distance_transform_edt(~gov[::k, ::k, ::k], sampling=adim[::-1] * k)
    sonuc = np.zeros(ct.shape, np.uint8)
    for deger, yan in ((1, "right"), (2, "left")):
        d = ndimage.distance_transform_edt(~kol[yan][::k, ::k, ::k], sampling=adim[::-1] * k)
        m = (d < 40) & (d < d_gov)
        m = np.repeat(np.repeat(np.repeat(m, k, 0), k, 1), k, 2)[:ct.shape[0], :ct.shape[1], :ct.shape[2]]
        sonuc[m & govde] = deger
    return sonuc


def kollar():
    """Kollar gövdeden ayrı durur: her istasyonda her kol için ayrı katı dönüşüm."""
    S = json.load(open(os.path.join(MR, "seriler.json")))
    H = json.load(open(os.path.join(MR, "mr-hiza.json")))
    ct, adim = bt_seti()
    km = kol_maskesi(adim)
    np.save(os.path.join(MR, "kol-maskesi.npy"), km)
    rng = np.random.default_rng(3)
    for a in ("7.t1", "9.t1", "12.t1"):
        mr, O, A = seri_yukle(S, a)
        merkez = np.array(H[a]["merkez"])
        for deger, yan in ((1, "sag"), (2, "sol")):
            Pk, (z2, y2, x2) = ornek_noktalar(ndimage.binary_dilation(km == deger, iterations=2), adim, 1)
            f = mi_amac(mr, O, A, merkez, Pk, np.clip(ct[z2, y2, x2], -1000, 1500))
            p0 = np.array(H[a]["prm"])
            sec = kapsanan(mr, O, A, p0, Pk, merkez, rng, 60000)
            if len(sec) < 5000:
                print(a, yan, "kol yok", len(sec))
                continue
            x = optimize.minimize(f, p0, args=(sec,), method="Powell", options={"xtol": 0.2, "ftol": 1e-5, "maxfev": 2000}).x
            sec = kapsanan(mr, O, A, x, Pk, merkez, rng, 60000)
            once, sonra = -f(p0, sec), -f(x, sec)
            print(a, yan, "kol MI", round(once, 3), "->", round(sonra, 3), "fark", np.round(x - p0, 1), flush=True)
            H[f"{a}-kol-{yan}"] = {"prm": x.tolist(), "merkez": merkez.tolist(), "mi": sonra, "kol": deger}
    json.dump(H, open(os.path.join(MR, "mr-hiza.json"), "w"), indent=1)


def kenar_uzakligi(idx, n, A):
    """MR dizinindeki noktanın hacmin kenarına en yakın uzaklığı (mm)."""
    ad = np.linalg.norm(A, axis=0)
    d = [np.minimum(idx[e], n[e] - 1 - idx[e]) * ad[e] for e in range(3)]
    return np.minimum(np.minimum(d[0], d[1]), d[2])


def yaz():
    """Her BT vokseli için onu kapsayan istasyonlardan kenara en uzak olanı seçilir (baş aksiyel çekimi önce gelir)."""
    S = json.load(open(os.path.join(MR, "seriler.json")))
    H = json.load(open(os.path.join(MR, "mr-hiza.json")))
    ct, adim = bt_seti()
    nz, ny, nx = ct.shape
    del ct
    cikis = os.path.join(KOK, "ham/vh-kadin/hazir-mr")
    os.makedirs(cikis, exist_ok=True)
    # dönüşüm adları: yan dönüşümleri temel istasyonun yerini alır
    parcalar = []
    for a, _, _ in ISTASYONLAR:
        yanli = [(b, zmin) for b, zmin in YANLAR if b == a]
        if yanli:
            zmin = yanli[0][1]
            if zmin > 0:
                parcalar.append((a, a, None, (0, zmin)))
            parcalar.append((a, f"{a}-sag", (0, nx // 2), (zmin, nz)))
            parcalar.append((a, f"{a}-sol", (nx // 2, nx), (zmin, nz)))
        else:
            parcalar.append((a, a, None, (0, nz)))
    # kol dönüşümleri, kol maskesinin içinde öbürlerinin önüne geçer
    km_yol = os.path.join(MR, "kol-maskesi.npy")
    km = np.load(km_yol) if os.path.exists(km_yol) else None
    kol_parcalari = [(ad.split("-")[0], ad, H[ad]["kol"]) for ad in H if "-kol-" in ad] if km is not None else []
    for kip in ("t1", "t2"):
        hacim = np.zeros((nz, ny, nx), np.uint8)
        istasyon = np.zeros((nz, ny, nx), np.uint8)
        for z0 in range(0, nz, 48):
            z1 = min(nz, z0 + 48)
            zz, yy, xx = np.mgrid[z0:z1, 0:ny, 0:nx]
            Pd = np.stack([xx.ravel() * adim[0], yy.ravel() * adim[1], zz.ravel() * adim[2]], 1)
            en_d = np.full(len(Pd), -1.0)
            deger = np.zeros(len(Pd))
            sec_ist = np.zeros(len(Pd), np.uint8)
            for n_, (a, ad, xs, zs) in enumerate(parcalar):
                seri = a if kip == "t1" else T2[a]
                mr = np.load(os.path.join(MR, f"seri-{seri}.npy"))
                ust = np.percentile(mr, 99.5)
                O, A = seri_afin(S[seri])
                v, idx = mr_ornekle(mr, O, A, H[ad]["prm"], Pd, np.array(H[ad]["merkez"]))
                d = kenar_uzakligi(idx, mr.shape, A) + (1000 if a == "3.t1" else 0)
                ok = v >= 0
                if xs:
                    ok &= (xx.ravel() >= xs[0]) & (xx.ravel() < xs[1])
                ok &= (zz.ravel() >= zs[0]) & (zz.ravel() < zs[1])
                al = ok & (d > en_d)
                en_d[al] = d[al]
                deger[al] = v[al] / ust
                sec_ist[al] = n_ + 1
            if kol_parcalari:
                kmd = km[z0:z1].ravel()
                kol_d = np.full(len(Pd), -1.0)
                for n_, (a, ad, kd) in enumerate(kol_parcalari):
                    seri = a if kip == "t1" else T2[a]
                    mr = np.load(os.path.join(MR, f"seri-{seri}.npy"))
                    O, A = seri_afin(S[seri])
                    v, idx = mr_ornekle(mr, O, A, H[ad]["prm"], Pd, np.array(H[ad]["merkez"]))
                    d = kenar_uzakligi(idx, mr.shape, A)
                    al = (v >= 0) & (kmd == kd) & (d > kol_d)
                    kol_d[al] = d[al]
                    deger[al] = v[al] / np.percentile(mr, 99.5)
                    sec_ist[al] = 100 + n_
            hacim[z0:z1] = np.clip(deger * 255, 0, 255).reshape(z1 - z0, ny, nx).astype(np.uint8)
            istasyon[z0:z1] = sec_ist.reshape(z1 - z0, ny, nx)
        np.save(os.path.join(cikis, f"{kip}.npy"), hacim)
        np.save(os.path.join(cikis, "istasyon.npy"), istasyon)
        print(kip, "kaplanan oran", round(float((istasyon > 0).mean()), 3), flush=True)


def bak():
    from PIL import Image
    ct, adim = bt_seti()
    nz, ny, nx = ct.shape
    for kip in ("t1", "t2"):
        mr = np.load(os.path.join(KOK, f"ham/vh-kadin/hazir-mr/{kip}.npy"))

        def resim(c, m):
            g = m.astype(np.float32)
            rgb = np.stack([g, g, g], -1)
            kemik = c > 250
            rgb[kemik ^ ndimage.binary_erosion(kemik)] = [255, 60, 60]
            deri = c > -500
            rgb[deri ^ ndimage.binary_erosion(deri)] = [255, 200, 0]
            return rgb.astype(np.uint8)
        ims = [resim(ct[:, y, :], mr[:, y, :]) for y in (ny // 2 - 20, ny // 2)] + [resim(ct[:, :, nx // 2 - 35], mr[:, :, nx // 2 - 35])]
        W = sum(i.shape[1] for i in ims)
        T = Image.new("RGB", (W, nz))
        o = 0
        for i in ims:
            T.paste(Image.fromarray(i), (o, 0))
            o += i.shape[1]
        T.resize((W, int(nz * adim[2] / adim[0]))).save(os.path.join(MR, f"bak-{kip}.png"))


if __name__ == "__main__":
    {"oku": oku, "hizala": hizala, "kollar": kollar, "yaz": yaz, "bak": bak}[sys.argv[1]]()
