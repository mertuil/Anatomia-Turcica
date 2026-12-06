# -*- coding: utf-8 -*-
"""
Model dışa aktarımı (VERI-HATTI.md, model hattı 5. adım).

Eşleme tablosundaki (veri-hatti/esleme/iskelet-esleme.csv) "al" ve "birlestir"
satırlarını Z-Anatomy'nin Blender dosyasından okur ve her yapıyı ayrı bir ağ
olarak tek bir GLB'ye yazar. Kaynak dosyayı değiştirmez (kaydetmez).

Yaptıkları:
- Değiştiriciler (Subdivision, Boolean, Mirror) uygulanır; dünya dönüşümü ağın
  içine işlenir. Böylece ağlar sahnede olduğu yerde, dönüşümsüz durur.
- Ağ adı yapı kimliği ile taraftan oluşur: femur_sag, femur_sol, corpus_sterni.
- Sağ ve sol aynı ağ verisini paylaşıyorsa (Z-Anatomy'de çoğu çift böyledir)
  sol taraf, sağın ağını orta düzleme göre aynalayan bir düğüm olarak yazılır.
  Dosya boyutu böylece yarıya yakın küçülür.
- Malzemeler tek bir malzemeye indirilir; kemik, eklem kıkırdağı, diş tacı ve
  diş kökü ayrımı köşe rengi (COLOR_0) olarak saklanır. Sayfa kendi malzemesini
  kullanır, renk ayrımını bu köşe renginden alır.
- "birlestir" satırları (aynı kimliği taşıyan nesneler) tek ağda toplanır.

Blender arka planda çalıştırır (depo kökünde):

  /Applications/Blender.app/Contents/MacOS/Blender --background \
      --factory-startup --disable-autoexec \
      ham/z-anatomy/acik/Z-Anatomy/Startup.blend \
      --python veri-hatti/disa-aktar.py -- \
      --esleme veri-hatti/esleme/iskelet-esleme.csv \
      --cikti ham/z-anatomy/disa-aktarim/iskelet.glb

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
from mathutils import Matrix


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


# Malzeme sınıfı -> ekranda görünecek renk (sRGB). Sayfadaki vurgu renkleri bu
# rengin üzerine biner; burada yalnız doku ayrımı tutulur.
SINIF_RENGI = {
    "kemik": dogrusal((232, 222, 200)),
    "kikirdak": dogrusal((170, 198, 214)),
    "dis": dogrusal((246, 244, 236)),
    "dis-koku": dogrusal((226, 208, 166)),
    "dentin": dogrusal((228, 204, 156)),
}


def malzeme_sinifi(ad):
    """Z-Anatomy malzeme adını doku sınıfına çevirir."""
    a = (ad or "").lower()
    if a.startswith("cartilage"):
        return "kikirdak"
    if a.startswith("teeth-roots"):
        return "dis-koku"
    if a.startswith("teeth"):
        return "dis"
    if a.startswith("dentine"):
        return "dentin"
    return "kemik"  # Bone, Bone-1..8, Suture-N ve adsız yuvalar


def pisir(nesne, kopya, dg, malzeme, ad):
    """Nesnenin değiştiricileri uygulanmış, dünya dönüşümü işlenmiş, köşe
    renkleri yazılmış yeni bir ağını döndürür."""
    degerlendirilmis = kopya.evaluated_get(dg)
    ag = bpy.data.meshes.new_from_object(degerlendirilmis, preserve_all_data_layers=True, depsgraph=dg)
    ag.name = ad

    # Köşe renkleri: her yüzün malzeme yuvasından doku sınıfı.
    yuva_rengi = [SINIF_RENGI[malzeme_sinifi(m.name if m else None)] for m in ag.materials] or [SINIF_RENGI["kemik"]]
    siniflar = sorted({malzeme_sinifi(m.name if m else None) for m in ag.materials} or {"kemik"})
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
    os.makedirs(os.path.dirname(os.path.abspath(cikti)), exist_ok=True)

    with open(esleme_yolu, encoding="utf-8", newline="") as f:
        satirlar = [s for s in csv.DictReader(f) if s["islem"] in ("al", "birlestir")]

    # yapı kimliği -> Z-Anatomy adları (birleştirilenler aynı kimlikte toplanır)
    yapilar = {}
    for s in satirlar:
        yapilar.setdefault(s["yapi_id"], []).append(s["z_anatomy_adi"])

    sahne = bpy.context.scene
    gecici = bpy.data.collections.new("AT_gecici")
    hedef = bpy.data.collections.new("AT_disa_aktarim")
    sahne.collection.children.link(gecici)
    sahne.collection.children.link(hedef)

    malzeme = bpy.data.materials.new("iskelet")
    malzeme.use_nodes = True

    # 1) Kaynak nesnelerin görünür kopyaları: gizli ya da katman dışı nesnelerin
    #    değiştiricileri de böylece hesaplanır.
    kaynak = {}  # (z adı, yan) -> (asıl nesne, kopya)
    eksik = []
    for yid, adlar in yapilar.items():
        for z in adlar:
            bulundu = False
            for yan in ("", ".r", ".l"):
                nesne = bpy.data.objects.get(z + yan)
                if nesne is None or nesne.type != "MESH" or len(nesne.data.polygons) == 0:
                    continue
                kopya = nesne.copy()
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

    def nesne_ekle(ad, ag, yid, taraf, donusum=None, paylasimli=False, siniflar=()):
        o = bpy.data.objects.new(ad, ag)
        if donusum is not None:
            o.matrix_world = donusum
        o["yapi"] = yid
        o["taraf"] = taraf
        hedef.objects.link(o)
        en_kucuk, en_buyuk = kutu(ag)
        rapor.append({
            "ag": ad, "yapi": yid, "taraf": taraf, "ucgen": ucgen_say(ag),
            "paylasimli": paylasimli, "siniflar": list(siniflar),
            "kutu_min": en_kucuk, "kutu_max": en_buyuk,
        })
        return o

    for yid in sorted(yapilar):
        adlar = yapilar[yid]
        cift = all((z, ".r") in kaynak and (z, ".l") in kaynak for z in adlar)
        tek = all((z, "") in kaynak for z in adlar)
        if not cift and not tek:
            raise SystemExit(f"{yid}: sağ ve sol ya da tek nesne beklenirdi: {adlar}")

        if tek:
            parcalar, siniflar = [], set()
            for z in adlar:
                nesne, kopya = kaynak[(z, "")]
                ag, s = pisir(nesne, kopya, dg, malzeme, yid)
                parcalar.append(ag)
                siniflar.update(s)
            ag = parcalar[0] if len(parcalar) == 1 else birlestir(parcalar, yid)
            ag.name = yid
            nesne_ekle(yid, ag, yid, "tek", siniflar=sorted(siniflar))
            continue

        if len(adlar) != 1:
            raise SystemExit(f"{yid}: çift yapıda birleştirme desteklenmiyor")
        z = adlar[0]
        sag, sag_kopya = kaynak[(z, ".r")]
        sol, sol_kopya = kaynak[(z, ".l")]
        ag_sag, siniflar = pisir(sag, sag_kopya, dg, malzeme, yid)
        fark = sol.matrix_world @ sag.matrix_world.inverted()
        ayni_veri = sag.data == sol.data and [m.type for m in sag.modifiers] == [m.type for m in sol.modifiers]
        aynali = all(abs(fark[i][j] - ayna[i][j]) < 1e-4 for i in range(4) for j in range(4))
        if ayni_veri and aynali:
            nesne_ekle(f"{yid}_sag", ag_sag, yid, "sag", paylasimli=True, siniflar=siniflar)
            nesne_ekle(f"{yid}_sol", ag_sag, yid, "sol", donusum=ayna, paylasimli=True, siniflar=siniflar)
        else:
            ag_sag.name = f"{yid}_sag"
            ag_sol, siniflar_sol = pisir(sol, sol_kopya, dg, malzeme, f"{yid}_sol")
            nesne_ekle(f"{yid}_sag", ag_sag, yid, "sag", siniflar=siniflar)
            nesne_ekle(f"{yid}_sol", ag_sol, yid, "sol", siniflar=siniflar_sol)

    # 2) Kopyaları kaldır, yalnız yeni nesneleri seç.
    for _, kopya in kaynak.values():
        bpy.data.objects.remove(kopya)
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
    ozet = {
        "blender": bpy.app.version_string,
        "kaynak": bpy.data.filepath,
        "yapi_sayisi": len(yapilar),
        "ag_sayisi": len(rapor),
        "ucgen_toplami": sum(r["ucgen"] for r in rapor),
        "tekil_ucgen": sum(r["ucgen"] for r in rapor if not (r["paylasimli"] and r["taraf"] == "sol")),
        "paylasimli_cift": sum(1 for r in rapor if r["paylasimli"] and r["taraf"] == "sag"),
        "atlanan_secenekler": atlanan,
    }
    with open(rapor_yolu, "w", encoding="utf-8") as f:
        json.dump({"ozet": ozet, "aglar": rapor}, f, ensure_ascii=False, indent=1)
    print("DISA-AKTARIM:", json.dumps(ozet, ensure_ascii=False))


main()
