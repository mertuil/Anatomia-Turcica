#!/usr/bin/env node
// @ts-check
/**
 * Ajanlar arası devir defteri (DEVIR.md) için yardımcı. Kurallar: AGENTS.md, "Önce devir".
 *
 *   node araclar/devir.mjs durum                  git durumu ve defterin başı (varsayılan)
 *   node araclar/devir.mjs basla <ad> [--devral]  kendini etkin ajan olarak yaz
 *   node araclar/devir.mjs not "<metin>"          kayda bir satır ekle
 *   node araclar/devir.mjs birak                  etkin ajanı boşalt
 *   node araclar/devir.mjs yol                    defterin tam yolu
 *
 * Defter ana klasörün kökündedir ve depoya girmez. Komut bir çalışma
 * kopyasında (worktree) çalışsa da bütün çalışma kopyalarının paylaştığı
 * .git klasöründen ana klasörü bulur ve aynı dosyayı kullanır.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const AJANLAR = ['claude', 'codex', 'antigravity'];
export const DEFTER_ADI = 'DEVIR.md';

const ETKIN_SATIRI = /^- Etkin ajan:.*$/m;
const SU_AN_BASLIGI = /^## Şu an[^\n]*$/m;
const KAYIT_BASLIGI = /^## Kayıt[^\n]*$/m;

/** Yeni bir defterin metni. */
export function sablon() {
  return [
    '# Devir defteri',
    '',
    'Bu dosya depoya girmez. Bu Mac\'te sırayla çalışan ajanların ortak durum notudur; kurallar AGENTS.md, "Önce devir". "Şu an" ve "Kayıt" başlıklarını değiştirme, `node araclar/devir.mjs` onları okur.',
    '',
    'Sahibi için: bir aracın sınırı dolunca öbürünü aynı klasörde aç ve ilk mesaja "AGENTS.md\'yi oku ve devral" yaz. Mümkünse önce çalışan araca "devret" de. İki aracı aynı anda çalıştırma.',
    '',
    '## Şu an',
    '',
    '- Etkin ajan: yok',
    '',
    '## Sıradaki iş',
    '',
    '## Yarım kalanlar',
    '',
    '## Sahibine sorulacaklar',
    '',
    '## Kayıt (en yeni üstte)',
    '',
  ].join('\n');
}

/**
 * Defterde etkin görünen ajanın adı; yoksa "yok".
 * @param {string} metin
 */
export function etkinAjan(metin) {
  const satir = metin.match(ETKIN_SATIRI);
  if (!satir) return 'yok';
  const ad = satir[0].replace(/^- Etkin ajan:\s*/, '').split(/[\s·]+/)[0];
  return ad || 'yok';
}

/**
 * Etkin ajan satırını yazar. Satır silinmişse "Şu an" başlığının altına,
 * başlık da yoksa en başa ekler.
 * @param {string} metin
 * @param {string} deger
 */
export function etkinYaz(metin, deger) {
  const satir = `- Etkin ajan: ${deger}`;
  if (ETKIN_SATIRI.test(metin)) return metin.replace(ETKIN_SATIRI, () => satir);
  const baslik = metin.match(SU_AN_BASLIGI);
  if (baslik && baslik.index !== undefined) {
    const son = baslik.index + baslik[0].length;
    return `${metin.slice(0, son)}\n\n${satir}${metin.slice(son)}`;
  }
  return `## Şu an\n\n${satir}\n\n${metin}`;
}

/**
 * Kayda en üste bir madde ekler; "Kayıt" başlığı yoksa sona açar.
 * @param {string} metin
 * @param {string} yazi
 */
export function kayitEkle(metin, yazi) {
  const madde = `- ${yazi.replace(/\s*\n\s*/g, ' ').trim()}`;
  const baslik = metin.match(KAYIT_BASLIGI);
  if (!baslik || baslik.index === undefined) {
    return `${metin.trimEnd()}\n\n## Kayıt (en yeni üstte)\n\n${madde}\n`;
  }
  const son = baslik.index + baslik[0].length;
  return `${metin.slice(0, son)}\n\n${madde}\n${metin.slice(son).replace(/^\n+/, '')}`;
}

/**
 * Defterin "Kayıt" başlığına kadarki bölümü ve en yeni `n` kayıt.
 * @param {string} metin
 * @param {number} [n]
 */
