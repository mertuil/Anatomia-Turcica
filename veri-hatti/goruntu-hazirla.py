"""
Etiketli bir BT incelemesini sayfanın görüntüleme ekranına hazırlar (VERI-HATTI.md, "Görüntüleme").

Girdi: TotalSegmentator biçiminde bir inceleme klasörü (BT için ct.nii.gz, MR için mri.nii.gz ve
segmentations/<sınıf>.nii.gz),
goruntu-indir.py ile ham/goruntuleme/ altına indirilir. Eşleme: veri-hatti/kurallar/goruntu-etiketleri.json.

Çıktı (site/goruntuleme/<ad>/):
  blok-NNN.u8.gz  BLOK aksiyel kesitlik bir dilim yığını (sonuncusu daha kısa olabilir): önce
                  görüntünün, sonra etiketin o kesitleri, z-y-x sırasıyla. Sayfa ilk gösterdiği kesitin
                  bloğunu önce, öbürlerini arkadan indirir; ilk kesit birkaç yüz KB ile görünür.
                  Görüntü 8 bittir. BT: HU değerleri parçalı doğrusal bir tabloyla kodlanır (akciğer,
                  yumuşak doku ve kemik aralıkları ayrı çözünürlükte; tablo veri dosyasındadır).
                  MR: sinyal birimsizdir; vücuttaki değerlerin %0,5 ve %99,5 yüzdelikleri 0 ve 255 olur.
                  Etiket 8 bittir (0 boş; 1.. etiket sırası).
Ayrıca site/veri/goruntuleme.json içindeki o setin kaydı yazılır (öbür setler korunur).

Hacmin eksenleri sayfanın gösterimine göre çevrilir: x hastanın sağından soluna (ekranda hastanın
sağı solda, radyolojik gösterim), y önden arkaya, z yukarıdan aşağıya. Dosyada z-y-x sırasıyla durur.

Kullanım (depo kökünde; Python 3 ve numpy):

  python3 -I veri-hatti/goruntu-hazirla.py <inceleme klasörü> <set adı> <set bilgisi JSON>

Set bilgisi: {"tur": "BT" | "MR", "bolge": "karin-pelvis", "baslik": {"tr": "...", "en": "..."},
              "kaynak": {...}, "inceleme": "s0108"}; kaynağın ad, yazar, degisiklik ve not alanları
              iki dillidir ({"tr": "...", "en": "..."}).
              İsteğe bağlı: "kirpmaYok": true, vücut dışındaki hava kırpılmaz (başka bir ızgarayla hizalı hacim).
              İsteğe bağlı: "ayriKayit": true, setin kaydını site/veri/goruntuleme.json yerine
              set klasöründeki set.json dosyasına yazar ve listeye yalnız o dosyanın yolunu ekler
              (ticari olmayan lisanslı setler kendi dosyasında durur; LISANSLAR.md).
              İsteğe bağlı: "duzeySorulur": true, tek tek omur ve disk etiketleri bu sette quizde sorulur
              (eşlemedeki "sorulmaz" bu sınıflar için yok sayılır; bütün omurga MR'ı, 329. karar).
İnceleme klasöründe otomatik.json (sınıf adları listesi) varsa bu sınıflar otomatik segmentasyondan
gelir: önce yazılırlar (öbür etiketler üstlerine biner) ve kayıtlarında "otomatik": true olur; sayfa
"otomatik etiket, doğrulanmadı" notunu gösterir (Visible Human kadın, TotalSegmentator; 342).
"""
import gzip
import json
import os
import re
import struct
import sys

import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

LISANS = ("Görüntüler ve etiketler kaynaklarının lisansıyla (her setin kaynak alanı; LISANSLAR.md). "
          "Etiketlerin yapı kayıtlarına eşlemesi ve dosyanın düzeni: CC BY-SA 4.0.")

# HU -> kod (0-255) parçalı doğrusal tablo: (kod, HU). Üç pencere için ayarlı (KARARLAR.md, 316):
# akciğer (-1000..-200, kod başına 12,5 HU), yumuşak doku (-200..300, 4 HU), kemik (300..1300, 15 HU).
# Kemik penceresi (merkez 400, genişlik 1800) 1300 HU'da beyaza ulaştığı için üstü kırpılır.
KIRILMA = [(0, -1000), (64, -200), (189, 300), (255, 1300)]

