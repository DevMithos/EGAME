# TAM MEDYA LİSTESİ — Her sahne için fotoğraf ve video

## FORMAT KURALLARI
- **Fotoğraflar:** assets/chars/ → .jpg, dikey ~600×900px, max 200KB
- **Videolar:** assets/video/ → .mp4 (H.264), sessiz (muted), 5–20sn loop, max 5MB
- **Video + metin birlikte çalışır** — video oynarken diyalog ve seçimler hep görünür
- **Video yoksa foto gösterilir** — her şey opsiyonel, olmadan da oyun çalışır

---

## 1. KARAKTER AVATARlari (chars/) — diyalog kutusu sol tarafı, 200×200 kare

| Dosya | Sahne/Durum | Var mı |
|-------|-------------|--------|
| john_avatar.jpg | John'un tüm konuşmaları | ✅ |
| sarah_avatar.jpg | Sarah'nın tüm konuşmaları | ✅ |
| boss_avatar.jpg | Evans'ın tüm konuşmaları | ✅ |
| colleague_avatar.jpg | Mike'ın tüm konuşmaları | ✅ |

---

## 2. KARAKTER SAHNE FOTOĞRAFLARI (chars/) — üstte ortada gösterilen büyük foto

| Dosya | Hangi sahnelerde kullanılıyor | Corruption Seviyesi | Var mı |
|-------|------------------------------|---------------------|--------|
| sarah_happy.jpg | Prologue, mutlu akşam yemeği, Day 1 mutfak | 0 | ✅ |
| sarah_neutral.jpg | Day 1 mutfak (nötr), Day 2 sabah, genel nötr | 0-1 | ⚠️ placeholder |
| sarah_suspicious.jpg | Yüzleşme anları, şüpheli bakışlar, Day 2 sorgu | 1-3 | ✅ |
| sarah_seductive.jpg | NTR Level 4+ ofis sahnesi, gala gecesi, "bana bak" | 3-5 | ❌ EKSİK |
| sarah_office_1.jpg | Ofiste Evans'la yakın ama giyinik, gizli toplantı | 1-2 | ❌ EKSİK |
| sarah_office_2.jpg | Ofiste Evans'la yakın, masada oturmuş, daha rahat | 3-4 | ❌ EKSİK |
| sarah_lingerie.jpg | Hafta sonu, "ona ait kıyafetler", sissy route dolap | 5 | ❌ EKSİK |
| sarah_bdsm.jpg | BDSM/tasma sahnesi, Level 6 perspektif | 6 | ❌ EKSİK |
| sarah_morning.jpg | Sabah uyandı, gelecek için mutlu — olmadan da olur | 0 | ❌ opsiyonel |
| sarah_crying.jpg | Alpha route: Sarah ağlıyor, yüzleşme sonrası | Alpha | ❌ opsiyonel |
| john_angry.jpg | Alpha route: Evans'ı yüzleştirme, dedektif raporu | Alpha | ❌ opsiyonel |
| evans_portrait.jpg | Evans tek başına, güçlü duruş, patron hissi | - | ❌ opsiyonel |

---

## 3. NTR OFİS SAHNELERİ — VİDEO (video/) ← EN ÖNEMLİ

Oyuncu ofis kapısından baktığında veya Sarah'nın perspektifine geçince tetiklenir.
Video oynarken metin/diyalog hep üstte görünür.

| Dosya | Sahne | Corruption | Anlatım |
|-------|-------|-----------|---------|
| **office_flirt_1.mp4** | Evans Sarah'nın omzuna dokunuyor, ofiste yakın duruyorlar | Level 1 (1-2 encounter) | İlk adım, giyinik, "masum" |
| **handjob_1.mp4** | Sarah oturmuş, Evans ayakta, el hareketi görünüyor | Level 2 (3-5 encounter) | Kapıdan bak / perspektif geç |
| **blowjob_1.mp4** | Sarah diz çökmüş, Evans sandalyede | Level 3 (6-9 encounter) | Kapıdan bak / perspektif geç |
| **sex_1.mp4** | Masada seks, Sarah yatay, Evans üstte | Level 4 (10-14 encounter) | Kapıdan bak / perspektif geç |
| **sex_2.mp4** | Daha dominant, Evans sahipleniyor | Level 5 (15-19 encounter) | Derin boyun eğme sahnesi |
| **bdsm_1.mp4** | Tasma, boyun eğme, kölelik pozisyonu | Level 6 (20+ encounter) | Tam yozlaşma |

---

## 4. QUEST / REPEATABLE EVENT VİDEOLARI (video/)

Her tekrar eden görev tetiklendiğinde Sarah'nın perspektifine geçilir.

