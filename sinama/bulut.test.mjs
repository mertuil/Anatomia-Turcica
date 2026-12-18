// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authGeriDonusuVarMi,
  BEKLEYEN_PROFIL_ANAHTARI,
  csvOlustur,
  gecerliOturumGetir,
  hataMetni,
  hesapDonusAdresi,
  ilerlemeBirlestir,
  oauthKodunuCoz,
  oturumOku,
  OTURUM_ANAHTARI,
  ozetMetrikler,
  PKCE_ANAHTARI,
  pkceHazirla,
  profilOku,
  sonAuthSonucuAl,
} from '../site/js/bulut.js';
import { AYAR } from '../site/js/ayar.js';
import { depoAnahtarlar, depoDinle, depoSil, depoYaz } from '../site/js/depo.js';

test('ilerlemeBirlestir: yerel ve bulut oyun, quiz ve ek skorları kayıpsız birleştirir', () => {
  const yerel = {
    oyun: {
      surum: 1,
      toplam: 120,
      hedef: 50,
      sureli: false,
      gunler: { '2026-12-16': { puan: 50, tamam: true } },
      uniteler: { u1: { enIyi: 0.8, gecti: true } },
      gunluk: { gun: '2026-12-16', dogru: 8, toplam: 10, puan: 80 },
      dersler: { 'u1/1': { asama: 2, enIyi: [0.9, 0.85, 0] } },
    },
    ilerleme: {
      surum: 1,
      turlar: [{ zaman: 1000, dil: 'la', dogru: 8, toplam: 10 }],
      yapilar: { femur: { dogru: 4, yanlis: 1, son: 1000 } },
    },
    ek_skorlar: { 'levha:femur-on': 5, 'goruntu:bt-karin-pelvis': 3 },
  };
  const bulut = {
    oyun: {
      surum: 1,
      toplam: 200,
      hedef: 100,
      sureli: true,
      gunler: { '2026-12-16': { puan: 40, tamam: false }, '2026-12-17': { puan: 60, tamam: true } },
      uniteler: { u1: { enIyi: 0.9, gecti: false }, u2: { enIyi: 1, gecti: true } },
      gunluk: { gun: '2026-12-17', dogru: 10, toplam: 10, puan: 120 },
      dersler: { 'u1/1': { asama: 1, enIyi: [0.8, 0.95, 0] }, 'u2/1': { asama: 3, enIyi: [1, 1, 1] } },
    },
    ilerleme: {
      surum: 1,
      turlar: [
        { zaman: 1000, dil: 'la', dogru: 8, toplam: 10 },
        { zaman: 2000, dil: 'tr', dogru: 9, toplam: 10 },
      ],
      yapilar: { femur: { dogru: 2, yanlis: 2, son: 2000 }, tibia: { dogru: 3, yanlis: 0, son: 1500 } },
    },
    ek_skorlar: { 'levha:femur-on': 8, 'levha:kafatasi-on': 6 },
  };

  const b = ilerlemeBirlestir(yerel, bulut);
  assert.equal(b.oyun.toplam, 200);
  assert.equal(b.oyun.gunler['2026-12-16'].puan, 50);
  assert.equal(b.oyun.gunler['2026-12-16'].tamam, true);
  assert.equal(b.oyun.gunler['2026-12-17'].puan, 60);
  assert.equal(b.oyun.uniteler.u1.enIyi, 0.9);
  assert.equal(b.oyun.uniteler.u1.gecti, true);
  assert.equal(b.oyun.uniteler.u2.gecti, true);
  assert.equal(b.oyun.dersler['u1/1'].asama, 2);
  assert.equal(b.oyun.dersler['u1/1'].enIyi[1], 0.95);
  assert.equal(b.oyun.dersler['u2/1'].asama, 3);
  assert.equal(b.oyun.gunluk?.gun, '2026-12-17');
  assert.equal(b.ilerleme.turlar.length, 2);
  assert.equal(b.ilerleme.turlar[1].zaman, 2000);
  assert.equal(b.ilerleme.yapilar.femur.dogru, 4);
  assert.equal(b.ilerleme.yapilar.femur.son, 2000);
  assert.equal(b.ilerleme.yapilar.tibia.dogru, 3);
  assert.deepEqual(b.ek_skorlar, {
    'levha:femur-on': 8,
    'goruntu:bt-karin-pelvis': 3,
    'levha:kafatasi-on': 6,
  });
});

