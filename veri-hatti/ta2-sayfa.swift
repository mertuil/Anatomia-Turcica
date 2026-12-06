// FIPAT TA2 belgesinin sayfalarını okumak için görüntüye çevirir.
//
// FIPAT'ın PDF'leri kopyalamaya karşı korumalıdır (görüntüleme ve yazdırma
// serbest, metin kopyalama kapalı). Bu yüzden terimler bir araçla toplu olarak
// çekilmez: sayfalar görüntülenir, gereken terimler okunarak
// veri-hatti/terimler/ta2-fipat.csv dosyasına elle geçirilir ve
// veri-hatti/terim-karsilastir.mjs ile denetlenir. Bu betik yalnız sayfayı çizer;
// korumayı kaldırmaz, metin çıkarmaz.
//
// Kullanım (depo kökünde, macOS):
//   swift veri-hatti/ta2-sayfa.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/sayfalar/p2 1 30
// Sayfa numaraları 1'den başlar. Çıktı: <önek>-001.png ...
import AppKit
import Foundation
import PDFKit

let arg = CommandLine.arguments
guard arg.count >= 5, let ilk = Int(arg[3]), let son = Int(arg[4]) else {
    FileHandle.standardError.write("kullanım: ta2-sayfa.swift <pdf> <çıktı öneki> <ilk sayfa> <son sayfa> [genişlik piksel]\n".data(using: .utf8)!)
    exit(2)
}
let genislik = arg.count >= 6 ? (Double(arg[5]) ?? 1800) : 1800
guard let belge = PDFDocument(url: URL(fileURLWithPath: arg[1])) else {
    FileHandle.standardError.write("PDF açılamadı: \(arg[1])\n".data(using: .utf8)!)
    exit(1)
}
let onek = arg[2]
try? FileManager.default.createDirectory(
    at: URL(fileURLWithPath: onek).deletingLastPathComponent(), withIntermediateDirectories: true)

for no in max(1, ilk)...min(son, belge.pageCount) {
    guard let sayfa = belge.page(at: no - 1) else { continue }
    let kutu = sayfa.bounds(for: .cropBox)
    let olcek = genislik / Double(kutu.width)
    let w = Int((Double(kutu.width) * olcek).rounded())
    let h = Int((Double(kutu.height) * olcek).rounded())
    guard let bit = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4,
        hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0),
        let baglam = NSGraphicsContext(bitmapImageRep: bit)
    else { continue }
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = baglam
    let cg = baglam.cgContext
    cg.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
    cg.fill(CGRect(x: 0, y: 0, width: w, height: h))
    cg.scaleBy(x: CGFloat(olcek), y: CGFloat(olcek))
    cg.translateBy(x: -kutu.origin.x, y: -kutu.origin.y)
    sayfa.draw(with: .cropBox, to: cg)
    NSGraphicsContext.restoreGraphicsState()
    let yol = String(format: "%@-%03d.png", onek, no)
    if let veri = bit.representation(using: .png, properties: [:]) {
        try? veri.write(to: URL(fileURLWithPath: yol))
        print("\(yol)  \(w)x\(h)")
    }
}