| Dosya | Hangi quest | Anlatım |
|-------|-------------|---------|
| **weekend_office_1.mp4** | "Weekend Overtime" — ilk kez | Cumartesi sabah, ofiste ikisi baş başa, başlangıç |
| **weekend_office_2.mp4** | "Weekend Overtime" — sonraki tekrarlar | Artık alışkanlık, daha rahat, daha açık |
| **late_night_1.mp4** | "Late Night Out" — Sarah kabul edilince | Bar gibi yer ama ikisi baş başa bir köşede |
| **girls_night_1.mp4** | "Girls' Night" kabul edilince | Sarah hazırlanıyor, Evans'la mesajlaşıyor |

---

## 5. TELEFON UYGULAMASI — Mesajlaşmada fotoğraf paylaşımı (chars/)

Telefon içinde Evans'ın Sarah'ya attığı fotoğraflar.
Corruption Level 4'te açılıyor, öncesinde "🔒 Locked" görünüyor.

| Dosya | Mesajda nasıl görünür | Corruption |
|-------|----------------------|-----------|
| **phone_photo_1.jpg** | Evans Sarah'ya özel çekmiş, "Delete that 😳" diyor | Level 4 |
| **phone_photo_2.jpg** | Ofiste çekilmiş, daha explicit | Level 5 |
| **phone_photo_3.jpg** | Hafta sonundan, sarışın gülümseme | Level 5+ |

---

## 6. SOSYAL MEDYA — "Prestige" uygulaması (chars/)

Sarah'nın Instagram gönderileri, corruption'a göre açılıyor.

| Dosya | Gönderi açıklaması | Corruption | Gün |
|-------|-------------------|-----------|-----|
| sarah_happy.jpg | Genel mutlu selfie | 0 | Gün 1 | ✅ var |
| **prestige_post_2.jpg** | "Meridian'ın en iyi manzarası" | 0 | Gün 2 |
| **prestige_post_3.jpg** | Takım yemeği, Evans de var ama kırpık | 1 | Gün 4 |
| **prestige_post_4.jpg** | "Güzel şeyler oluyor 😌✨" | 2 | Gün 5 |
| sarah_suspicious.jpg | "Sebebsiz süslendim 💋" | 2 | Gün 9 | ✅ var |
| **prestige_post_5.jpg** | "Bazı haftalar seni değiştirir 🔥" | 3 | Gün 11 |
| **prestige_post_6.jpg** | Anonim "birileriyle" kahve fotosu | 4 | Gün 15 |

---

## 7. ARKA PLAN FOTOĞRAFLARI (bg/) — her lokasyon için 1920×1080

Gündüz, aydınlık, gerçekçi iç/dış mekan fotoğrafları. Pexels'ten ücretsiz.

| Dosya | Lokasyon | Pexels arama terimi |
|-------|----------|---------------------|
| street.jpg | Dış sokak / şehir | city street daytime sunny |
| home_exterior.jpg | Ev dışarıdan | suburban house exterior day |
| bedroom.jpg | Yatak odası | luxury bedroom interior bright |
| kitchen.jpg | Mutfak | modern kitchen interior bright |
| bathroom.jpg | Banyo | luxury bathroom marble interior |
| living.jpg | Oturma odası | bright living room interior |
| study.jpg | Çalışma odası | home office desk bright |
| garage.jpg | Garaj | modern garage interior |
| office.jpg | Açık ofis | bright modern office interior |
| gym.jpg | Spor salonu | gym interior fitness bright |
| mall.jpg | AVM | shopping mall interior bright |
| park.jpg | Park | city park green sunny |
| bar.jpg | Bar/gece kulübü | bar interior atmospheric |
| clothes.jpg | Butik | clothing boutique interior |
| barber.jpg | Berber | barber shop interior |

---

## ÖZET — Öncelik sırası

**Şimdi lazım (oyun kırılıyor):**
1. sarah_seductive.jpg — Level 3-5 tüm NTR sahneleri
2. sarah_office_1.jpg + sarah_office_2.jpg — ofis perspektif sahneleri

**Önemli (içerik boş kalıyor):**
3. handjob_1.mp4, blowjob_1.mp4, sex_1.mp4 — ana NTR tetikleme videoları
4. weekend_office_1.mp4 — weekend overtime quest videosu

**Güzel olur (olmadan da çalışır):**
5. phone_photo_1/2/3.jpg — telefon mesaj fotoları
6. prestige_post_2-6.jpg — Instagram gönderileri
7. sarah_lingerie.jpg, sarah_bdsm.jpg — ileri seviye sahneler
8. late_night_1.mp4, girls_night_1.mp4 — quest videoları