test('ozetMetrikler: puan, tamamlanan ders ve seriyi hesaplar', () => {
  const oyun = {
    surum: /** @type {const} */ (1),
    toplam: 340,
    hedef: 50,
    sureli: false,
    gunler: {
      '2026-12-15': { puan: 50, tamam: true },
      '2026-12-16': { puan: 70, tamam: true },
      '2026-12-17': { puan: 60, tamam: true },
    },
    uniteler: {},
    gunluk: null,
    dersler: {
      'u1/1': { asama: 2, enIyi: [1, 0.9, 0] },
      'u1/2': { asama: 0, enIyi: [0.4, 0, 0] },
      'u2/1': { asama: 1, enIyi: [0.8, 0, 0] },
    },
  };
  const ozet = ozetMetrikler(oyun, new Date(2026, 11, 17, 12, 0, 0));
  assert.deepEqual(ozet, { toplam_puan: 340, tamamlanan_ders: 2, gunluk_seri: 3 });
});

test('csvOlustur: UTF-8 BOM ekler, tırnak ve formül enjeksiyonunu temizler', () => {
  const csv = csvOlustur([
    { ad_soyad: 'Ayşe Yılmaz', formula: '=CMD()', eksi: '-10', not: 'Ankara, "Tıp"' },
  ], ['ad_soyad', 'formula', 'eksi', 'not']);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\'=CMD()"'));
  assert.ok(csv.includes('"\'-10"'));
  assert.ok(csv.includes('"Ankara, ""Tıp"""'));
});

