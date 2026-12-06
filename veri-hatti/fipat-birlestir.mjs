// @ts-check
// FIPAT belgesinden yapılan iki bağımsız okumayı karşılaştırır ve uzlaşılan
// satırları doğrulanmış terimler tablosuna (veri-hatti/terimler/ta2-fipat.csv) yazar.
//
// Kullanım (depo kökünde):
//   node veri-hatti/fipat-birlestir.mjs <okuma klasörü> --bolum <2|3|4|5> [--pdf <yol>] [--yaz]
//
// Okuma klasörü (depoya girmez):
//   A-*.csv, B-*.csv   Aynı satır görüntülerinin iki bağımsız okuması. Sütunlar:
//                      ta2, la, la_esanlam, en_uk, en_us, en_esanlam, diger, not
//                      (okuyucuya verilen yönerge: veri-hatti/terimler/OKUMA-YONERGESI.md)
//   karar.csv          İsteğe bağlı. İki okumanın ayrıştığı ya da belgenin sonradan düzeltildiği
//                      alanlarda görüntüye yeniden bakılarak verilen karar: ta2, alan, deger, not.
//                      "alan" okuma sütunlarından biridir.
//   ek.csv             İsteğe bağlı. Sonradan gereken tek tük satırlar; denetimi yapan oturumun
//                      görüntüden kendi okuması (okuma dosyalarıyla aynı sütunlar). İki okumada
//                      bulunan bir kimlik burada yinelenmez.
//
// Yaptıkları:
//   - Alanları sadeleştirir (boşluklar; listeler "; " ile ayrılır).
//   - Belgede BÜYÜK HARFLE basılmış başlıkları tümce düzenine çevirir ("MUSCULI CAPITIS" -> "Musculi capitis").
//   - İki okumayı alan alan karşılaştırır; ayrışan her alan için karar.csv'de karar arar.
//   - --yaz verilmişse ve karara bağlanmamış ayrışma kalmamışsa satırları tabloya işler:
//     "en" Birleşik Krallık sütunudur, "en_us" yalnız ondan farklıysa doludur; "bolum" belgenin
//     bölümü (Part), "sayfa" o bölümün PDF'indeki sayfa sırasıdır (--pdf verilirse
//     ta2-satir.swift ile bulunur).
//
// Betik FIPAT belgesinden metin çıkarmaz; yalnız okunmuş satırları birleştirir (KARARLAR.md, 23 ve 46).
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { csvOku, csvYaz } from './ortak.mjs';
import { FIPAT_TABLOSU } from './yapilar-uret.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FIPAT_BASLIKLARI = ['ta2', 'la', 'la_esanlam', 'en', 'en_us', 'en_esanlam', 'diger', 'bolum', 'sayfa'];
const ALANLAR = ['la', 'la_esanlam', 'en_uk', 'en_us', 'en_esanlam', 'diger'];

/**
 * Tek terimi sadeleştirir: boşlukları toplar; tamamı büyük harfse tümce düzenine çevirir.
 * @param {string} terim
 */
export function terimSade(terim) {
  const t = terim.replace(/\s+/gu, ' ').trim();
  if (/\p{Lu}/u.test(t) && !/\p{Ll}/u.test(t) && t.replace(/[^\p{L}]/gu, '').length > 1) {
    const kucuk = t.toLocaleLowerCase('en');
    return kucuk.replace(/\p{L}/u, (h) => h.toLocaleUpperCase('en'));
  }
  return t;
}

/** Alanı sadeleştirir: noktalı virgülle ayrılmış terimler "; " ile birleştirilir. @param {string} alan */
export function alanSade(alan) {
  return (alan ?? '').split(';').map(terimSade).filter(Boolean).join('; ');
}