# Bir blokta kaç aksiyel kesit var
BLOK = 4


def nifti(yol, tip):
    b = gzip.open(yol).read()
    boyut = struct.unpack("<8h", b[40:56])
    aralik = struct.unpack("<8f", b[76:108])
    konum = int(struct.unpack("<f", b[108:112])[0])
    olcek, kesisim = struct.unpack("<ff", b[112:120])
    srow = np.array(struct.unpack("<12f", b[280:328])).reshape(3, 4)
    nx, ny, nz = boyut[1:4]
    v = np.frombuffer(b[konum:konum + nx * ny * nz * np.dtype(tip).itemsize], dtype=tip).reshape(nz, ny, nx)
    if tip != "u1" and olcek not in (0.0, 1.0):
        v = v * olcek + kesisim
    return v, aralik[1:4], srow


EN_COK_EGIM = 5.0  # derece; dizi eksenleri hasta eksenlerinden bundan çok sapıyorsa hacim alınmaz


def egim(srow):
    """Dizi eksenlerinin hasta eksenlerinden en büyük sapması (derece). Eksen sırası değişmiş olmamalı."""
    a = srow[:, :3]
    en = 0.0
    for j in range(3):
        sutun = a[:, j]
        if np.argmax(np.abs(sutun)) != j:
            raise SystemExit("dizi eksenleri hasta eksenleriyle aynı sırada değil; desteklenmiyor")
        en = max(en, float(np.degrees(np.arccos(min(1.0, abs(sutun[j]) / np.linalg.norm(sutun))))))
    return en


def yonlendir(v, srow):
    """NIfTI (RAS+) hacmini sayfanın eksenlerine çevirir: z-y-x, z yukarıdan aşağı. Eksenler hasta
    eksenlerinden en çok EN_COK_EGIM derece sapabilir; küçük eğim düzeltilmez (kayıtta `egim`)."""
    if egim(srow) > EN_COK_EGIM:
        raise SystemExit(f"hacim {egim(srow):.1f} derece eğik; desteklenmiyor")
    kosegen = np.diag(srow[:, :3])
    # dizi sırası: [k][j][i]; i +x (hastanın sağı), j +y (ön), k +z (yukarı) yönündeyse çevrilir
    if kosegen[0] > 0:
        v = v[:, :, ::-1]  # sütun 0 hastanın sağı
    if kosegen[1] > 0:
        v = v[:, ::-1, :]  # satır 0 ön
    if kosegen[2] > 0:
        v = v[::-1, :, :]  # dilim 0 en üst
    return np.ascontiguousarray(v)


DUZEY_SINIFI = r"vertebrae_(C[3-7]|T\d+|L[1-6])|intervertebral_disc_[CTL]\d+_[CTL]\d+"


def mr_kodla(v, beden):
    alt, ust = np.percentile(v[beden], [0.5, 99.5])
    return np.rint(np.clip((v.astype(np.float64) - alt) / (ust - alt), 0, 1) * 255).astype(np.uint8)


def kodla(hu):
    kodlar = np.array([k for k, _ in KIRILMA], dtype=np.float64)
    hular = np.array([h for _, h in KIRILMA], dtype=np.float64)
    return np.rint(np.interp(hu.astype(np.float64), hular, kodlar)).astype(np.uint8)


def eslestir(sinif, kural):
    taraf = None
    temel = sinif
    m = re.match(r"^(.*)_(left|right)$", sinif)
    for desen, e in kural["esleme"].items():
        if not any(c in desen for c in "()[]+|"):
            continue
        mm = re.fullmatch(desen, sinif)
        if mm:
            yapi = e["yapiKalibi"].format(None, *[g.lower() for g in mm.groups()])
            t = "sol" if "left" in mm.groups() else "sag" if "right" in mm.groups() else None
            return {**e, "yapi": yapi, "taraf": t}
    if sinif in kural["esleme"]:
        return {**kural["esleme"][sinif], "taraf": None}
    if m and m.group(1) in kural["esleme"]:
        temel = m.group(1)
        taraf = "sol" if m.group(2) == "left" else "sag"
        return {**kural["esleme"][temel], "taraf": taraf}
    return None


