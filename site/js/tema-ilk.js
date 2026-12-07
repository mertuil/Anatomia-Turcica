// @ts-check
// Görünüm (açık ya da koyu) sayfa çizilmeden önce uygulanır ki açılışta renk değişip
// göz kırpmasın. Kullanıcı bir görünüm seçmişse o, seçmemişse cihazın tercihi geçerlidir.
// Bu dosya modül değildir; index.html'de stil dosyasından hemen sonra okunur. Saklama
// anahtarı ve renkler tema.js ile aynıdır (sinama/tema.test.mjs karşılaştırır). Seçimin
// değiştirilmesi ve cihaz tercihinin izlenmesi tema.js içindedir.
(function () {
  /** @type {unknown} */
  let kayitli = null;
  try {
    kayitli = JSON.parse(localStorage.getItem('anatomia-turcica:v1:tema') ?? 'null');
  } catch {
    // Depo kapalı ya da kayıt bozuk: cihazın tercihi geçerli.
  }
  const cihazAcik = window.matchMedia?.('(prefers-color-scheme: light)').matches === true;
  const tema = kayitli === 'acik' || kayitli === 'koyu' ? kayitli : cihazAcik ? 'acik' : 'koyu';
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'acik' ? '#f4f7f9' : '#111f2c');
})();
