# Ali Asaf'ın Dünyası — Güncel Oyun Spesifikasyonu

> Bu dosya, oyunun ilk isteği (20 Temmuz 2026) ile sonradan eklenen tüm
> özellikleri aynı formatta birleştirir. Projenin "şu an ne olması gerekiyor"
> özetidir — `README.md` oynama talimatlarını, bu dosya ise isteğin tamamını
> içerir.

iPad'de (Safari tarayıcısında, dokunmatik ekranla) oynanabilecek, tarayıcı
tabanlı 3D açık dünya bir oyun. Oyunu oynayacak kişi küçük bir çocuk, bu
yüzden kontroller basit, öğrenmesi kolay ve arayüz sade olmalı.

## TEKNİK GEREKSİNİMLER

- Tek bir HTML dosyası içinde çalışsın (HTML + CSS + JS bir arada), dışarıdan
  sadece CDN üzerinden Three.js kütüphanesini çeksin.
- iPad Safari'de sorunsuz çalışacak şekilde optimize et: düşük poligon sayılı
  (low-poly) modeller, hafif ışıklandırma, 60 fps hedefi. FPS düşerse
  çözünürlüğü otomatik azaltan bir kalite ayarı olsun.
- Kontroller tamamen dokunmatik (touch) olsun: ekranın solunda sanal joystick
  (hareket için), sağında büyük dokunmatik butonlar (gaz, fren, zıplama/aksiyon,
  bin/in, korna). Çoklu dokunuş (multi-touch) desteklensin. Fare/klavye
  kontrolleri isteğe bağlı ek olarak bulunabilir ama zorunlu olmasın
  (WASD/ok tuşları, Boşluk = zıpla, E = bin/in).
- Dikey ve yatay ekran yönlendirmesini (portrait/landscape) destekle,
  landscape'i öner.
- **(Sonradan eklendi) Çok oyunculu altyapı**: küçük bir WebSocket sunucusu
  (`server/`) konum ve sohbet verisini oyuncular arasında senkronlar; nginx
  bunu `/ws` yolunda proxy'ler. Sunucu yoksa (örn. tek başına GitHub Pages'te
  açılırsa) çok oyunculu/sohbet/sesli konuşma devre dışı kalır ama oyunun
  geri kalanı tek kişilik çalışmaya devam eder.
- **(Sonradan eklendi) Sesli konuşma**: WebRTC ile doğrudan tarayıcılar
  arasında (P2P) akar; `sync` sunucusu sadece bağlantı kurulumunu (signaling)
  taşır, ses verisini görmez. Mikrofon için tarayıcı izni ve HTTPS gerekir.
- **(Sonradan eklendi) Dağıtım**: Docker + Docker Compose ile tek komutla
  ayağa kalkar (`docker compose up -d`); Cloudflare Quick Tunnel ile hesap/alan
  adı gerektirmeden rastgele bir internet linki üretir (`docker compose logs
  tunnel`). Kalıcı link isteniyorsa GitHub Pages alternatif olarak önerilir.

## OYUN DÜNYASI

- Açık, keşfedilebilir bir harita: yollar, bir kasaba/köy merkezi, açık
  alanlar, tepeler, birkaç bina (basit küpler/geometriler, detaylı doku şart
  değil).
- Renkli, çocuk dostu, "cartoon" / low-poly görsel stil (parlak renkler,
  basit gökyüzü, güneş).
- Harita çok büyük olmasın; kaybolmadan keşfedilebilecek ama "büyük ve özgür
  hissettiren" orta ölçekli bir alan.
- **Kasaba merkezi**: meydan + çeşme, renkli evler, "ALİ ASAF'IN DÜNYASI"
  pankartı.
- **Göl bölgesi**: göl + ördekler + iskele.
- **Park**: salıncaklı park.
- **Tepe**: tepede ALİ ASAF bayrağı.
- **(Sonradan eklendi) Havalimanı**: Ali Asaf Havalimanı — pist, rüzgar
  tulumu, uçulabilir uçak.
- **(Sonradan eklendi) Yol tabelaları ve sokak isimleri**: DUR, hız 30,
  YAVAŞ levhaları; "ALİ ASAF CADDESİ" ve "ASAF SOKAK" tabelaları.
- **(Sonradan eklendi) Yaşayan dünya**: kasabada yürüyen insanlar (NPC),
  trafikte kendi kendine giden arabalar (oyuncuya yaklaşınca kibarca
  dururlar).
- **(Sonradan eklendi) Fotoğraf çerçeveleri**: `fotos/` klasöründeki gerçek
  fotoğrafları gösteren 3 çerçeve (kasaba meydanı, park, havalimanı); fotoğraf
  yoksa "ALİ ASAF ⭐" yazan renkli bir kart gösterilir.
- Basit bir gün-gece döngüsü, kuşlar, bulutlar, hoş bir atmosfer.

## OYUNCU VE ARAÇLAR

- Oyuncu karakteri yürüyerek dünyada serbestçe dolaşabilsin.
- Haritada bindirilebilir bir **ARABA** olsun (yaklaşınca "BİN" butonu çıksın,
  araçla sürülebilsin, ineceği zaman "İN" butonuna bassın).
- Haritada bindirilebilir bir **MOTOSİKLET** de olsun, arabadan biraz daha
  hızlı ve çevik olsun.
