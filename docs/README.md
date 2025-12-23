# Klovo ERP - Frontend Dokümantasyonu

## 📋 Proje Tanıtımı ve Genel Bilgiler

**Klovo ERP**, modern web teknolojileri kullanılarak geliştirilmiş kapsamlı bir kurumsal kaynak planlama (ERP) sistemidir. Sistem, işletmelerin stok yönetimi, muhasebe, personel yönetimi, raporlama ve e-dönüşüm süreçlerini dijitalleştirmelerine olanak sağlar.

### 🎯 Ana Özellikler

- **Stok Yönetimi**: Stok kartları, barkod yönetimi, kategori ve grup organizasyonu
- **Hizmet Yönetimi**: Hizmet kartları ve fiyatlandırma
- **Muhasebe Modülleri**: Cari hesap, banka, kasa, kredi kartı yönetimi
- **Personel Yönetimi**: Personel kartları ve hareket takibi
- **Raporlama**: Kapsamlı raporlama ve analiz araçları
- **E-Dönüşüm**: E-fatura, e-arşiv, e-irsaliye entegrasyonları
- **Evrak Yönetimi**: Satış, alış ve muhasebe evrakları
- **Responsive Tasarım**: Tüm cihazlarda uyumlu çalışma

### 🏢 Hedef Kitle

- KOBİ'ler (Küçük ve Orta Ölçekli İşletmeler)
- Ticari işletmeler
- Üretim firmaları
- Hizmet sektörü şirketleri
- Muhasebe ofisleri

---

## 🛠️ Teknoloji Stack'i

### Frontend Teknolojileri

| Teknoloji | Versiyon | Açıklama |
|-----------|----------|----------|
| **React** | 19.0.0 | Modern React hooks ve functional components |
| **TypeScript** | ~5.7.2 | Tip güvenliği ve geliştirici deneyimi |
| **Tailwind CSS** | 4.0.8 | Utility-first CSS framework |
| **Vite** | 6.1.0 | Hızlı build tool ve development server |
| **React Router** | 7.7.0 | Client-side routing |

### UI/UX Kütüphaneleri

| Kütüphane | Versiyon | Kullanım Amacı |
|-----------|----------|----------------|
| **Lucide React** | 0.525.0 | Modern ikon seti |
| **ApexCharts** | 4.1.0 | Grafik ve chart bileşenleri |
| **React ApexCharts** | 1.7.0 | React entegrasyonu |
| **Flatpickr** | 4.6.13 | Tarih seçici bileşeni |
| **Swiper** | 11.2.3 | Carousel ve slider bileşenleri |

### Geliştirme Araçları

| Araç | Versiyon | Açıklama |
|------|----------|----------|
| **ESLint** | 9.19.0 | Kod kalitesi ve standartları |
| **PostCSS** | 8.5.2 | CSS işleme |
| **Vite Plugin SVGR** | 4.3.0 | SVG'leri React component'e dönüştürme |

### Özel Özellikler

- **JWT Authentication**: Güvenli kimlik doğrulama
- **Context API**: Global state yönetimi
- **Custom Hooks**: Yeniden kullanılabilir logic
- **Responsive Design**: Mobile-first yaklaşım
- **Dark Mode**: Tema desteği
- **Search Functionality**: Gelişmiş arama özelliği

---

## 🚀 Kurulum ve Çalıştırma Talimatları

### Ön Gereksinimler

- **Node.js**: 18.x veya üzeri (20.x önerilen)
- **npm** veya **yarn** paket yöneticisi
- **Git** versiyon kontrolü

### Kurulum Adımları

1. **Projeyi klonlayın**
   ```bash
   git clone <repository-url>
   cd coreui
   ```

2. **Bağımlılıkları yükleyin**
   ```bash
   npm install
   # veya
   yarn install
   ```
   
   > **Not**: Eğer bağımlılık hatalarıyla karşılaşırsanız `--legacy-peer-deps` flag'ini kullanın:
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Geliştirme sunucusunu başlatın**
   ```bash
   npm run dev
   # veya
   yarn dev
   ```

