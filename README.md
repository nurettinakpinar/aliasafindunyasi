# 🌍 Ali Asaf'ın Mini Dünyası — iPad için 3D Açık Dünya Oyunu

Tarayıcıda (özellikle iPad Safari'de) çalışan, dokunmatik kontrollü, low-poly
3D açık dünya oyunu. Tek bir `index.html` dosyasından oluşur; dışarıdan yalnızca
CDN üzerinden Three.js yükler.

## Nasıl oynanır?

- 🕹️ **Sol joystick**: yürüme (araçtayken direksiyon, uçakta yukarı = tırmanma)
- 🦘 **ZIPLA**: yürürken zıplama
- 🚗 / 🏍️ / ✈️ **BİN**: araca yaklaşınca çıkar
- ▲ **GAZ** / ▼ **FREN**: gaz ve fren/geri
- ✈️ **Uçak**: gaza bas, hızlanınca joystick'i yukarı it → havalan!
- 📯 **Korna**: araçtayken
- 🖐️ Ekranın sağ tarafını sürükleyerek kamerayı döndür
- ⌨️ İsteğe bağlı klavye: WASD/ok tuşları, Boşluk (zıpla), E (bin/in)

## Çok oyunculu ve sohbet 🧑‍🤝‍🧑💬

`docker compose up -d` ile başlatıldığında aynı linke aynı anda giren
oyuncular birbirini dünyada (isim etiketiyle) görebilir, 💬 düğmesinden
yazışabilir ve ekranın ortasındaki 🎤 düğmesine **basılı tutarak** sesli
konuşabilir (bas-konuş / walkie-talkie tarzı — bırakınca mikrofon susar).

Ayrıca **her araç sürülebilir**: park halindeki araba/motor/uçak dışında,
kasabada kendi kendine dolaşan 5 trafik arabasına da yaklaşıp binebilirsiniz
(o sırada otomatik sürüşleri durur, indiğinizde bulunduğu yerden devam eder).
Biri bir aracı sürerken diğer oyuncu ekranında o kişinin gerçekten o aracı
sürdüğünü görür (avatar değil, aracın kendisi hareket eder) — araç doluyken
başka biri binemez, "⛔ Bu araç dolu!" uyarısı çıkar.

Konum ve sohbet `sync` adında küçük bir WebSocket sunucusu (`server/`)
üzerinden akar; nginx bunu `/ws` yolunda proxy'ler (`nginx/default.conf`).
Sesli konuşma WebRTC ile doğrudan tarayıcılar arasında (P2P) akar — `sync`
sunucusu sadece bağlantı kurulumunu (signaling) taşır, ses verisini görmez.
Mikrofon için tarayıcı izin ister ve HTTPS gerekir (Cloudflare tunnel bunu
zaten sağlıyor).

Salt `index.html` dosyasını başka bir yerde (ör. GitHub Pages) tek başına
açarsanız `/ws` bulunamayacağı için çok oyunculu/sohbet/sesli konuşma devre
dışı kalır, oyunun geri kalanı yine de tek kişilik çalışır.

## Dünyada neler var?

- 🎯 **Ana görevler**: arabaya bin, gölü bul, parka git, motora bin,
  bayrağa çık, uçakla uçuş — hepsi bitince konfetili kutlama! 🎉
- ⭐ 6 toplanabilir yıldız
- 🧩 **Yan görevler** (sırasız, HUD'da ayrı çip): çeşmeyi bul, 3 fotoğraf
  çerçevesini gez, gün batımını izle, gölde 3 ördeği yakala, çeşme→iskele→
  park→tepe→havalimanı parkurunu tamamla, potaya 3 basket at, sahada bir gol
  at, boyama defterinde bir resim boya — ve çok oyunculuyken: diğer oyuncuyu
  bul, sohbet et, bas-konuşla seslen, ikiniz aynı anda araç sürün
- 🏀 Basketbol potası (meydan yakınında, arcade tarzı atış — pota alanına
  yaklaşınca "ATIŞ" düğmesi çıkar)
- ⚽ Futbol sahası (çok oyunculu senkron top!): topa yaklaşınca "ŞUT" düğmesi
  çıkar, vurduğun top gerçek fizik (yerçekimi, sekme, sürtünme) ile hareket
  eder ve diğer oyuncunun ekranında da aynı şekilde görünür — kim topa son
  vurduysa fiziği o anda o kişinin cihazı hesaplar, diğerleri sadece yumuşak
  şekilde senkronlanır. Gol olunca skor her iki ekranda da güncellenir.
- 🎨 Bağımsız boyama defteri mini-oyunu (🎨 düğmesi, 3D dünyadan bağımsız,
  serbest çizim + renk paleti)
- 🧍 Kasabada yürüyen insanlar, 🚙 trafikte kendi giden arabalar
  (oyuncuya yaklaşınca kibarca dururlar)
- 🛑 Trafik levhaları: DUR, hız 30, YAVAŞ; "ALİ ASAF CADDESİ" ve "ASAF SOKAK"
  tabelaları, meydanda "ALİ ASAF'IN DÜNYASI" pankartı
- ✈️ **Ali Asaf Havalimanı**: pist, rüzgar tulumu ve uçulabilir uçak
- 📸 3 fotoğraf çerçevesi (`fotos/` klasörüne bakın)
- Kasaba meydanı + çeşme, renkli evler, göl + ördekler + iskele, salıncaklı
  park, tepede ALİ ASAF bayrağı, gün-gece döngüsü, kuşlar, bulutlar
- 🔊 Motor, korna, adım, zıplama ve ödül sesleri tarayıcıda üretilir

## Fotoğraf ekleme

`fotos/` klasörüne `foto1.jpg`, `foto2.jpg`, `foto3.jpg` adlarıyla fotoğraf
koyun; oyundaki çerçevelerde otomatik görünür. Yoksa "ALİ ASAF ⭐" kartı çıkar.

## Docker + Cloudflare ile yayınlama (rasgele internet linki)

Gereksinim: bilgisayarınızda Docker (Docker Desktop) kurulu olsun.

```bash
docker compose up -d          # oyunu + tüneli başlat
docker compose logs tunnel    # linki bul
```

Log içinde `https://xxxxxx.trycloudflare.com` biçiminde **rastgele bir adres**
görünür — iPad'de Safari ile bu adresi açmanız yeterli. Hesap veya alan adı
gerekmez (Cloudflare "quick tunnel"). Kapatmak için: `docker compose down`.

> Not: trycloudflare linki her başlatışta değişir ve tünel bilgisayarınız
> açıkken çalışır. Kalıcı link isterseniz GitHub Pages daha uygundur
> (Settings → Pages → dalı seçin → çıkan adresi iPad'de açın).

## Teknik notlar

- Three.js r152 (CDN, unpkg yedeği ile), tek HTML dosyası
- Düşük poligonlu modeller, tek gölge kaynağı, sis, ~60 fps hedefi
- FPS düşerse çözünürlüğü otomatik azaltan kalite ayarı
- Dokunmatik: sanal joystick + büyük butonlar, çoklu dokunuş destekli
