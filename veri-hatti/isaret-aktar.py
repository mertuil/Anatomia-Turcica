# Kemik işaretlerinin ham verisini Z-Anatomy'nin Blender dosyasından çıkarır.
#
# Z-Anatomy'de iskeletin etiketleri metin nesneleridir (FONT). Sağdaki ya da tek
# yapının etiketinin adı ".t", soldakinin ".s" ile biter; etiketin üst nesnesi
# kemiktir. Her etiketin altında iki köşeli bir çizgi ağı durur (".j" ya da ".i"):
# bir ucu etiketin yanında, öbür ucu işaret edilen yerdedir. Etiketin adı TA2
# tablosundaki İngilizce terimdir.
#
# Betik her etiket için şunları yazar: adı, üst kemiği, çizginin iki ucu (önce etiketin
# metnine yakın olan, sonra işaret eden uç) ve her ucun kemiğin yüzeyine en yakın
# noktası, o noktadaki yüzey normali ve uzaklık. Kaynakta sol etiketlerin (".s") konumu kullanılamaz: hepsi
# başlangıç noktasında durur. Bu yüzden sağdaki kemiğin etiketinde, uçların orta
# düzleme göre aynası sol kemiğin yüzeyine de indirilir (solYuzey). Koordinatlar glTF düzenindedir (Y yukarı;
# Blender'ın (x, y, z) noktası (x, z, -y) olur), yani dışa aktarılan modellerle
# aynı düzendedir. Kaynak dosya değişmez.
#
# Kullanım (depo kökünde):
#   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
#     --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend \
#     --python veri-hatti/isaret-aktar.py -- --cikti ham/z-anatomy/envanter/isaretler.json
#
# Çıktı ham/ altında durur ve depoya girmez; tablo betiği (veri-hatti/isaret-tablosu.mjs)
# onu okur.

import argparse
import json
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

KOLEKSIYON = '1:'


def secenekler():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument('--cikti', required=True)
    return ap.parse_args(argv)


def koleksiyonda(obj):
    return any(k.name.startswith(KOLEKSIYON) for k in obj.users_collection)


def gltf(v):
    return [round(v.x, 6), round(v.z, 6), round(-v.y, 6)]


def metin_merkezi(obj):
    koseler = [obj.matrix_world @ Vector(k) for k in obj.bound_box]
    return sum(koseler, Vector()) / 8


def ust_kemik(obj):
    o = obj.parent
    while o is not None and o.type != 'MESH':
        o = o.parent
    return o


class Agaclar:
    def __init__(self, depsgraph):
        self.dg = depsgraph
        self.onbellek = {}

    def agac(self, obj):
        if obj.name not in self.onbellek:
            ev = obj.evaluated_get(self.dg)
            self.onbellek[obj.name] = BVHTree.FromObject(ev, self.dg)
        return self.onbellek[obj.name]

    def en_yakin(self, obj, nokta):
        """Dünya koordinatındaki noktaya kemiğin yüzeyindeki en yakın nokta, o noktadaki
        yüzey normali (dünya koordinatında, birim) ve uzaklık."""
        ag = self.agac(obj)
        yerel = obj.matrix_world.inverted() @ nokta
        sonuc = ag.find_nearest(yerel)
        if sonuc[0] is None:
            return None, None, None
        dunya = obj.matrix_world @ sonuc[0]
        normal = (obj.matrix_world.inverted().transposed().to_3x3() @ sonuc[1]).normalized()
        return dunya, normal, (dunya - nokta).length


def main():
    sec = secenekler()
    dg = bpy.context.evaluated_depsgraph_get()
    agaclar = Agaclar(dg)
    etiketler = []
    for obj in bpy.data.objects:
        if obj.type != 'FONT' or not koleksiyonda(obj):
            continue
        ad = obj.name.strip()
        if not (ad.endswith('.t') or ad.endswith('.s') or ad.endswith('.g')):
            continue
        kemik = ust_kemik(obj)
        cizgiler = [c for c in obj.children if c.type == 'MESH' and len(c.data.vertices) == 2]
        merkez = metin_merkezi(obj)
        kayit = {
            'ad': ad,
            'metin': obj.data.body,
            'ust': obj.parent.name if obj.parent else None,
            'kemik': kemik.name if kemik else None,
            'metinMerkezi': gltf(merkez),
            'cizgiler': [],
        }
        sol_kemik = bpy.data.objects.get(kemik.name[:-2] + '.l') if kemik is not None and kemik.name.endswith('.r') else None
        if sol_kemik is not None:
            kayit['solKemik'] = sol_kemik.name
        for c in cizgiler:
            uclar = [c.matrix_world @ v.co for v in c.data.vertices]
            # Etiketin metnine yakın uç önce, işaret eden (uzak) uç sonra.
            uclar.sort(key=lambda u: (u - merkez).length)
            cz = {'ad': c.name, 'uclar': [gltf(u) for u in uclar]}
            if kemik is not None:
                # Her ucun kemik yüzeyine en yakın noktası ve uzaklığı.
                cz['yuzey'] = []
                for u in uclar:
                    nokta, normal, uzaklik = agaclar.en_yakin(kemik, u)
                    cz['yuzey'].append([gltf(nokta), gltf(normal), round(uzaklik, 6)] if nokta is not None else None)
            if sol_kemik is not None:
                # Sol taraf: uç orta düzleme göre aynalanır (Blender'da x -> -x) ve sol kemiğin yüzeyine indirilir.
                cz['solYuzey'] = []
                for u in uclar:
                    ayna = Vector((-u.x, u.y, u.z))
                    nokta, normal, uzaklik = agaclar.en_yakin(sol_kemik, ayna)
                    cz['solYuzey'].append([gltf(nokta), gltf(normal), round(uzaklik, 6)] if nokta is not None else None)
            kayit['cizgiler'].append(cz)
        if kemik is not None:
            kutu = [kemik.matrix_world @ Vector(k) for k in kemik.bound_box]
            kayit['kemikKutusu'] = [gltf(Vector((min(k.x for k in kutu), max(k.y for k in kutu), min(k.z for k in kutu)))),
                                    gltf(Vector((max(k.x for k in kutu), min(k.y for k in kutu), max(k.z for k in kutu))))]
        etiketler.append(kayit)
    etiketler.sort(key=lambda e: e['ad'])
    with open(sec.cikti, 'w', encoding='utf-8') as f:
        json.dump({'kaynak': 'Z-Anatomy Startup.blend', 'koleksiyon': KOLEKSIYON, 'etiketler': etiketler}, f, ensure_ascii=False, indent=1)
    print(f'isaret-aktar: {len(etiketler)} etiket yazıldı: {sec.cikti}')


main()
