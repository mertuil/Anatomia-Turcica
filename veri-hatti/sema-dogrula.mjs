// @ts-check
// Küçük bir JSON Schema doğrulayıcı. Bağımlılık gerektirmez.
//
// JSON Schema 2020-12'nin yalnız sema/ altındaki şemalarda kullanılan anahtar
// sözcüklerini tanır: $ref (belge içi), type, enum, const, pattern, minLength,
// minimum, maximum, minItems, maxItems, uniqueItems, items, contains, required, properties,
// additionalProperties (false ya da şema), propertyNames, allOf, oneOf, if / then / else.
// Tanımadığı bir anahtar sözcük görürse sessizce geçmez, hata verir; şemaya yeni
// bir kural eklendiğinde burası da güncellenir.

const TANINAN = new Set([
  '$schema', '$id', '$defs', '$ref', 'title', 'description', 'type', 'enum', 'const', 'pattern', 'minLength',
  'minimum', 'maximum', 'minItems', 'maxItems', 'uniqueItems', 'items', 'contains', 'required', 'properties', 'additionalProperties',
  'propertyNames', 'allOf', 'oneOf', 'if', 'then', 'else',
]);

/** @param {unknown} v */
function turu(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
  return typeof v;
}

/**
 * Veriyi şemaya karşı denetler.
 * @param {any} sema Kök şema
 * @param {unknown} veri
 * @returns {string[]} Hata iletileri; boşsa veri geçerlidir.
 */
export function semaDogrula(sema, veri) {
  /** @param {string} ref */
  const coz = (ref) => {
    if (!ref.startsWith('#/')) throw new Error(`Yalnız belge içi $ref desteklenir: ${ref}`);
    let dugum = sema;
    for (const parca of ref.slice(2).split('/')) dugum = dugum?.[parca];
    if (dugum === undefined) throw new Error(`$ref bulunamadı: ${ref}`);
    return dugum;
  };

  /**
   * @param {any} s @param {any} v @param {string} yol
   * @returns {string[]}
   */
  const denetle = (s, v, yol) => {
    /** @type {string[]} */
    const h = [];
    for (const anahtar of Object.keys(s)) {
      if (!TANINAN.has(anahtar)) throw new Error(`Doğrulayıcı "${anahtar}" anahtar sözcüğünü tanımıyor (${yol})`);
    }
    if (s.$ref) h.push(...denetle(coz(s.$ref), v, yol));

    const t = turu(v);
    if (s.type !== undefined) {
      const turler = Array.isArray(s.type) ? s.type : [s.type];
      if (!turler.some((/** @type {string} */ x) => x === t || (x === 'number' && t === 'integer'))) {
        h.push(`${yol}: türü ${turler.join(' ya da ')} olmalı, ${t} bulundu`);
        return h;
      }
    }
    if (s.const !== undefined && v !== s.const) h.push(`${yol}: ${JSON.stringify(s.const)} olmalı`);
    if (s.enum && !s.enum.includes(v)) h.push(`${yol}: ${JSON.stringify(v)} izin verilen değerlerden değil (${s.enum.join(', ')})`);

    if (t === 'string') {
      if (s.minLength !== undefined && v.length < s.minLength) h.push(`${yol}: en az ${s.minLength} karakter olmalı`);
      if (s.pattern !== undefined && !new RegExp(s.pattern, 'u').test(v)) h.push(`${yol}: "${v}" ${s.pattern} kalıbına uymuyor`);
    }
    if ((t === 'integer' || t === 'number') && s.minimum !== undefined && v < s.minimum) {
      h.push(`${yol}: en az ${s.minimum} olmalı`);
    }
    if ((t === 'integer' || t === 'number') && s.maximum !== undefined && v > s.maximum) {
      h.push(`${yol}: en çok ${s.maximum} olmalı`);
    }
    if (t === 'array') {
      if (s.minItems !== undefined && v.length < s.minItems) h.push(`${yol}: en az ${s.minItems} öğe olmalı`);
      if (s.maxItems !== undefined && v.length > s.maxItems) h.push(`${yol}: en çok ${s.maxItems} öğe olmalı`);
      if (s.uniqueItems && new Set(v.map((/** @type {unknown} */ o) => JSON.stringify(o))).size !== v.length) {
        h.push(`${yol}: yinelenen öğe var`);
      }
      if (s.items) v.forEach((/** @type {unknown} */ o, /** @type {number} */ i) => h.push(...denetle(s.items, o, `${yol}[${i}]`)));
      if (s.contains && !v.some((/** @type {unknown} */ o) => denetle(s.contains, o, yol).length === 0)) {
        h.push(`${yol}: aranan öğe yok (${JSON.stringify(s.contains)})`);
      }
    }
    if (t === 'object') {
      for (const gerekli of s.required ?? []) {
        if (!(gerekli in v)) h.push(`${yol}: "${gerekli}" alanı zorunlu`);
      }
      for (const [alan, altSema] of Object.entries(s.properties ?? {})) {
        if (alan in v) h.push(...denetle(altSema, v[alan], `${yol}.${alan}`));
      }
      if (s.additionalProperties === false) {
        for (const alan of Object.keys(v)) {
          if (!(alan in (s.properties ?? {}))) h.push(`${yol}: "${alan}" alanı şemada yok`);
        }
      } else if (s.additionalProperties && typeof s.additionalProperties === 'object') {
        // Sözlük biçimli nesneler: properties dışındaki her alan bu şemaya uyar
        for (const [alan, deger] of Object.entries(v)) {
          if (!(alan in (s.properties ?? {}))) h.push(...denetle(s.additionalProperties, deger, `${yol}.${alan}`));
        }
      }
      if (s.propertyNames) {
        for (const alan of Object.keys(v)) {
          for (const hata of denetle(s.propertyNames, alan, `${yol}.${alan}`)) h.push(`${hata} (alan adı)`);
        }
      }
    }

    for (const alt of s.allOf ?? []) h.push(...denetle(alt, v, yol));
    if (s.oneOf) {
      const gecen = s.oneOf.filter((/** @type {any} */ alt) => denetle(alt, v, yol).length === 0).length;
      if (gecen !== 1) h.push(`${yol}: seçeneklerden tam biri sağlanmalı (${gecen} sağlandı)`);
    }
    if (s.if) {
      if (denetle(s.if, v, yol).length === 0) {
        if (s.then) h.push(...denetle(s.then, v, yol));
      } else if (s.else) {
        h.push(...denetle(s.else, v, yol));
      }
    }
    return h;
  };

  return denetle(sema, veri, '$');
}
