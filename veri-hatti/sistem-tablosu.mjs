// @ts-check
// Bir sistemin yapı tablosunu ve eşleme tablolarını Z-Anatomy envanterinden üretir.
//
// Kullanım (depo kökünde):  node veri-hatti/sistem-tablosu.mjs <kural adı> [--rapor] [--eksik]
//   Örnek: node veri-hatti/sistem-tablosu.mjs kas
//   --rapor   Dosya yazmaz, yalnız özeti ve uyarıları gösterir
//   --eksik   FIPAT tablosunda henüz bulunmayan TA2 kimliklerini de listeler (okunacak satırlar)
//
// Girdi:
//   veri-hatti/kurallar/<ad>.json           Sistemin kuralları (aşağıda)
//   ham/z-anatomy/envanter/nesneler.json    Model envanteri (envanter.py üretir; depoya girmez)
//   ham/z-anatomy/indirilen/TA2.csv         Z-Anatomy'nin TA2 tablosu (depoya girmez)
//   veri-hatti/terimler/ta2-fipat.csv       FIPAT belgesinden okunan terimler (varsa kimlik buradaki
//                                           Latince addan üretilir)
// Çıktı:
//   veri-hatti/yapilar/<sistem>.csv         Yapı tablosu
//   veri-hatti/esleme/<model>-esleme.csv    Her model dosyası için eşleme tablosu
//
// Nasıl çalışır: Z-Anatomy'de her nesnenin adı, TA2 tablosundaki İngilizce terimdir; nesneler
// başlık nesnelerine (".g" sonekli) bağlıdır ve başlıkların adları da TA2 terimidir. Betik bu
// ağacı izler: nesneyi ve başlıklarını TA2 kimliğine eşler, kimliği Latince addan üretir, türü
// ve bölgeyi kurallardan çıkarır. Tabloda karşılığı olmayan nesneye ad uydurulmaz; eşleme
// tablosuna "disarida" olarak yazılır (belgeler/KARARLAR.md, 47). Tek istisna kural dosyasındaki
// "kalip" kurallarıdır: TA2'de tekil terimi olmayan, sıralı yapılar (omurlar arası diskler gibi)
// TA2 kimliği olmadan kaydedilir; adları site/veri/adlar.json içindeki kalıpla kurulur ve bu
// tabloya değil o dosyaya yazılır. Kalıp sahibi onaylayana kadar taslaktır (belgeler/KARARLAR.md).
//
// Kural dosyası:
//   sistem, model       Kayıtların sistemi ve varsayılan model dosyası
//   koleksiyon          Z-Anatomy'deki üst koleksiyonun adının başı ("4:"); birden çok koleksiyon
//                       gerekiyorsa liste (["8:", "1:"])
//   kokler              Yalnız bu başlıkların altı alınır (boşsa koleksiyonun tamamı)
//   disKokler           Bu başlıkların altı alınmaz
//   ustKok              Ağacın tepesindeki kaydın üstü (başka bir tablodaki kimlik); isteğe bağlı
//   grupTuru, tur       Sıralı kurallar; ilk uyan geçerlidir. Koşullar: ta2 (kimlik listesi), la, en
//                       (düzenli ifade), malzeme (nesnenin malzemelerinden biri), yalnizMalzeme
//                       (malzemelerin tamamı bu listede), ustTur, nesne (MESH | CURVE), altinda
//                       (kaynaktaki başlık adları: nesne bunlardan birinin altında durur).
//                       Sonuç: tur; isteğe bağlı sistem, model. Bir yapının bütün nesneleri aynı
//                       model dosyasına düşmelidir; düşmezse betik hata verir
//   tekYapi             Kaynakta iki yarım (sağ, sol) olarak modellenmiş orta hat yapıları: tek
//                       yapı sayılır, iki nesne tek ağda birleştirilir
//   ortaHat             TA2 kimlikleri: orta hatta tek olan, sağ ve sol bölümleri ayrı kayıtta duran
//                       yapılar (Thymus: Lobus thymi sağ ve sol). Altında çift kayıt olsa da tek kalır
//   bolge               TA2 kimliği -> "bolge" ya da "bolge/alt-bolge"; en yakın üst başlık geçerlidir
//   esle                Nesne adı -> { ta2, not }: adı tablodaki terimle birebir aynı olmayan nesneler.
//                       Aynı terime bağlanan nesneler tek ağda birleştirilir; başlığının terimine
//                       bağlanan nesne başlık kaydının ağı olur (eklem kapsülü -> eklemin kaydı).
//                       Nesne başka bir başlığın terimine bağlanmışsa ve o başlık sonra gelirse
//                       kayıt ağaçta başlığın yerine taşınır
//   disarida            Nesne adı -> gerekçe
//   kimlik              TA2 kimliği -> yapı kimliği (çakışmaları çözmek için)
//   yanAdi              Nesne adı -> yan sonekli ad ("Left renal artery" -> "Renal artery.l"): yanı
//                       sonekte değil adın içinde yazan nesneler. İki yan tek düğümde birleşir ve
//                       çift yapı olur; eşleme tablosuna her yanın nesnesi gerçek adıyla, ayrı
//                       satırda ve taraf "sag" ya da "sol" olarak yazılır
//   kalip               [{ nesne, kimlik, tur, kalip?, neden?, ust?, bolge? }]: TA2'de tekil terimi olmayan sıralı
//                       yapılar. nesne: nesne adına uygulanan düzenli ifade (ilk uyan geçerlidir);
//                       kimlik: yapı kimliği ($1, $2... yakalanan gruplar; küçük harfe çevrilir);
//                       kalip: adlar.json içindeki kalıbın kimliği. Kayıt TA2 kimliği olmadan açılır.
//                       kalip verilmezse kayıt adsız kalır ve seçilemeyen gri bağlam yüzeyi olarak
//                       çizilir; neden alanı gerekçeyi eşleme tablosuna yazar (belgeler/KARARLAR.md, 209).
//                       ust: kaydın bağlanacağı yapı kimliği (verilmezse kaynaktaki üstü). Kayıt
//                       model dosyasını tur kurallarından alır (beyin korteksi gibi)
//   ustYapi             [{ ta2, tur?, altlar?: [ta2...], kalip?, ust? }]: kaynakta yalnız parçaları (başları,
//                       bölümleri) modellenmiş yapının kendi kaydı. Kayıt yoksa modelsiz olarak, ilk
//                       alt kaydın yerinde ve onun üstüne (ust verilmişse o TA2 kimlikli kayda) bağlı
//                       açılır; sayılan alt kayıtlar ve verilen kalıbın kayıtları ona bağlanır. Kayıt
//                       zaten varsa (bir nesneyle ya da başlıktan açılmışsa) alt kayıtlar ona bağlanır;
//                       ust verilmişse kaydın kendisi de o kayda taşınır, tur değişmez. Yalnız ta2 ve ust
//                       verilirse var olan kayıt taşınır (kaynakta TA2'deki yerinden başka bir başlığın
//                       altında duran yapı). Liste sırayla işlenir (iç içe yapılarda önce içteki yazılır).
//                       Parçaları iki yanda ayrı modellenmişse kayıt çift yapıdır (başlıktan açılan
//                       modelsiz yapılarda da böyle)
//
// Çıktılar Z-Anatomy'den türetilir ve CC BY-SA 4.0 ile paylaşılır.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { csvOku, csvYaz, hamKlasoru, kimlikUret } from './ortak.mjs';
import { TA2_SON_KIMLIK, YAPI_TABLOLARI, fipatTablosu, tabloAdlari, zAnatomyAdi } from './yapilar-uret.mjs';
import { zAnatomyTablosu, zAnatomyYolu } from './zanatomy-terimler.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KURALLAR = 'veri-hatti/kurallar';
const ESLEME = 'veri-hatti/esleme';
const YAPI_BASLIKLARI = ['id', 'ta2', 'tur', 'sistem', 'bolge', 'alt_bolge', 'ust', 'taraf', 'model'];
const ESLEME_BASLIKLARI = ['z_anatomy_adi', 'islem', 'yapi_id', 'taraf', 'z_anatomy_ta2', 'not'];

