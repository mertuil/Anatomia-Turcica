# -*- coding: utf-8 -*-
"""
Kas yapışma alanları (VERI-HATTI.md, "Yapışma alanları"; belgeler/KARARLAR.md, 154-157).

Z-Anatomy'nin "2: Muscular insertions" koleksiyonundaki alanlar, kasların kemik
üzerindeki origo ve insersiyo yerleridir. Her alan ayrı bir nesnedir; adı
"<kasın İngilizce adı>.o[n]l|r" (origo) ya da ".e[n]l|r" (insersiyo) biçimindedir ve
üzerinde durduğu kemiğe bağlıdır (üst nesne). Betik iki iş yapar:

1. Envanter (--incele <json>): her alanın adı, üst nesnesi (kemik), malzemeleri,
   dünya uzayındaki sınır kutusunun x ortası (yanı adından değil konumundan okumak
   için) ve ağ verisini paylaştığı nesneler. Çıktı ham/ altındadır;
   veri-hatti/yapisma-tablosu.mjs bundan eşleme tablosunu ve sayfanın verisini üretir.

2. Dışa aktarım (--esleme <csv> --cikti <glb>): eşleme tablosundaki ("al" ve "aynala"
   satırları) alanları tek bir GLB'ye yazar.
   - Kaynakta her alanda kalınlık (Solidify) ve yüzey yumuşatma (Subdivision)
     vardır. Alanın kendi ağı kemiğin yüzeyinden kopyalanmıştır ve yüzeyin tam
     üstünde durur; değiştiriciler uygulanmaz, ağ böylece yaklaşık on kat küçük
     kalır. Kemiği yumuşatılan (Subdivision) kıkırdaklardaki alanlarda yalnız
     yumuşatma uygulanır ki alan kıkırdağın yüzeyinde kalsın.
   - Yüzeyin yönü kemiğinkiyle aynı yapılır ve alan kemikten KALDIRMA kadar
     dışarı kaydırılır; sayfa alanları kemiğin önünde, kemiğin derinliğine göre
     çizer (site/js/sahne.js, ustGecis).
   - Sağ ve sol aynı veriyi paylaşıyorsa sol, sağın ağını orta düzleme göre
     aynalayan bir düğümdür (disa-aktar.py gibi). "aynala" satırı, kaynakta
     yalnız bir yanı bulunan alanın öbür yanıdır: aynı ağın aynası.
   - Düğümün adı ve ek bilgisindeki "alan" eşleme tablosundaki ağ adıdır.

Blender arka planda çalıştırır (depo kökünde):

  /Applications/Blender.app/Contents/MacOS/Blender --background \\
      --factory-startup --disable-autoexec \\
      ham/z-anatomy/acik/Z-Anatomy/Startup.blend \\
      --python veri-hatti/yapisma-aktar.py -- --incele ham/z-anatomy/envanter/yapisma.json

  ... --python veri-hatti/yapisma-aktar.py -- \\
      --esleme veri-hatti/esleme/yapisma-esleme.csv \\
      --cikti ham/z-anatomy/disa-aktarim/yapisma.glb

Kaynak dosya değiştirilmez (kaydedilmez).
"""
import csv
import json
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

KOLEKSIYON = "2:"
# Alanın kemikten dışarı kaydırıldığı uzaklık (metre). Sayfa hafif düzeyde
# sadeleştirilmiş kemiği çizer; alan, sadeleşmiş yüzeyin altında kalmasın diye.
KALDIRMA = 0.0006
AYNA = Matrix.Scale(-1.0, 4, (1.0, 0.0, 0.0))


def secenek(ad, varsayilan=None):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if ad in argv:
        i = argv.index(ad)
        if i + 1 < len(argv):
            return argv[i + 1]
    return varsayilan


def alanlar():
    return sorted(
        (o for o in bpy.data.objects
         if o.type == "MESH" and any(c.name.startswith(KOLEKSIYON) for c in o.users_collection)),
        key=lambda o: o.name)


def x_ortasi(nesne):
    koseler = [nesne.matrix_world @ Vector(k) for k in nesne.bound_box]
    return (min(k.x for k in koseler) + max(k.x for k in koseler)) / 2


def incele(cikti):
    kayitlar = []
    for o in alanlar():
        kayitlar.append({
            "ad": o.name,
            "ust": o.parent.name if o.parent else None,
            "malzemeler": [m.name for m in o.data.materials if m],
            "x": round(x_ortasi(o), 5),
            "veri": o.data.name,
            "aynali": o.matrix_world.determinant() < 0,
            "ucgen": sum(len(p.vertices) - 2 for p in o.data.polygons),
        })
    os.makedirs(os.path.dirname(os.path.abspath(cikti)), exist_ok=True)
    with open(cikti, "w", encoding="utf-8") as f:
        json.dump({"blender": bpy.app.version_string, "kaynak": bpy.data.filepath, "alanlar": kayitlar},
                  f, ensure_ascii=False, indent=1)
    print("INCELEME:", len(kayitlar), "alan ->", cikti)


