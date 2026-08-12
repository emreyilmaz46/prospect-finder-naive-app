# Prospect Finder - Proje Planı

## Proje Genel Bakış

Bu proje, kullanıcıların Türkçe metin girişleriyle işletme geliştirme hedeflerini belirlemelerine ve sistemlerinin web araması, scraping ve yapay zekâ teknikleriyle potansiyel işletmeleri ve alıcıları tespit etmesine olanak tanıyan bir web uygulamasıdır.

---

## Teknik Mimari

### Frontend
- **Framework**: React 18 (TypeScript)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + Framer Motion (animasyonlar)
- **UI Kit**: Headless UI + özel bileşenler
- **State Management**: Zustand (hafif, modern)
- **HTTP Client**: Axios
- **Routing**: React Router v6

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **AI**: OpenAI API (GPT-4o, Embeddings)
- **Web Search**: SerpAPI (Google Search)
- **Scraping**: Puppeteer (Chrome headless)
- **Database**: SQLite (basitlik ve taşınabilirlik)
- **Auth**: JWT (gelecek fazlarda)
- **Queue**: BullMQ (asenkron işler için)

### Deployment
- **Frontend**: Vercel / Netlify
- **Backend**: Render / Railway / Heroku
- **Docker**: Her iki katman için container desteği

---

## Fazla Göre Süreç Planı

### Faz 1: Temel Altyapı ve Tasarım Sistemi
**Süre**: 2-3 gün

**Hedefler:**
- [x] Vite + React + TypeScript projesi kurulumu
- [x] Node.js + Express backend yapısı
- [x] Tailwind CSS + Framer Motion konfigürasyonu
- [x] Türkçe tasarım sistemi (renk paleti, tipografi, animasyonlar)
- [x] Responsive layout bileşenleri
- [x] API servis katmanı

**Teslimatlar:**
- Çalışan frontend ve backend projeleri
- Tasarım sistemi dokümantasyonu
- Temel layout ve navigasyon

### Faz 2: Kullanıcı Girişi ve Run Yönetimi
**Süre**: 3-4 gün

**Hedefler:**
- [x] Ürün/hizmet, strateji, hedefler giriş formu (Türkçe)
- [x] Bölge/şehir seçici (Türkiye odaklı)
- [x] Run oluşturma ve kaydetme
- [x] Run listesi ve geçmişi
- [x] Run detay görünümü

**Teslimatlar:**
- Çalışan giriş formları
- Local/Backend storage ile run yönetimi
- Run listesi dashboard'ı

### Faz 3: AI ve Backend Servisleri
**Süre**: 3-4 gün

**Hedefler:**
- [x] OpenAI entegrasyonu (metin üretme, özetleme)
- [x] Prompt mühendisliği (Türkçe)
- [x] Backend API endpoint'leri
- [x] Veri modeli tanımları

**Teslimatlar:**
- OpenAI servis sınıfları
- API route'ları
- Test edilmiş prompt şablonları

### Faz 4: Web Arama ve Scraping Motoru
**Süre**: 4-5 gün

**Hedefler:**
- [x] SerpAPI entegrasyonu
- [x] Puppeteer ile scraping
- [x] İşletme bilgilerini çıkarma
- [x] İletişim bilgilerini ayrıştırma
- [x] Veri temizleme ve normalizasyon

**Teslimatlar:**
- Arama motoru servis sınıfı
- Scraping servis sınıfı
- Temizlenmiş prospect veri modeli

### Faz 5: Raporlama ve Dashboard
**Süre**: 3-4 gün

**Hedefler:**
- [x] Interaktif dashboard
- [x] Prospect listesi ve harita görünümü
- [x] Filtreleme ve sıralama
- [x] İstatistikler ve özetler
- [x] PDF/CSV dışa aktarma

**Teslivarlar:**
- Dashboard bileşenleri
- Filtreleme sistemi
- Veri görselleştirme

### Faz 6: Soğuk E-posta Motoru
**Süre**: 2-3 gün

**Hedefler:**
- [x] AI ile e-posta metni oluşturma
- [x] E-posta şablonu yönetimi
- [x] Toplu e-posta simülasyonu
- [x] E-posta takibi ve raporlama

**Teslimatlar:**
- E-posta oluşturma motoru
- Şablon yönetimi
- E-posta takip dashboard'ı

### Faz 7: Mobil Uyum ve İyileştirmeler
**Süre**: 2 gün

**Hedefler:**
- [x] Mobil responsive tasarım
- [x] PWA desteği
- [x] Animasyon iyileştirmeleri
- [x] Performans optimizasyonu

**Teslimatlar:**
- Mobil uyumlu tüm sayfalar
- PWA desteği
- Optimize edilmiş performans

---

