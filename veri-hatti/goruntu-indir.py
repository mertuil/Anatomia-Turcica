"""
Büyük bir zip arşivinden (Zenodo) yalnız istenen dosyaları aralıklı HTTP istekleriyle indirir
(VERI-HATTI.md, "Görüntüleme"). Arşivin tamamı (TotalSegmentator v2.0.1: 23,6 GB) inmez:
önce arşivin sonundaki merkez dizin okunur, sonra seçilen üyelerin baytları alınır.

Kullanım (depo kökünde; Python 3, ek kitaplık gerekmez):

  python3 -I veri-hatti/goruntu-indir.py liste  <adres> <çıktı.tsv>
  python3 -I veri-hatti/goruntu-indir.py al     <adres> <düzenli ifade> <klasör>

`liste` arşivdeki dosyaları (ad, boyut, sıkıştırılmış boyut) yazar; `al` adı düzenli ifadeye
uyan üyeleri klasöre çıkarır. İndirilenler ham/goruntuleme/ altında durur ve depoya girmez.
"""
import os
import re
import struct
import sys
import subprocess
import zlib


def aralik(adres, bas, son):
    # curl kullanılır: python.org Python'unda sistem sertifikaları yüklü olmayabilir.
    veri = subprocess.run(["curl", "-sfL", "--retry", "5", "-r", f"{bas}-{son}", adres], check=True, capture_output=True).stdout
    if len(veri) != son - bas + 1:
        raise RuntimeError(f"beklenen {son - bas + 1} bayt, gelen {len(veri)}")
    return veri


def boyut(adres):
    baslik = subprocess.run(["curl", "-sfL", "-r", "0-0", "-D", "-", "-o", "/dev/null", adres], check=True, capture_output=True, text=True).stdout
    return int(re.findall(r"(?i)content-range: bytes 0-0/(\d+)", baslik)[-1])


def merkez_dizin(adres):
    toplam = boyut(adres)
    son = aralik(adres, toplam - 200000, toplam - 1)
    i = son.rfind(b"PK\x05\x06")
    if i < 0:
        raise RuntimeError("EOCD yok")
    cd_boyut, cd_konum = struct.unpack("<II", son[i + 12:i + 20])
    if cd_konum == 0xFFFFFFFF or cd_boyut == 0xFFFFFFFF:
        j = son.rfind(b"PK\x06\x06")
        cd_boyut, cd_konum = struct.unpack("<QQ", son[j + 40:j + 56])
    cd = aralik(adres, cd_konum, cd_konum + cd_boyut - 1)
    uyeler = []
    k = 0
    while k + 46 <= len(cd) and cd[k:k + 4] == b"PK\x01\x02":
        (yontem,) = struct.unpack("<H", cd[k + 10:k + 12])
        skb, ham_b, ad_u, ek_u, yor_u = struct.unpack("<IIHHH", cd[k + 20:k + 34])
        (yerel,) = struct.unpack("<I", cd[k + 42:k + 46])
        ad = cd[k + 46:k + 46 + ad_u].decode("utf-8", "replace")
        ek = cd[k + 46 + ad_u:k + 46 + ad_u + ek_u]
        degerler = []
        e = 0
        while e + 4 <= len(ek):
            kimlik, u = struct.unpack("<HH", ek[e:e + 4])
            if kimlik == 1:
                degerler = list(struct.unpack("<" + "Q" * (u // 8), ek[e + 4:e + 4 + (u // 8) * 8]))
            e += 4 + u
        if ham_b == 0xFFFFFFFF:
            ham_b = degerler.pop(0)
        if skb == 0xFFFFFFFF:
            skb = degerler.pop(0)
        if yerel == 0xFFFFFFFF:
            yerel = degerler.pop(0)
        uyeler.append({"ad": ad, "yontem": yontem, "skb": skb, "boyut": ham_b, "yerel": yerel})
        k += 46 + ad_u + ek_u + yor_u
    return uyeler


def uye_al(adres, uye):
    bas = aralik(adres, uye["yerel"], uye["yerel"] + 29)
    ad_u, ek_u = struct.unpack("<HH", bas[26:30])
    veri_bas = uye["yerel"] + 30 + ad_u + ek_u
    veri = aralik(adres, veri_bas, veri_bas + uye["skb"] - 1) if uye["skb"] else b""
    if uye["yontem"] == 0:
        return veri
    if uye["yontem"] == 8:
        return zlib.decompress(veri, -15)
    raise RuntimeError(f"sıkıştırma yöntemi {uye['yontem']}")


def main():
    komut, adres = sys.argv[1], sys.argv[2]
    uyeler = merkez_dizin(adres)
    if komut == "liste":
        with open(sys.argv[3], "w", encoding="utf-8") as f:
            f.write("ad\tboyut\tskb\n")
            for u in uyeler:
                f.write(f"{u['ad']}\t{u['boyut']}\t{u['skb']}\n")
        print(f"{len(uyeler)} üye")
    elif komut == "al":
        desen = re.compile(sys.argv[3])
        hedef = sys.argv[4]
        secilen = [u for u in uyeler if desen.search(u["ad"]) and not u["ad"].endswith("/")]
        print(f"{len(secilen)} üye, {sum(u['skb'] for u in secilen) / 1e6:.1f} MB")
        for u in secilen:
            yol = os.path.join(hedef, u["ad"])
            if os.path.exists(yol) and os.path.getsize(yol) == u["boyut"]:
                continue
            os.makedirs(os.path.dirname(yol), exist_ok=True)
            with open(yol, "wb") as f:
                f.write(uye_al(adres, u))
        print("bitti")


if __name__ == "__main__":
    main()