export function ozet(metin, n = 8) {
  const baslik = metin.match(KAYIT_BASLIGI);
  if (!baslik || baslik.index === undefined) return metin.trim();
  const ust = metin.slice(0, baslik.index).trimEnd();
  const maddeler = metin
    .slice(baslik.index + baslik[0].length)
    .split('\n')
    .filter((s) => s.startsWith('- '));
  const kalan = maddeler.length > n ? `\n(${maddeler.length - n} eski kayıt daha var)` : '';
  return `${ust}\n\n${baslik[0]}\n${maddeler.slice(0, n).join('\n')}${kalan}`;
}

/**
 * `git worktree list --porcelain` çıktısını ayrıştırır.
 * @param {string} cikti
 * @returns {{ yol: string, dal: string }[]}
 */
export function calismaKopyalari(cikti) {
  return cikti
    .split(/\n\s*\n/)
    .filter((blok) => blok.trim())
    .map((blok) => {
      const satirlar = blok.split('\n');
      const yol = (satirlar.find((s) => s.startsWith('worktree ')) ?? '').slice('worktree '.length);
      const dalSatiri = satirlar.find((s) => s.startsWith('branch '));
      const dal = dalSatiri ? dalSatiri.slice('branch '.length).replace(/^refs\/heads\//, '') : '(ayrık HEAD)';
      return { yol, dal };
    });
}

/** @param {number} n */
function iki(n) {
  return String(n).padStart(2, '0');
}

/**
 * Dakikaya kadar yerel saat: 2026-12-14 09:05.
 * @param {Date} [t]
 */
export function zaman(t = new Date()) {
  return `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())} ${iki(t.getHours())}:${iki(t.getMinutes())}`;
}

// ---- komut satırı ----

const BURASI = dirname(fileURLToPath(import.meta.url));

/**
 * @param {string[]} args
 * @param {string} cwd
 */
function git(args, cwd) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd();
  } catch {
    return '';
  }
}

/** Komutun çalıştığı çalışma kopyasının kökü (önce bulunulan klasör, yoksa betiğin yeri). */
function buKlasor() {
  return git(['rev-parse', '--show-toplevel'], process.cwd()) || git(['rev-parse', '--show-toplevel'], BURASI);
}

/** Ana klasör: bütün çalışma kopyalarının paylaştığı .git klasörünün üstü. */
function anaKlasor() {
  const ortak = git(['rev-parse', '--path-format=absolute', '--git-common-dir'], buKlasor() || BURASI);
  if (!ortak) hata('Bir git deposu bulunamadı.');
  return dirname(ortak);
}

/**
 * @param {string} ileti
 * @returns {never}
 */
function hata(ileti) {
  console.error(ileti);
  process.exit(1);
}

function defteriAc() {
  const defter = join(anaKlasor(), DEFTER_ADI);
  const metin = existsSync(defter) ? readFileSync(defter, 'utf8') : sablon();
  return { defter, metin };
}

function dalAdi() {
  return git(['branch', '--show-current'], buKlasor()) || '(ayrık HEAD)';
}

/** @param {string} s */
function kisalt(s, uzunluk = 100) {
  return s.length > uzunluk ? `${s.slice(0, uzunluk - 1)}…` : s;
}

function durum() {
  const ana = anaKlasor();
  const bu = buKlasor();
  const defter = join(ana, DEFTER_ADI);
  const cikti = [`Devir defteri: ${defter}${existsSync(defter) ? '' : ' (henüz yok; basla komutu açar)'}`, ''];

  cikti.push(`== Bu klasör: ${relative(ana, bu) || 'ana klasör'} (dal ${dalAdi()})`);
  const sayim = git(['rev-list', '--left-right', '--count', 'origin/main...HEAD'], bu);
  if (sayim) {
    const [geri, ileri] = sayim.split(/\s+/);
    cikti.push(`origin/main'e göre ${ileri} işleme ileride, ${geri} geride (yerel bilgi; tazelemek için git fetch).`);
  }
  const kirli = git(['status', '--short'], bu);
  cikti.push(kirli ? `İşlenmemiş değişiklikler:\n${kirli}` : 'İşlenmemiş değişiklik yok.');
  cikti.push('', '== Bu daldaki son işlemeler', kisalt(git(['log', '--oneline', '-5'], bu), 2000));

  cikti.push('', '== Çalışma kopyaları');
  for (const { yol, dal } of calismaKopyalari(git(['worktree', 'list', '--porcelain'], bu))) {
    const ad = relative(ana, yol) || 'ana klasör';
    if (!existsSync(yol)) {
      cikti.push(`${ad}  ${dal}  (klasör yok)`);
      continue;
    }
    const sayi = git(['status', '--porcelain'], yol).split('\n').filter(Boolean).length;
    cikti.push(`${ad}  ${dal}  ${sayi ? `${sayi} işlenmemiş değişiklik` : 'temiz'}`);
  }

  cikti.push('', '== Son değişen dallar');
  const dallar = git(['for-each-ref', '--sort=-committerdate', '--count=6', '--format=%(committerdate:short) %(refname:short) %(subject)', 'refs/heads'], bu);
  cikti.push(...dallar.split('\n').filter(Boolean).map((s) => kisalt(s)));

  if (existsSync(defter)) cikti.push('', '== Defter', ozet(readFileSync(defter, 'utf8')));
  cikti.push('', 'Sonra: defterdeki "Sıradaki iş" ve "Yarım kalanlar"ı oku; başlamak için node araclar/devir.mjs basla <ad>.');
  console.log(cikti.join('\n'));
}

