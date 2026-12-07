"""
Ek kaynaklardan model dosyaları (VERI-HATTI.md, "Ek kaynaklar").

Z-Anatomy'de bulunmayan yapıların ağları başka açık kaynaklardan (BodyParts3D, HRA, IE-Map)
alınır, modelimize oturtulur ve her kaynak kendi GLB dosyasına yazılır. Kurallar
veri-hatti/kurallar/ek-modeller.json içindedir: hangi kaynağın hangi parçası hangi yapının
ağı olur, yerleştirme hangi ortak yapılardan hesaplanır.

Yerleştirme: kaynağın ortak yapıları (kemikler, iris, iç kulak) modelimizdeki karşılıklarına
yinelemeli en yakın nokta yöntemiyle (ICP; benzerlik dönüşümü, Umeyama) oturtulur. Başvuru
ağları Z-Anatomy'den veri-hatti/ek-referans.py ile çıkarılır. Sonuç dönüşüm ve kalan sapma
(ortanca, milimetre) rapora yazılır; sayfada gözle de denetlenir.

Çıktı GLB, veri-hatti/disa-aktar.py ile aynı düzendedir: her yapı ayrı ağ, ağ adı
"<kimlik>", "<kimlik>_sag" ya da "<kimlik>_sol"; düğümün ek bilgisinde yapi ve taraf; doku
sınıfı köşe rengi (COLOR_0); Y yukarı, X hastanın solu, Z ön; birim metre. Sol yan, sağ yanın
aynası olarak yazıldığında düğüm, sağın ağını X'e göre aynalar.

Kullanım (depo kökünde; yalnız Python 3 ve numpy gerekir):

  python3 -I veri-hatti/ek-aktar.py                 # bütün ek modeller
  python3 -I veri-hatti/ek-aktar.py kulak-iemap     # yalnız biri

Çıktı: ham/eksik-yapilar/disa-aktarim/<model>.glb ve <model>-rapor.json. Ham dosyalar
depoya girmez; yayınlanan dosyalar veri-hatti/sikistir.sh ile üretilir.
"""
import json
import os
import struct
import sys

import numpy as np

KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
HAM = os.environ.get("HAM") or os.path.join(KOK, "ham")