- **(Sonradan eklendi) UÇAK**: gaza basıp hızlanınca joystick'i yukarı iterek
  havalanılabilen, uçulabilir bir uçak (Ali Asaf Havalimanı'nda).
- Araç sürüşü basit ama tatmin edici: gaz, fren/geri, sağa-sola dönüş, hafif
  bir hız/ivme hissi. Araçtayken korna çalınabilir (📯).
- Kamera üçüncü şahıs (third-person), oyuncuyu/aracı arkadan takip eder;
  ekranın sağ tarafı sürüklenerek kamera döndürülebilir.
- **(Sonradan eklendi) Sürülebilir trafik arabaları**: park halindeki
  araç/motor/uçak dışında, kasabada kendi kendine dolaşan 5 trafik arabasına
  da yaklaşıp binilebilir — o sırada otomatik sürüşleri durur, inildiğinde
  bulunduğu yerden devam eder.
- **(Sonradan eklendi) Araç kilitleme**: bir araç bir oyuncu tarafından
  sürülüyorken başka biri binemez, "⛔ Bu araç dolu!" uyarısı gösterilir.

## ÇOK OYUNCULU VE SOHBET (Sonradan eklendi)

- Aynı linke aynı anda giren oyuncular (örn. ben ve Ali Asaf) birbirini
  dünyada isim etiketiyle görebilir.
- 💬 düğmesinden yazılı sohbet yapılabilir.
- 🎤 düğmesine **basılı tutarak** bas-konuş / walkie-talkie tarzı sesli
  konuşma yapılabilir (bırakınca mikrofon susar).
- Bir oyuncu bir aracı sürerken diğer oyuncunun ekranında bu gerçekten
  görünür — avatar değil, aracın kendisi hareket eder.

## GÖREVLER (Sonradan eklendi)

- **Ana görevler** (sıralı, bitince konfetili kutlama 🎉): arabaya bin, gölü
  bul, parka git, motora bin, bayrağa çık, uçakla uçuş.
- ⭐ 6 toplanabilir yıldız.
- **Yan görevler** (sırasız, HUD'da ayrı çip): çeşmeyi bul, 3 fotoğraf
  çerçevesini gez, gün batımını izle, gölde 3 ördeği yakala, çeşme → iskele →
  park → tepe → havalimanı parkurunu tamamla, potaya 3 basket at, sahada bir
  gol at, boyama defterinde bir resim boya.
- **Çok oyunculu yan görevler**: diğer oyuncuyu bul, sohbet et, bas-konuşla
  seslen, ikiniz aynı anda araç sürün.

## MİNİ OYUNLAR (Sonradan eklendi)

- 🏀 **Basketbol potası** (meydan yakınında): pota alanına yaklaşınca "ATIŞ"
  düğmesi çıkar, arcade tarzı atış.
- ⚽ **Futbol sahası**: topa yaklaşınca "ŞUT" düğmesi çıkar; vurulan top
  gerçek fizikle (yerçekimi, sekme, sürtünme) hareket eder ve **çok oyunculu
  senkronize** şekilde diğer oyuncunun ekranında da aynı görünür (topa son
  vuran kişinin cihazı fiziği hesaplar, diğerleri yumuşak şekilde senkronlanır);
  gol olunca skor her iki ekranda da güncellenir.
- 🎨 **Boyama defteri**: 3D dünyadan bağımsız, serbest çizim + renk paleti
  içeren ayrı bir mini-oyun (🎨 düğmesiyle açılır).

## SES (Sonradan eklendi)

- Motor, korna, adım, zıplama ve ödül sesleri tarayıcıda prosedürel olarak
  üretilir (dışarıdan ses dosyası gerekmez).

## EK DETAYLAR

- Ekranda küçük bir "nasıl oynanır" ipucu (ilk açılışta kısa bir bilgi
  kutusu).
- Basit bir gün-gece döngüsü ve hoş bir gökyüzü/atmosfer.
- Haritada gezilecek birkaç ilginç nokta (tepe, göl, park).
- Basit ses efektleri (motor, adım).

## DAĞITIM (Sonradan eklendi)

```bash
docker compose up -d          # oyunu + tüneli başlat
docker compose logs tunnel    # linki bul (https://xxxxxx.trycloudflare.com)
docker compose down           # kapat
```

Not: trycloudflare linki her başlatışta değişir ve tünel bilgisayar açıkken
çalışır. Kalıcı link için GitHub Pages alternatif olarak önerilir (bu durumda
çok oyunculu/sohbet/ses devre dışı kalır, tek kişilik oyun çalışır).

## ÖNCELİK SIRASI (geliştirme fazları, tamamlandı)

1. ✅ Oyuncunun yürüyebildiği temel 3D harita ve dokunmatik joystick kontrolü.
2. ✅ Bindirilebilir, sürülebilir bir araba.
3. ✅ Bindirilebilir bir motosiklet.
4. ✅ Görsel iyileştirmeler ve ek detaylar (gün-gece döngüsü, kuşlar, bulutlar,
   fotoğraf çerçeveleri, tabelalar, NPC'ler, trafik).
5. ✅ Çok oyunculu altyapı (WebSocket), isim etiketleri, araç senkronu.
6. ✅ Yazılı sohbet ve bas-konuş sesli sohbet (WebRTC).
7. ✅ Görev sistemi (ana görevler + yan görevler + çok oyunculu görevler) ve
   toplanabilir yıldızlar.
8. ✅ Uçak ve Ali Asaf Havalimanı.
9. ✅ Mini oyunlar: basketbol potası, senkronize futbol sahası, boyama defteri.
10. ✅ Docker + Cloudflare Tunnel ile tek komutla internete açma.