/**
 * @typedef {{ ad: string, tur: string, ust: string | null, koleksiyonlar: string[], ucgen: number, malzemeler: (string | null)[] }} Nesne
 * @typedef {{ ta2?: number[], la?: string, en?: string, malzeme?: string | string[], yalnizMalzeme?: string[], ustTur?: string | string[],
 *             nesne?: string, altinda?: string | string[], tur: string, sistem?: string, model?: string }} TurKurali
 * @typedef {{ sistem: string, model: string, koleksiyon: string | string[], kokler?: string[], disKokler?: string[], ustKok?: string,
 *             grupTuru?: TurKurali[], tur: TurKurali[], bolge?: Record<string, string>,
 *             esle?: Record<string, { ta2: number, not?: string }>, disarida?: Record<string, string>,
 *             kimlik?: Record<string, string>, tekYapi?: string[], ortaHat?: number[], yanAdi?: Record<string, string>,
 *             kalip?: { nesne: string, kimlik: string, tur: string, kalip?: string, neden?: string, ust?: string, bolge?: string }[],
 *             ustYapi?: { ta2: number, tur?: string, altlar?: number[], kalip?: string, ust?: number }[] }} Kurallar
 * @typedef {{ anahtar: string, baslik: boolean, ad: string, ta2: number | null, yanlar: Set<string>, nesneTuru: string,
 *             malzemeler: Set<string>, ucgen: number, ust: string | null, not: string, gercek?: Record<string, string> }} Dugum
 */

const [, , kuralAdi, ...secenekler] = process.argv;
if (!kuralAdi) {
  console.error('kullanım: node veri-hatti/sistem-tablosu.mjs <kural adı>');
  process.exit(2);
}
const ham = hamKlasoru();
const taYolu = zAnatomyYolu();
if (!ham || !taYolu) {
  console.error('Ham klasörü (ham/) bulunamadı. Önce VERI-HATTI.md içindeki indirme ve envanter adımlarını uygula.');
  process.exit(2);
}
/** @type {Kurallar} */
const kural = JSON.parse(readFileSync(path.join(kok, KURALLAR, `${kuralAdi}.json`), 'utf8'));
/** @type {Nesne[]} */
const nesneler = JSON.parse(readFileSync(path.join(ham, 'z-anatomy/envanter/nesneler.json'), 'utf8')).nesneler;
const tablo = zAnatomyTablosu(readFileSync(taYolu, 'utf8'));
const { tablo: fipat } = fipatTablosu();