test('pkceHazirla: geçerli base64url verifier ve challenge üretir', async () => {
  const { verifier, challenge } = await pkceHazirla();
  assert.match(verifier, /^[A-Za-z0-9_-]{43}$/);
  assert.match(challenge, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(verifier, challenge);
});

test('depoDinle ve depoAnahtarlar: tarayıcı yoksa da hata vermez, dinleyiciyi çalıştırır', () => {
  const onceki = globalThis.localStorage;
  const depo = new Map();
  /** @type {any} */ (globalThis).localStorage = {
    get length() { return depo.size; },
    key(/** @type {number} */ i) { return [...depo.keys()][i] ?? null; },
    getItem(/** @type {string} */ k) { return depo.get(k) ?? null; },
    setItem(/** @type {string} */ k, /** @type {unknown} */ v) { depo.set(k, String(v)); },
    removeItem(/** @type {string} */ k) { depo.delete(k); },
  };
  try {
    /** @type {string[]} */
    const olaylar = [];
    const birak = depoDinle((a) => olaylar.push(a));
    depoYaz('oyun', { toplam: 10 });
    depoYaz('levha:femur', 4);
    assert.deepEqual(depoAnahtarlar('levha:'), ['levha:femur']);
    depoSil('oyun');
    birak();
    assert.deepEqual(olaylar, ['oyun', 'levha:femur', 'oyun']);
  } finally {
    globalThis.localStorage = onceki;
  }
});

/**
 * Sahte tarayıcı ortamı kurar (localStorage, location, history, fetch).
 * @param {{ origin?: string, pathname?: string, search?: string, hash?: string }} [konum]
 * @param {(url: string, init?: RequestInit) => Promise<{ ok: boolean, status: number, text: () => Promise<string> }>} [sahteFetch]
 */
function tarayiciOrtamiKur(konum = {}, sahteFetch) {
  const oncekiler = {
    localStorage: globalThis.localStorage,
    location: globalThis.location,
    history: globalThis.history,
    fetch: globalThis.fetch,
    navigator: globalThis.navigator,
  };
  const depo = new Map();
  let mevcutYol = `${konum.origin ?? 'https://turcica.mertocak.com'}${konum.pathname ?? '/'}${konum.search ?? ''}${konum.hash ?? ''}`;
  const loc = {
    get href() { return mevcutYol; },
    get origin() { return new URL(mevcutYol).origin; },
    get pathname() { return new URL(mevcutYol).pathname; },
    get search() { return new URL(mevcutYol).search; },
    get hash() { return new URL(mevcutYol).hash; },
    assign(/** @type {string} */ u) { mevcutYol = new URL(u, mevcutYol).href; },
  };
  /** @type {any} */ (globalThis).localStorage = {
    get length() { return depo.size; },
    key(/** @type {number} */ i) { return [...depo.keys()][i] ?? null; },
    getItem(/** @type {string} */ k) { return depo.get(k) ?? null; },
    setItem(/** @type {string} */ k, /** @type {unknown} */ v) { depo.set(k, String(v)); },
    removeItem(/** @type {string} */ k) { depo.delete(k); },
  };
  /** @type {any} */ (globalThis).location = loc;
  /** @type {any} */ (globalThis).history = {
    replaceState(/** @type {unknown} */ _s, /** @type {string} */ _t, /** @type {string | URL} */ url) {
      mevcutYol = new URL(String(url), loc.origin).href;
    },
  };
  if (sahteFetch) /** @type {any} */ (globalThis).fetch = sahteFetch;

  return {
    depo,
    mevcut: () => mevcutYol,
    kapat: () => {
      globalThis.localStorage = oncekiler.localStorage;
      globalThis.location = oncekiler.location;
      globalThis.history = oncekiler.history;
      globalThis.fetch = oncekiler.fetch;
      if (oncekiler.navigator !== undefined) {
        Object.defineProperty(globalThis, 'navigator', { value: oncekiler.navigator, configurable: true });
      }
    },
  };
}

test('hesapDonusAdresi: çift eğik çizgiyi düzeltir ve dil parametresini korur', () => {
  const ort = tarayiciOrtamiKur({ pathname: '//', search: '?dil=en&foo=1' });
  try {
    assert.equal(hesapDonusAdresi(), 'https://turcica.mertocak.com/?dil=en#/hesap');
  } finally {
    ort.kapat();
  }
});

test('oauthKodunuCoz: eşzamanlı PKCE çağrılarını tekilleştirir ve yalnızca 1 istek atar', async () => {
  let istekSayisi = 0;
  const ort = tarayiciOrtamiKur(
    { search: '?code=pkce-abc&dil=en', hash: '#/hesap' },
    async (url) => {
      istekSayisi++;
      assert.ok(String(url).includes('/auth/v1/token?grant_type=pkce'));
      await new Promise((r) => setTimeout(r, 10));
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          access_token: 'acc-1',
          refresh_token: 'ref-1',
          expires_in: 3600,
          user: { id: 'u-1', email: 'test@ankara.edu.tr' },
        }),
      };
    },
  );
  try {
    depoYaz(PKCE_ANAHTARI, { verifier: 'ver-123', tarih: Date.now() });
    const [a, b] = await Promise.all([oauthKodunuCoz(), oauthKodunuCoz()]);
    assert.equal(istekSayisi, 1);
    assert.equal(a?.tur, 'pkce');
    assert.equal(b?.oturum?.access_token, 'acc-1');
    assert.equal(oturumOku()?.access_token, 'acc-1');
    assert.equal(ort.depo.has(AYAR.depoOneki + PKCE_ANAHTARI), false);
    assert.equal(ort.mevcut(), 'https://turcica.mertocak.com/?dil=en#/hesap');
  } finally {
    sonAuthSonucuAl(true);
    ort.kapat();
  }
});

test('oauthKodunuCoz: #access_token doğrulama ve şifre sıfırlama karmalarını çözer ve URL temizler', async () => {
  for (const tip of ['signup', 'recovery']) {
    const ort = tarayiciOrtamiKur(
      { hash: `#access_token=tok-${tip}&refresh_token=ref-${tip}&expires_in=3600&type=${tip}` },
      async (url) => {
        assert.ok(String(url).endsWith('/auth/v1/user'));
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ id: 'u-2', email: 'doc@ankara.edu.tr' }),
        };
      },
    );
    try {
      assert.equal(authGeriDonusuVarMi(location.search, location.hash), true);
      const res = await oauthKodunuCoz();
      assert.equal(res?.tur, tip);
      assert.equal(res?.oturum?.access_token, `tok-${tip}`);
      assert.equal(sonAuthSonucuAl(true)?.tur, tip);
      assert.equal(ort.mevcut(), 'https://turcica.mertocak.com/#/hesap');
    } finally {
      ort.kapat();
    }
  }
});