def disa_aktar(esleme_yolu, cikti):
    with open(esleme_yolu, encoding="utf-8", newline="") as f:
        satirlar = [s for s in csv.DictReader(f) if s["islem"] in ("al", "aynala")]
    os.makedirs(os.path.dirname(os.path.abspath(cikti)), exist_ok=True)

    sahne = bpy.context.scene
    gecici = bpy.data.collections.new("AT_gecici")
    hedef = bpy.data.collections.new("AT_disa_aktarim")
    sahne.collection.children.link(gecici)
    sahne.collection.children.link(hedef)
    malzeme = bpy.data.materials.new("yapisma")

    def nesne(ad):
        o = bpy.data.objects.get(ad)
        if o is None:
            raise SystemExit(f"Dosyada bulunamayan nesne: {ad}")
        return o

    def gorunur_kopya(o, yalniz_yumusatma):
        """Nesnenin görünür bir kopyası; değiştiricilerden yalnız istenenler kalır."""
        k = o.copy()
        for m in list(k.modifiers):
            if not (yalniz_yumusatma and m.type == "SUBSURF"):
                k.modifiers.remove(m)
        gecici.objects.link(k)
        k.hide_viewport = False
        k.hide_render = False
        k.hide_set(False)
        return k

    # 1) Kemiklerin ve alanların görünür kopyaları; hepsi tek seferde değerlendirilir.
    kemik_kopyasi = {}
    alan_kopyasi = {}
    for s in satirlar:
        kemik = nesne(s["z_anatomy_kemik"])
        if kemik.name not in kemik_kopyasi:
            k = kemik.copy()
            gecici.objects.link(k)
            k.hide_viewport = False
            k.hide_set(False)
            kemik_kopyasi[kemik.name] = k
        if s["islem"] == "al" and s["z_anatomy_adi"] not in alan_kopyasi:
            kaynak = nesne(s["z_anatomy_adi"])
            yumusak = any(m.type == "SUBSURF" for m in kemik.modifiers)
            alan_kopyasi[kaynak.name] = gorunur_kopya(kaynak, yumusak)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()

    agaclar = {}

    def kemik_agaci(ad):
        if ad not in agaclar:
            k = kemik_kopyasi[ad]
            ev = k.evaluated_get(dg)
            m = ev.to_mesh()
            mw = k.matrix_world
            v = [mw @ x.co for x in m.vertices]
            p = [tuple(pp.vertices) for pp in m.polygons]
            agaclar[ad] = BVHTree.FromPolygons(v, p)
            ev.to_mesh_clear()
        return agaclar[ad]

    def uzaklik_mm(ag, donusum, kemik_adi):
        """Ağın köşelerinin kemik yüzeyine uzaklığının ortancası (mm)."""
        agac = kemik_agaci(kemik_adi)
        adim = max(1, len(ag.vertices) // 80)
        d = []
        for v in list(ag.vertices)[::adim]:
            r = agac.find_nearest(donusum @ v.co)
            if r[0] is not None:
                d.append(r[3])
        return round(float(np.median(d)) * 1000, 2) if d else None

    def alan_agi(kaynak_adi, kemik_adi, ad):
        """Değiştiricisi (ya da yalnız yumuşatması) uygulanmış, dünya dönüşümü işlenmiş,
        yüzü kemiğinkiyle aynı yöne bakan ve kemikten dışarı kaydırılmış ağ."""
        kaynak = nesne(kaynak_adi)
        ev = alan_kopyasi[kaynak_adi].evaluated_get(dg)
        ag = bpy.data.meshes.new_from_object(ev, depsgraph=dg)
        ag.name = ad
        ag.materials.clear()
        ag.materials.append(malzeme)
        donusum = kaynak.matrix_world.copy()
        ag.transform(donusum)
        if donusum.determinant() < 0:
            ag.flip_normals()
        uzak = uzaklik_mm(ag, Matrix.Identity(4), kemik_adi)
        agac = kemik_agaci(kemik_adi)
        bm = bmesh.new()
        bm.from_mesh(ag)
        bm.normal_update()
        yon = 0.0
        for v in bm.verts:
            r = agac.find_nearest(v.co)
            if r[0] is not None:
                yon += v.normal.dot(r[1])
        cevrildi = yon < 0
        if cevrildi:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
            bm.normal_update()
        for v in bm.verts:
            v.co += v.normal * KALDIRMA
        bm.to_mesh(ag)
        bm.free()
        ag.update()
        return ag, uzak, cevrildi

    rapor, uyarilar, uzun = [], [], []
    hazir = {}  # kaynak nesne adı -> (ağ, satır)
    sag_satiri = {}

    def ucgen(ag):
        ag.calc_loop_triangles()
        return len(ag.loop_triangles)

    def dugum(ad, ag, donusum=None):
        o = bpy.data.objects.new(ad, ag)
        if donusum is not None:
            o.matrix_world = donusum
        o["alan"] = ad
        if o.name != ad:
            uzun.append(ad)
        hedef.objects.link(o)
        return o

    def yan_denetle(s, ag, donusum):
        koseler = np.array([tuple((donusum @ v.co) if donusum else v.co) for v in ag.vertices])
        orta = (koseler[:, 0].min() + koseler[:, 0].max()) / 2
        if (s["taraf"] == "sag" and orta > 0.0005) or (s["taraf"] == "sol" and orta < -0.0005):
            uyarilar.append(f"{s['ag']}: taraf {s['taraf']} ama ağın ortası x={orta:.4f}")

    # Sağ satırlar önce: sol satır sağın ağını aynalayabilsin.
    for s in sorted(satirlar, key=lambda s: (s["islem"] != "al", s["taraf"] != "sag", s["ag"])):
        kaynak = nesne(s["z_anatomy_adi"])
        ayna = False
        if s["islem"] == "aynala":
            ag, _ = hazir[s["z_anatomy_adi"]]
            ayna = True
        else:
            # Sol alanın eşi: aynı adın sağ satırı (ağ adı yalnız yan ekiyle ayrılır).
            es = sag_satiri.get(s["ag"][:-len("_sol")] + "_sag") if s["taraf"] == "sol" else None
            if es is not None:
                es_kaynak = nesne(es["z_anatomy_adi"])
                fark = kaynak.matrix_world @ es_kaynak.matrix_world.inverted()
                aynali = all(abs(fark[i][j] - AYNA[i][j]) < 1e-4 for i in range(4) for j in range(4))
                if kaynak.data == es_kaynak.data and aynali and \
                        [m.type for m in kaynak.modifiers] == [m.type for m in es_kaynak.modifiers]:
                    ag, _ = hazir[es["z_anatomy_adi"]]
                    ayna = True
            if not ayna:
                ag, uzak, cevrildi = alan_agi(s["z_anatomy_adi"], s["z_anatomy_kemik"], s["ag"])
                hazir[s["z_anatomy_adi"]] = (ag, s)
                if s["taraf"] == "sag":
                    sag_satiri[s["ag"]] = s
                if uzak is not None and uzak > 3:
                    uyarilar.append(f"{s['ag']}: kemiğe ({s['z_anatomy_kemik']}) uzaklık {uzak} mm")
        donusum = AYNA if ayna else None
        dugum(s["ag"], ag, donusum)
        yan_denetle(s, ag, donusum)
        kayit = {"ag": s["ag"], "kaynak": s["z_anatomy_adi"], "kemik": s["z_anatomy_kemik"],
                 "aynali": ayna, "ucgen": ucgen(ag)}
        if ayna:
            # Aynalanan ağın, bu yanın kemiğine uzaklığı: kemikler de aynalı olmalı.
            kayit["uzaklik_mm"] = uzaklik_mm(ag, AYNA, s["z_anatomy_kemik"])
            if kayit["uzaklik_mm"] is not None and kayit["uzaklik_mm"] > 3:
                uyarilar.append(f"{s['ag']}: aynalanan alan kemiğine ({s['z_anatomy_kemik']}) {kayit['uzaklik_mm']} mm uzak")
        else:
            kayit["uzaklik_mm"] = uzak
            kayit["yonu_cevrildi"] = cevrildi
        rapor.append(kayit)

    # 2) Kopyaları kaldır, yalnız yeni nesneleri seç.
    for k in list(kemik_kopyasi.values()) + list(alan_kopyasi.values()):
        bpy.data.objects.remove(k)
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
        export_materials="EXPORT", export_vertex_color="NONE", export_all_vertex_colors=False,
        export_extras=True, export_cameras=False, export_lights=False, export_animations=False,
        export_skins=False, export_morph=False,
    )
    gecerli = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    bpy.ops.export_scene.gltf(**{k: v for k, v in istenen.items() if k in gecerli})

    ozet = {
        "blender": bpy.app.version_string,
        "kaynak": bpy.data.filepath,
        "kaldirma_m": KALDIRMA,
        "ag_sayisi": len(rapor),
        "aynali_dugum": sum(1 for r in rapor if r["aynali"]),
        "tekil_ucgen": sum(r["ucgen"] for r in rapor if not r["aynali"]),
        "yonu_cevrilen": sorted(r["ag"] for r in rapor if r.get("yonu_cevrildi")),
        "adi_kirpilan": sorted(uzun),
        "uyarilar": uyarilar,
    }
    if uzun:
        raise SystemExit(f"Blender'ın kırptığı ağ adları (63 baytı geçmemeli): {uzun}")
    rapor_yolu = os.path.splitext(cikti)[0] + "-rapor.json"
    with open(rapor_yolu, "w", encoding="utf-8") as f:
        json.dump({"ozet": ozet, "aglar": rapor}, f, ensure_ascii=False, indent=1)
    print("DISA-AKTARIM:", json.dumps(ozet, ensure_ascii=False))


def main():
    inceleme = secenek("--incele")
    if inceleme:
        incele(inceleme)
        return
    esleme, cikti = secenek("--esleme"), secenek("--cikti")
    if not esleme or not cikti:
        raise SystemExit("--incele <json> ya da --esleme <csv> --cikti <glb> gerekli")
    disa_aktar(esleme, cikti)


main()
