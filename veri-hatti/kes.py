"""
Bir yapının ağını yatay bir düzlemle ikiye ayırır (VERI-HATTI.md, "Kesim").

Z-Anatomy'de kendi ağı olmayan ama komşu yapının ağının içinde kalan yapılar (Caecum,
Colon ascendens ağının alt ucu) bu adımla ayrı seçilir hâle gelir. Kurallar
veri-hatti/kurallar/kesim.json içindedir. Betik disa-aktar.py'nin yazdığı
ham/z-anatomy/disa-aktarim/<model>.glb dosyasını yerinde değiştirir: kaynak ağın
üçgenlerinden ağırlık merkezi eşiğin altında kalanlar yeni bir ağa ve düğüme geçer. İki ağ
köşe dizilerini paylaşır; kullanılmayan köşeleri sikistir.sh (gltfpack) atar. Yeni düğüm
zaten varsa o kesim atlanır, yani betik iki kez çalıştırılabilir.

Kullanım (depo kökünde; Python 3 ve numpy):

  python3 -I veri-hatti/kes.py
"""
import json
import os
import struct
import sys

import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ham_klasoru():
    if os.environ.get("HAM"):
        return os.environ["HAM"]
    yol = os.path.join(KOK, "ham")
    if os.path.isdir(yol):
        return yol
    # Çalışma kopyasında ham/ yoksa ana kopyadakini kullan (sikistir.sh gibi).
    ortak = os.popen(f"git -C '{KOK}' rev-parse --path-format=absolute --git-common-dir").read().strip()
    return os.path.join(os.path.dirname(ortak), "ham")


def oku(yol):
    b = open(yol, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    m = struct.unpack("<I", b[20 + n:24 + n])[0]
    return j, bytearray(b[28 + n:28 + n + m])


def yaz(yol, j, ikili):
    while len(ikili) % 4:
        ikili.append(0)
    j["buffers"][0]["byteLength"] = len(ikili)
    js = json.dumps(j, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    js += b" " * (-len(js) % 4)
    with open(yol, "wb") as d:
        d.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(ikili)))
        d.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
        d.write(struct.pack("<II", len(ikili), 0x004E4942) + bytes(ikili))


def erisim(j, ikili, i):
    a = j["accessors"][i]
    bv = j["bufferViews"][a["bufferView"]]
    tur, boy = {5126: ("f", 4), 5125: ("I", 4), 5123: ("H", 2), 5121: ("B", 1)}[a["componentType"]]
    k = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]
    bas = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    adim = bv.get("byteStride", 0) or boy * k
    return np.array(np.ndarray((a["count"], k), dtype="<" + tur, buffer=bytes(ikili), offset=bas, strides=(adim, boy)))


def indis_ekle(j, ikili, f):
    while len(ikili) % 4:
        ikili.append(0)
    veri = f.astype(np.uint32).reshape(-1).tobytes()
    j["bufferViews"].append({"buffer": 0, "byteOffset": len(ikili), "byteLength": len(veri), "target": 34963})
    ikili.extend(veri)
    j["accessors"].append({"bufferView": len(j["bufferViews"]) - 1, "componentType": 5125,
                           "count": f.size, "type": "SCALAR"})
    return len(j["accessors"]) - 1


def kes(yol, k):
    j, ikili = oku(yol)
    adlar = {d.get("name"): i for i, d in enumerate(j["nodes"])}
    if k["yeni"] in adlar:
        print(f"{k['model']}: {k['yeni']} zaten var, atlandı")
        return
    dugum = j["nodes"][adlar[k["kaynak"]]]
    if any(a in dugum for a in ("matrix", "translation", "rotation", "scale")):
        sys.exit(f"{k['kaynak']}: düğümde dönüşüm var; betik dönüşümsüz düğüm bekler")
    ag = j["meshes"][dugum["mesh"]]
    yeni_ilkeller, sayac = [], [0, 0]
    for p in ag["primitives"]:
        v = erisim(j, ikili, p["attributes"]["POSITION"])
        f = erisim(j, ikili, p["indices"]).reshape(-1, 3)
        alt = v[f].mean(1)[:, 1] < k["esik_y"]
        sayac[0] += int((~alt).sum())
        sayac[1] += int(alt.sum())
        p["indices"] = indis_ekle(j, ikili, f[~alt])
        q = json.loads(json.dumps(p))
        q["indices"] = indis_ekle(j, ikili, f[alt])
        yeni_ilkeller.append(q)
    j["meshes"].append({"name": k["yeni"], "primitives": yeni_ilkeller})
    j["nodes"].append({"extras": {"yapi": k["yeni"], "taraf": k["taraf"]}, "mesh": len(j["meshes"]) - 1, "name": k["yeni"]})
    j["scenes"][j.get("scene", 0)]["nodes"].append(len(j["nodes"]) - 1)
    yaz(yol, j, ikili)
    print(json.dumps({"model": k["model"], "kaynak": k["kaynak"], "yeni": k["yeni"], "esik_y": k["esik_y"],
                      "kaynakta_kalan_ucgen": sayac[0], "yeniye_gecen_ucgen": sayac[1]}, ensure_ascii=False))


def main():
    kurallar = json.load(open(os.path.join(KOK, "veri-hatti", "kurallar", "kesim.json"), encoding="utf-8"))
    ham = ham_klasoru()
    for k in kurallar["kesimler"]:
        kes(os.path.join(ham, "z-anatomy", "disa-aktarim", f"{k['model']}.glb"), k)


if __name__ == "__main__":
    main()