/**
 * @param {string} ad
 * @param {boolean} devral
 */
function basla(ad, devral) {
  if (!AJANLAR.includes(ad)) hata(`Ajan adı şunlardan biri olmalı: ${AJANLAR.join(', ')}. Örnek: node araclar/devir.mjs basla codex`);
  const { defter, metin } = defteriAc();
  const onceki = etkinAjan(metin);
  if (onceki !== 'yok' && onceki !== ad && !devral) {
    const satir = (metin.match(ETKIN_SATIRI) ?? [''])[0];
    console.error(
      [
        `Defterde başka bir ajan etkin görünüyor: ${satir.replace(/^- /, '')}`,
        'Aynı anda iki ajan çalışmamalı.',
        `Sahibi "devral" dediyse: node araclar/devir.mjs basla ${ad} --devral (ve bu satırı ona bildir).`,
        'Demediyse dur ve önce sahibine sor.',
      ].join('\n'),
    );
    process.exit(2);
  }
  if (onceki === ad) console.error(`Not: defterde zaten ${ad} etkin görünüyor; önceki oturum kapanmış sayılıyor. Hâlâ çalışıyorsa dur.`);
  const ana = anaKlasor();
  const dal = dalAdi();
  const yer = relative(ana, buKlasor()) || 'ana klasör';
  let yeni = etkinYaz(metin, `${ad} · ${zaman()} · dal ${dal} · klasör ${yer}`);
  const ek = onceki === 'yok' || onceki === ad ? '' : ` (${onceki} yerine)`;
  yeni = kayitEkle(yeni, `${zaman()} · ${ad} · ${dal} · başladı${ek}`);
  writeFileSync(defter, yeni);
  console.log(`Deftere yazıldı: etkin ajan ${ad}. Şimdi "Sıradaki iş" ve "Yarım kalanlar"ı oku: ${defter}`);
}

/** @param {string} yazi */
function notEkle(yazi) {
  if (!yazi.trim()) hata('Not boş olamaz. Örnek: node araclar/devir.mjs not "kemik kartları işlendi (350)"');
  const { defter, metin } = defteriAc();
  const ad = etkinAjan(metin);
  if (ad === 'yok') hata('Defterde etkin ajan yok. Önce: node araclar/devir.mjs basla <ad>');
  writeFileSync(defter, kayitEkle(metin, `${zaman()} · ${ad} · ${dalAdi()} · ${yazi}`));
  console.log('Kayda eklendi. "Sıradaki iş" bölümü de güncel olsun.');
}

function birak() {
  const { defter, metin } = defteriAc();
  const ad = etkinAjan(metin);
  if (ad === 'yok') {
    console.log('Defterde zaten etkin ajan yok.');
    return;
  }
  const yeni = kayitEkle(etkinYaz(metin, 'yok'), `${zaman()} · ${ad} · ${dalAdi()} · bıraktı`);
  writeFileSync(defter, yeni);
  console.log('Etkin ajan boşaltıldı. "Sıradaki iş" ve "Yarım kalanlar" güncel mi, bir daha bak.');
}

/** @param {string[]} argv */
function calistir(argv) {
  const [komut = 'durum', ...kalan] = argv;
  switch (komut) {
    case 'durum':
      return durum();
    case 'basla':
    case 'başla':
      return basla(kalan.find((s) => !s.startsWith('--')) ?? '', kalan.includes('--devral'));
    case 'not':
      return notEkle(kalan.join(' '));
    case 'birak':
    case 'bırak':
      return birak();
    case 'yol':
      return console.log(join(anaKlasor(), DEFTER_ADI));
    default:
      return hata(`Bilinmeyen komut: ${komut}. Komutlar: durum, basla <ad> [--devral], not "<metin>", birak, yol`);
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) calistir(process.argv.slice(2));