4. **Tarayıcıda açın**
   ```
   http://localhost:5173
   ```

### Build ve Production

```bash
# Production build
npm run build

# Build'i önizleme
npm run preview

# Linting
npm run lint
```

### Environment Ayarları

Proje şu anda `http://localhost:8082/api` backend URL'ini kullanmaktadır. Farklı bir backend URL'i için `src/services/api.ts` dosyasındaki `API_BASE_URL` değişkenini güncelleyin.

---

## 📁 Proje Yapısı ve Klasör Organizasyonu

```
coreui/
├── 📁 public/                     # Statik dosyalar
│   ├── favicon.png
│   └── images/                    # Resimler ve ikonlar
│       ├── brand/                 # Marka logoları
│       ├── icons/                  # UI ikonları
│       ├── user/                   # Kullanıcı avatarları
│       └── ...
│
├── 📁 src/                        # Ana kaynak kodları
│   ├── 📁 components/             # Yeniden kullanılabilir bileşenler
│   │   ├── auth/                  # Kimlik doğrulama bileşenleri
│   │   ├── charts/                # Grafik bileşenleri
│   │   ├── common/                # Ortak bileşenler
│   │   ├── ecommerce/             # E-ticaret bileşenleri
│   │   ├── form/                  # Form bileşenleri
│   │   ├── header/                # Header bileşenleri
│   │   ├── tables/                # Tablo bileşenleri
│   │   ├── ui/                    # Temel UI bileşenleri
│   │   └── UserProfile/           # Kullanıcı profil bileşenleri
│   │
│   ├── 📁 context/                 # React Context'leri
│   │   ├── AuthContext.tsx        # Kimlik doğrulama context'i
│   │   ├── MenuContext.tsx        # Menü context'i
│   │   ├── SearchContext.tsx      # Arama context'i
│   │   ├── SidebarContext.tsx     # Sidebar context'i
│   │   ├── ThemeContext.tsx       # Tema context'i
│   │   └── useSidebar.ts          # Sidebar hook'u
│   │
│   ├── 📁 hooks/                   # Custom React hooks
│   │   ├── useGoBack.ts           # Geri gitme hook'u
│   │   ├── useIdleTimeout.ts      # Boşta kalma timeout'u
│   │   ├── useIdleWarning.ts      # Boşta kalma uyarısı
│   │   └── useModal.ts            # Modal yönetimi
│   │
│   ├── 📁 icons/                   # SVG ikonları
│   │   ├── index.ts               # İkon export'ları
│   │   └── *.svg                  # SVG dosyaları
│   │
│   ├── 📁 layout/                  # Layout bileşenleri
│   │   ├── AppHeader.tsx          # Ana header
│   │   ├── AppLayout.tsx          # Ana layout
│   │   ├── AppSidebar.tsx         # Yan menü
│   │   ├── Backdrop.tsx           # Modal backdrop
│   │   └── SidebarWidget.tsx      # Sidebar widget'ları
│   │
│   ├── 📁 modals/                  # Modal bileşenleri
│   │   ├── account/               # Hesap modalları
│   │   ├── bank/                  # Banka modalları
│   │   ├── budget/                # Bütçe modalları
│   │   ├── coast/                 # Masraf modalları
│   │   ├── creditcard/            # Kredi kartı modalları
│   │   ├── personel/              # Personel modalları
│   │   ├── poscard/               # POS kartı modalları
│   │   ├── price/                 # Fiyat modalları
│   │   ├── service/               # Hizmet modalları
│   │   ├── stock/                 # Stok modalları
│   │   └── warehouse/             # Depo modalları
│   │
│   ├── 📁 pages/                   # Sayfa bileşenleri
│   │   ├── AccountCardPages/      # Hesap kartı sayfaları
│   │   ├── AuthPages/             # Kimlik doğrulama sayfaları
│   │   ├── BankCards/             # Banka kartı sayfaları
│   │   ├── BudgetDefinitionPages/ # Bütçe tanım sayfaları
│   │   ├── CashCardPages/         # Kasa kartı sayfaları
│   │   ├── CategoryPages/         # Kategori sayfaları
│   │   ├── Charts/                # Grafik sayfaları
│   │   ├── CostGroupPages/        # Masraf grup sayfaları
│   │   ├── CreditCardPages/       # Kredi kartı sayfaları
│   │   ├── Dashboard/             # Dashboard sayfaları
│   │   ├── DocumentPages/          # Evrak sayfaları
│   │   ├── Forms/                 # Form sayfaları
│   │   ├── PersonelPages/         # Personel sayfaları
│   │   ├── PosCardPages/          # POS kartı sayfaları
│   │   ├── PricePages/            # Fiyat sayfaları
│   │   ├── ServicePages/          # Hizmet sayfaları
│   │   ├── StockPages/            # Stok sayfaları
│   │   ├── Tables/                # Tablo sayfaları
│   │   ├── UiElements/            # UI element sayfaları
│   │   ├── UserPages/             # Kullanıcı sayfaları
│   │   ├── WarehousePages/       # Depo sayfaları
│   │   └── UserProfiles.tsx       # Kullanıcı profil sayfası
│   │
│   ├── 📁 services/                # API servisleri
│   │   ├── api.ts                 # Ana API yapılandırması
│   │   ├── authService.ts         # Kimlik doğrulama servisi
│   │   ├── barcodeCardService.ts  # Barkod kartı servisi
│   │   ├── barcodeTypeService.ts  # Barkod tipi servisi
│   │   ├── branchService.ts       # Şube servisi
│   │   ├── cityService.ts         # Şehir servisi
│   │   ├── companyService.ts      # Şirket servisi
│   │   ├── countryService.ts      # Ülke servisi
│   │   ├── mainMenuService.ts     # Ana menü servisi
│   │   ├── priceTypeService.ts    # Fiyat tipi servisi
│   │   ├── roleService.ts         # Rol servisi
│   │   ├── servicePriceDefService.ts # Hizmet fiyat tanım servisi
│   │   ├── servicePriceListService.ts # Hizmet fiyat listesi servisi
│   │   ├── serviceService.ts      # Hizmet servisi
│   │   ├── stockCategoryService.ts # Stok kategori servisi
│   │   ├── stockMainGroupService.ts # Stok ana grup servisi
│   │   ├── stockPriceDefService.ts # Stok fiyat tanım servisi
│   │   ├── stockPriceListService.ts # Stok fiyat listesi servisi
│   │   ├── stockService.ts        # Stok servisi
│   │   ├── stockSubMainGroupService.ts # Stok alt grup servisi
│   │   ├── stockTypeService.ts    # Stok tipi servisi
│   │   ├── subMenuService.ts      # Alt menü servisi
│   │   ├── taxService.ts          # Vergi servisi
│   │   ├── townService.ts         # İlçe servisi
│   │   ├── unitService.ts         # Birim servisi
│   │   ├── userDepartmentService.ts # Kullanıcı departman servisi
│   │   └── userService.ts         # Kullanıcı servisi
│   │
│   ├── 📁 types/                   # TypeScript tip tanımları
│   │   ├── auth.ts                # Kimlik doğrulama tipleri
│   │   ├── barcode.ts             # Barkod tipleri
│   │   ├── barcodetype.ts         # Barkod tipi tipleri
│   │   ├── branch.ts              # Şube tipleri
│   │   ├── city.ts               # Şehir tipleri
│   │   ├── company.ts            # Şirket tipleri
│   │   ├── country.ts            # Ülke tipleri
│   │   ├── mainmenu.ts           # Ana menü tipleri
│   │   ├── priceType.ts         # Fiyat tipi tipleri
│   │   ├── role.ts              # Rol tipleri
│   │   ├── service.ts           # Hizmet tipleri
│   │   ├── stock.ts             # Stok tipleri
│   │   ├── stockCategory.ts     # Stok kategori tipleri
│   │   ├── stockMainGroup.ts    # Stok ana grup tipleri
│   │   ├── stockPriceDef.ts     # Stok fiyat tanım tipleri
│   │   ├── stockPriceList.ts    # Stok fiyat listesi tipleri
│   │   ├── stockSubMainGroup.ts # Stok alt grup tipleri
│   │   ├── stockType.ts         # Stok tipi tipleri
│   │   ├── subMenu.ts           # Alt menü tipleri
│   │   ├── tax.ts               # Vergi tipleri
│   │   ├── town.ts              # İlçe tipleri
│   │   ├── unit.ts              # Birim tipleri
│   │   ├── user.ts              # Kullanıcı tipleri
│   │   └── userDepartment.ts    # Kullanıcı departman tipleri
│   │
│   ├── App.tsx                   # Ana uygulama bileşeni
│   ├── main.tsx                  # Uygulama giriş noktası
│   ├── index.css                 # Global CSS stilleri
│   ├── svg.d.ts                  # SVG tip tanımları
│   └── vite-env.d.ts             # Vite tip tanımları
│
├── 📁 docs/                       # Dokümantasyon (bu klasör)
├── 📄 package.json               # Proje bağımlılıkları
├── 📄 package-lock.json          # Bağımlılık kilidi
├── 📄 vite.config.ts             # Vite yapılandırması
├── 📄 tsconfig.json              # TypeScript yapılandırması
├── 📄 tsconfig.app.json          # Uygulama TypeScript yapılandırması
├── 📄 tsconfig.node.json         # Node TypeScript yapılandırması
├── 📄 postcss.config.js          # PostCSS yapılandırması
├── 📄 eslint.config.js           # ESLint yapılandırması
├── 📄 index.html                 # Ana HTML dosyası
└── 📄 README.md                  # Proje README dosyası
```

