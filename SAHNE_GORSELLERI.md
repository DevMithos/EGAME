# Sahne ve Karakter Görselleri — İstek Listesi

Oyun `assets/bg/` (mekân) ve `assets/chars/` (karakter) klasörlerini kullanır.  
Dosya adları kodda sabit — aynı isimle kaydedin.

## Karakter portreleri (diyalog / sahne)

| Dosya | Kullanım | Öneri |
|-------|----------|--------|
| `assets/chars/john_avatar.jpg` | Oyuncu HUD / diyalog | 256×256, yüz/portre |
| `assets/chars/sarah_avatar.jpg` | Eş HUD | 256×256 |
| `assets/chars/sarah_neutral.jpg` | Mutfak, genel | 800×1200+, dikey |
| `assets/chars/sarah_happy.jpg` | Mutlu / gülümser | |
| `assets/chars/sarah_suspicious.jpg` | Şüphe / telefon | |
| `assets/chars/boss_avatar.jpg` | Mr. Evans araştırma | |
| `assets/chars/colleague_avatar.jpg` | İş arkadaşı | |

## Hikâye anı görselleri (isteğe bağlı, sahnede büyük foto)

| Sahne / an | Önerilen dosya | Not |
|------------|----------------|-----|
| Prolog — sokak | `assets/bg/street.jpg` | Zaten var |
| Prolog — ev dışı | `home_exterior.jpg` | |
| Prolog — yatak odası | `bedroom.jpg` + sarah_happy | |
| Gün 1 — mutfak kahvaltı | `kitchen.jpg` + sarah_neutral | |
| Takip — otel park | `street.jpg` veya otel dışı | `hotel_exterior.jpg` eklenebilir |
| Otel lobisi | Yeni: `hotel_lobby.jpg` | confront_hotel |
| Ofis gün 1 | `office.jpg` | |
| Gün 2 — banyo | `bathroom.jpg` | |
| Geç gelen eş | `living.jpg` + sarah_happy | sarah_late_home event |
| Telefon yakalama | `bedroom.jpg` + sarah_suspicious | 21:00+ event |
| Rota seçimi | `living.jpg` | |
| Alpha — çalışma | `study.jpg` + boss_avatar | |
| Cuck — ev | `living.jpg` | |
| Sissy — gardırop | `bedroom.jpg` | |

## Video (ileride — opsiyonel)

| An | Format | Süre |
|----|--------|------|
| Uyarı ekranı | Yok / statik | — |
| Prolog montaj | `assets/vid/prologue.webm` | 15–30 sn |
| Otel takip | `assets/vid/hotel_parking.webm` | 5–10 sn |

Şimdilik kod yalnızca `.jpg` kullanıyor; video için `uiRenderer.showScene` genişletilebilir.

## Eksik arka planlar (kodda referans var)

| Dosya | Lokasyon |
|-------|----------|
| `assets/bg/street.jpg` | Şehir |
| `assets/bg/home_exterior.jpg` | Ev |
| `assets/bg/bedroom.jpg` | Yatak odası |
| `assets/bg/kitchen.jpg` | Mutfak |
| `assets/bg/bathroom.jpg` | Banyo |
| `assets/bg/living.jpg` | Salon |
| `assets/bg/study.jpg` | Çalışma |
| `assets/bg/garage.jpg` | Garaj |
| `assets/bg/office.jpg` | Ofis |
| `assets/bg/gym.jpg` | Spor salonu |
| `assets/bg/mall.jpg` | AVM |
| `assets/bg/clothes.jpg` | Kıyafet mağazası |
| `assets/bg/barber.jpg` | Berber |
| `assets/bg/park.jpg` | Park |
| `assets/bg/bar.jpg` | Bar |

Detaylı ücretsiz stok linkleri için: [FOTOGRAFLAR.md](FOTOGRAFLAR.md)

## Gönderirken

1. Her görsel için hangi sahneye ait olduğunu yazın.  
2. Telif: F95 / Patreon için kullanım hakkınız olan veya lisanslı içerik.  
3. Önerilen boyut: arka plan **1280×720** veya **1920×1080**, karakter **dikey 2:3**.
