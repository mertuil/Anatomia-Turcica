# FIPAT satırlarının okunması

Latince ve İngilizce adlar yayına girmeden önce FIPAT'ın TA2 belgesiyle terim terim karşılaştırılır (`belgeler/KARARLAR.md`, 23, 46 ve 69. kararlar). Bu belge, belgedeki satırların nasıl okunduğunu ve okuyuculara verilen yönergeyi tutar. Hattın bütünü `belgeler/VERI-HATTI.md` dosyasındadır.

## Nasıl okunur

- FIPAT'ın PDF'leri kopyalamaya karşı korumalıdır. Koruma kaldırılmaz ve belgeden araçla metin çıkarılmaz; terimler satırların görüntüsünden okunur.
- Görüntüleri `veri-hatti/ta2-satir.swift` çizer. Betik istenen kimliklerin satırlarını belgede bulur ve yalnız o satırları alt alta dizerek PNG şeritlere çizer: 1700 piksel genişlik, bir görüntüde en çok 1180 piksel yükseklik. Görüntüler `ham/ta2/` altında durur ve depoya girmez.

  ```bash
  swift veri-hatti/ta2-satir.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/satirlar/kemik 1360 1390 1031-1070
  ```

  Kimlikler tek tek ya da "ilk-son" aralığıyla verilir. Hangi kimliklerin okunacağını yapı tablosu betiği söyler: `node veri-hatti/sistem-tablosu.mjs <sistem> --rapor --eksik`, FIPAT tablosunda henüz bulunmayan kimlikleri sıralar.
- Aynı görüntüleri iki okuyucu birbirinden bağımsız okur; biri öbürünün okumasını görmez. Okumalar `ham/ta2/okuma/<bölüm>/` klasörüne yazılır ve depoya girmez; çalışma kopyasında (git worktree) ana kopyadaki `ham/` kullanılır, geçici klasöre yazılmaz (`belgeler/KARARLAR.md`, 153. karar). Birinin dosyaları `A-1.csv`, `A-2.csv` ..., öbürününkiler `B-1.csv`, `B-2.csv` ... Depoya yalnız birleştirilmiş tablo girer.
- İki okuyucuya da aşağıdaki yönerge aynen verilir. Yönerge İngilizcedir; okunan sütunlar da Latince ve İngilizcedir.
- İki okuma alan alan karşılaştırılır:

  ```bash
  node veri-hatti/fipat-birlestir.mjs <okuma klasörü> --bolum 2 --pdf ham/ta2/FIPAT-TA2-Part-2.pdf
  ```

  Betik ayrışan alanları, yalnız bir okumada bulunan satırları ve okuyucuların notlarını listeler. İki okumanın ayrıştığı her alanda görüntüye yeniden bakılır ve karar okuma klasöründeki `karar.csv` dosyasına yazılır (`ta2`, `alan`, `deger`, `not`). Sonradan gereken tek tük satır, birleştirmeyi yapanın görüntüden kendi okumasıyla `ek.csv` dosyasına yazılır (okuma dosyalarıyla aynı sütunlar; iki okumada bulunan bir kimlik burada yinelenmez). Karara bağlanmamış ayrışma kalmayınca aynı komut `--yaz` ile çalıştırılır ve satırlar `veri-hatti/terimler/ta2-fipat.csv` tablosuna işlenir; Latince ya da İngilizce adı boş satır varsa tablo yazılmaz. `--pdf` verilirse her satırın PDF'teki sayfa sırası da yazılır.
- Birleştirme betiği alanları sadeleştirir: boşlukları toplar, birden çok terimi "; " ile ayırır ve belgede BÜYÜK HARFLE basılmış başlıkları tümce düzenine çevirir. Birleşik Krallık sütunu `en` olur; ABD sütunu yalnız ondan farklıysa `en_us` sütununa yazılır.
- Sonuç ayrıca Z-Anatomy'nin yazımıyla karşılaştırılır (`npm run terim`). Her fark belgeye bakılarak doğrulanır; belgenin kendi dizgi hataları `veri-hatti/terimler/ta2-dizgi.csv` tablosuna yazılır (`belgeler/KARARLAR.md`, 70. karar).

## Okuyucuya verilen yönerge

```text
# Transcription instructions (TA2 row strips)

You are given PNG images. Each image shows rows cut out of the table of an anatomical
terminology document. Your job is to transcribe every row into a CSV file, exactly as printed.

## The table

Each row has seven cells, left to right:

1. ID number (an integer, e.g. 2042)
2. Latin term
3. Latin synonym (often empty)
4. English term, UK spelling
5. English term, US spelling (usually the same text as column 4, sometimes different)
6. English synonym (often empty)
7. Other (related terms, eponyms; may also contain a reference such as "Endnote 278")

Blue horizontal lines only separate groups of rows; they are not part of the table.
A cell may wrap onto two or three lines inside its box; the row ends at the next thin
horizontal rule. Use the vertical rules to decide which column a piece of text belongs to.

## Output

Write one CSV file (path given in your task). First line is the header:

    ta2,la,la_esanlam,en_uk,en_us,en_esanlam,diger,not

then one line per table row, in the order the rows appear, for ALL rows in ALL images you
were given. Quote a field with double quotes when it contains a comma or a double quote
(double the quote inside). Use UTF-8.

## Rules (read carefully; accuracy matters more than speed)

- Copy the characters you see. Do NOT correct what looks like a spelling mistake, do NOT
  replace a term with the one you remember from anatomy, do NOT complete or shorten anything.
  If the document prints an unusual spelling, keep it.
- Keep capitalisation as printed (some headings are printed in ALL CAPITALS: keep them in
  capitals). Ignore bold, italics, grey or black cell backgrounds and indentation.
- Keep parentheses, square brackets, hyphens, apostrophes and semicolons as printed.
  Several terms in one cell are separated by semicolons in the document: keep them in the
  same cell, separated by "; ".
- A term wrapped over several lines is joined with single spaces. If a word is split with a
  hyphen at a line end, keep the hyphen only if the hyphen belongs to the word (when unsure,
  keep it and say so in the "not" field).
- Column 5 (US English) is transcribed even when it is identical to column 4.
- In column 7 leave out references of the form "Endnote 123"; transcribe everything else.
- An empty cell is an empty field.
- "not" is for your remarks: put a short remark there only if a character or a column
  assignment was hard to read (say which). Never guess silently. Leave it empty otherwise.
- Read each image at least twice: once to transcribe, once to check every row against the
  image, cell by cell, paying special attention to word endings (-is/-us/-um/-ae/-i/-a),
  doubled letters, "ae" vs "e", and singular vs plural in English.
- Do not use any source other than the images. Do not search the web or read other files.

## When finished

Reply with: the output path, the number of rows written, the first and last ID, and a list
of the IDs for which you wrote a remark. Nothing else is needed.
```