### 📋 Klasör Açıklamaları

#### **components/**
Yeniden kullanılabilir UI bileşenlerini içerir. Her alt klasör belirli bir işlevsellik alanına odaklanır.

#### **context/**
React Context API kullanarak global state yönetimi sağlar. Kimlik doğrulama, tema, menü ve arama durumları burada yönetilir.

#### **hooks/**
Custom React hooks'ları içerir. Bu hooks'lar bileşenler arasında paylaşılan logic'i kapsüller.

#### **layout/**
Uygulamanın genel düzenini oluşturan bileşenler (header, sidebar, layout).

#### **modals/**
Modal dialog'ları ve popup'ları içerir. Her modül için ayrı klasörler bulunur.

#### **pages/**
Uygulamanın sayfalarını içerir. Her modül için ayrı klasörler ve sayfa bileşenleri bulunur.

#### **services/**
Backend API'leri ile iletişim kuran servis katmanını içerir. Her entity için ayrı servis dosyaları bulunur.

#### **types/**
TypeScript tip tanımlarını içerir. Her entity için ayrı tip dosyaları bulunur.

---

## 🔧 Geliştirme Notları

### Kod Organizasyonu
- **Modüler Yapı**: Her modül kendi klasöründe organize edilmiştir
- **Tip Güvenliği**: Tüm API'ler ve bileşenler TypeScript ile tip güvenliği sağlar
- **Context Pattern**: Global state için React Context API kullanılır
- **Custom Hooks**: Tekrarlanan logic için custom hooks kullanılır

### Performans Optimizasyonları
- **Lazy Loading**: Sayfalar gerektiğinde yüklenir
- **Code Splitting**: Vite ile otomatik kod bölme
- **Tree Shaking**: Kullanılmayan kodlar build'den çıkarılır
- **SVG Optimization**: SVG'ler React component'lerine dönüştürülür

### Güvenlik
- **JWT Authentication**: Token tabanlı kimlik doğrulama
- **Protected Routes**: Yetkisiz erişimi engelleyen route koruması
- **Input Validation**: Form validasyonları
- **XSS Protection**: Güvenli HTML rendering

---

## 📞 Destek ve İletişim

Bu dokümantasyon Klovo ERP frontend projesi için hazırlanmıştır. Sorularınız için geliştirici ekibiyle iletişime geçebilirsiniz.

**Son Güncelleme**: {{ new Date().toLocaleDateString('tr-TR') }}





































































