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


def kapsanan(mr, O, A, p, P, merkez, rng, n):
    v, _ = mr_ornekle(mr, O, A, p, P, merkez)
    i = np.nonzero(v >= 0)[0]
    return rng.choice(i, min(len(i), n), replace=False) if len(i) else i


ORTAK = ["7.t1", "9.t1", "12.t1", "15.t1"]
# istasyon, masa işaretine göre S kayması, z tarama yarıçapı (mm)
ISTASYONLAR = [("7.t1", 0, 40), ("9.t1", 0, 40), ("12.t1", 0, 40), ("15.t1", 0, 60), ("3.t1", -248.4, 80)]
# her yan için ayrı dönüşüm: istasyon, BT z alt sınırı, örnekleme adımı, açı/z/xy sınırları
YANLAR = [
    ("15.t1", 0, 2, 6.0, 14.0, None),
    ("12.t1", 700, 2, 6.0, 14.0, None),
    ("18.t1", 1060, 1, 5.0, 10.0, 8.0),
]
T2 = {"3.t1": "2.t2", "7.t1": "6.t2", "9.t1": "10.t2", "12.t1": "13.t2", "15.t1": "16.t2", "18.t1": "19.t2"}


def ct_harita(ct_val):
    """BT HU değerlerini [0, 1] aralığına yumuşak doku ağırlıklı eşler (MI çözünürlüğü için)."""
    return np.interp(ct_val, [-1000.0, -400.0, -200.0, 150.0, 1500.0], [0.0, 0.15, 0.25, 0.80, 1.0]).astype(np.float32)


def _norm_mr(mr):
    """Arka plan gürültü tabanını sıfıra yakınlaştırıp foreground 99.3 persentile böler."""
    nz = mr[mr > 0]
    if len(nz) == 0:
        return mr
    alt = float(np.percentile(nz, 3))
    ust = float(np.percentile(nz, 99.3))
    return np.clip((mr - alt) / max(1e-3, ust - alt), 0.0, 1.2)


def cevir_merkez(prm, eski_m, yeni_m):
    """Aynı katı dönüşümün dönme merkezini eski_m'den yeni_m'ye taşır (t güncellenir)."""
    R = rot(*np.radians(prm[:3]))
    t = np.asarray(prm[3:], dtype=np.float64)
    d = np.asarray(yeni_m, dtype=np.float64) - np.asarray(eski_m, dtype=np.float64)
    t_yeni = t + F @ (R @ d - d)
    return np.concatenate([prm[:3], t_yeni])


def bolge_merkezi_mr(g, adim, prm, merkez, O, A):
    """CT alt bölgesinin ağırlık merkezini mevcut dönüşümle MR RAS uzayına (mm) taşır."""
    zz, yy, xx = np.nonzero(g)
    if len(zz) == 0:
        return np.asarray(merkez, dtype=np.float64)
    p_c = np.array([xx.mean() * adim[0], yy.mean() * adim[1], zz.mean() * adim[2]], dtype=np.float64)
    R = rot(*np.radians(prm[:3]))
    t = np.asarray(prm[3:], dtype=np.float64)
    m = np.asarray(merkez, dtype=np.float64)
    return R.T @ (F @ (p_c - t) - m) + m


def seri_yukle(S, a):
    mr = np.load(os.path.join(MR, f"seri-{a}.npy"))
    return _norm_mr(mr), *seri_afin(S[a])


def mi_amac(mr, O, A, merkez, P, C, ref=None, aci_sinir=9.0, z_sinir=20.0, xy_sinir=None):
    def f(p, sec):
        v, _ = mr_ornekle(mr, O, A, p, P[sec], merkez)
        ok = v >= 0
        if ok.sum() < 2000:
            return 0.0
        ceza = 0.0
        if ref is not None:
            dr = np.abs(np.asarray(p[:3]) - np.asarray(ref[:3])) - aci_sinir
            dz = abs(float(p[5]) - float(ref[5])) - z_sinir
            ceza = 0.004 * float(np.square(np.maximum(0.0, dr)).sum()) + 0.0008 * float(max(0.0, dz) ** 2)
            if xy_sinir is not None:
                dxy = np.abs(np.asarray(p[3:5]) - np.asarray(ref[3:5])) - xy_sinir
                ceza += 0.0012 * float(np.square(np.maximum(0.0, dxy)).sum())
        return -karsilikli_bilgi(C[sec][ok], np.clip(v[ok], 0, 1.2), 32) * min(1, ok.mean() / 0.5) + ceza
    return f


