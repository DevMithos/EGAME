# Oyun Adı — v0.1
## Proje Yapısı

```
game/
├── index.html              ← Oyunu buradan aç
├── css/
│   └── style.css           ← Tüm stiller
├── js/
│   ├── eventBus.js         ← Modüller arası iletişim
│   ├── gameState.js        ← Tüm oyun verisi (saat, para, flagler...)
│   ├── timeSystem.js       ← Saat ilerlemesi, periyotlar, karı programı
│   ├── locationEngine.js   ← Tüm lokasyonlar, navigasyon, Fast Travel
│   ├── eventEngine.js      ← Koşullu olaylar (zaman+lokasyon+flag)
│   ├── uiRenderer.js       ← UI render (HUD, kartlar, diyaloglar)
│   └── main.js             ← Başlangıç noktası, buton listeners
└── assets/
    ├── bg/                 ← Arka plan fotoğrafları
    │   ├── street.jpg      ← Şehir sokağı
    │   ├── home_exterior.jpg
    │   ├── bedroom.jpg
    │   ├── kitchen.jpg
    │   ├── bathroom.jpg
    │   ├── living.jpg
    │   ├── study.jpg
    │   ├── garage.jpg
    │   ├── work.jpg
    │   ├── office.jpg
    │   ├── gym.jpg
    │   ├── weights.jpg
    │   ├── mall.jpg
    │   ├── clothes.jpg
    │   ├── barber.jpg
    │   ├── park.jpg
    │   └── bar.jpg
    └── chars/              ← Karakter görselleri (AI üretilecek)
        ├── sophie_neutral.jpg
        ├── sophie_happy.jpg
        └── ...
```

## Nasıl Çalıştırılır

index.html dosyasını tarayıcıda aç.
NOT: Fotoğraflar için local server gerekebilir (CORS).
VS Code'da "Live Server" eklentisi ile aç.

## Fotoğraf Ekleme

assets/bg/ klasörüne lokasyon arka planlarını ekle.
Dosya isimlerini locationEngine.js'deki bgImg değerleriyle eşleştir.

## Yeni Lokasyon Ekleme

locationEngine.js'deki LOCATIONS objesine yeni bir obje ekle:
- id, label, type (world/building/room), parent
- bg (fallback gradient), bgImg (fotoğraf yolu)
- cards (alt lokasyonlar) veya actions (oda aksiyonları)

## Yeni Olay Ekleme

eventEngine.js'deki EVENTS dizisine yeni obje ekle:
- condition(): ne zaman tetikleneceği
- scene: gösterilecek diyalog/aksiyon
- onTrigger(): tetiklenince ne olacak

## Rota Sistemi

gameState.js'de quests.activeRoute alanı:
- null    → Rota seçilmemiş
- 'alpha' → Alpha rotası
- 'cuck'  → Cuckold rotası  
- 'sissy' → Sissy rotası
