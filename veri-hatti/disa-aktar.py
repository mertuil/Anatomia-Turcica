# -*- coding: utf-8 -*-
"""
Model dışa aktarımı (VERI-HATTI.md, model hattı 5. adım).

Bir eşleme tablosundaki (veri-hatti/esleme/<model>-esleme.csv) "al" ve
"birlestir" satırlarını Z-Anatomy'nin Blender dosyasından okur ve her yapıyı
ayrı bir ağ olarak tek bir GLB'ye yazar. Kaynak dosyayı değiştirmez (kaydetmez).

Yaptıkları:
- Değiştiriciler (Subdivision, Boolean, Mirror) uygulanır; dünya dönüşümü ağın
  içine işlenir. Böylece ağlar sahnede olduğu yerde, dönüşümsüz durur.
- Eğri nesneler (damarlar, sinirler, bronşlar) ağa çevrilir. Kaynaktaki eğri
  çözünürlüğü çok yüksektir; çevirmeden önce nesnenin bir kopyasında düşürülür
  (--egri-cozunurluk, --egri-kesit).
- Ağ adı yapı kimliği ile taraftan oluşur: femur_sag, femur_sol, corpus_sterni.
  Düğümün ek bilgisine (glTF extras) yapı kimliği ve taraf yazılır. Blender
  nesne adını 63 bayta kırptığı için daha uzun ağ adı ek bilgiye de ("ag")
  yazılır; ağın adı varsa odur, yoksa düğümün adıdır.
- Sağ ve sol aynı ağ verisini paylaşıyorsa (Z-Anatomy'de çoğu çift böyledir)
  sol taraf, sağın ağını orta düzleme göre aynalayan bir düğüm olarak yazılır.
  Dosya boyutu böylece yarıya yakın küçülür.
- Malzemeler tek bir malzemeye indirilir; doku ayrımı (kemik, kıkırdak, kas,
  tendon, bağ, arter, ven, sinir ...) köşe rengi (COLOR_0) olarak saklanır.
  Renkler bizim paletimizdir; sayfa kendi malzemesini kullanır, renk ayrımını
  bu köşe renginden alır. Kaynakta yanlış malzeme taşıyan birkaç nesnenin sınıfı
  elle verilir (MALZEME_DUZELTMESI).
- "birlestir" satırları (aynı kimliği taşıyan nesneler) tek ağda toplanır.
- Yan sonekleri: sağ nesne ".r", sol nesne ".l" ile biter. Kaynakta birkaç
  nesnenin soneki eksiktir; çift yapıda soneksiz nesne eksik olan yanı doldurur.
  Tablodaki taraf "tek" ise yapının bütün nesneleri (iki yarım dahil) tek ağda
  toplanır.

Blender arka planda çalıştırır (depo kökünde):

  /Applications/Blender.app/Contents/MacOS/Blender --background \
      --factory-startup --disable-autoexec \
      ham/z-anatomy/acik/Z-Anatomy/Startup.blend \
      --python veri-hatti/disa-aktar.py -- \
      --esleme veri-hatti/esleme/iskelet-esleme.csv \
      --cikti ham/z-anatomy/disa-aktarim/iskelet.glb

Seçenekler:
  --varsayilan <sınıf>      Adı tabloda olmayan malzemenin doku sınıfı (varsayılan: kemik)
  --egri-cozunurluk <n>     Eğri boyunca ara nokta sayısı (varsayılan 3; kaynakta 12)
  --egri-kesit <n>          Eğri kesitinin çözünürlüğü (varsayılan 1; kaynakta 4)

Çıktı ham/ altındadır ve depoya girmez; yayınlanan dosyalar bu GLB'den
veri-hatti/sikistir.sh ile üretilir.
"""
import csv
import json
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector


def secenek(ad, varsayilan=None):
    """'--' işaretinden sonraki '--ad deger' seçeneğini okur."""
    if "--" not in sys.argv:
        return varsayilan
    kalan = sys.argv[sys.argv.index("--") + 1:]
    if ad in kalan and kalan.index(ad) + 1 < len(kalan):
        return kalan[kalan.index(ad) + 1]
    return varsayilan