// İngilizce addan TA2 kimliğine. Yıldızlı kimlikler ve TA2'nin son kimliğinden büyük olanlar
// Z-Anatomy'nin eklediği satırlardır; TA2 terimi olmadıkları için alınmaz.
/** @type {Map<string, number[]>} */
const ingilizceden = new Map();
for (const [kimlik, z] of tablo) {
  if (!/^\d+$/u.test(kimlik) || Number(kimlik) > TA2_SON_KIMLIK || !z.en) continue;
  const anahtar = zAnatomyAdi(z.en).toLocaleLowerCase('en');
  const liste = ingilizceden.get(anahtar);
  if (liste) liste.push(Number(kimlik));
  else ingilizceden.set(anahtar, [Number(kimlik)]);
}

/** Nesne adını taban ada ve yana ayırır. @param {string} ad */
function ayir(ad) {
  const m = /^(.*)\.([a-z])$/u.exec(ad);
  return m ? { taban: m[1], ek: m[2] } : { taban: ad, ek: '' };
}

const adindan = new Map(nesneler.map((n) => [n.ad, n]));
const koleksiyonOnekleri = [kural.koleksiyon].flat();
const icinde = nesneler.filter((n) => n.koleksiyonlar.some((k) => koleksiyonOnekleri.some((on) => k.startsWith(on))));

// ---------------------------------------------------------------------------
// 1) Düğümler: başlıklar (".g") ve anatomik nesneler (sağ ve sol tek düğümde)
// ---------------------------------------------------------------------------

/** @type {Map<string, Dugum>} */
const dugumler = new Map();
/** @type {string[]} */
const uyarilar = [];

/** @param {Nesne} n @returns {string | null} Üst düğümün anahtarı */
function ustAnahtari(n) {
  let ust = n.ust ? adindan.get(n.ust) : undefined;
  const gorulen = new Set();
  while (ust && !gorulen.has(ust.ad)) {
    gorulen.add(ust.ad);
    const { taban, ek } = ayir(kural.yanAdi?.[ust.ad] ?? ust.ad);
    if (ek === 'g') return `g:${taban}`;
    if ((ust.tur === 'MESH' || ust.tur === 'CURVE') && (ek === '' || ek === 'l' || ek === 'r')) return `n:${taban}`;
    ust = ust.ust ? adindan.get(ust.ust) : undefined;
  }
  return null;
}

for (const n of icinde) {
  const sanal = kural.yanAdi?.[n.ad];
  const { taban, ek } = ayir(sanal ?? n.ad);
  if (ek === 'g') {
    dugumler.set(`g:${taban}`, { anahtar: `g:${taban}`, baslik: true, ad: taban, ta2: null, yanlar: new Set(), nesneTuru: n.tur, malzemeler: new Set(), ucgen: 0, ust: ustAnahtari(n), not: '' });
  } else if ((n.tur === 'MESH' || n.tur === 'CURVE') && (ek === '' || ek === 'l' || ek === 'r')) {
    const anahtar = `n:${taban}`;
    const d = dugumler.get(anahtar) ?? { anahtar, baslik: false, ad: taban, ta2: null, yanlar: new Set(), nesneTuru: n.tur, malzemeler: new Set(), ucgen: 0, ust: ustAnahtari(n), not: '' };
    d.yanlar.add(ek);
    if (sanal) d.gercek = { ...d.gercek, [ek]: n.ad };
    d.ucgen += n.ucgen ?? 0;
    for (const m of n.malzemeler ?? []) if (m) d.malzemeler.add(m);
    dugumler.set(anahtar, d);
  }
}

// ---------------------------------------------------------------------------
// 2) TA2 eşlemesi
// ---------------------------------------------------------------------------

/** @param {string} ad @returns {number[]} */
function ta2Bul(ad) {
  const yalin = zAnatomyAdi(ad).toLocaleLowerCase('en');
  return ingilizceden.get(yalin) ?? [];
}

/** @type {{ d: Dugum, adaylar: number[] }[]} */
const cokEslesen = [];
for (const d of dugumler.values()) {
  const elle = kural.esle?.[d.ad];
  if (elle) {
    d.ta2 = elle.ta2;
    d.not = elle.not ?? '';
    continue;
  }
  const adaylar = ta2Bul(d.ad);
  if (adaylar.length === 1) d.ta2 = adaylar[0];
  else if (adaylar.length > 1) cokEslesen.push({ d, adaylar });
}

// ---------------------------------------------------------------------------
// 3) Alt ağaç süzgeci
// ---------------------------------------------------------------------------

