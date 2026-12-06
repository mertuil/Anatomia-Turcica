// FIPAT TA2 belgesinde istenen kimliklerin satırlarını bulur ve yalnız o
// satırları alt alta dizilmiş şerit görüntüler olarak kaydeder.
//
// Neden: FIPAT'ın PDF'leri kopyalamaya karşı korumalıdır (görüntüleme ve
// yazdırma serbest). Terimler bu yüzden okunarak elle geçirilir. Otuz sayfayı
// baştan sona okumak yerine, okuyucunun arama işleviyle satırın yeri bulunur ve
// yalnız o satır çizilir. Betik metin çıkarmaz, korumayı kaldırmaz.
//
// Kullanım (depo kökünde, macOS):
//   swift veri-hatti/ta2-satir.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/satirlar/kemik 1360 1390 1031-1070
// Aralıklar "ilk-son" biçiminde verilir. Çıktı: <önek>-01.png, <önek>-02.png ...
import AppKit
import Foundation
import PDFKit

let arg = CommandLine.arguments
guard arg.count >= 4, let belge = PDFDocument(url: URL(fileURLWithPath: arg[1])) else {
    FileHandle.standardError.write("kullanım: ta2-satir.swift <pdf> <çıktı öneki> <kimlik ya da ilk-son> ...\n".data(using: .utf8)!)
    exit(2)
}
let onek = arg[2]
try? FileManager.default.createDirectory(
    at: URL(fileURLWithPath: onek).deletingLastPathComponent(), withIntermediateDirectories: true)

let genislik = 1700.0        // çıktı genişliği (piksel)
let azamiYukseklik = 1180.0  // bir görüntünün en çok yüksekliği (piksel)

// İstenen kimlikler, verildikleri sırayla.
var istenen: [Int] = []
for a in arg.dropFirst(3) {
    let p = a.split(separator: "-").compactMap { Int($0) }
    if p.count == 2, p[0] <= p[1] { istenen.append(contentsOf: p[0]...p[1]) } else if p.count == 1 { istenen.append(p[0]) }
}

// Kimlik sütununun sol kenarı: sola yaslı kimlikler aynı x'te başlar. Üç haneli
// bir sayı, dört haneli bir kimliğin son üç hanesiyle de eşleşir (835, 1835);
// o eşleşme bir hane sağda kalır. Bu yüzden en soldaki kenar alınır.
struct Yer { let sayfa: Int; let kutu: CGRect }
func ara(_ metin: String) -> [Yer] {
    var sonuc: [Yer] = []
    for sec in belge.findString(metin, withOptions: []) {
        for s in sec.pages {
            sonuc.append(Yer(sayfa: belge.index(for: s), kutu: sec.bounds(for: s)))
        }
    }
    return sonuc
}
var solKenarSayaci: [Int: Int] = [:]
for ornek in ["352", "400", "450", "500", "600", "700"] {
    for y in ara(ornek) where y.kutu.minX < 140 {
        solKenarSayaci[Int((y.kutu.minX * 2).rounded()), default: 0] += 1
    }
}
guard let enSol = solKenarSayaci.keys.min() else {
    FileHandle.standardError.write("kimlik sütunu bulunamadı\n".data(using: .utf8)!)
    exit(1)
}
let solKenar = CGFloat(enSol) / 2.0

/// Kimliğin satırını bulur: kimlik sütununda, sola yaslı tek eşleşme.
var onbellek: [Int: Yer?] = [:]
func satir(_ kimlik: Int) -> Yer? {
    if let v = onbellek[kimlik] { return v }
    let adaylar = ara(String(kimlik)).filter { abs($0.kutu.minX - solKenar) < 1.6 }
    let v: Yer? = adaylar.count == 1 ? adaylar[0] : nil
    if adaylar.count > 1 {
        FileHandle.standardError.write("uyarı: \(kimlik) için \(adaylar.count) aday var, atlandı\n".data(using: .utf8)!)
    }
    onbellek[kimlik] = v
    return v
}

// Önek "-" ise görüntü üretilmez; yalnız her kimliğin PDF'teki sayfa sırası
// yazılır (terim tablosundaki sayfa sütunu için).
if onek == "-" {
    for k in istenen {
        if let y = satir(k) { print("\(k)\t\(y.sayfa + 1)") } else { print("\(k)\t?") }
    }
    exit(0)
}