def _ayri_t2_iyilestir(S, sonuc, anahtar, t1_anahtar, t2_seri, P_sub, C_sub, rng, n_ornek=70000, t1_seri=None):
    """T1 ile birebir aynı köşe geometrisine sahip eşli T2 serilerinde T1 dönüşümünü korur;
    ayrı çekilmiş T2 serilerinde sıkı düzenli MI ince ayarı uygular."""
    mr2, O2, A2 = seri_yukle(S, t2_seri)
    p0 = np.array(sonuc[t1_anahtar]["prm"], dtype=np.float64)
    m0 = np.array(sonuc[t1_anahtar]["merkez"], dtype=np.float64)
    extra = {k: sonuc[t1_anahtar][k] for k in ("x", "zmin", "kol") if k in sonuc[t1_anahtar]}
    es_geometri = False
    if t1_seri and t1_seri in S and t2_seri in S:
        k1 = np.array(S[t1_seri]["koseler"], dtype=np.float64)
        k2 = np.array(S[t2_seri]["koseler"], dtype=np.float64)
        es_geometri = k1.shape == k2.shape and np.allclose(k1, k2, atol=1e-2)
    f2_ham = mi_amac(mr2, O2, A2, m0, P_sub, C_sub)
    sec = kapsanan(mr2, O2, A2, p0, P_sub, m0, rng, n_ornek)
    if len(sec) < 2500:
        sonuc[anahtar] = {**sonuc[t1_anahtar], "mi": 0.0}
        return
    once_ham = -f2_ham(p0, sec)
    if es_geometri:
        sonuc[anahtar] = {"prm": p0.tolist(), "merkez": m0.tolist(), "mi": float(once_ham), **extra}
        print(f"  T2 {anahtar:14s} eşli geometri (T1 kilidi) MI {once_ham:.3f}", flush=True)
        return
    f2 = mi_amac(mr2, O2, A2, m0, P_sub, C_sub, ref=p0, aci_sinir=2.0, z_sinir=6.0, xy_sinir=6.0)
    x = optimize.minimize(f2, p0, args=(sec,), method="Powell", options={"xtol": 0.25, "ftol": 1e-5, "maxfev": 1500}).x
    sec2 = kapsanan(mr2, O2, A2, x, P_sub, m0, rng, n_ornek)
    sonra_ham = -f2_ham(x, sec2)
    if sonra_ham <= once_ham + 0.005:
        x, sonra_ham = p0, once_ham
    sonuc[anahtar] = {"prm": x.tolist(), "merkez": m0.tolist(), "mi": float(sonra_ham), **extra}
    print(f"  T2 {anahtar:14s} MI {once_ham:.3f} -> {sonra_ham:.3f} fark {np.round(x - p0, 1)}", flush=True)