/** @param {Dugum} d @returns {Dugum[]} Kendisinden köke doğru üst zinciri */
function zincir(d) {
  const z = [];
  const gorulen = new Set([d.anahtar]);
  let u = d.ust ? dugumler.get(d.ust) : undefined;
  while (u && !gorulen.has(u.anahtar)) {
    z.push(u);
    gorulen.add(u.anahtar);
    u = u.ust ? dugumler.get(u.ust) : undefined;
  }
  return z;
}
const kokler = new Set((kural.kokler ?? []).map((k) => `g:${k}`));
const disKokler = new Set((kural.disKokler ?? []).map((k) => `g:${k}`));
for (const k of [...kokler, ...disKokler]) if (!dugumler.has(k)) uyarilar.push(`kural dosyasındaki başlık bulunamadı: ${k.slice(2)}`);
/** @param {Dugum} d */
function kapsamda(d) {
  const yol = [d, ...zincir(d)].map((x) => x.anahtar);
  if (yol.some((a) => disKokler.has(a))) return false;
  return kokler.size === 0 || yol.some((a) => kokler.has(a));
}
for (const { d, adaylar } of cokEslesen) {
  if (kapsamda(d)) uyarilar.push(`"${d.ad}": Z-Anatomy tablosunda ${adaylar.length} terimle eşleşiyor (${adaylar.join(', ')}); kural dosyasında "esle" ile seçilmeli`);
}

// ---------------------------------------------------------------------------
// 4) Kayıtlar
// ---------------------------------------------------------------------------

/** @param {number} ta2 */
function latince(ta2) {
  const f = fipat.get(ta2);
  if (f) return f.la;
  return zAnatomyAdi(tablo.get(String(ta2))?.la ?? '');
}
/** @param {number} ta2 */
function ingilizce(ta2) {
  const f = fipat.get(ta2);
  if (f) return f.en;
  return zAnatomyAdi(tablo.get(String(ta2))?.en ?? '');
}

/**
 * @param {TurKurali[]} kurallar
 * @param {Dugum} d
 * @param {string | null} ustTur
 */
function kuralBul(kurallar, d, ustTur) {
  const la = d.ta2 ? latince(d.ta2) : '';
  const en = d.ta2 ? ingilizce(d.ta2) : d.ad;
  for (const k of kurallar) {
    if (k.ta2 && !(d.ta2 && k.ta2.includes(d.ta2))) continue;
    if (k.la && !new RegExp(k.la, 'u').test(la)) continue;
    if (k.en && !new RegExp(k.en, 'u').test(en)) continue;
    if (k.nesne && k.nesne !== d.nesneTuru) continue;
    if (k.malzeme && ![k.malzeme].flat().some((m) => d.malzemeler.has(m))) continue;
    if (k.yalnizMalzeme && !(d.malzemeler.size > 0 && [...d.malzemeler].every((m) => k.yalnizMalzeme?.includes(m)))) continue;
    if (k.ustTur && !(ustTur && [k.ustTur].flat().includes(ustTur))) continue;
    if (k.altinda) {
      const basliklar = [k.altinda].flat();
      if (!zincir(d).some((u) => u.baslik && basliklar.includes(u.ad))) continue;
    }
    return k;
  }
  return null;
}

// Öbür tablolardaki kimlikler (çakışma denetimi için).
const oburKimlikler = new Map();
for (const ad of tabloAdlari()) {
  if (ad === kural.sistem) continue;
  for (const s of csvOku(readFileSync(path.join(kok, YAPI_TABLOLARI, `${ad}.csv`), 'utf8'))) oburKimlikler.set(s.id, ad);
}

const cocuklar = new Map();
for (const d of dugumler.values()) {
  if (!kapsamda(d)) continue;
  const liste = cocuklar.get(d.ust ?? '') ?? [];
  liste.push(d);
  cocuklar.set(d.ust ?? '', liste);
}
/**
 * Addaki omur seviyesinin sırası (C2 < C7 < T1 < T12 < L1 < S1); seviye yoksa 0.
 * Seviyeye göre adlandırılmış nesneler (Intervertebral disc T10-T11) abece sırasıyla değil
 * yukarıdan aşağı dizilir.
 * @param {string} ad
 */
function seviye(ad) {
  const m = /\b([CTLS])(\d{1,2})\b/u.exec(ad);
  return m ? 'CTLS'.indexOf(m[1]) * 100 + Number(m[2]) : 0;
}
const sirala = (/** @type {Dugum[]} */ liste) => liste.sort((a, b) => (a.ta2 ?? 1e9) - (b.ta2 ?? 1e9) || seviye(a.ad) - seviye(b.ad) || a.ad.localeCompare(b.ad, 'en'));

/** @type {Record<string, string>[]} */
const yapiSatirlari = [];
/** @type {Map<string, Record<string, string>[]>} */
const eslemeSatirlari = new Map();
/** @type {Map<number, string>} */
const ta2denKimlik = new Map();
/** @type {Map<string, string>} */
const kimlikSahibi = new Map();
/** @type {string[]} */
const hatalar = [];
/** Kalıpla adlandırılan kayıtlar, kalıbın kimliğine göre. @type {Map<string, Record<string, string>[]>} */
const kalipSatirlari = new Map();

/** @param {Dugum} d Kalıp kurallarından ilk uyanı ve yapı kimliğini bulur */
function kalipBul(d) {
  for (const k of kural.kalip ?? []) {
    const m = new RegExp(k.nesne, 'u').exec(d.ad);
    if (m) return { k, id: k.kimlik.replace(/\$(\d)/gu, (_, n) => m[Number(n)] ?? '').toLocaleLowerCase('en') };
  }
  return null;
}

