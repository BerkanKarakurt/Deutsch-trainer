# Deutsch Trainer – Proje kuralları

Android APK (Capacitor 6, GitHub Actions ile derlenir). Ücretli müşterilere gidiyor: sakin, tutarlı, kararlı olmalı.
Sahibi Berkan (Türkçe konuşur). **Tüm konuşma Türkçe, cevaplar KISA** (token/kota önemli).

## Dosyalar
- Kök klasörde düz dosyalar: index.html, lesen.html, schreiben.html, hoeren.html, grammatik.html, kelime.html, NOTLAR_v60.txt, apk.yml.
- Ortak kod YALNIZCA `ortak/` klasöründe durur; HTML'lere kopyalanmaz. Sayfalar `<script src="ortak/...">` ile yükler (index.html: `modules/ortak/...`). apk.yml klasörü `www/modules/` altına kopyalar.
  - `temel.js/css` dil, tema, depo uyarısı, yazı tipi · `kota.js` istek sayacı · `nvidia.js` yedek katman · `ai.js` model sırası ve AI çağrısı · `hata.js` AI hata metinleri
  - `kelime-karti.js/css` · `yukleme.js/css` yükleme çubuğu ve sınav kutusu (`kutu.css`) · `ses.js` · `kaydet.js` · `pdf.js` · `belge.js` foto/PDF okuma · `cesitlilik.js` · `ceviri.js` çeviri motoru
  - `simge.js`, `duzen.js`, `yazi-olcegi.js`, `acilir-liste.js`, `olcu.css`, `secili.css`, `tablet.css`, `standart.css` görünüm
- Modüle özel fark, ortak dosyaya ayar nesnesiyle verilir (ör. `DTC.ai(dtAiCfg)`, `DTC.ses({ ai, kisaCihazda })`). Sözlükler modülde, motor ortakta kalır.
- Yeni kod 2 modülde gerekiyorsa `ortak/` klasörüne yazılır. Sayfalar test için `www/` düzeninde açılmalı.

## Kesin kurallar
1. **Sormadan işlem yapma.** AI/model/sağlayıcı ayarı, prompt veya kural değişikliği için önce sor. Sadece "tamam / yap / çalış" denince çalış. Soru sorulursa sadece cevap ver.
2. **apk.yml'e dokunma** (izin olmadan). Downloads eklentisi, imza bloğu ve "Imza dogrulama" adımı kalır. `debug.keystore` ve icons.zip asla değişmez/silinmez.
3. **Zip/dosyayı kendiliğinden gönderme**, sadece istenince.
4. **API anahtarı** koda, APK'ya, hafızaya yazılmaz. Anahtarı kullanıcı ayarlardan girer (localStorage). Sohbete anahtar yapıştırılırsa kullanma, iptal ettirmesini söyle.
5. **Bir şey değişince uygulamanın her yerinde aynı yap.** Ortak özellikler tek kaynakta olur (kelime kartı, yükleme çubuğu, butonlar, üretim şemaları, AI çağrı mantığı). Modül başına kopya yazma.
6. **Doğrulayıcıları/limitleri sormadan gevşetme.** Tolerans var: 600 yerine 620 kelime olur, fazla maddeyi at, sadece gerçek yapı hatasında reddet.
7. **telc C1 Hochschule gerçek sınavla 1:1 olmalı.** Resmî adlar (Leseverstehen, Sprachbausteine, Hörverstehen, Schriftlicher/Mündlicher Ausdruck), normal modüllerden ayrı, uydurma ek yok. Telc ve normal bölümler birbirinin içeriğini göstermemeli.
8. Telc sınavı okumasında kelimeye dokununca anlam, sınav bitene kadar kapalıdır (bilerek). Sınav sonrası inceleme ekranında açılır.

## Arayüz kuralları
- Etiket/placeholder/ipucunda gereksiz parantez açıklaması yok.
- Buton yazısı ne yaptığını açıkça söylesin. Her yazı TR/DE/EN olarak değişir.
- Her değişikliği telefonda (390px) ve tablette (820px), açık+koyu temada kontrol et. Boyutlar orantılı, dokunma alanı en az 44px.
- Kayıtlı kelimenin altı çizgisi her modülde yeşil. Artikel (der/die/das) asla çizilmez.

## AI sırası (kullanıcı kararı)
- Doğruluk hızdan önemli. Güçlü modeller önce, küçük modeller sadece yedek.
- Önce Gemini, NVIDIA yalnızca yedek (büyük model "ultra" önce). Ayarlarda iki anahtar var: NVIDIA ve Gemini (ikisi birden kapalı olamaz).
- Üretimde bekleme sınırı yok (Durdur düğmesi var). Kelime kartı hızlı olmalı: tek istek, kalite kontrolü.
- NVIDIA isteklerine Türkçe dil kuralı ve o üretimin sayı/uzunluk kuralı sonda tekrarlanır.

## Çalışma düzeni
- Sadece değişen yerleri kontrol et, doğrulanmışları tekrar tarama.
- Bir bölüm bitmeden diğerine geçme. Küçük kontrolleri ucuz yardımcı ajanlara ver.
- Bitince kısa sonuç yaz: ne çıktı, ne kaldı.