## Veri Modeli

### UserInput
```typescript
interface UserInput {
  productId: string;
  productName: string;
  description: string;      // Türkçe ürün/hizmet açıklaması
  objectives: string;       // İşletme hedefleri
  strategies: string;       // Stratejiler
  principles: string;       // İlkeler
  constraints: string;      // Kısıtlamalar
  regions: string[];        // İl/ilçe listesi
  createdAt: Date;
}
```

### Prospect
```typescript
interface Prospect {
  id: string;
  runId: string;
  name: string;
  category: string;
  address: string;
  city: string;
  district: string;
  phone?: string;
  email?: string;
  website?: string;
  socialLinks?: string[];
  matchScore: number;      // AI ile hesaplanan eşleşme skoru
  summary: string;         // AI özet
  createdAt: Date;
}
```

### Run
```typescript
interface Run {
  id: string;
  input: UserInput;
  prospects: Prospect[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  stats: {
    totalFound: number;
    withEmail: number;
    withPhone: number;
    averageScore: number;
  };
  createdAt: Date;
  completedAt?: Date;
}
```

### ColdEmail
```typescript
interface ColdEmail {
  id: string;
  prospectId: string;
  runId: string;
  subject: string;
  body: string;
  status: 'draft' | 'sent' | 'opened' | 'replied';
  createdAt: Date;
  sentAt?: Date;
}
```

---

## API Endpoints

### Runs
- `POST /api/runs` - Yeni run başlat
- `GET /api/runs` - Tüm run'ları listele
- `GET /api/runs/:id` - Run detayını getir
- `DELETE /api/runs/:id` - Run sil

### Prospects
- `GET /api/runs/:runId/prospects` - Prospect listesi
- `GET /api/prospects/:id` - Prospect detay

### Search
- `POST /api/search` - Web arama başlat
- `GET /api/search/status/:jobId` - Arama durumu

### Emails
- `POST /api/emails/generate` - E-posta metni oluştur
- `GET /api/emails/:prospectId` - E-posta getir
- `POST /api/emails/send` - E-posta gönder (gelecek fazlarda)

---

## Tasarım Sistemi

### Renk Paleti
- **Birincil**: Mavi (#3B82F6) - Güven, profesyonellik
- **İkincil**: Mor (#8B5CF6) - Yenilikçilik
- **Başarı**: Yeşil (#10B981)
- **Uyarı**: Sarı (#F59E0B)
- **Hata**: Kırmızı (#EF4444)
- **Arka plan**: Gökyüzü gradyanı (#F0F9FF → #FFFFFF)

### Tipografi
- **Başlık**: Inter / Poppins (modern, temiz)
- **Gövde**: Inter (okunabilirlik)
- **Kod**: Fira Code

### Animasyonlar
- Sayfa geçişleri (fade + slide)
- Buton hover efektleri
- Yükleme spinner'ları
- Progres bar animasyonları
- Kart hover efektleri

---

## Gerekli API Anahtarları

1. **OpenAI API Key** - AI metin üretme, özetleme, e-posta yazma
2. **SerpAPI Key** - Google arama motoru entegrasyonu (alternatif: Google Search API)
3. **ScrapingBee** (isteğe bağlı) - Proxy destekli scraping

---

## Güvenlik ve Performans

- API anahtarları backend'de saklanacak
- Rate limiting
- Input validation
- CORS yapılandırması
- SQLite ile cache mekanizması

---

## 🚀 Hızlı Başlangıç

### 1. Projeyi klonlayın ve bağımlılıkları yükleyin

```bash
git clone <repo-url>
cd prospect-finder
npm run install-all
```

### 2. API anahtarlarınızı ekleyin

`server/.env` dosyasını düzenleyin:

```env
OPENAI_API_KEY=sk-your-openai-api-key-here
SERPAPI_API_KEY=your-serpapi-api-key-here
```

### 3. Geliştirme sunucularını başlatın

```bash
# Tek komutla her iki sunucuyu başlat
npm run dev

# Veya ayrı ayrı başlat
cd client && npm run dev   # Frontend: http://localhost:5173
cd server && npm run dev   # Backend: http://localhost:5000
```

### 4. Tarayıcınızda açın

http://localhost:5173

---

## 🎯 Kullanım

1. **"Yeni Arama"** butonuna tıklayın
2. Ürün/hizmet bilgilerinizi Türkçe olarak girin
3. Stratejilerinizi, ilkelerinizi ve kısıtlamalarınızı ekleyin
4. İş yapmak istediğiniz şehirleri seçin
5. **"Run Başlat"** butonuna tıklayın
6. Arama tamamlandığında prospect listesini görüntüleyin
7. E-posta oluştur butonuna tıklayarak soğuk e-posta metnini oluşturun