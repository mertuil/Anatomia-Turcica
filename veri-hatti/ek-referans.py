"""
Ek kaynakların yerleştirilmesi için Z-Anatomy'den başvuru ağları (VERI-HATTI.md, "Ek kaynaklar").

Ek kaynaklardan (BodyParts3D, HRA, IE-Map) gelen ağlar modelimize, iki modelde de bulunan
yapılardan (kemikler, iris, iç kulak) hesaplanan bir dönüşümle oturtulur. Bu betik o başvuru
yapılarının Z-Anatomy'deki ağlarını, değiştiricileri uygulanmış ve dünya dönüşümü işlenmiş
olarak numpy dosyalarına yazar. Hangi nesnelerin gerektiği yerleştirme kurallarından okunur
(veri-hatti/kurallar/ek-modeller.json, "hedef" alanları). Kaynak dosya değişmez.

Blender arka planda çalıştırır (depo kökünde):

  /Applications/Blender.app/Contents/MacOS/Blender --background \
      --factory-startup --disable-autoexec \
      ham/z-anatomy/acik/Z-Anatomy/Startup.blend \
      --python veri-hatti/ek-referans.py -- --cikti ham/eksik-yapilar/za-ref

Çıktı ham/ altındadır ve depoya girmez.
"""
import json
import os
import sys

import bpy
import numpy as np

KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def secenek(ad, varsayilan=None):
    kalan = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return kalan[kalan.index(ad) + 1] if ad in kalan and kalan.index(ad) + 1 < len(kalan) else varsayilan


def main():
    cikti = secenek("--cikti", os.path.join(KOK, "ham/eksik-yapilar/za-ref"))
    os.makedirs(cikti, exist_ok=True)
    with open(os.path.join(KOK, "veri-hatti/kurallar/ek-modeller.json"), encoding="utf-8") as f:
        kural = json.load(f)
    adlar = sorted({ad for m in kural["modeller"] for ad in m["yerlestirme"]["hedef"]})
    dg = bpy.context.evaluated_depsgraph_get()
    for ad in adlar:
        nesne = bpy.data.objects.get(ad)
        if nesne is None or nesne.type != "MESH":
            raise SystemExit(f"Başvuru nesnesi bulunamadı: {ad}")
        degerlendirilmis = nesne.evaluated_get(dg)
        ag = degerlendirilmis.to_mesh()
        v = np.array([tuple(nesne.matrix_world @ k.co) for k in ag.vertices], dtype=np.float64)
        ag.calc_loop_triangles()
        f = np.array([tuple(t.vertices) for t in ag.loop_triangles], dtype=np.int64)
        np.savez(os.path.join(cikti, ad.replace(" ", "_") + ".npz"), v=v, f=f)
        degerlendirilmis.to_mesh_clear()
        print("EK-REFERANS:", ad, len(v), "köşe")


main()