// Sayfa görüntüsü önbelleği.
var sayfaGoruntusu: [Int: (NSBitmapImageRep, Double, CGRect)] = [:]
func ciz(_ no: Int) -> (NSBitmapImageRep, Double, CGRect)? {
    if let v = sayfaGoruntusu[no] { return v }
    guard let sayfa = belge.page(at: no) else { return nil }
    let kutu = sayfa.bounds(for: .cropBox)
    let olcek = genislik / Double(kutu.width)
    let w = Int(genislik), h = Int((Double(kutu.height) * olcek).rounded())
    guard let bit = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4,
        hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0),
        let baglam = NSGraphicsContext(bitmapImageRep: bit)
    else { return nil }
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = baglam
    let cg = baglam.cgContext
    cg.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
    cg.fill(CGRect(x: 0, y: 0, width: w, height: h))
    cg.scaleBy(x: CGFloat(olcek), y: CGFloat(olcek))
    cg.translateBy(x: -kutu.origin.x, y: -kutu.origin.y)
    sayfa.draw(with: .cropBox, to: cg)
    NSGraphicsContext.restoreGraphicsState()
    sayfaGoruntusu[no] = (bit, olcek, kutu)
    return sayfaGoruntusu[no]
}

// Her istenen kimlik için şerit: satırın üstünden bir sonraki satırın üstüne.
struct Serit { let sayfa: Int; let ust: CGFloat; let alt: CGFloat; let kimlik: Int }
var seritler: [Serit] = []
var bulunamayan: [Int] = []
for k in istenen {
    guard let y = satir(k) else { bulunamayan.append(k); continue }
    // Seçim kutusunun üst kenarı satırın üst çizgisine denk gelir.
    let ust = y.kutu.maxY + 0.3
    var alt = ust - 40
    for sonraki in (k + 1)...(k + 8) {
        if let s = satir(sonraki), s.sayfa == y.sayfa, s.kutu.maxY < y.kutu.maxY {
            alt = s.kutu.maxY - 0.3
            break
        }
    }
    // Ardışık satırlar tek şeritte birleşir.
    if let son = seritler.last, son.sayfa == y.sayfa, abs(son.alt - ust) < 1.0 {
        seritler[seritler.count - 1] = Serit(sayfa: son.sayfa, ust: son.ust, alt: alt, kimlik: son.kimlik)
    } else {
        seritler.append(Serit(sayfa: y.sayfa, ust: ust, alt: alt, kimlik: k))
    }
}

// Şeritleri görüntülere diz.
var parcalar: [(NSBitmapImageRep, CGRect)] = []  // kaynak görüntü ve piksel dikdörtgeni
var yukseklik = 0.0
var dosyaNo = 0
func kaydet() {
    guard !parcalar.isEmpty else { return }
    dosyaNo += 1
    let h = Int(yukseklik.rounded(.up))
    guard let hedef = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: Int(genislik), pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4,
        hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0),
        let baglam = NSGraphicsContext(bitmapImageRep: hedef)
    else { return }
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = baglam
    let cg = baglam.cgContext
    cg.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
    cg.fill(CGRect(x: 0, y: 0, width: genislik, height: Double(h)))
    var y = Double(h)
    for (bit, r) in parcalar {
        y -= Double(r.height)
        if let kirpik = bit.cgImage?.cropping(to: r) {
            cg.draw(kirpik, in: CGRect(x: 0, y: y, width: Double(r.width), height: Double(r.height)))
        }
        y -= 6
        cg.setFillColor(CGColor(red: 0.2, green: 0.5, blue: 0.9, alpha: 1))
        cg.fill(CGRect(x: 0, y: y + 2, width: genislik, height: 2))
    }
    NSGraphicsContext.restoreGraphicsState()
    let yol = String(format: "%@-%02d.png", onek, dosyaNo)
    if let veri = hedef.representation(using: .png, properties: [:]) {
        try? veri.write(to: URL(fileURLWithPath: yol))
        print("\(yol)  \(Int(genislik))x\(h)")
    }
    parcalar = []
    yukseklik = 0
}
for s in seritler {
    guard let (bit, olcek, kutu) = ciz(s.sayfa) else { continue }
    // PDF koordinatı (alt-sol köşe, y yukarı) -> görüntü pikseli (üst-sol köşe, y aşağı).
    let ustPx = (Double(kutu.maxY) - Double(s.ust)) * olcek
    let altPx = (Double(kutu.maxY) - Double(s.alt)) * olcek
    let r = CGRect(x: 0, y: max(0, ustPx.rounded(.down)), width: genislik, height: max(8, (altPx - ustPx).rounded(.up)))
    if yukseklik + Double(r.height) + 6 > azamiYukseklik { kaydet() }
    parcalar.append((bit, r))
    yukseklik += Double(r.height) + 6
}
kaydet()
print("istenen \(istenen.count) kimlik, \(seritler.count) şerit, \(dosyaNo) görüntü; sol kenar \(solKenar) pt")
if !bulunamayan.isEmpty { print("bulunamayan kimlikler: \(bulunamayan)") }
