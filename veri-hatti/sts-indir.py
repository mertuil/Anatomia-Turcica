"""
STS-Tooth (Zenodo 10597292) arşivinden seçilen dosyaları indirir (VERI-HATTI.md, "Yüz iskeleti").

Arşiv tek bir zip dosyasının 2 GiB'lik parçalara bölünmüş hâlidir (SD-Tooth.zip.001-015, 31,8 GB);
dizindeki konumlar parçalar art arda eklenmiş gibi sayılır. Betik dizini son parçanın sonundan,
istenen dosyaları da parçalardan aralıklı isteklerle okur; arşivin tamamı inmez. CRC ile denetler.

Kullanım (depo kökünde):

  python3 -I veri-hatti/sts-indir.py <çıktı klasörü> <arşivdeki yol> [<arşivdeki yol> ...]
  python3 -I veri-hatti/sts-indir.py <çıktı klasörü> --liste     (dizini liste.tsv olarak yazar)
"""
import os
import struct
import subprocess
import sys
import zlib

ADRES = "https://zenodo.org/api/records/10597292/files/SD-Tooth.zip.{:03d}/content"
PARCA = 2147483648
SON = 15
SON_BOYUT = 1758769955


def aralik(parca, bas, bit):
    # curl kullanılır: python.org Python'unda sistem sertifikaları yüklü olmayabilir.
    veri = subprocess.run(["curl", "-sfL", "--retry", "5", "-r", f"{bas}-{bit}", ADRES.format(parca)], check=True, capture_output=True).stdout
    if len(veri) != bit - bas + 1:
        raise SystemExit(f"parça {parca}: {bas}-{bit} için {len(veri)} bayt geldi")
    return veri


def oku(konum, uzunluk):
    """Art arda eklenmiş parçalardaki mutlak konumdan okur."""
    parcalar = []
    while uzunluk > 0:
        parca = konum // PARCA + 1
        ic = konum % PARCA
        boy = (SON_BOYUT if parca == SON else PARCA) - ic
        n = min(uzunluk, boy)
        parcalar.append(aralik(parca, ic, ic + n - 1))
        konum += n
        uzunluk -= n
    return b"".join(parcalar)


def dizin():
    kuyruk = aralik(SON, SON_BOYUT - 70000, SON_BOYUT - 1)
    j = kuyruk.rfind(b"PK\x06\x06")
    _, _, _, _, _, _, _, boy, yer = struct.unpack("<QHHIIQQQQ", kuyruk[j + 4:j + 56])
    b = oku(yer, boy)
    girdiler = {}
    i = 0
    while b[i:i + 4] == b"PK\x01\x02":
        yontem = struct.unpack("<H", b[i + 10:i + 12])[0]
        crc, csz, usz = struct.unpack("<III", b[i + 16:i + 28])
        nl, el, cl = struct.unpack("<HHH", b[i + 28:i + 34])
        ofs = struct.unpack("<I", b[i + 42:i + 46])[0]
        ad = b[i + 46:i + 46 + nl].decode("utf8")
        ek = b[i + 46 + nl:i + 46 + nl + el]
        k = 0
        while k < len(ek):
            tur, n = struct.unpack("<HH", ek[k:k + 4])
            if tur == 1:
                d = ek[k + 4:k + 4 + n]
                p = 0
                if usz == 0xFFFFFFFF:
                    usz = struct.unpack("<Q", d[p:p + 8])[0]; p += 8
                if csz == 0xFFFFFFFF:
                    csz = struct.unpack("<Q", d[p:p + 8])[0]; p += 8
                if ofs == 0xFFFFFFFF:
                    ofs = struct.unpack("<Q", d[p:p + 8])[0]
            k += 4 + n
        girdiler[ad] = (yontem, crc, csz, usz, ofs)
        i += 46 + nl + el + cl
    return girdiler


def main():
    cikti = sys.argv[1]
    os.makedirs(cikti, exist_ok=True)
    girdiler = dizin()
    if sys.argv[2:] == ["--liste"]:
        with open(os.path.join(cikti, "liste.tsv"), "w", encoding="utf-8") as f:
            for ad, (_, _, _, usz, _) in girdiler.items():
                f.write(f"{ad}\t{usz}\n")
        print(f"{len(girdiler)} girdi")
        return
    for ad in sys.argv[2:]:
        yontem, crc, csz, usz, ofs = girdiler[ad]
        bas = oku(ofs, 30)
        nl, el = struct.unpack("<HH", bas[26:30])
        veri = oku(ofs + 30 + nl + el, csz)
        if yontem == 8:
            veri = zlib.decompress(veri, -15)
        elif yontem != 0:
            raise SystemExit(f"{ad}: sıkıştırma yöntemi {yontem} desteklenmiyor")
        if len(veri) != usz or zlib.crc32(veri) != crc:
            raise SystemExit(f"{ad}: boyut ya da CRC tutmuyor")
        hedef = os.path.join(cikti, ad)
        os.makedirs(os.path.dirname(hedef), exist_ok=True)
        with open(hedef, "wb") as f:
            f.write(veri)
        print(f"{ad}: {usz} bayt, CRC tamam")


if __name__ == "__main__":
    main()