/**
 * @param {string} model
 * @param {Record<string, string>} satir
 * @param {Dugum} d Satırın düğümü; yanı adında yazan nesneler (yanAdi) yan başına ayrı satır olur
 */
function eslemeEkle(model, satir, d) {
  const liste = eslemeSatirlari.get(model) ?? [];
  if (d.gercek && d.yanlar.has('l') && d.yanlar.has('r')) {
    const not = [satir.not, 'Kaynakta sağ ve sol nesnenin adları farklı'].filter(Boolean).join('; ');
    for (const ek of ['r', 'l']) {
      liste.push({ ...satir, z_anatomy_adi: d.gercek[ek] ?? `${d.ad}.${ek}`, taraf: ek === 'r' ? 'sag' : 'sol', not });
    }
  } else if (d.gercek) liste.push({ ...satir, z_anatomy_adi: Object.values(d.gercek)[0] });
  else liste.push(satir);
  eslemeSatirlari.set(model, liste);
}

/**
 * @param {Dugum} d
 * @param {{ id: string, tur: string } | null} ust En yakın kaydı olan üst
 * @param {string} bolge
 */
function gez(d, ust, bolge) {
  const neden = !d.baslik ? kural.disarida?.[d.ad] : undefined;
  let kayit = ust;
  let buBolge = bolge;
  if (d.ta2 && kural.bolge?.[String(d.ta2)]) buBolge = kural.bolge[String(d.ta2)];

  if (d.baslik) {
    const mevcut = d.ta2 ? yapiSatirlari.find((y) => y.id === ta2denKimlik.get(/** @type {number} */ (d.ta2))) : undefined;
    if (mevcut) {
      // Başlığın terimi daha önce bir nesneyle kaydedildi ("esle" ile başka bir başlığın altından).
      // Kayıt ağaçta başlığın yerine taşınır (kendi altına taşınmaz).
      const yeniUst = ust?.id ?? kural.ustKok ?? '';
      if (!ustZincirinde(yeniUst, mevcut.id)) {
        const [b, alt = ''] = buBolge.split('/');
        Object.assign(mevcut, { ust: yeniUst, bolge: b ?? '', alt_bolge: alt });
      }
      kayit = { id: mevcut.id, tur: mevcut.tur };
    } else if (d.ta2) {
      const k = kuralBul(kural.grupTuru ?? [], d, ust?.tur ?? null);
      kayit = kayitEkle(d, k?.tur ?? 'grup', k?.sistem ?? kural.sistem, '', ust, buBolge);
    } else {
      uyarilar.push(`başlık "${d.ad}" Z-Anatomy tablosunda yok; alt kayıtları bir üst başlığa bağlandı`);
    }
  } else if (neden) {
    eslemeEkle(kural.model, { z_anatomy_adi: d.ad, islem: 'disarida', yapi_id: '', taraf: taraf(d), z_anatomy_ta2: d.ta2 ? String(d.ta2) : '', not: neden }, d);
  } else if (d.nesneTuru === 'MESH' && d.ucgen === 0) {
    eslemeEkle(kural.model, { z_anatomy_adi: d.ad, islem: 'disarida', yapi_id: '', taraf: taraf(d), z_anatomy_ta2: d.ta2 ? String(d.ta2) : '', not: 'Kaynak modelde ağı boş' }, d);
  } else if (!d.ta2 && kalipBul(d)) {
    const { k, id } = /** @type {NonNullable<ReturnType<typeof kalipBul>>} */ (kalipBul(d));
    if (!taraf(d)) hatalar.push(`"${d.ad}": yan sonekleri çözülemedi (${[...d.yanlar].join(', ')})`);
    if (kimlikSahibi.has(id)) hatalar.push(`kimlik çakışması: ${id} ("${kimlikSahibi.get(id)}" ve "${d.ad}")`);
    if (oburKimlikler.has(id)) hatalar.push(`kimlik çakışması: ${id}, ${oburKimlikler.get(id)}.csv tablosunda da var ("${d.ad}")`);
    kimlikSahibi.set(id, d.ad);
    const [b, alt = ''] = (k.bolge ?? buBolge).split('/');
    const model = kuralBul(kural.tur, d, ust?.tur ?? null)?.model ?? kural.model;
    const satir = { id, ta2: '', tur: k.tur, sistem: kural.sistem, bolge: b ?? '', alt_bolge: alt, ust: k.ust ?? ust?.id ?? kural.ustKok ?? '', taraf: taraf(d), model };
    yapiSatirlari.push(satir);
    if (k.kalip) kalipSatirlari.set(k.kalip, [...(kalipSatirlari.get(k.kalip) ?? []), satir]);
    kayit = { id, tur: k.tur };
    const kalipNotu = k.kalip ? `TA2'de tekil terimi yok; adı "${k.kalip}" kalıbıyla kurulur` : (k.neden ?? '');
    eslemeEkle(model, { z_anatomy_adi: d.ad, islem: 'al', yapi_id: id, taraf: taraf(d), z_anatomy_ta2: '', not: [kalipNotu, yanNotu(d)].filter(Boolean).join('; ') }, d);
  } else if (!d.ta2) {
    eslemeEkle(kural.model, { z_anatomy_adi: d.ad, islem: 'disarida', yapi_id: '', taraf: taraf(d), z_anatomy_ta2: '', not: 'Z-Anatomy tablosunda karşılığı yok; sahibine sorulacak' }, d);
  } else if (!taraf(d)) {
    hatalar.push(`"${d.ad}": yan sonekleri çözülemedi (${[...d.yanlar].join(', ')})`);
  } else {
    const k = kuralBul(kural.tur, d, ust?.tur ?? null);
    if (!k) {
      hatalar.push(`"${d.ad}": tür kurallarından hiçbiri uymadı`);
    } else {
      const model = k.model ?? kural.model;
      const mevcut = ta2denKimlik.get(d.ta2);
      const baslikSatiri = mevcut ? yapiSatirlari.find((y) => y.id === mevcut && !y.model) : undefined;
      if (mevcut && baslikSatiri) {
        // Başlık ile nesne aynı terime bağlı (başlığın kendi ağı var): başlık kaydı yapının kaydı olur.
        baslikSatiri.model = model;
        baslikSatiri.taraf = taraf(d);
        baslikSatiri.tur = k.tur;
        eslemeEkle(model, { z_anatomy_adi: d.ad, islem: 'al', yapi_id: mevcut, taraf: taraf(d), z_anatomy_ta2: String(d.ta2), not: [d.not, yanNotu(d)].filter(Boolean).join('; ') }, d);
      } else if (mevcut) {
        // Aynı terime bağlanan ikinci nesne: tek ağda birleştirilir.
        const kayitModeli = yapiSatirlari.find((y) => y.id === mevcut)?.model;
        if (kayitModeli && kayitModeli !== model) hatalar.push(`"${d.ad}": ${mevcut} kaydının ağı "${kayitModeli}" dosyasında, bu nesne "${model}" dosyasına düşüyor; ikisi aynı dosyada olmalı`);
        eslemeEkle(model, { z_anatomy_adi: d.ad, islem: 'birlestir', yapi_id: mevcut, taraf: taraf(d), z_anatomy_ta2: String(d.ta2), not: d.not || 'Aynı TA2 terimine bağlı ikinci nesne' }, d);
        for (const s of [...eslemeSatirlari.values()].flat()) if (s.yapi_id === mevcut && s.islem === 'al') s.islem = 'birlestir';
        // Birleştirilen nesnenin alt dalları, kaynak ağaçtaki gibi birleştirildiği kaydın altına bağlanır.
        kayit = { id: mevcut, tur: yapiSatirlari.find((y) => y.id === mevcut)?.tur ?? k.tur };
      } else {
        kayit = kayitEkle(d, k.tur, k.sistem ?? kural.sistem, model, ust, buBolge);
        eslemeEkle(model, { z_anatomy_adi: d.ad, islem: 'al', yapi_id: kayit?.id ?? '', taraf: taraf(d), z_anatomy_ta2: String(d.ta2), not: [d.not, yanNotu(d)].filter(Boolean).join('; ') }, d);
      }
    }
  }
  for (const c of sirala(cocuklar.get(d.anahtar) ?? [])) gez(c, kayit, buBolge);
}