def hizala():
    S = json.load(open(os.path.join(MR, "seriler.json")))
    ct, adim = bt_seti()
    nz, ny, nx = ct.shape
    govde = ndimage.binary_dilation(ct > -500, iterations=3)
    P, (zz, yy, xx) = ornek_noktalar(govde, adim)
    C = ct_harita(ct[zz, yy, xx])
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
        sonuc[a] = {"prm": x.tolist(), "merkez": merkez.tolist(), "mi": float(-f(x, sec))}
        print(a, S[a]["aciklama"], "MI", round(sonuc[a]["mi"], 3), flush=True)

    # 2b. ayak istasyonu (18.t1): ayrı masa sıfırlaması olduğundan CT ayak ağırlık merkezinden başlat
    mr18, O18, A18 = seri_yukle(S, "18.t1")
    tl = np.array(S["18.t1"]["koseler"][0][0])
    br = np.array(S["18.t1"]["koseler"][-1][2])
    m18 = (tl + br) / 2
    g_ayak = govde.copy()
    g_ayak[:1000] = False
    Pa, (za, ya, xa) = ornek_noktalar(g_ayak, adim, 1)
    Ca = ct_harita(ct[za, ya, xa])
    kk18, jj18, ii18 = np.nonzero(mr18 > 0.15)
    q18 = O18 + np.stack([kk18, jj18, ii18], 1) @ A18.T
    ct_c = np.array([xa.mean() * adim[0], ya.mean() * adim[1], za.mean() * adim[2]])
    mr_c = (-q18).mean(axis=0)
    # m18 merkezi etrafında t dönüşümü
    p18_bas = cevir_merkez(np.array([sonuc["15.t1"]["prm"][0], sonuc["15.t1"]["prm"][1], 0.0, *(ct_c - mr_c)]), np.zeros(3), m18)
    f18 = mi_amac(mr18, O18, A18, m18, Pa, Ca)
    en18 = None
    for dz in np.arange(-80, 81, 10):
        for dy in (-20, 0, 20):
            p = p18_bas.copy()
            p[4] += dy
            p[5] += dz
            sec = kapsanan(mr18, O18, A18, p, Pa, m18, rng, 70000)
            if len(sec) < 3000:
                continue
            d = f18(p, sec)
            if en18 is None or d < en18[0]:
                en18 = (d, p)
    x18 = en18[1]
    f18_reg = mi_amac(mr18, O18, A18, m18, Pa, Ca, ref=x18, aci_sinir=8.0, z_sinir=25.0)
    for _ in range(2):
        sec = kapsanan(mr18, O18, A18, x18, Pa, m18, rng, 80000)
        x18 = optimize.minimize(f18_reg, x18, args=(sec,), method="Powell", options={"xtol": 0.25, "ftol": 1e-5, "maxfev": 1500}).x
    sonuc["18.t1"] = {"prm": x18.tolist(), "merkez": m18.tolist(), "mi": float(-f18(x18, sec))}
    print("18.t1", S["18.t1"]["aciklama"], "MI", round(sonuc["18.t1"]["mi"], 3), flush=True)

    # 3. yanlar: dönme merkezi yan/bacak kütle merkezinde ve sapma sınırlı
    for a, zmin, adimla, aci_lim, z_lim, xy_lim in YANLAR:
        mr, O, A = seri_yukle(S, a)
        m_ist = np.array(sonuc[a]["merkez"])
        n_ornek_yan = 80000 if adimla == 1 else 70000
        for yan, (xa_k, xb_k) in {"sag": (0, nx // 2), "sol": (nx // 2, nx)}.items():
            g = govde.copy()
            g[:zmin] = False
            g[:, :, :xa_k] = False
            g[:, :, xb_k:] = False
            Py, (z2, y2, x2) = ornek_noktalar(g, adim, adimla)
            merkez_y = bolge_merkezi_mr(g, adim, sonuc[a]["prm"], m_ist, O, A)
            p0 = cevir_merkez(sonuc[a]["prm"], m_ist, merkez_y)
            f = mi_amac(mr, O, A, merkez_y, Py, ct_harita(ct[z2, y2, x2]), ref=p0, aci_sinir=aci_lim, z_sinir=z_lim, xy_sinir=xy_lim)
            sec = kapsanan(mr, O, A, p0, Py, merkez_y, rng, n_ornek_yan)
            x = optimize.minimize(f, p0, args=(sec,), method="Powell", options={"xtol": 0.2, "ftol": 1e-5, "maxfev": 1800}).x
            once_mi = -mi_amac(mr, O, A, merkez_y, Py, ct_harita(ct[z2, y2, x2]))(p0, sec)
            sonra_mi = -mi_amac(mr, O, A, merkez_y, Py, ct_harita(ct[z2, y2, x2]))(x, sec)
            sonuc[f"{a}-{yan}"] = {"prm": x.tolist(), "merkez": merkez_y.tolist(), "mi": float(sonra_mi), "x": [xa_k, xb_k], "zmin": zmin}
            print(a, yan, "MI", round(once_mi, 3), "->", round(sonra_mi, 3), "fark", np.round(x - p0, 1), flush=True)

    # 4. T2 serilerini kendi anatomisinde T1 çözümünden bağımsız incelt (eşli geometriler kilitlenir)
    print("--- T2 ince ayar ---", flush=True)
    for a_t1, a_t2 in T2.items():
        if a_t1 == "18.t1":
            _ayri_t2_iyilestir(S, sonuc, a_t2, a_t1, a_t2, Pa, Ca, rng, t1_seri=a_t1)
        else:
            _ayri_t2_iyilestir(S, sonuc, a_t2, a_t1, a_t2, P, C, rng, t1_seri=a_t1)
    for a, zmin, adimla, *_ in YANLAR:
        a_t2 = T2[a]
        n_ornek_yan = 80000 if adimla == 1 else 70000
        for yan, (xa_k, xb_k) in {"sag": (0, nx // 2), "sol": (nx // 2, nx)}.items():
            g = govde.copy()
            g[:zmin] = False
            g[:, :, :xa_k] = False
            g[:, :, xb_k:] = False
            Py, (z2, y2, x2) = ornek_noktalar(g, adim, adimla)
            _ayri_t2_iyilestir(S, sonuc, f"{a_t2}-{yan}", f"{a}-{yan}", a_t2, Py, ct_harita(ct[z2, y2, x2]), rng, n_ornek_yan, t1_seri=a)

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
        m_ist = np.array(H[a]["merkez"])
        for deger, yan in ((1, "sag"), (2, "sol")):
            k_m = ndimage.binary_dilation(km == deger, iterations=2)
            Pk, (z2, y2, x2) = ornek_noktalar(k_m, adim, 1)
            merkez_k = bolge_merkezi_mr(k_m, adim, H[a]["prm"], m_ist, O, A)
            p0 = cevir_merkez(H[a]["prm"], m_ist, merkez_k)
            Ck = ct_harita(ct[z2, y2, x2])
            f = mi_amac(mr, O, A, merkez_k, Pk, Ck, ref=p0, aci_sinir=8.0, z_sinir=16.0)
            sec = kapsanan(mr, O, A, p0, Pk, merkez_k, rng, 60000)
            if len(sec) < 5000:
                print(a, yan, "kol yok", len(sec))
                continue
            x = optimize.minimize(f, p0, args=(sec,), method="Powell", options={"xtol": 0.2, "ftol": 1e-5, "maxfev": 2000}).x
            sec = kapsanan(mr, O, A, x, Pk, merkez_k, rng, 60000)
            once = -mi_amac(mr, O, A, merkez_k, Pk, Ck)(p0, sec)
            sonra = -mi_amac(mr, O, A, merkez_k, Pk, Ck)(x, sec)
            print(a, yan, "kol MI", round(once, 3), "->", round(sonra, 3), "fark", np.round(x - p0, 1), flush=True)
            H[f"{a}-kol-{yan}"] = {"prm": x.tolist(), "merkez": merkez_k.tolist(), "mi": float(sonra), "kol": deger}
            # İlgili T2 kolunu da ayrı incelt
            t2 = T2[a]
            mr2, O2, A2 = seri_yukle(S, t2)
            _ayri_t2_iyilestir(S, H, f"{t2}-kol-{yan}", f"{a}-kol-{yan}", t2, Pk, Ck, rng, 60000, t1_seri=a)
    json.dump(H, open(os.path.join(MR, "mr-hiza.json"), "w"), indent=1)


def kenar_uzakligi(idx, n, A):
    """MR dizinindeki noktanın hacmin kenarına en yakın uzaklığı (mm)."""
    ad = np.linalg.norm(A, axis=0)
    d = [np.minimum(idx[e], n[e] - 1 - idx[e]) * ad[e] for e in range(3)]
    return np.minimum(np.minimum(d[0], d[1]), d[2])


def _yumusak_bacak_sol(adim, sekil):
    """Bacak/kalça kemiklerine (femur, tibia, fibula) uzaklığa göre sol yan ağırlığı (0=sağ, 1=sol)."""
    adlar = os.listdir(os.path.join(HAZIR, "segmentations"))
    sag = np.zeros(sekil, bool)
    sol = np.zeros(sekil, bool)
    for ad in adlar:
        if ad.startswith(("femur_", "tibia_", "fibula_", "patella_", "talus_", "calcaneus_")):
            if "_left" in ad:
                sol |= etiket_oku(ad)
            elif "_right" in ad:
                sag |= etiket_oku(ad)
    if not sag.any() or not sol.any():
        nx = sekil[2]
        w = np.clip((np.arange(nx) - nx / 2.0) / 8.0 + 0.5, 0.0, 1.0)
        return np.broadcast_to(w, sekil).astype(np.float32)
    k = 2
    ds = ndimage.distance_transform_edt(~sag[::k, ::k, ::k], sampling=adim[::-1] * k)
    dl = ndimage.distance_transform_edt(~sol[::k, ::k, ::k], sampling=adim[::-1] * k)
    w = np.clip((ds - dl) / 14.0 + 0.5, 0.0, 1.0).astype(np.float32)
    return np.repeat(np.repeat(np.repeat(w, k, 0), k, 1), k, 2)[:sekil[0], :sekil[1], :sekil[2]]


def yaz():
    """Her BT vokseli için örtüşen istasyonları kenar mesafesi ve yumuşak geçişlerle harmanlar."""
    S = json.load(open(os.path.join(MR, "seriler.json")))
    H = json.load(open(os.path.join(MR, "mr-hiza.json")))
    ct, adim = bt_seti()
    nz, ny, nx = ct.shape
    del ct
    cikis = os.path.join(KOK, "ham/vh-kadin/hazir-mr")
    os.makedirs(cikis, exist_ok=True)
    w_sol_3d = _yumusak_bacak_sol(adim, (nz, ny, nx))
    km_yol = os.path.join(MR, "kol-maskesi.npy")
    km = np.load(km_yol) if os.path.exists(km_yol) else None
    kol_yumusak = None
    if km is not None:
        k_s = ndimage.gaussian_filter((km == 1).astype(np.float32), sigma=1.5)
        k_l = ndimage.gaussian_filter((km == 2).astype(np.float32), sigma=1.5)
        kol_yumusak = (k_s, k_l)

    for kip in ("t1", "t2"):
        # Her ana parça: (seri_adi, hiza_anahtari, yan ('all'|'sag'|'sol'), z_aralik(z0, z1), z_rampa_mm, oncelik)
        st = lambda t1: t1 if kip == "t1" else T2[t1]
        parcalar = [
            (st("3.t1"), st("3.t1"), "all", None, 4.0),
            (st("7.t1"), st("7.t1"), "all", None, 1.0),
            (st("9.t1"), st("9.t1"), "all", None, 1.0),
            (st("12.t1"), st("12.t1"), "all", (-100, 725), 1.0),
            (st("12.t1"), f"{st('12.t1')}-sag", "sag", (675, 2000), 1.0),
            (st("12.t1"), f"{st('12.t1')}-sol", "sol", (675, 2000), 1.0),
            (st("15.t1"), f"{st('15.t1')}-sag", "sag", None, 1.0),
            (st("15.t1"), f"{st('15.t1')}-sol", "sol", None, 1.0),
        ]
        if f"{st('18.t1')}-sag" in H:
            parcalar.append((st("18.t1"), f"{st('18.t1')}-sag", "sag", (1050, 2000), 1.2))
            parcalar.append((st("18.t1"), f"{st('18.t1')}-sol", "sol", (1050, 2000), 1.2))
        elif st("18.t1") in H:
            parcalar.append((st("18.t1"), st("18.t1"), "all", (1050, 2000), 1.2))

        kol_parcalar = []
        if kol_yumusak is not None:
            for a_t1 in ("7.t1", "9.t1", "12.t1"):
                a_k = f"{st(a_t1)}-kol"
                for kd, yan in ((1, "sag"), (2, "sol")):
                    if f"{a_k}-{yan}" in H:
                        kol_parcalar.append((st(a_t1), f"{a_k}-{yan}", kd))

        # Tüm serileri ön yükle (normalize) + referans istasyona (9.t1 / 10.t2) göre parlaklık ölçeği eşle
        yuklu = {}
        for seri_ad, *_ in parcalar + kol_parcalar:
            if seri_ad not in yuklu:
                yuklu[seri_ad] = seri_yukle(S, seri_ad)

        hacim = np.zeros((nz, ny, nx), np.uint8)
        istasyon = np.zeros((nz, ny, nx), np.uint8)
        ref_seri = st("9.t1")
        kazanc = {s_ad: 1.0 for s_ad in yuklu}
        # Basit örtüşme medyan kazanç eşlemesi (kaba 4x örnekte)
        zz_g, yy_g, xx_g = np.mgrid[0:nz:4, 0:ny:4, 0:nx:4]
        Pg = np.stack([xx_g.ravel() * adim[0], yy_g.ravel() * adim[1], zz_g.ravel() * adim[2]], 1)
        ref_ornek = {}
        for seri_ad, anahtar, yan, zar, onc in parcalar:
            if anahtar not in H:
                continue
            mr, O, A = yuklu[seri_ad]
            v, _ = mr_ornekle(mr, O, A, H[anahtar]["prm"], Pg, np.array(H[anahtar]["merkez"]))
            ref_ornek[anahtar] = v
        mr_ref, O_r, A_r = yuklu[ref_seri]
        # Sırasıyla komşu istasyonlarla örtüşme oranından kazanç çıkar
        zincir = [(st("9.t1"), st("7.t1")), (st("7.t1"), st("3.t1")), (st("9.t1"), st("12.t1")),
                  (st("12.t1"), f"{st('12.t1')}-sag"), (st("12.t1"), f"{st('12.t1')}-sol"),
                  (f"{st('12.t1')}-sag", f"{st('15.t1')}-sag"), (f"{st('12.t1')}-sol", f"{st('15.t1')}-sol"),
                  (f"{st('15.t1')}-sag", f"{st('18.t1')}-sag"), (f"{st('15.t1')}-sol", f"{st('18.t1')}-sol")]
        anahtar_kazanc = {st("9.t1"): 1.0}
        for u_a, v_a in zincir:
            if u_a in anahtar_kazanc and u_a in ref_ornek and v_a in ref_ornek and v_a not in anahtar_kazanc:
                va, vb = ref_ornek[u_a], ref_ornek[v_a]
                m_uv = (va > 0.12) & (vb > 0.12)
                if m_uv.sum() > 200:
                    oran = float(np.median(va[m_uv] * anahtar_kazanc[u_a]) / max(1e-3, np.median(vb[m_uv])))
                    anahtar_kazanc[v_a] = float(np.clip(oran, 0.72, 1.38))

        for z0 in range(0, nz, 48):
            z1 = min(nz, z0 + 48)
            zz, yy, xx = np.mgrid[z0:z1, 0:ny, 0:nx]
            zz_r = zz.ravel()
            Pd = np.stack([xx.ravel() * adim[0], yy.ravel() * adim[1], zz_r * adim[2]], 1)
            ws = w_sol_3d[z0:z1].ravel()
            top_w = np.zeros(len(Pd), dtype=np.float32)
            top_v = np.zeros(len(Pd), dtype=np.float32)
            en_w = np.zeros(len(Pd), dtype=np.float32)
            sec_ist = np.zeros(len(Pd), np.uint8)

            for n_, (seri_ad, anahtar, yan, zar, onc) in enumerate(parcalar):
                if anahtar not in H:
                    continue
                mr, O, A = yuklu[seri_ad]
                v, idx = mr_ornekle(mr, O, A, H[anahtar]["prm"], Pd, np.array(H[anahtar]["merkez"]))
                d = kenar_uzakligi(idx, mr.shape, A)
                w = (np.clip(d / 20.0, 0.0, 1.0) ** 2) * onc
                w[v < 0] = 0.0
                if yan == "sag":
                    w *= (1.0 - ws)
                elif yan == "sol":
                    w *= ws
                if zar is not None:
                    za, zb = zar
                    if za > 0:
                        w *= np.clip((zz_r - za) / 40.0, 0.0, 1.0)
                    if zb < nz:
                        w *= np.clip((zb - zz_r) / 40.0, 0.0, 1.0)
                k = anahtar_kazanc.get(anahtar, 1.0)
                top_w += w
                top_v += w * np.maximum(0.0, v) * k
                baskin = w > en_w
                en_w[baskin] = w[baskin]
                sec_ist[baskin] = n_ + 1

            deger = np.where(top_w > 1e-6, top_v / np.maximum(top_w, 1e-6), 0.0)

            if kol_parcalar and kol_yumusak is not None:
                kw_top = [np.zeros(len(Pd), np.float32), np.zeros(len(Pd), np.float32)]
                kv_top = [np.zeros(len(Pd), np.float32), np.zeros(len(Pd), np.float32)]
                for n_, (seri_ad, anahtar, kd) in enumerate(kol_parcalar):
                    mr, O, A = yuklu[seri_ad]
                    v, idx = mr_ornekle(mr, O, A, H[anahtar]["prm"], Pd, np.array(H[anahtar]["merkez"]))
                    d = kenar_uzakligi(idx, mr.shape, A)
                    w = np.clip(d / 15.0, 0.0, 1.0) ** 2
                    w[v < 0] = 0.0
                    k = anahtar_kazanc.get(seri_ad, 1.0)
                    kw_top[kd - 1] += w
                    kv_top[kd - 1] += w * np.maximum(0.0, v) * k
                for kd in (1, 2):
                    alpha = kol_yumusak[kd - 1][z0:z1].ravel() * np.clip(kw_top[kd - 1] / 0.1, 0.0, 1.0)
                    kol_val = np.where(kw_top[kd - 1] > 1e-6, kv_top[kd - 1] / np.maximum(kw_top[kd - 1], 1e-6), deger)
                    deger = (1.0 - alpha) * deger + alpha * kol_val
                    sec_ist[alpha > 0.5] = 100 + kd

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


def webp():
    """Hizalı T1 ve T2 MR hacimlerini site/goruntuleme/vh-kadin-kesit/mr-{t1,t2}/{a,k,s}/NNNN.webp olarak
    yazar ve vh-kadin-kesit.json ile site/veri/goruntuleme.json içindeki ekGoruntuler/kaynak alanlarını günceller."""
    from concurrent.futures import ThreadPoolExecutor
    from PIL import Image

    ct, _ = bt_seti()
    nz, ny, nx = ct.shape
    del ct
    cikti_kok = os.path.join(KOK, "site/goruntuleme/vh-kadin-kesit")
    ek_liste = []
    basliklar = {"t1": {"tr": "MR T1", "en": "MRI T1"}, "t2": {"tr": "MR T2", "en": "MRI T2"}}

    for kip in ("t1", "t2"):
        mr = np.load(os.path.join(KOK, f"ham/vh-kadin/hazir-mr/{kip}.npy"))
        assert mr.shape == (nz, ny, nx), f"beklenmeyen şekil: {mr.shape}"
        kok_kip = os.path.join(cikti_kok, f"mr-{kip}")
        for ad in ("a", "k", "s"):
            d_yol = os.path.join(kok_kip, ad)
            os.makedirs(d_yol, exist_ok=True)
            for eski in glob.glob(os.path.join(d_yol, "*")):
                os.remove(eski)

        def kaydet(gorev):
            ad, idx, dilim = gorev
            yol = os.path.join(kok_kip, ad, f"{idx:04d}.webp")
            Image.fromarray(np.ascontiguousarray(dilim), mode="L").save(yol, quality=82, method=6)
            return os.path.getsize(yol)

        gorevler = (
            [("a", i, mr[i, :, :]) for i in range(nz)]
            + [("k", j, mr[:, j, :]) for j in range(ny)]
            + [("s", k, mr[:, :, k]) for k in range(nx)]
        )
        with ThreadPoolExecutor(8) as ex:
            bayt = sum(ex.map(kaydet, gorevler))
        ek_liste.append({
            "id": f"mr-{kip}",
            "ad": basliklar[kip],
            "klasor": f"vh-kadin-kesit/mr-{kip}",
            "bicim": "webp",
            "bayt": int(bayt),
        })
        print(f"mr-{kip}: {len(gorevler)} webp, {bayt / 1e6:.2f} MB", flush=True)

    mr_tr_yazar = "; MR görüntüleri ABD Ulusal Tıp Kütüphanesi (Visible Human kadın, 1993, 1,5 T GE Signa)"
    mr_en_yazar = "; MRI images by U.S. National Library of Medicine (Visible Human female, 1993, 1.5 T GE Signa)"
    mr_tr_deg = " Ayrıca NLM'nin 1993 tarihli 1,5 T T1 ve T2 MR serileri BT'ye karşılıklı bilgiyle parçalı katı dönüşümle (baş, boyun, göğüs, pelvis, sağ/sol uyluk-bacak-ayak ve kol alt bölgeleri) oturtulup WebP olarak eklendi."
    mr_en_deg = " In addition, NLM's 1993 1.5 T T1 and T2 MRI series were fitted to the CT via piecewise rigid mutual-information registration (head, neck, chest, pelvis, left/right leg-foot and arm subregions) and saved as WebP."
    mr_tr_not = " MR füzyonu yaklaşık hizadadır (birkaç milimetre; yan kol kenarları kısmen MR görüş alanı dışındadır)."
    mr_en_not = " MRI fusion alignment is approximate (a few millimetres; lateral arm margins lie partly outside the MRI field of view)."

    kural_yol = os.path.join(KOK, "veri-hatti/kurallar/goruntu-setleri/vh-kadin-kesit.json")
    gor_yol = os.path.join(KOK, "site/veri/goruntuleme.json")
    kural = json.load(open(kural_yol, encoding="utf-8"))
    gor = json.load(open(gor_yol, encoding="utf-8"))

    for hedef in [kural, next(s for s in gor["setler"] if s["ad"] == "vh-kadin-kesit")]:
        hedef["ekGoruntuler"] = ek_liste
        kay = hedef["kaynak"]
        if "MR görüntüleri" not in kay["yazar"]["tr"]:
            kay["yazar"]["tr"] += mr_tr_yazar
            kay["yazar"]["en"] += mr_en_yazar
        if "T1 ve T2 MR" not in kay["degisiklik"]["tr"]:
            kay["degisiklik"]["tr"] += mr_tr_deg
            kay["degisiklik"]["en"] += mr_en_deg
        if "MR füzyonu" not in kay["not"]["tr"]:
            kay["not"]["tr"] += mr_tr_not
            kay["not"]["en"] += mr_en_not

    with open(kural_yol, "w", encoding="utf-8") as f:
        f.write(json.dumps(kural, ensure_ascii=False, indent=1) + "\n")
    with open(gor_yol, "w", encoding="utf-8") as f:
        f.write(json.dumps(gor, ensure_ascii=False, separators=(",", ":")))
    print("Güncellendi:", kural_yol, "ve", gor_yol)


if __name__ == "__main__":
    {"oku": oku, "hizala": hizala, "kollar": kollar, "yaz": yaz, "bak": bak, "webp": webp}[sys.argv[1]]()