def dogrusal(srgb):
    """0-255 sRGB üçlüsünü doğrusal renge çevirir (glTF köşe rengi doğrusaldır)."""
    def kanal(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(kanal(c) for c in srgb) + (1.0,)


# Doku sınıfı -> ekranda görünecek renk (sRGB). Palet bizimdir. Sayfadaki vurgu
# renkleri bu rengin üzerine biner; burada yalnız doku ayrımı tutulur.
SINIF_RENGI = {ad: dogrusal(renk) for ad, renk in {
    "kemik": (232, 222, 200),
    "kikirdak": (170, 198, 214),
    "dis": (246, 244, 236),
    "dis-koku": (226, 208, 166),
    "dentin": (228, 204, 156),
    "kas": (168, 70, 62),
    "tendon": (218, 224, 228),  # kemikten ayrılsın diye soğuk beyaz (kemik sıcak krem)
    "bag": (206, 218, 214),
    "fasya": (176, 196, 204),
    "bursa": (84, 164, 180),
    "kapsul": (164, 150, 204),
    "arter": (196, 52, 48),
    "ven": (58, 88, 182),
    "pulmoner-arter": (88, 110, 190),
    "pulmoner-ven": (204, 84, 84),
    "kalp": (172, 62, 56),
    "sinir": (226, 196, 84),
    "lenf": (124, 174, 112),
    "beyin": (222, 178, 162),
    "beyin-ic": (230, 198, 176),
    "beyaz-cevher": (238, 234, 224),
    "beyincik": (204, 152, 132),
    "cekirdek": (188, 122, 92),
    "bos": (132, 198, 212),
    "akciger": (218, 152, 150),
    "bronz": (204, 196, 186),
    "organ": (176, 98, 86),
    "bez": (212, 160, 96),
    "bagirsak": (212, 150, 140),
    "mukoza": (202, 112, 122),
    "safra": (112, 142, 76),
    "periton": (228, 190, 152),
    "yag": (234, 204, 124),
    "kanal": (212, 212, 202),
    "goz": (236, 236, 230),
    "kornea": (198, 218, 228),
    "iris": (92, 72, 52),
    "siyah": (24, 24, 24),
    "deri": (224, 174, 152),
    "tirnak": (240, 212, 202),
}.items()}

# Z-Anatomy malzeme adı (ya da adın başı) -> doku sınıfı. İlk uyan geçerlidir.
MALZEME_SINIFI = [
    ("cartilage", "kikirdak"), ("teeth-roots", "dis-koku"), ("teeth", "dis"), ("dentine", "dentin"),
    ("bone", "kemik"), ("suture", "kemik"),
    ("tendon", "tendon"), ("ligament", "bag"), ("fascia", "fasya"), ("bursa", "bursa"),
    ("articular capsule", "kapsul"),
    ("pulmonary artery", "pulmoner-arter"), ("pulmonary vein", "pulmoner-ven"),
    ("artery", "arter"), ("vein", "ven"), ("heart", "kalp"),
    ("nerve", "sinir"), ("lymph", "lenf"),
    ("brain-inner", "beyin-ic"), ("brain", "beyin"), ("white matter", "beyaz-cevher"),
    ("cerebellum", "beyincik"), ("nucleus", "cekirdek"), ("lcr", "bos"),
    ("frontal lobe", "beyin"), ("parietal lobe", "beyin"), ("occipital lobe", "beyin"),
    ("temporal lobe", "beyin"), ("limbic lobe", "beyin"), ("insula", "beyin"), ("interlobar sulci", "beyin"),
    ("lung", "akciger"), ("bronchi", "bronz"),
    ("mucosa", "mukoza"), ("intestine", "bagirsak"), ("gland", "bez"),
    ("biliary", "safra"), ("gallbladder", "safra"), ("peritoneum", "periton"), ("fat", "yag"),
    ("ductus", "kanal"), ("eye", "goz"), ("cornea", "kornea"), ("iris", "iris"), ("black", "siyah"),
    ("skin", "deri"), ("nail", "tirnak"), ("organ", "organ"),
    # Kas malzemeleri hareket türüne göre adlandırılmıştır.
    ("abductor", "kas"), ("adductor", "kas"), ("biarticular", "kas"), ("depressor", "kas"),
    ("diaphragm", "kas"), ("extension", "kas"), ("extensor", "kas"), ("external rotation", "kas"),
    ("flexion", "kas"), ("ingestion", "kas"), ("internal rotator", "kas"), ("levator", "kas"),
    ("masticator", "kas"), ("orbicularis", "kas"), ("phonation", "kas"), ("superficial", "kas"),
    ("trapezius", "kas"), ("muscular", "kas"),
]
VARSAYILAN_SINIF = secenek("--varsayilan", "kemik")
if VARSAYILAN_SINIF not in SINIF_RENGI:
    raise SystemExit(f"--varsayilan: bilinmeyen doku sınıfı {VARSAYILAN_SINIF}")
TANINMAYAN = set()

# Kaynakta yanlış malzeme taşıyan nesneler: nesne adı (yan soneki olmadan) -> doku sınıfı.
# Bu nesnelerin bütün yüzleri malzemeye bakılmadan bu sınıfın rengini alır.
MALZEME_DUZELTMESI = {
    "Hypoglossal nerve (XII)": "sinir",  # kaynakta "Bone-4" malzemesi taşır
    # Hipofizin iki lobu ve epifiz kaynakta beyin çekirdeklerinin malzemesini ("Nucleus") taşır.
    "Adenohypophysis": "bez",
    "Neurohypophysis": "bez",
    "Pineal gland": "bez",
    # Zonula lifleri kaynakta kas malzemesi taşır; merceği asan bağ lifleridir.
    "Zonular fibres": "bag",
}
DUZELTILEN = set()


def yansiz_ad(ad):
    """Nesne adından yan sonekini (".r", ".l") atar."""
    return ad[:-2] if ad[-2:] in (".r", ".l") else ad


def malzeme_sinifi(ad):
    """Z-Anatomy malzeme adını doku sınıfına çevirir."""
    a = (ad or "").lower()
    for bas, sinif in MALZEME_SINIFI:
        if a.startswith(bas):
            return sinif
    if a:
        TANINMAYAN.add(ad)
    return VARSAYILAN_SINIF  # adsız yuvalar ve tabloda olmayan malzemeler


def pisir(nesne, kopya, dg, malzeme, ad):
    """Nesnenin değiştiricileri uygulanmış, dünya dönüşümü işlenmiş, köşe
    renkleri yazılmış yeni bir ağını döndürür."""
    degerlendirilmis = kopya.evaluated_get(dg)
    ag = bpy.data.meshes.new_from_object(degerlendirilmis, preserve_all_data_layers=True, depsgraph=dg)
    ag.name = ad

    # Köşe renkleri: her yüzün malzeme yuvasından doku sınıfı. Kaynakta yanlış malzeme
    # taşıyan nesnede (MALZEME_DUZELTMESI) bütün yuvalar düzeltilmiş sınıfı alır.
    duzeltme = MALZEME_DUZELTMESI.get(yansiz_ad(nesne.name))
    if duzeltme:
        DUZELTILEN.add(nesne.name)
    yuva_sinifi = [duzeltme or malzeme_sinifi(m.name if m else None) for m in ag.materials] or [duzeltme or VARSAYILAN_SINIF]
    yuva_rengi = [SINIF_RENGI[s] for s in yuva_sinifi]
    siniflar = sorted(set(yuva_sinifi))
    yuz_sayisi = len(ag.polygons)
    yuva = np.zeros(yuz_sayisi, dtype=np.int32)
    kose_sayisi = np.zeros(yuz_sayisi, dtype=np.int32)
    ag.polygons.foreach_get("material_index", yuva)
    ag.polygons.foreach_get("loop_total", kose_sayisi)
    yuva = np.clip(yuva, 0, len(yuva_rengi) - 1)
    renkler = np.array(yuva_rengi, dtype=np.float32)[np.repeat(yuva, kose_sayisi)]
    for eski in list(ag.color_attributes):
        ag.color_attributes.remove(eski)
    oznitelik = ag.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
    oznitelik.data.foreach_set("color", renkler.reshape(-1))
    ag.color_attributes.active_color = oznitelik
    ag.color_attributes.render_color_index = 0

    # Tek malzeme.
    ag.materials.clear()
    ag.materials.append(malzeme)
    ag.polygons.foreach_set("material_index", np.zeros(yuz_sayisi, dtype=np.int32))

    # Dünya dönüşümünü ağa işle. Aynalı dönüşüm yüzleri ters çevirir; düzelt.
    donusum = nesne.matrix_world.copy()
    ag.transform(donusum)
    if donusum.determinant() < 0:
        ag.flip_normals()
    ag.update()
    return ag, siniflar


def birlestir(aglar, ad):
    """Birden çok ağı tek ağda toplar. Köşe renkleri, parçaların renk dizileri
    uç uca eklenerek yeniden yazılır (bmesh yüz ve köşe sırasını korur)."""
    renkler = []
    for ag in aglar:
        r = np.zeros(len(ag.loops) * 4, dtype=np.float32)
        ag.color_attributes["Col"].data.foreach_get("color", r)
        renkler.append(r)
    bm = bmesh.new()
    for ag in aglar:
        bm.from_mesh(ag)
    yeni = bpy.data.meshes.new(ad)
    bm.to_mesh(yeni)
    bm.free()
    for m in aglar[0].materials:
        yeni.materials.append(m)
    for eski in list(yeni.color_attributes):
        yeni.color_attributes.remove(eski)
    tum_renkler = np.concatenate(renkler)
    if len(tum_renkler) != len(yeni.loops) * 4:
        raise SystemExit(f"{ad}: birleştirmede köşe sayısı değişti")
    oznitelik = yeni.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
    oznitelik.data.foreach_set("color", tum_renkler)
    yeni.color_attributes.active_color = oznitelik
    yeni.color_attributes.render_color_index = 0
    yeni.update()
    for ag in aglar:
        bpy.data.meshes.remove(ag)
    return yeni


def ucgen_say(ag):
    ag.calc_loop_triangles()
    return len(ag.loop_triangles)


def kutu(ag):
    k = np.zeros(len(ag.vertices) * 3, dtype=np.float32)
    ag.vertices.foreach_get("co", k)
    k = k.reshape(-1, 3)
    return [round(float(x), 5) for x in k.min(axis=0)], [round(float(x), 5) for x in k.max(axis=0)]


def main():
    esleme_yolu = secenek("--esleme")
    cikti = secenek("--cikti")
    if not esleme_yolu or not cikti:
        raise SystemExit("--esleme <csv> ve --cikti <glb> gerekli")
    egri_cozunurluk = int(secenek("--egri-cozunurluk", "3"))
    egri_kesit = int(secenek("--egri-kesit", "1"))
    os.makedirs(os.path.dirname(os.path.abspath(cikti)), exist_ok=True)

    with open(esleme_yolu, encoding="utf-8", newline="") as f:
        satirlar = [s for s in csv.DictReader(f) if s["islem"] in ("al", "birlestir")]

    # yapı kimliği -> Z-Anatomy adları (birleştirilenler aynı kimlikte toplanır) ve taraf.
    # Taraf "sag" ya da "sol" olan satır, yanı adında yazan bir nesnedir (sistem-tablosu.mjs,
    # yanAdi): çift yapının yalnız o yanıdır.
    yapilar, taraflar, yan_satirlari = {}, {}, {}
    for s in satirlar:
        yapilar.setdefault(s["yapi_id"], []).append(s["z_anatomy_adi"])
        t = s["taraf"]
        if t in ("sag", "sol"):
            yan_satirlari[(s["yapi_id"], s["z_anatomy_adi"])] = t
            t = "cift"
        taraflar.setdefault(s["yapi_id"], set()).add(t)
    for yid, t in taraflar.items():
        if len(t) != 1 or next(iter(t)) not in ("cift", "tek"):
            raise SystemExit(f"{yid}: eşleme tablosunda taraf tutarsız: {sorted(t)}")

    sahne = bpy.context.scene
    gecici = bpy.data.collections.new("AT_gecici")
    hedef = bpy.data.collections.new("AT_disa_aktarim")
    sahne.collection.children.link(gecici)
    sahne.collection.children.link(hedef)

    model_adi = os.path.splitext(os.path.basename(cikti))[0]
    malzeme = bpy.data.materials.new(model_adi)
    malzeme.use_nodes = True

    def dolu(nesne):
        if nesne is None:
            return False
        if nesne.type == "MESH":
            return len(nesne.data.polygons) > 0
        if nesne.type == "CURVE":
            return len(nesne.data.splines) > 0
        return False

    # 1) Kaynak nesnelerin görünür kopyaları: gizli ya da katman dışı nesnelerin
    #    değiştiricileri de böylece hesaplanır. Eğrilerin verisi de kopyalanır ve
    #    çözünürlüğü kopyada düşürülür; kaynak veri değişmez.
    kaynak = {}  # (z adı, yan) -> (asıl nesne, kopya)
    gecici_veri = []
    eksik = []
    for yid, adlar in yapilar.items():
        for z in adlar:
            bulundu = False
            for yan in ("", ".r", ".l"):
                nesne = bpy.data.objects.get(z + yan)
                if not dolu(nesne):
                    continue
                kopya = nesne.copy()
                if nesne.type == "CURVE":
                    kopya.data = nesne.data.copy()
                    kopya.data.resolution_u = min(nesne.data.resolution_u, egri_cozunurluk)
                    kopya.data.render_resolution_u = 0
                    kopya.data.bevel_resolution = min(nesne.data.bevel_resolution, egri_kesit)
                    gecici_veri.append(kopya.data)
                kopya.hide_viewport = False
                kopya.hide_render = False
                gecici.objects.link(kopya)
                kopya.hide_set(False)
                kaynak[(z, yan)] = (nesne, kopya)
                bulundu = True
            if not bulundu:
                eksik.append(z)
    if eksik:
        raise SystemExit(f"Dosyada bulunamayan nesneler: {eksik}")

    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()

    ayna = Matrix.Scale(-1.0, 4, (1.0, 0.0, 0.0))
    rapor = []
    uyarilar = []
    uzun_adlar = []
    yan_duzeltilen = []

    def orta_x(nesne):
        """Nesnenin sınır kutusunun dünya uzayındaki x ortası."""
        koseler = [nesne.matrix_world @ Vector(k) for k in nesne.bound_box]
        return (min(k.x for k in koseler) + max(k.x for k in koseler)) / 2

    def nesne_ekle(ad, ag, yid, taraf, donusum=None, paylasimli=False, siniflar=()):
        o = bpy.data.objects.new(ad, ag)
        if donusum is not None:
            o.matrix_world = donusum
        o["yapi"] = yid
        o["taraf"] = taraf
        # Blender nesne adını 63 bayta kırpar, aynı ad varsa sonuna ".001" ekler. Ad
        # değiştiyse ağın tam adı ek bilgiye yazılır; sayfa ve denetim önce buna bakar.
        if o.name != ad:
            o["ag"] = ad
            uzun_adlar.append(ad)
        hedef.objects.link(o)
        en_kucuk, en_buyuk = kutu(ag)
        if donusum is not None:
            en_kucuk, en_buyuk = [-en_buyuk[0], en_kucuk[1], en_kucuk[2]], [-en_kucuk[0], en_buyuk[1], en_buyuk[2]]
        rapor.append({
            "ag": ad, "yapi": yid, "taraf": taraf, "ucgen": ucgen_say(ag),
            "paylasimli": paylasimli, "siniflar": list(siniflar),
            "kutu_min": en_kucuk, "kutu_max": en_buyuk,
        })
        # Blender'da +X hastanın soludur: sağ ağ eksi tarafta, sol ağ artı tarafta olmalı.
        orta = (en_kucuk[0] + en_buyuk[0]) / 2
        if (taraf == "sag" and orta > 0.002) or (taraf == "sol" and orta < -0.002):
            uyarilar.append(f"{ad}: taraf {taraf} ama ağın ortası x={orta:.4f}")
        return o

    def topla(parcalar_kaynagi, ad):
        """(nesne, kopya) listesini tek ağda toplar."""
        parcalar, siniflar = [], set()
        for nesne, kopya in parcalar_kaynagi:
            ag, s = pisir(nesne, kopya, dg, malzeme, ad)
            parcalar.append(ag)
            siniflar.update(s)
        ag = parcalar[0] if len(parcalar) == 1 else birlestir(parcalar, ad)
        ag.name = ad
        return ag, sorted(siniflar)

    for yid in sorted(yapilar):
        adlar = yapilar[yid]
        if next(iter(taraflar[yid])) == "tek":
            hepsi = [kaynak[(z, yan)] for z in adlar for yan in ("", ".r", ".l") if (z, yan) in kaynak]
            ag, siniflar = topla(hepsi, yid)
            nesne_ekle(yid, ag, yid, "tek", siniflar=siniflar)
            continue

        # Çift yapı: her adın sağ ve sol nesnesi. Soneksiz nesne eksik yanı doldurur.
        saglar, sollar = [], []
        for z in adlar:
            yan = yan_satirlari.get((yid, z))
            if yan:
                (saglar if yan == "sag" else sollar).append(kaynak[(z, "")])
                continue
            sag = (z, ".r") if (z, ".r") in kaynak else None
            sol = (z, ".l") if (z, ".l") in kaynak else None
            if (z, "") in kaynak:
                if sag is None and sol is not None:
                    sag = (z, "")
                elif sol is None and sag is not None:
                    sol = (z, "")
            if sag is None or sol is None:
                raise SystemExit(f"{yid}: çift yapıda sağ ve sol nesne beklenirdi: {z}")
            # Kaynakta birkaç nesnenin yan soneki ters verilmiştir (".l" nesnesi sağdadır).
            # Blender'da +X hastanın soludur: iki nesne açıkça ters taraftaysa yer değiştirilir.
            if orta_x(kaynak[sag][0]) > 0.002 and orta_x(kaynak[sol][0]) < -0.002:
                sag, sol = sol, sag
                yan_duzeltilen.append(z)
            saglar.append(kaynak[sag])
            sollar.append(kaynak[sol])

        if len(adlar) == 1:
            sag, sag_kopya = saglar[0]
            sol, sol_kopya = sollar[0]
            fark = sol.matrix_world @ sag.matrix_world.inverted()
            ayni_veri = sag.data == sol.data and [m.type for m in sag.modifiers] == [m.type for m in sol.modifiers]
            aynali = all(abs(fark[i][j] - ayna[i][j]) < 1e-4 for i in range(4) for j in range(4))
            if ayni_veri and aynali:
                ag_sag, siniflar = topla(saglar, f"{yid}_sag")
                nesne_ekle(f"{yid}_sag", ag_sag, yid, "sag", paylasimli=True, siniflar=siniflar)
                nesne_ekle(f"{yid}_sol", ag_sag, yid, "sol", donusum=ayna, paylasimli=True, siniflar=siniflar)
                continue
        ag_sag, siniflar_sag = topla(saglar, f"{yid}_sag")
        ag_sol, siniflar_sol = topla(sollar, f"{yid}_sol")
        nesne_ekle(f"{yid}_sag", ag_sag, yid, "sag", siniflar=siniflar_sag)
        nesne_ekle(f"{yid}_sol", ag_sol, yid, "sol", siniflar=siniflar_sol)

    # 2) Kopyaları kaldır, yalnız yeni nesneleri seç.
    for _, kopya in kaynak.values():
        bpy.data.objects.remove(kopya)
    for veri in gecici_veri:
        bpy.data.curves.remove(veri)
    bpy.context.view_layer.update()
    for o in bpy.context.view_layer.objects:
        try:
            o.select_set(False)
        except RuntimeError:
            pass
    for o in hedef.objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = hedef.objects[0]

    # 3) GLB. Y ekseni yukarı: X = hastanın solu, Y = yukarı, Z = ön.
    istenen = dict(
        filepath=cikti, export_format="GLB", use_selection=True, export_apply=False,
        export_yup=True, export_texcoords=False, export_normals=True, export_tangents=False,
        export_materials="EXPORT", export_vertex_color="ACTIVE", export_all_vertex_colors=False,
        export_active_vertex_color_when_no_material=True, export_extras=True,
        export_cameras=False, export_lights=False, export_animations=False,
        export_skins=False, export_morph=False,
    )
    gecerli = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    atlanan = sorted(k for k in istenen if k not in gecerli)
    bpy.ops.export_scene.gltf(**{k: v for k, v in istenen.items() if k in gecerli})

    rapor_yolu = os.path.splitext(cikti)[0] + "-rapor.json"
    sinif_sayimi = {}
    for r in rapor:
        for sinif in r["siniflar"]:
            sinif_sayimi[sinif] = sinif_sayimi.get(sinif, 0) + 1
    ozet = {
        "blender": bpy.app.version_string,
        "kaynak": bpy.data.filepath,
        "yapi_sayisi": len(yapilar),
        "ag_sayisi": len(rapor),
        "ucgen_toplami": sum(r["ucgen"] for r in rapor),
        "tekil_ucgen": sum(r["ucgen"] for r in rapor if not (r["paylasimli"] and r["taraf"] == "sol")),
        "paylasimli_cift": sum(1 for r in rapor if r["paylasimli"] and r["taraf"] == "sag"),
        "doku_siniflari": dict(sorted(sinif_sayimi.items())),
        "taninmayan_malzemeler": sorted(TANINMAYAN),
        "malzemesi_duzeltilen": sorted(DUZELTILEN),
        "adi_ek_bilgide": sorted(uzun_adlar),
        "uyarilar": uyarilar,
        "yan_soneki_ters": sorted(yan_duzeltilen),
        "atlanan_secenekler": atlanan,
    }
    with open(rapor_yolu, "w", encoding="utf-8") as f:
        json.dump({"ozet": ozet, "aglar": rapor}, f, ensure_ascii=False, indent=1)
    print("DISA-AKTARIM:", json.dumps(ozet, ensure_ascii=False))


main()