/**
 * Kayıt, verilen kaydın kendisi ya da üst zincirinde mi (taşımada döngüyü önler).
 * @param {string} baslangic Zincirin başladığı kayıt @param {string} aranan
 */
function ustZincirinde(baslangic, aranan) {
  const gorulen = new Set();
  for (let id = baslangic; id && !gorulen.has(id); id = yapiSatirlari.find((y) => y.id === id)?.ust ?? '') {
    if (id === aranan) return true;
    gorulen.add(id);
  }
  return false;
}

/**
 * Yapının tarafı. Kaynakta birkaç nesnenin yan soneki eksiktir: sağ ve soneksiz
 * (ya da sol ve soneksiz) iki nesne bir çifttir; yalnız sağı ya da yalnız solu
 * bulunan nesne tek yapıdır (örnek: orta lob bronşu). Dışa aktarım betiği aynı
 * kuralı uygular.
 * @param {Dugum} d
 * @returns {string} "cift", "tek" ya da boş (çözülemedi)
 */
function taraf(d) {
  if (d.baslik || kural.tekYapi?.includes(d.ad)) return 'tek';
  if (d.yanlar.size === 2 && (d.yanlar.has('l') || d.yanlar.has('r'))) return 'cift';
  if (d.yanlar.size === 1) return 'tek';
  return '';
}

/** @param {Dugum} d @returns {string} Yan sonekiyle ilgili not */
function yanNotu(d) {
  if (d.baslik) return '';
  if (kural.tekYapi?.includes(d.ad)) return d.yanlar.size > 1 ? 'Orta hat yapısı: kaynaktaki iki yarım tek ağda birleştirildi' : '';
  if (d.yanlar.size === 2 && d.yanlar.has('')) return `Kaynakta ${d.yanlar.has('r') ? 'sol' : 'sağ'} nesnenin yan soneki yok`;
  if (d.yanlar.size === 1 && !d.yanlar.has('')) return `Kaynakta yalnız ${d.yanlar.has('r') ? 'sağ' : 'sol'} nesne var`;
  return '';
}

/**
 * @param {Dugum} d @param {string} tur @param {string} sistem @param {string} model
 * @param {{ id: string, tur: string } | null} ust @param {string} bolge
 */