/** @param {string} klasor @param {string} onek @returns {Map<number, Record<string, string>>} */
function okumalar(klasor, onek) {
  /** @type {Map<number, Record<string, string>>} */
  const m = new Map();
  for (const d of readdirSync(klasor).filter((x) => (x.startsWith(`${onek}-`) || x === `${onek}.csv`) && x.endsWith('.csv')).sort()) {
    for (const s of csvOku(readFileSync(path.join(klasor, d), 'utf8'))) {
      const ta2 = Number(s.ta2);
      if (!Number.isInteger(ta2) || ta2 <= 0) {
        console.log(`uyarı: ${d}: kimlik okunamadı: ${JSON.stringify(s.ta2)}`);
        continue;
      }
      /** @type {Record<string, string>} */
      const satir = { dosya: d, not: (s.not ?? '').trim() };
      for (const a of ALANLAR) satir[a] = alanSade(s[a] ?? '');
      if (m.has(ta2)) console.log(`uyarı: ${onek} okumasında ${ta2} iki kez geçiyor (${m.get(ta2)?.dosya}, ${d}); sonuncusu alındı`);
      m.set(ta2, satir);
    }
  }
  return m;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [, , klasor, ...secenekler] = process.argv;
  const secenek = (/** @type {string} */ ad) => (secenekler.includes(ad) ? secenekler[secenekler.indexOf(ad) + 1] : undefined);
  const bolum = secenek('--bolum');
  if (!klasor || !bolum) {
    console.error('kullanım: node veri-hatti/fipat-birlestir.mjs <okuma klasörü> --bolum <2|3|4|5> [--pdf <yol>] [--yaz]');
    process.exit(2);
  }
  const a = okumalar(klasor, 'A');
  const b = okumalar(klasor, 'B');
  const kararYolu = path.join(klasor, 'karar.csv');
  /** @type {Map<string, string>} */
  const kararlar = new Map();
  if (existsSync(kararYolu)) {
    for (const k of csvOku(readFileSync(kararYolu, 'utf8'))) kararlar.set(`${Number(k.ta2)}:${k.alan}`, alanSade(k.deger ?? ''));
  }

  const ek = okumalar(klasor, 'ek');
  for (const [ta2, satir] of ek) {
    if (a.has(ta2) || b.has(ta2)) {
      console.error(`ek.csv: ${ta2} iki okumada da var; ek satır olarak verilemez`);
      process.exit(1);
    }
    a.set(ta2, satir);
    b.set(ta2, satir);
  }
  if (ek.size) console.log(`ek.csv: ${ek.size} satır tek okumayla eklendi (${[...ek.keys()].join(', ')})`);
  const kimlikler = [...new Set([...a.keys(), ...b.keys()])].sort((x, y) => x - y);
  /** @type {Record<string, string | number>[]} */
  const satirlar = [];
  let ayrisan = 0;
  let karasiz = 0;
  let notlu = 0;
  for (const ta2 of kimlikler) {
    const sa = a.get(ta2);
    const sb = b.get(ta2);
    if (!sa || !sb) {
      console.log(`EKSİK: ${ta2} yalnız ${sa ? 'A' : 'B'} okumasında var (${(sa ?? sb)?.dosya})`);
      karasiz++;
      continue;
    }
    /** @type {Record<string, string>} */
    const son = {};
    for (const alan of ALANLAR) {
      const karar = kararlar.get(`${ta2}:${alan}`);
      if (karar !== undefined) {
        son[alan] = karar;
        if (sa[alan] !== sb[alan]) ayrisan++;
      } else if (sa[alan] === sb[alan]) {
        son[alan] = sa[alan];
      } else {
        ayrisan++;
        karasiz++;
        console.log(`AYRIŞMA: ${ta2} ${alan}\n    A: ${sa[alan]}\n    B: ${sb[alan]}`);
      }
    }
    for (const [ad, s] of [['A', sa], ['B', sb]]) {
      if (/** @type {Record<string, string>} */ (s).not) {
        notlu++;
        console.log(`not (${ad}) ${ta2}: ${/** @type {Record<string, string>} */ (s).not}`);
      }
    }
    satirlar.push({
      ta2, la: son.la, la_esanlam: son.la_esanlam, en: son.en_uk, en_us: son.en_us === son.en_uk ? '' : son.en_us,
      en_esanlam: son.en_esanlam, diger: son.diger, bolum, sayfa: '',
    });
  }
  console.log(`\n${kimlikler.length} satır; A ${a.size}, B ${b.size}; ayrışan alan ${ayrisan}, karara bağlanmamış ${karasiz}, okuyucu notu ${notlu}`);
  for (const k of kararlar.keys()) {
    if (!kimlikler.includes(Number(k.split(':')[0]))) console.log(`uyarı: karar.csv içindeki ${k} okumalarda yok`);
  }

  if (secenekler.includes('--yaz')) {
    if (karasiz) {
      console.error('Karara bağlanmamış ayrışma var; tablo yazılmadı.');
      process.exit(1);
    }
    for (const s of satirlar) {
      if (!s.la || !s.en) {
        console.error(`${s.ta2}: Latince ya da İngilizce ad boş; tablo yazılmadı.`);
        process.exit(1);
      }
    }
    const pdf = secenek('--pdf');
    if (pdf) {
      const cikti = execFileSync('swift', [path.join(kok, 'veri-hatti/ta2-satir.swift'), pdf, '-', ...satirlar.map((s) => String(s.ta2))], { encoding: 'utf8', maxBuffer: 1 << 26 });
      const sayfalar = new Map(cikti.split('\n').filter(Boolean).map((l) => /** @type {[string, string]} */ (l.split('\t'))));
      for (const s of satirlar) {
        const sayfa = sayfalar.get(String(s.ta2));
        if (!sayfa || sayfa === '?') console.log(`uyarı: ${s.ta2} için sayfa bulunamadı`);
        else s.sayfa = sayfa;
      }
    }
    const yol = path.join(kok, FIPAT_TABLOSU);
    /** @type {Map<number, Record<string, string | number>>} */
    const tablo = new Map(csvOku(readFileSync(yol, 'utf8')).map((s) => [Number(s.ta2), { ...s, bolum: s.bolum || '2' }]));
    let yeni = 0;
    let degisen = 0;
    for (const s of satirlar) {
      const eski = tablo.get(Number(s.ta2));
      if (!eski) yeni++;
      else if (FIPAT_BASLIKLARI.some((h) => h !== 'sayfa' && String(eski[h] ?? '') !== String(s[h] ?? ''))) {
        degisen++;
        for (const h of FIPAT_BASLIKLARI) {
          if (h !== 'sayfa' && String(eski[h] ?? '') !== String(s[h] ?? '')) console.log(`tabloda değişen: ${s.ta2} ${h}: ${JSON.stringify(eski[h])} -> ${JSON.stringify(s[h])}`);
        }
      }
      tablo.set(Number(s.ta2), { ...s, sayfa: s.sayfa || eski?.sayfa || '' });
    }
    const hepsi = [...tablo.values()].sort((x, y) => Number(x.ta2) - Number(y.ta2));
    writeFileSync(yol, csvYaz(FIPAT_BASLIKLARI, hepsi));
    console.log(`${FIPAT_TABLOSU}: ${hepsi.length} terim (yeni ${yeni}, değişen ${degisen})`);
  }
}