def main():
    klasor, ad, bilgi_yolu = sys.argv[1:4]
    bilgi = json.load(open(bilgi_yolu, encoding="utf-8"))
    kural = json.load(open(os.path.join(KOK, "veri-hatti/kurallar/goruntu-etiketleri.json"), encoding="utf-8"))
    yapilar = {y["id"]: y for y in json.load(open(os.path.join(KOK, "site/veri/yapilar.json"), encoding="utf-8"))["yapilar"]}

    mr = bilgi["tur"] == "MR"
    if mr:
        ct, aralik, srow = nifti(os.path.join(klasor, "mri.nii.gz"), "<i2")
        ct = yonlendir(ct.astype(np.float32), srow)
        # Vücut: en parlak değerlerin onda birinden parlak vokseller (MR'da hava sinyalsizdir)
        beden = ct > 0.1 * np.percentile(ct, 99.5)
    else:
        ct, aralik, srow = nifti(os.path.join(klasor, "ct.nii.gz"), "<i2")
        ct = yonlendir(ct.astype(np.int16), srow)
        beden = ct > -500
    egik = egim(srow)

    # Vücudun dışındaki havayı kırp (kenar payı 4 voksel)
    sinir = []
    for eksen in range(3):
        diger = tuple(e for e in range(3) if e != eksen)
        dolu = np.where(beden.any(axis=diger))[0]
        sinir.append((max(0, dolu.min() - 4), min(ct.shape[eksen], dolu.max() + 5)))
    kes = tuple(slice(a, b) for a, b in sinir)
    if bilgi.get("kirpmaYok"):
        # Başka bir ızgarayla (ör. kesit fotoğrafları) hizalı hacim: kırpılmaz
        kes = (slice(None),) * 3
    ct = ct[kes]
    beden = beden[kes]
    nz, ny, nx = ct.shape

    etiket = np.zeros(ct.shape, dtype=np.uint8)
    kayitlar = []
    alinmayan = []
    otomatik_yolu = os.path.join(klasor, "otomatik.json")
    otomatik = set(json.load(open(otomatik_yolu, encoding="utf-8"))) if os.path.exists(otomatik_yolu) else set()
    dosyalar_ = sorted(os.listdir(os.path.join(klasor, "segmentations")),
                       key=lambda d: (d.removesuffix(".nii.gz") not in otomatik, d))
    for dosya in dosyalar_:
        sinif = dosya.removesuffix(".nii.gz")
        e = eslestir(sinif, kural)
        if e is None:
            alinmaz = kural.get("alinmayan", {})
            if sinif not in alinmaz and sinif.removesuffix("_left").removesuffix("_right") not in alinmaz:
                alinmayan.append(sinif)
            continue
        yol = os.path.join(klasor, "segmentations", dosya)
        if len(gzip.open(yol).read(352)) < 352:
            print(f"{sinif}: dosya boş, atlandı")
            continue
        maske, _, srow2 = nifti(yol, "u1")
        maske = yonlendir(maske, srow2)[kes] > 0
        if not maske.any():
            continue
        if e["yapi"] not in yapilar:
            raise SystemExit(f"{sinif}: yapi kaydı yok: {e['yapi']}")
        for ek in e.get("ekYapilar", []):
            if ek not in yapilar:
                raise SystemExit(f"{sinif}: ek yapı kaydı yok: {ek}")
        no = len(kayitlar) + 1
        if no > 255:
            raise SystemExit("255'ten çok etiket")
        etiket[maske] = no
        zz, yy, xx = np.nonzero(maske)
        renk = e.get("renk") or kural["kategoriler"][e["kategori"]]
        kayit = {
            "no": no,
            "sinif": sinif,
            "yapi": e["yapi"],
            "kategori": e["kategori"],
            "renk": renk,
            "merkez": [int(np.median(xx)), int(np.median(yy)), int(np.median(zz))],
            "kutu": [int(xx.min()), int(yy.min()), int(zz.min()), int(xx.max()), int(yy.max()), int(zz.max())],
        }
        if e.get("taraf") and not e.get("tarafsiz"):
            kayit["taraf"] = e["taraf"]
        if e.get("ekYapilar"):
            kayit["ekYapilar"] = e["ekYapilar"]
        if e.get("yaklasik"):
            kayit["yaklasik"] = True
        if sinif in otomatik:
            kayit["otomatik"] = True
        if e.get("sorulmaz") and not (bilgi.get("duzeySorulur") and re.fullmatch(DUZEY_SINIFI, sinif)):
            kayit["sorulmaz"] = True
        for alan in ("yer", "kesim"):
            if e.get(alan):
                kayit[alan] = e[alan]
        if e.get("yer") and e["yer"] not in yapilar:
            raise SystemExit(f"{sinif}: yer kaydı yok: {e['yer']}")
        kayitlar.append(kayit)

    # Üst üste binen sınıflarda sonraki yazılanın kalan voksel sayısı (görünür hacim)
    sayim = np.bincount(etiket.ravel(), minlength=len(kayitlar) + 1)
    for k in kayitlar:
        k["voksel"] = int(sayim[k["no"]])
    kayitlar = [k for k in kayitlar if k["voksel"] > 0]

    hedef = os.path.join(KOK, "site/goruntuleme", ad)
    os.makedirs(hedef, exist_ok=True)
    kod = mr_kodla(ct, beden) if mr else kodla(ct)
    for eski in os.listdir(hedef):
        if eski.endswith(".u8.gz"):
            os.remove(os.path.join(hedef, eski))
    bloklar = []
    for i, z0 in enumerate(range(0, nz, BLOK)):
        z1 = min(nz, z0 + BLOK)
        yol = os.path.join(hedef, f"blok-{i:03d}.u8.gz")
        with open(yol, "wb") as f:
            f.write(gzip.compress(kod[z0:z1].tobytes() + etiket[z0:z1].tobytes(), compresslevel=9, mtime=0))
        bloklar.append({"dosya": f"{ad}/blok-{i:03d}.u8.gz", "bayt": os.path.getsize(yol)})
    dosyalar = {"blok": BLOK, "bloklar": bloklar}

    veri_yolu = os.path.join(KOK, "site/veri/goruntuleme.json")
    veri = json.load(open(veri_yolu, encoding="utf-8")) if os.path.exists(veri_yolu) else {"surum": 1, "setler": []}
    onceki_ek = veri.get("ekSetler", [])
    veri = {"surum": 1, "lisans": LISANS, "setler": veri.get("setler", [])}
    # MR'da kod birimsiz sinyaldir; tablo kodu kendisine eşler (pencere 0-255 üzerinde çalışır)
    kodlama = [[0, 0], [255, 255]] if mr else [[k, h] for k, h in KIRILMA]
    kayit = {
        "ad": ad,
        **{k: v for k, v in bilgi.items() if k not in ("kaynak", "ayriKayit", "kirpmaYok", "duzeySorulur")},
        "boyut": [nx, ny, nz],
        "aralik": [round(float(a), 4) for a in aralik],
        "kodlama": kodlama,
        **({"egim": round(egik, 1)} if egik >= 0.1 else {}),
        "dosyalar": dosyalar,
        "kaynak": bilgi["kaynak"],
        "etiketler": kayitlar,
    }
    ek = sorted(set(onceki_ek) - {f"{ad}/set.json"})
    veri["setler"] = [s for s in veri["setler"] if s["ad"] != ad]
    if bilgi.get("ayriKayit"):
        with open(os.path.join(hedef, "set.json"), "w", encoding="utf-8") as f:
            f.write(json.dumps({"surum": 1, "lisans": bilgi["kaynak"]["lisans"], "set": kayit}, ensure_ascii=False, indent=1) + "\n")
        ek = sorted(ek + [f"{ad}/set.json"])
    else:
        veri["setler"].append(kayit)
    veri["setler"].sort(key=lambda s: s["ad"])
    if ek:
        veri["ekSetler"] = ek
    with open(veri_yolu, "w", encoding="utf-8") as f:
        f.write(json.dumps(veri, ensure_ascii=False, indent=1) + "\n")
    toplam = sum(b["bayt"] for b in bloklar)
    print(f"{ad}: {nx}x{ny}x{nz}, {len(kayitlar)} etiket; {len(bloklar)} blok, {toplam / 1e6:.2f} MB, en büyük blok {max(b['bayt'] for b in bloklar) / 1e3:.0f} KB")
    if alinmayan:
        print("Eşlemesi olmayan sınıflar:", ", ".join(alinmayan))


if __name__ == "__main__":
    main()