test('oauthKodunuCoz ve hataMetni: süresi dolmuş e-posta bağlantısını Türkçe/İngilizce açık mesaja çevirir', async () => {
  const ort = tarayiciOrtamiKur({
    hash: '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
  });
  try {
    const res = await oauthKodunuCoz();
    assert.equal(res?.tur, 'hata');
    assert.equal(res?.hataKodu, 'otp_expired');
    assert.equal(ort.mevcut(), 'https://turcica.mertocak.com/#/hesap');
    assert.match(hataMetni({ kod: res?.hataKodu, message: res?.hata }, 'tr'), /süresi dolmuş/i);
    assert.match(hataMetni({ kod: res?.hataKodu, message: res?.hata }, 'en'), /expired/i);
  } finally {
    sonAuthSonucuAl(true);
    ort.kapat();
  }
});

test('gecerliOturumGetir: başka sekme token yenilerken eski refresh_token 400 hatası yeni oturumu silmez', async () => {
  const ort = tarayiciOrtamiKur(
    {},
    async () => {
      // İstek havadayken başka sekme daha yeni bir refresh_token kaydetmiş olsun
      depoYaz(OTURUM_ANAHTARI, {
        access_token: 'acc-yeni',
        refresh_token: 'ref-yeni',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'u-3', email: 'mert@ankara.edu.tr' },
      });
      return {
        ok: false,
        status: 400,
        text: async () => JSON.stringify({ error: 'invalid_grant', msg: 'Already Used' }),
      };
    },
  );
  try {
    depoYaz(OTURUM_ANAHTARI, {
      access_token: 'acc-eski',
      refresh_token: 'ref-eski',
      expires_at: Math.floor(Date.now() / 1000) - 10,
      user: { id: 'u-3', email: 'mert@ankara.edu.tr' },
    });
    const oturum = await gecerliOturumGetir();
    assert.equal(oturum?.access_token, 'acc-yeni');
    assert.equal(oturumOku()?.refresh_token, 'ref-yeni');
  } finally {
    ort.kapat();
  }
});

test('profilOku: 401 sonrası token yenileyip yeniden dener ve user_metadata üzerinden profili otomatik kurar', async () => {
  /** @type {string[]} */
  const cagrilar = [];
  const ort = tarayiciOrtamiKur(
    {},
    async (url, init) => {
      const u = String(url);
      cagrilar.push(`${init?.method ?? 'GET'} ${u}`);
      if (u.includes('/rest/v1/profiles?user_id=eq.') && cagrilar.filter((c) => c.startsWith('GET ') && c.includes('/rest/v1/profiles?user_id=eq.')).length === 1) {
        return { ok: false, status: 401, text: async () => JSON.stringify({ message: 'JWT expired' }) };
      }
      if (u.includes('/auth/v1/token?grant_type=refresh_token')) {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            access_token: 'acc-taze',
            refresh_token: 'ref-taze',
            expires_in: 3600,
            user: {
              id: 'u-4',
              email: 'hakan@vuhuv.com',
              user_metadata: {
                ad_soyad: 'Hakan Ocak',
                universite: 'Ağrı İbrahim Çeçen Üniversitesi',
                bolum: 'Tıp Fakültesi',
                sinif_unvan: 'Öğretim Üyesi',
              },
            },
          }),
        };
      }
      if (u.includes('/rest/v1/profiles?user_id=eq.')) {
        return { ok: true, status: 200, text: async () => '[]' };
      }
      if (u.includes('/rest/v1/profiles?on_conflict=user_id')) {
        const body = JSON.parse(String(init?.body ?? '{}'));
        return { ok: true, status: 201, text: async () => JSON.stringify([body]) };
      }
      throw new Error(`Beklenmeyen istek: ${u}`);
    },
  );
  try {
    depoYaz(OTURUM_ANAHTARI, {
      access_token: 'acc-bayat',
      refresh_token: 'ref-ilk',
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: {
        id: 'u-4',
        email: 'hakan@vuhuv.com',
        user_metadata: {
          ad_soyad: 'Hakan Ocak',
          universite: 'Ağrı İbrahim Çeçen Üniversitesi',
          bolum: 'Tıp Fakültesi',
          sinif_unvan: 'Öğretim Üyesi',
        },
      },
    });
    depoSil(BEKLEYEN_PROFIL_ANAHTARI);
    const p = await profilOku();
    assert.equal(p?.ad_soyad, 'Hakan Ocak');
    assert.equal(p?.universite, 'Ağrı İbrahim Çeçen Üniversitesi');
    assert.ok(cagrilar.some((c) => c.includes('/auth/v1/token?grant_type=refresh_token')));
    assert.ok(cagrilar.some((c) => c.includes('/rest/v1/profiles?on_conflict=user_id')));
  } finally {
    ort.kapat();
  }
});
