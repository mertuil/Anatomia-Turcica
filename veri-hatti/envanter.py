# -*- coding: utf-8 -*-
"""
Model envanteri (VERI-HATTI.md, model hattı 2. adım).

Z-Anatomy'nin Blender dosyasındaki her nesne için ad, tür, koleksiyon yolu,
üst nesne, üçgen sayısı ve sınır kutusunu bir tabloya döker. Dosyayı
değiştirmez. Çıktı ham/ altına yazılır; depoya girmez, bu betikle yeniden
üretilir.

Blender arka planda, kendi Python'u ile çalıştırır (depo kökünde):

  /Applications/Blender.app/Contents/MacOS/Blender --background \
      --factory-startup --disable-autoexec \
      ham/z-anatomy/acik/Z-Anatomy/Startup.blend \
      --python veri-hatti/envanter.py -- --cikti ham/z-anatomy/envanter

--factory-startup kullanıcı ayarlarını ve eklentileri devre dışı bırakır;
--disable-autoexec dosyaya gömülü betiklerin çalışmasını engeller.
"""
import csv
import json
import os
import sys

import bpy
from mathutils import Vector


def secenek(ad, varsayilan=None):
    """'--' işaretinden sonraki '--ad deger' seçeneğini okur."""
    if "--" not in sys.argv:
        return varsayilan
    kalan = sys.argv[sys.argv.index("--") + 1:]
    if ad in kalan and kalan.index(ad) + 1 < len(kalan):
        return kalan[kalan.index(ad) + 1]
    return varsayilan


def koleksiyon_yollari():
    """Her koleksiyonun sahne kökünden başlayan yolunu döndürür."""
    yollar = {}

    def gez(kol, yol):
        yollar.setdefault(kol.name, yol)
        for alt in kol.children:
            gez(alt, yol + [alt.name])

    for sahne in bpy.data.scenes:
        gez(sahne.collection, [])
    return yollar


def sinir_kutusu(nesne):
    """Dünya koordinatlarında (Blender: Z yukarı, metre) en küçük ve en büyük köşe."""
    koseler = [nesne.matrix_world @ Vector(k) for k in nesne.bound_box]
    en_kucuk = [round(min(k[i] for k in koseler), 5) for i in range(3)]
    en_buyuk = [round(max(k[i] for k in koseler), 5) for i in range(3)]
    return en_kucuk, en_buyuk


def ucgen_say(ag):
    ag.calc_loop_triangles()
    return len(ag.loop_triangles)


def main():
    cikti = secenek("--cikti")
    if not cikti:
        raise SystemExit("--cikti <klasor> gerekli")
    os.makedirs(cikti, exist_ok=True)

    yollar = koleksiyon_yollari()
    kayitlar = []
    for nesne in bpy.data.objects:
        kayit = {
            "ad": nesne.name,
            "tur": nesne.type,
            "veri": nesne.data.name if nesne.data else None,
            "ust": nesne.parent.name if nesne.parent else None,
            "koleksiyonlar": [" / ".join(yollar.get(k.name, [k.name])) for k in nesne.users_collection],
            "sahneler": [s.name for s in nesne.users_scene],
            "gizli_gorunum": bool(nesne.hide_viewport),
            "gizli_render": bool(nesne.hide_render),
            "gizli_secim": bool(nesne.hide_select),
            "aynali": nesne.matrix_world.determinant() < 0,
            "degistiriciler": [f"{d.type}:{d.name}" for d in nesne.modifiers],
            "ozellikler": sorted(k for k in nesne.keys() if not k.startswith("_")),
            "ucgen": None,
            "kose": None,
            "kutu_min": None,
            "kutu_max": None,
            "malzemeler": [],
            "metin": None,
        }
        if nesne.type == "MESH":
            kayit["ucgen"] = ucgen_say(nesne.data)
            kayit["kose"] = len(nesne.data.vertices)
            kayit["kutu_min"], kayit["kutu_max"] = sinir_kutusu(nesne)
            kayit["malzemeler"] = [m.name if m else None for m in nesne.data.materials]
        elif nesne.type == "FONT":
            # Yazı nesnelerinin metni (data.body) okunmaz: Blender 4.4, bu dosyadaki
            # bazı etiketlerde o alanı okurken çöküyor. Etiketin adı yeterlidir.
            kayit["kutu_min"], kayit["kutu_max"] = sinir_kutusu(nesne)
        elif nesne.type in {"CURVE", "SURFACE"}:
            kayit["kutu_min"], kayit["kutu_max"] = sinir_kutusu(nesne)
        kayitlar.append(kayit)

    kayitlar.sort(key=lambda k: k["ad"].lower())

    ozet = {
        "blender": bpy.app.version_string,
        "dosya": bpy.data.filepath,
        "dosya_surumu": ".".join(str(x) for x in bpy.data.version),
        "sahneler": [s.name for s in bpy.data.scenes],
        "birim_olcegi": bpy.context.scene.unit_settings.scale_length,
        "nesne_sayisi": len(kayitlar),
        "tur_sayilari": {},
    }
    for k in kayitlar:
        ozet["tur_sayilari"][k["tur"]] = ozet["tur_sayilari"].get(k["tur"], 0) + 1

    with open(os.path.join(cikti, "nesneler.json"), "w", encoding="utf-8") as f:
        json.dump({"ozet": ozet, "nesneler": kayitlar}, f, ensure_ascii=False, indent=1)

    with open(os.path.join(cikti, "nesneler.csv"), "w", encoding="utf-8", newline="") as f:
        yaz = csv.writer(f)
        yaz.writerow(["ad", "tur", "koleksiyon", "ust", "ucgen", "kose", "gizli", "aynali", "degistiriciler"])
        for k in kayitlar:
            yaz.writerow([
                k["ad"], k["tur"], " | ".join(k["koleksiyonlar"]), k["ust"] or "",
                "" if k["ucgen"] is None else k["ucgen"],
                "" if k["kose"] is None else k["kose"],
                "E" if k["gizli_gorunum"] else "",
                "E" if k["aynali"] else "",
                " ".join(k["degistiriciler"]),
            ])

    # Koleksiyon ağacı: hangi sistem hangi koleksiyonda, kaç nesneyle.
    with open(os.path.join(cikti, "koleksiyonlar.txt"), "w", encoding="utf-8") as f:
        def yaz_agac(kol, girinti):
            turler = {}
            for n in kol.objects:
                turler[n.type] = turler.get(n.type, 0) + 1
            ozet_metni = ", ".join(f"{t}:{s}" for t, s in sorted(turler.items()))
            f.write(f"{'  ' * girinti}{kol.name}  [{ozet_metni}]\n")
            for alt in kol.children:
                yaz_agac(alt, girinti + 1)

        for sahne in bpy.data.scenes:
            f.write(f"# sahne: {sahne.name}\n")
            yaz_agac(sahne.collection, 0)

    print(f"ENVANTER: {len(kayitlar)} nesne -> {cikti}")
    print("ENVANTER turler:", json.dumps(ozet["tur_sayilari"], ensure_ascii=False))


main()