function kayitEkle(d, tur, sistem, model, ust, bolge) {
  const ta2 = /** @type {number} */ (d.ta2);
  const mevcut = ta2denKimlik.get(ta2);
  if (mevcut) {
    hatalar.push(`TA2 ${ta2} iki kez geçiyor: "${d.ad}" ve "${mevcut}"`);
    return ust;
  }
  const la = latince(ta2);
  if (!la) {
    hatalar.push(`"${d.ad}": TA2 ${ta2} için Latince ad yok`);
    return ust;
  }
  const id = kural.kimlik?.[String(ta2)] ?? kimlikUret(la);
  if (kimlikSahibi.has(id)) hatalar.push(`kimlik çakışması: ${id} ("${kimlikSahibi.get(id)}" ve "${d.ad}"); kural dosyasında "kimlik" ile ayrılmalı`);
  if (oburKimlikler.has(id)) hatalar.push(`kimlik çakışması: ${id}, ${oburKimlikler.get(id)}.csv tablosunda da var ("${d.ad}")`);
  kimlikSahibi.set(id, d.ad);
  ta2denKimlik.set(ta2, id);
  const [b, alt = ''] = bolge.split('/');
  yapiSatirlari.push({ id, ta2: String(ta2), tur, sistem, bolge: b ?? '', alt_bolge: alt, ust: ust?.id ?? kural.ustKok ?? '', taraf: taraf(d), model });
  return { id, tur };
}

for (const d of sirala(cocuklar.get('') ?? [])) gez(d, null, '');
// Üstü kapsam dışında kalan düğümler (kokler süzgeci) kök sayılır.
for (const [ustAnahtar, liste] of cocuklar) {
  if (ustAnahtar === '' || [...dugumler.values()].some((d) => d.anahtar === ustAnahtar && kapsamda(d))) continue;
  for (const d of sirala(liste)) gez(d, null, '');
}

// Parçalarından oluşan yapılar (kural dosyasındaki ustYapi).
for (const u of kural.ustYapi ?? []) {
  const sayilan = (u.altlar ?? []).map((t) => yapiSatirlari.find((y) => y.ta2 === String(t)));
  if (sayilan.some((a) => !a)) {
    hatalar.push(`ustYapi ${u.ta2}: alt kayıt bulunamadı (${(u.altlar ?? []).filter((_, i) => !sayilan[i]).join(', ')})`);
    continue;
  }
  const kaliptan = u.kalip ? kalipSatirlari.get(u.kalip) ?? [] : [];
  if (u.kalip && !kaliptan.length) {
    hatalar.push(`ustYapi ${u.ta2}: "${u.kalip}" kalıbıyla açılmış kayıt yok`);
    continue;
  }
  // Tablodaki sırayla: yeni kayıt ilk alt kaydın yerinde açılır.
  const altlar = [...sayilan, ...kaliptan].sort((a, b) => yapiSatirlari.indexOf(/** @type {any} */ (a)) - yapiSatirlari.indexOf(/** @type {any} */ (b)));
  let ustKimlik = ta2denKimlik.get(u.ta2);
  // Alt kayıt sayılmamışsa kural yalnız var olan kaydı taşır (ust verilmiş olmalı).
  if (!altlar.length && !(ustKimlik && u.ust !== undefined)) {
    hatalar.push(`ustYapi ${u.ta2}: alt kayıt verilmemiş`);
    continue;
  }
  if (!ustKimlik) {
    const ilk = /** @type {Record<string, string>} */ (altlar[0]);
    const la = latince(u.ta2);
    if (!la) {
      hatalar.push(`ustYapi ${u.ta2}: Latince ad yok`);
      continue;
    }
    ustKimlik = kural.kimlik?.[String(u.ta2)] ?? kimlikUret(la);
    if (kimlikSahibi.has(ustKimlik)) hatalar.push(`kimlik çakışması: ${ustKimlik} (ustYapi ${u.ta2}); kural dosyasında "kimlik" ile ayrılmalı`);
    if (oburKimlikler.has(ustKimlik)) hatalar.push(`kimlik çakışması: ${ustKimlik}, ${oburKimlikler.get(ustKimlik)}.csv tablosunda da var (ustYapi ${u.ta2})`);
    kimlikSahibi.set(ustKimlik, `ustYapi ${u.ta2}`);
    ta2denKimlik.set(u.ta2, ustKimlik);
    // Üst kayıt verilmişse yeni kayıt ona bağlanır (kaynakta yanlış başlığın altına konmuş parça).
    const ust = u.ust === undefined ? ilk.ust : ta2denKimlik.get(u.ust);
    if (ust === undefined) {
      hatalar.push(`ustYapi ${u.ta2}: üst kayıt bulunamadı (${u.ust})`);
      continue;
    }
    yapiSatirlari.splice(yapiSatirlari.indexOf(ilk), 0, {
      id: ustKimlik, ta2: String(u.ta2), tur: u.tur ?? 'grup', sistem: ilk.sistem, bolge: ilk.bolge, alt_bolge: ilk.alt_bolge, ust, taraf: 'tek', model: '',
    });
  } else if (u.ust !== undefined) {
    // Kayıt zaten var (bir nesneyle açılmış) ve üstü verilmiş: kayıt o üste taşınır.
    const ust = ta2denKimlik.get(u.ust);
    const kayit = yapiSatirlari.find((y) => y.id === ustKimlik);
    if (ust === undefined || !kayit) {
      hatalar.push(`ustYapi ${u.ta2}: üst kayıt bulunamadı (${u.ust})`);
      continue;
    }
    if (ustZincirinde(ust, kayit.id)) {
      hatalar.push(`ustYapi ${u.ta2}: ${u.ust} kaydı bu kaydın altında; taşıma döngü kurar`);
      continue;
    }
    kayit.ust = ust;
  }
  for (const a of altlar) /** @type {Record<string, string>} */ (a).ust = ustKimlik;
}