def dogrusal(srgb):
    def kanal(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return [kanal(c) for c in srgb] + [1.0]


# disa-aktar.py'deki paletin kullanılan sınıfları
SINIF_RENGI = {ad: dogrusal(r) for ad, r in {
    "kemik": (232, 222, 200), "organ": (176, 98, 86), "bez": (212, 160, 96), "bagirsak": (212, 150, 140),
    "kanal": (212, 212, 202), "iris": (92, 72, 52), "bos": (132, 198, 212),
}.items()}


# --- okuyucular -------------------------------------------------------------------------

def obj_oku(yol):
    v, f = [], []
    with open(yol, encoding="latin-1") as d:
        for s in d:
            if s.startswith("v "):
                v.append([float(x) for x in s.split()[1:4]])
            elif s.startswith("f "):
                k = [int(x.split("/")[0]) - 1 for x in s.split()[1:]]
                f.extend((k[0], k[i], k[i + 1]) for i in range(1, len(k) - 1))
    return np.array(v, float), np.array(f, int)


def glb_oku(yol):
    """GLB'deki adlı ağları düğüm dönüşümleri uygulanmış olarak döndürür."""
    b = open(yol, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    ikili = b[20 + n + 8:]

    def erisim(i):
        a = j["accessors"][i]
        bv = j["bufferViews"][a["bufferView"]]
        tur, boy = {5126: ("f", 4), 5125: ("I", 4), 5123: ("H", 2), 5121: ("B", 1)}[a["componentType"]]
        k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        bas = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        adim = bv.get("byteStride", 0) or boy * k
        return np.array(np.ndarray((a["count"], k), dtype="<" + tur, buffer=ikili, offset=bas, strides=(adim, boy)))

    def matris(d):
        if "matrix" in d:
            return np.array(d["matrix"]).reshape(4, 4).T
        m = np.eye(4)
        x, y, z, w = d.get("rotation", [0, 0, 0, 1])
        r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                      [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                      [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        m[:3, :3] = r * np.array(d.get("scale", [1, 1, 1]))
        m[:3, 3] = d.get("translation", [0, 0, 0])
        return m

    cikti = {}

    def gez(i, ust):
        d = j["nodes"][i]
        m = ust @ matris(d)
        if "mesh" in d:
            vs, fs, o = [], [], 0
            for p in j["meshes"][d["mesh"]]["primitives"]:
                v = erisim(p["attributes"]["POSITION"])
                f = erisim(p["indices"]).reshape(-1, 3) if "indices" in p else np.arange(len(v)).reshape(-1, 3)
                vs.append(v)
                fs.append(f.astype(int) + o)
                o += len(v)
            v = np.vstack(vs)
            cikti[d.get("name", str(i))] = ((np.c_[v, np.ones(len(v))] @ m.T)[:, :3], np.vstack(fs))
        for c in d.get("children", []):
            gez(c, m)

    for r in j["scenes"][j.get("scene", 0)]["nodes"]:
        gez(r, np.eye(4))
    return cikti


def vtk_oku(yol):
    """VTK'nin eski biçimli ikili POLYDATA dosyası (3D Slicer çıktısı)."""
    b = open(yol, "rb").read()
    konum = 0
    v, f = None, []

    def satir():
        nonlocal konum
        e = b.index(b"\n", konum)
        s = b[konum:e].decode("latin-1").strip()
        konum = e + 1
        return s

    for _ in range(4):
        satir()
    while konum < len(b):
        s = satir()
        if not s:
            continue
        t = s.split()
        if t[0] == "POINTS":
            n = int(t[1])
            tur, boy = (">f4", 4) if t[2] == "float" else (">f8", 8)
            v = np.frombuffer(b, dtype=tur, count=n * 3, offset=konum).reshape(-1, 3).astype(float)
            konum += n * 3 * boy
        elif t[0] == "POLYGONS":
            n, boyut = int(t[1]), int(t[2])
            a = np.frombuffer(b, dtype=">i4", count=boyut, offset=konum)
            konum += boyut * 4
            k = 0
            for _ in range(n):
                c = int(a[k])
                idx = a[k + 1:k + 1 + c]
                k += c + 1
                f.extend((int(idx[0]), int(idx[i]), int(idx[i + 1])) for i in range(1, c - 1))
        elif t[0] in ("POINT_DATA", "CELL_DATA"):
            break
    return v, np.array(f, int)


def eksene(v, eksen, birim):
    """Kaynağın eksenlerinden Blender dünya eksenlerine (X hastanın solu, Y arka, Z yukarı)."""
    v = v * birim
    if eksen == "bp3d":  # BodyParts3D: X sol, Y arka, Z yukarı (Z-Anatomy'yle aynı)
        return v
    if eksen == "y-yukari":  # glTF: X sol, Y yukarı, Z ön
        return np.c_[v[:, 0], -v[:, 2], v[:, 1]]
    if eksen == "ras":  # RAS: X sağ, Y ön, Z yukarı
        return np.c_[-v[:, 0], -v[:, 1], v[:, 2]]
    raise SystemExit(f"bilinmeyen eksen: {eksen}")


# --- yerleştirme -------------------------------------------------------------------------

def en_yakin(kaynak, hedef, parca=2000):
    sira = np.empty(len(kaynak), int)
    uzaklik = np.empty(len(kaynak))
    hh = (hedef ** 2).sum(1)
    for i in range(0, len(kaynak), parca):
        k = kaynak[i:i + parca]
        d = (k ** 2).sum(1)[:, None] - 2 * k @ hedef.T + hh[None]
        j = d.argmin(1)
        sira[i:i + parca] = j
        uzaklik[i:i + parca] = np.sqrt(np.maximum(d[np.arange(len(k)), j], 0))
    return sira, uzaklik


def umeyama(a, b, olcek):
    ma, mb = a.mean(0), b.mean(0)
    A, B = a - ma, b - mb
    U, S, Vt = np.linalg.svd(B.T @ A / len(a))
    D = np.eye(3)
    if np.linalg.det(U @ Vt) < 0:
        D[2, 2] = -1
    R = U @ D @ Vt
    s = (S * np.diag(D)).sum() / ((A ** 2).sum() / len(a)) if olcek else 1.0
    return s, R, mb - s * R @ ma


def uygula(T, p):
    s, R, t = T
    return s * (p @ R.T) + t


def icp(kaynak, hedef, T, olcek, tur=60, kirp=0.9):
    rng = np.random.default_rng(0)
    if len(kaynak) > 6000:
        kaynak = kaynak[rng.choice(len(kaynak), 6000, replace=False)]
    if len(hedef) > 12000:
        hedef = hedef[rng.choice(len(hedef), 12000, replace=False)]
    for _ in range(tur):
        p = uygula(T, kaynak)
        j, d = en_yakin(p, hedef)
        k = d <= np.quantile(d, kirp)
        i2, d2 = en_yakin(hedef, p)
        k2 = d2 <= np.quantile(d2, kirp)
        T = umeyama(np.r_[kaynak[k], kaynak[i2[k2]]], np.r_[hedef[j[k]], hedef[k2]], olcek)
    p = uygula(T, kaynak)
    _, d = en_yakin(p, hedef)
    _, d2 = en_yakin(hedef, p)
    return T, float(np.median(d)), float(np.median(d2))


def dondur(eksen, aci):
    c, s = np.cos(aci), np.sin(aci)
    R = np.eye(3)
    i, j = [k for k in range(3) if k != eksen]
    R[i, i], R[j, j], R[i, j], R[j, i] = c, c, -s, s
    return R


def yerlestir(kaynak, hedef, olcek, coklu):
    """İlk tahmin: eksenler aynı, ağırlık merkezleri ve yayılımlar eşit. coklu verilirse üç eksen
    çevresinde birkaç açıdan başlanır ve en küçük sapmayı veren alınır (şablon uzayındaki iç kulak)."""
    s0 = np.linalg.norm(hedef.std(0)) / np.linalg.norm(kaynak.std(0)) if olcek else 1.0
    baslangiclar = [np.eye(3)]
    if coklu:
        baslangiclar = [dondur(e, np.radians(a)) for e in range(3) for a in (-40, -20, 0, 20, 40)]
    en_iyi = None
    for R0 in baslangiclar:
        T0 = (s0, R0, hedef.mean(0) - s0 * R0 @ kaynak.mean(0))
        T, m1, m2 = icp(kaynak, hedef, T0, olcek)
        if en_iyi is None or m1 + m2 < en_iyi[1] + en_iyi[2]:
            en_iyi = (T, m1, m2)
    return en_iyi


# --- GLB yazımı --------------------------------------------------------------------------

def normaller(v, f):
    n = np.zeros_like(v)
    y = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for i in range(3):
        np.add.at(n, f[:, i], y)
    u = np.linalg.norm(n, axis=1, keepdims=True)
    u[u == 0] = 1
    return n / u


def temizle(v, f):
    """Kullanılmayan köşeleri ve bozuk üçgenleri atar."""
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    kullanilan = np.unique(f)
    yeni = -np.ones(len(v), int)
    yeni[kullanilan] = np.arange(len(kullanilan))
    return v[kullanilan], yeni[f]


def glb_yaz(yol, model, aglar, dugumler):
    """aglar: [(ad, v (Blender ekseni), f, sinif)]; dugumler: [(ad, ag_sirasi, yapi, taraf, ayna)]"""
    ikili = bytearray()
    goruntu, erisimci, meshes = [], [], []

    def ekle(veri, hedef):
        while len(ikili) % 4:
            ikili.append(0)
        bas = len(ikili)
        ikili.extend(veri)
        goruntu.append({"buffer": 0, "byteOffset": bas, "byteLength": len(veri), "target": hedef})
        return len(goruntu) - 1

    for ad, v, f, sinif in aglar:
        g = np.c_[v[:, 0], v[:, 2], -v[:, 1]].astype(np.float32)  # Blender -> glTF (Y yukarı)
        n = normaller(g.astype(float), f).astype(np.float32)
        r = np.tile(np.array(SINIF_RENGI[sinif], np.float32), (len(g), 1))
        i = f.astype(np.uint32).reshape(-1)
        bv = [ekle(g.tobytes(), 34962), ekle(n.tobytes(), 34962), ekle(r.tobytes(), 34962), ekle(i.tobytes(), 34963)]
        erisimci.append({"bufferView": bv[0], "componentType": 5126, "count": len(g), "type": "VEC3",
                         "min": g.min(0).tolist(), "max": g.max(0).tolist()})
        erisimci.append({"bufferView": bv[1], "componentType": 5126, "count": len(g), "type": "VEC3"})
        erisimci.append({"bufferView": bv[2], "componentType": 5126, "count": len(g), "type": "VEC4"})
        erisimci.append({"bufferView": bv[3], "componentType": 5125, "count": len(i), "type": "SCALAR"})
        k = len(erisimci) - 4
        meshes.append({"name": ad, "primitives": [{"attributes": {"POSITION": k, "NORMAL": k + 1, "COLOR_0": k + 2},
                                                   "indices": k + 3, "material": 0}]})
    nodes = []
    for ad, m, yapi, taraf, ayna in dugumler:
        d = {"name": ad, "mesh": m, "extras": {"yapi": yapi, "taraf": taraf}}
        if ayna:
            d["scale"] = [-1, 1, 1]
        nodes.append(d)
    while len(ikili) % 4:
        ikili.append(0)
    j = {"asset": {"version": "2.0", "generator": "Anatomia Turcica veri-hatti/ek-aktar.py"},
         "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes,
         "materials": [{"name": model, "pbrMetallicRoughness": {"baseColorFactor": [1, 1, 1, 1], "metallicFactor": 0, "roughnessFactor": 0.6},
                        "doubleSided": True}],
         "accessors": erisimci, "bufferViews": goruntu, "buffers": [{"byteLength": len(ikili)}]}
    js = json.dumps(j, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    js += b" " * (-len(js) % 4)
    toplam = 12 + 8 + len(js) + 8 + len(ikili)
    with open(yol, "wb") as d:
        d.write(struct.pack("<III", 0x46546C67, 2, toplam))
        d.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
        d.write(struct.pack("<II", len(ikili), 0x004E4942) + bytes(ikili))


# --- ana akış ----------------------------------------------------------------------------

def main():
    with open(os.path.join(KOK, "veri-hatti/kurallar/ek-modeller.json"), encoding="utf-8") as d:
        kural = json.load(d)
    istenen = set(sys.argv[1:])
    ref_klasoru = os.path.join(HAM, "eksik-yapilar/za-ref")
    cikti_klasoru = os.path.join(HAM, "eksik-yapilar/disa-aktarim")
    os.makedirs(cikti_klasoru, exist_ok=True)

    for m in kural["modeller"]:
        if istenen and m["model"] not in istenen:
            continue
        kay = kural["kaynaklar"][m["kaynak"]]
        klasor = os.path.join(KOK, kay["klasor"])
        glb_onbellek = {}

        def parca(ad):
            if kay["bicim"] == "obj":
                v, f = obj_oku(os.path.join(klasor, ad + ".obj"))
            elif kay["bicim"] == "vtk":
                v, f = vtk_oku(os.path.join(klasor, ad + ".vtk"))
            else:
                dosya, dugum = ad.split("#")
                if dosya not in glb_onbellek:
                    glb_onbellek[dosya] = glb_oku(os.path.join(klasor, dosya))
                v, f = glb_onbellek[dosya][dugum]
            return eksene(v, kay["eksen"], kay["birim"]), f

        def birlesik(adlar):
            vs, fs, o = [], [], 0
            for ad in adlar:
                v, f = parca(ad)
                vs.append(v)
                fs.append(f + o)
                o += len(v)
            return np.vstack(vs), np.vstack(fs)

        y = m["yerlestirme"]
        kaynak = birlesik(y["kaynak"])[0]
        hedef = np.vstack([np.load(os.path.join(ref_klasoru, a.replace(" ", "_") + ".npz"))["v"] for a in y["hedef"]])
        T, sapma1, sapma2 = yerlestir(kaynak, hedef, y["olcek"], y.get("coklu_baslangic", False))
        print(f"{m['model']}: ölçek {T[0]:.4f}, sapma ortancası {sapma1 * 1000:.2f} / {sapma2 * 1000:.2f} mm")

        aglar, dugumler, rapor = [], [], []
        for yp in m["yapilar"]:
            kimlik, taraf, sinif = yp["yapi"], yp["taraf"], yp["sinif"]
            yanlar = [("sag", yp["sag"]), ("sol", yp["sol"])] if taraf == "cift" else [(None, yp["parcalar"])]
            for yan, adlar in yanlar:
                v, f = birlesik(adlar)
                if yp.get("cikar"):
                    c = birlesik(yp["cikar"])[0]
                    _, d = en_yakin(v, c)
                    uzak = d > yp["cikar_mesafe"]
                    f = f[uzak[f].all(1)]
                v, f = temizle(uygula(T, v), f)
                if taraf == "tek":
                    ad = kimlik
                elif taraf == "cift":
                    ad = f"{kimlik}_{yan}"
                else:
                    ad = f"{kimlik}_sag"
                aglar.append((ad, v, f, sinif))
                dugumler.append((ad, len(aglar) - 1, kimlik, yan or ("tek" if taraf == "tek" else "sag"), False))
                rapor.append({"ag": ad, "yapi": kimlik, "ucgen": int(len(f)), "parcalar": adlar,
                              "kutu_min": [round(float(x), 5) for x in v.min(0)], "kutu_max": [round(float(x), 5) for x in v.max(0)]})
                if taraf == "cift-ayna":
                    dugumler.append((f"{kimlik}_sol", len(aglar) - 1, kimlik, "sol", True))
                    rapor.append({"ag": f"{kimlik}_sol", "yapi": kimlik, "ucgen": int(len(f)), "ayna": ad})
        yol = os.path.join(cikti_klasoru, m["model"] + ".glb")
        glb_yaz(yol, m["model"], aglar, dugumler)
        ozet = {"kaynak": m["kaynak"], "yapi_sayisi": len(m["yapilar"]), "ag_sayisi": len(dugumler),
                "tekil_ucgen": int(sum(len(a[2]) for a in aglar)),
                "yerlestirme": {"olcek": round(float(T[0]), 5), "dondurme": np.round(T[1], 5).tolist(),
                                "oteleme_m": np.round(T[2], 5).tolist(),
                                "sapma_ortancasi_mm": [round(sapma1 * 1000, 2), round(sapma2 * 1000, 2)]}}
        with open(os.path.join(cikti_klasoru, m["model"] + "-rapor.json"), "w", encoding="utf-8") as d:
            json.dump({"ozet": ozet, "aglar": rapor}, d, ensure_ascii=False, indent=1)
        print("EK-AKTARIM:", json.dumps(ozet, ensure_ascii=False))


main()