// Altında modeli olan hiçbir kayıt bulunmayan başlıklar atılır.
{
  const cocukSayisi = new Map();
  for (const s of yapiSatirlari) if (s.ust) cocukSayisi.set(s.ust, (cocukSayisi.get(s.ust) ?? 0) + 1);
  for (let degisti = true; degisti;) {
    degisti = false;
    for (let i = yapiSatirlari.length - 1; i >= 0; i--) {
      const s = yapiSatirlari[i];
      if (s.model || cocukSayisi.get(s.id)) continue;
      yapiSatirlari.splice(i, 1);
      if (s.ust) cocukSayisi.set(s.ust, (cocukSayisi.get(s.ust) ?? 1) - 1);
      degisti = true;
    }
  }
}
for (const t of kural.tekYapi ?? []) if (!dugumler.has(`n:${t}`)) uyarilar.push(`kural dosyasındaki tekYapi nesnesi bulunamadı: ${t}`);

// Kendi ağı olmayan yapı (başlıktan ya da ustYapi kuralından açılmış kas, eklem, arter...)
// iki yanda ayrı modellenmiş parçalardan oluşuyorsa çift yapıdır: sayfa seçimde yanı korur
// (bir yan seçilince öbür yanın parçaları yanmaz). Başlıklar (tur: grup) yapı sayılmaz.
{
  /** @type {Map<string, Record<string, string>[]>} */
  const cocuklar = new Map();
  for (const s of yapiSatirlari) if (s.ust) cocuklar.set(s.ust, [...(cocuklar.get(s.ust) ?? []), s]);
  /** @param {string} id @returns {boolean} */
  const ciftAltVar = (id) => (cocuklar.get(id) ?? []).some((c) => c.taraf === 'cift' || ciftAltVar(c.id));
  const ortaHat = new Set((kural.ortaHat ?? []).map(String));
  for (const s of yapiSatirlari) {
    if (s.tur !== 'grup' && !s.model && s.taraf === 'tek' && !ortaHat.has(s.ta2) && ciftAltVar(s.id)) s.taraf = 'cift';
  }
  for (const t of ortaHat) if (!yapiSatirlari.some((s) => s.ta2 === t)) uyarilar.push(`kural dosyasındaki ortaHat kaydı tabloda yok: ${t}`);
}

// ---------------------------------------------------------------------------
// 5) Yaz
// ---------------------------------------------------------------------------

for (const u of uyarilar) console.log(`uyarı: ${u}`);
for (const h of hatalar) console.error(`HATA: ${h}`);
if (hatalar.length) process.exit(1);

const yapiYolu = path.join(YAPI_TABLOLARI, `${kural.sistem}.csv`);
if (!secenekler.includes('--rapor')) {
  writeFileSync(path.join(kok, yapiYolu), csvYaz(YAPI_BASLIKLARI, yapiSatirlari));
  for (const [model, satirlar] of eslemeSatirlari) {
    writeFileSync(path.join(kok, ESLEME, `${model}-esleme.csv`), csvYaz(ESLEME_BASLIKLARI, satirlar));
  }
}
const say = (/** @type {Record<string, string>[]} */ liste, /** @type {string} */ alan) => {
  /** @type {Record<string, number>} */
  const s = {};
  for (const x of liste) s[x[alan]] = (s[x[alan]] ?? 0) + 1;
  return Object.entries(s).map(([k, v]) => `${k || '(boş)'} ${v}`).join(', ');
};
console.log(`${yapiYolu}: ${yapiSatirlari.length} kayıt (${say(yapiSatirlari, 'tur')})`);
for (const [model, satirlar] of eslemeSatirlari) {
  console.log(`${ESLEME}/${model}-esleme.csv: ${satirlar.length} satır (${say(satirlar, 'islem')})`);
  for (const s of satirlar.filter((x) => x.islem === 'disarida')) console.log(`  dışarıda: ${s.z_anatomy_adi} — ${s.not}`);
}
const terimli = yapiSatirlari.filter((s) => s.ta2 !== '');
const denetlenmemis = terimli.filter((s) => !fipat.has(Number(s.ta2)));
console.log(`FIPAT tablosunda olmayan terim: ${denetlenmemis.length} / ${terimli.length}; kalıpla adlandırılan kayıt: ${yapiSatirlari.length - terimli.length}`);
if (secenekler.includes('--eksik')) console.log(denetlenmemis.map((s) => s.ta2).sort((a, b) => Number(a) - Number(b)).join(' '));
