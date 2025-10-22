# Klovo ERP - Mimari Dokümantasyonu

## 🏗️ Genel Mimari Bakış

Klovo ERP, modern React mimarisi kullanılarak geliştirilmiş bir Single Page Application (SPA)'dır. Uygulama, modüler yapısı, tip güvenliği ve ölçeklenebilir mimarisi ile kurumsal düzeyde bir ERP sistemi sunar.

### 🎯 Mimari Prensipler

- **Modüler Yapı**: Her modül bağımsız olarak geliştirilebilir
- **Tip Güvenliği**: TypeScript ile tam tip kontrolü
- **Component-Based**: Yeniden kullanılabilir bileşenler
- **Context-Driven State**: Global state yönetimi
- **API-First**: Backend entegrasyonu odaklı tasarım
- **Responsive Design**: Tüm cihazlarda uyumlu çalışma

---

## 📊 Mimari Diyagramı

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[React App] --> B[Context Providers]
        B --> C[Components]
        C --> D[Pages]
        C --> E[Layout]
        C --> F[Modals]
    end
    
    subgraph "State Management"
        B --> G[AuthContext]
        B --> H[ThemeContext]
        B --> I[MenuContext]
        B --> J[SearchContext]
        B --> K[SidebarContext]
    end
    
    subgraph "Services Layer"
        L[API Services] --> M[HTTP Client]
        M --> N[Backend API]
    end
    
    subgraph "Routing"
        O[React Router] --> P[Protected Routes]
        O --> Q[Public Routes]
    end
    
    A --> L
    A --> O
    D --> L
```

---

## 🔧 Katmanlı Mimari

### 1. **Presentation Layer (Sunum Katmanı)**

#### **Components Hierarchy**
```
src/components/
├── auth/           # Kimlik doğrulama bileşenleri
├── charts/         # Grafik ve görselleştirme
├── common/         # Ortak kullanılan bileşenler
├── ecommerce/      # E-ticaret özel bileşenleri
├── form/           # Form bileşenleri ve validasyon
├── header/         # Header ve navigasyon
├── tables/         # Veri tabloları
├── ui/             # Temel UI bileşenleri
└── UserProfile/    # Kullanıcı profil bileşenleri
```

#### **Layout System**
```
src/layout/
├── AppLayout.tsx      # Ana layout wrapper
├── AppHeader.tsx      # Üst menü ve kullanıcı bilgileri
├── AppSidebar.tsx     # Yan menü ve navigasyon
├── Backdrop.tsx       # Modal backdrop
└── SidebarWidget.tsx  # Sidebar widget'ları
```

### 2. **Business Logic Layer (İş Mantığı Katmanı)**

#### **Context Providers**
```typescript
// Global State Management
AuthContext      → Kimlik doğrulama ve kullanıcı yönetimi
ThemeContext     → Tema ve görsel ayarlar
MenuContext      → Menü durumu ve navigasyon
SearchContext    → Arama fonksiyonalitesi
SidebarContext   → Sidebar durumu ve davranışları
```

#### **Custom Hooks**
```typescript
src/hooks/
├── useGoBack.ts        # Geri gitme fonksiyonalitesi
├── useIdleTimeout.ts   # Boşta kalma timeout yönetimi
├── useIdleWarning.ts   # Boşta kalma uyarı sistemi
└── useModal.ts         # Modal yönetimi
```

### 3. **Data Access Layer (Veri Erişim Katmanı)**

#### **API Services**
```typescript
src/services/
├── api.ts                    # Ana API yapılandırması
├── authService.ts           # Kimlik doğrulama servisleri
├── stockService.ts          # Stok yönetimi servisleri
├── serviceService.ts        # Hizmet yönetimi servisleri
├── companyService.ts        # Şirket yönetimi servisleri
└── [entity]Service.ts       # Diğer entity servisleri
```

#### **Type Definitions**
```typescript
src/types/
├── auth.ts                  # Kimlik doğrulama tipleri
├── stock.ts                 # Stok entity tipleri
├── service.ts               # Hizmet entity tipleri
├── company.ts               # Şirket entity tipleri
└── [entity].ts              # Diğer entity tipleri
```

### 4. **Page Layer (Sayfa Katmanı)**

#### **Page Organization**
```
src/pages/
├── AuthPages/              # Giriş ve kayıt sayfaları
├── Dashboard/              # Ana dashboard
├── StockPages/             # Stok yönetimi sayfaları
├── ServicePages/           # Hizmet yönetimi sayfaları
├── AccountCardPages/       # Hesap kartı sayfaları
├── BankCards/              # Banka kartı sayfaları
├── CashCardPages/          # Kasa kartı sayfaları
├── CreditCardPages/        # Kredi kartı sayfaları
├── PersonelPages/          # Personel yönetimi sayfaları
├── WarehousePages/         # Depo yönetimi sayfaları
├── PricePages/             # Fiyat yönetimi sayfaları
├── CostGroupPages/         # Masraf grup sayfaları
├── BudgetDefinitionPages/  # Bütçe tanım sayfaları
├── PosCardPages/           # POS kartı sayfaları
├── Charts/                 # Grafik sayfaları
├── Tables/                 # Tablo sayfaları
├── Forms/                  # Form sayfaları
├── UiElements/             # UI element sayfaları
└── UserPages/              # Kullanıcı sayfaları
```

---

## 🔄 State Management Mimarisi

### **Context Pattern Implementation**

#### **1. AuthContext - Kimlik Doğrulama**
```typescript
interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: AppUser | null;
  login: (token: string, userData: AppUser) => void;
  logout: () => void;
  loading: boolean;
  resetIdleTimer: () => void;
}
```

**Özellikler:**
- JWT token yönetimi
- Otomatik idle timeout (15 dakika)
- Uyarı sistemi (2 dakika önceden)
- LocalStorage persistence
- Token decode ve validation

#### **2. ThemeContext - Tema Yönetimi**
```typescript
type ThemeContextType = {
  theme: "light" | "dark";
  toggleTheme: () => void;
};
```

**Özellikler:**
- Light/Dark mode desteği
- LocalStorage persistence
- CSS class yönetimi
- Client-side rendering

#### **3. MenuContext - Menü Yönetimi**
```typescript
interface MenuContextType {
  mainMenuId: string | null;
  setMainMenuId: (id: string) => void;
  subMenuId: string | null;
  setSubMenuId: (id: string) => void;
}
```

**Özellikler:**
- Ana menü ve alt menü durumu
- Backend ID eşleştirme
- Dinamik menü yapısı

#### **4. SearchContext - Arama Yönetimi**
```typescript
interface SearchContextType {
  search: string;
  setSearch: (value: string) => void;
}
```

**Özellikler:**
- Global arama durumu
- Menü filtreleme
- Real-time arama

#### **5. SidebarContext - Sidebar Yönetimi**
```typescript
type SidebarContextType = {
  isExpanded: boolean;
  isMobileOpen: boolean;
  isHovered: boolean;
  activeItem: string | null;
  openSubmenu: string | null;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  setIsHovered: (isHovered: boolean) => void;
  setActiveItem: (item: string | null) => void;
  toggleSubmenu: (item: string) => void;
  activeMainMenuCode: string | null;
  setActiveMainMenuCode: (code: string | null) => void;
  activeSubMenuCode: string | null;
  setActiveSubMenuCode: (code: string | null) => void;
  activeSubMenuId: string | null;
  setActiveSubMenuId: (id: string | null) => void;
};
```

**Özellikler:**
- Responsive sidebar davranışı
- Mobile/Desktop uyumluluğu
- Hover efektleri
- Submenu yönetimi
- Backend ID tracking

---

## 🛣️ Routing Mimarisi

### **Route Structure**

```typescript
// Ana route yapısı
<AuthProvider>
  <SearchProvider>
    <Router>
      <Routes>
        {/* Protected Routes - Dashboard Layout */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index path="/" element={<Home />} />
          
          {/* Stock Management Routes */}
          <Route path="/cards/stock" element={<StockListPage />} />
          <Route path="/cards/stock/create" element={<StockCreatePage />} />
          <Route path="/cards/stock-barcode" element={<StockBarcodeManagement />} />
          
          {/* Service Management Routes */}
          <Route path="/cards/service" element={<ServiceListPage />} />
          <Route path="/cards/service/create" element={<ServiceCardCreatePage />} />
          
          {/* Account Management Routes */}
          <Route path="/cards/account" element={<AccountCardMan />} />
          <Route path="/cards/bank" element={<BankCardManagement />} />
          <Route path="/cards/cash" element={<CashCardManagement />} />
          
          {/* Settings Routes */}
          <Route path="/settings/stock-type-card" element={<StockType />} />
          <Route path="/settings/unit-card" element={<StockUnit />} />
          <Route path="/settings/tax-card" element={<TaxRateCard />} />
        </Route>
        
        {/* Public Routes - Auth Layout */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        
        {/* Fallback Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  </SearchProvider>
</AuthProvider>
```

### **Route Categories**

#### **1. Protected Routes**
- Dashboard ve ana uygulama sayfaları
- `ProtectedRoute` wrapper ile korunur
- `AppLayout` ile sarılır
- Kimlik doğrulama gerektirir

#### **2. Public Routes**
- Giriş ve kayıt sayfaları
- Kimlik doğrulama gerektirmez
- Ayrı layout kullanır

#### **3. Fallback Routes**
- 404 sayfası
- Tanımsız route'lar için

### **Route Protection**

```typescript
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
```

---

## 🌐 API Integration Mimarisi

Klovo ERP uygulaması, backend API'leri ile güvenli ve tip güvenli bir şekilde iletişim kurmak için modern HTTP client mimarisi kullanır. Bu mimari, RESTful API standartlarına uygun olarak tasarlanmıştır.

### **HTTP Client Architecture (HTTP İstemci Mimarisi)**

#### **1. Temel API Yapılandırması**

```typescript
// Ana API yapılandırması
const API_BASE_URL = 'http://localhost:8082/api';

// Token yönetimi - LocalStorage'dan güvenli token alma
const getToken = (): string | null => {
  try {
    return localStorage.getItem('authToken');
  } catch (error) {
    console.error('Token okuma hatası:', error);
    return null;
  }
};

// Header yönetimi - Otomatik token ekleme
const getHeaders = (): HeadersInit => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  ...(getToken() && { 
    'Authorization': `Bearer ${getToken()}` 
  }),
});

// API URL oluşturma yardımcısı
const createApiUrl = (endpoint: string): string => {
  return `${API_BASE_URL}${endpoint}`;
};
```

**Özellikler:**
- **Güvenli Token Yönetimi**: LocalStorage'dan token okuma
- **Otomatik Header Ekleme**: Her istekte token otomatik eklenir
- **Hata Yönetimi**: Token okuma hatalarını yakalar
- **URL Yardımcısı**: API endpoint'lerini kolayca oluşturur

#### **2. Generic HTTP Wrapper**

```typescript
// Generic HTTP wrapper - Tüm API istekleri için temel fonksiyon
async function http<T>(
  input: RequestInfo | URL, 
  init?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; status: number; message?: string }> {
  try {
    // İstek gönder
    const res = await fetch(input, {
      ...init,
      headers: {
        ...getHeaders(),
        ...init?.headers,
      },
    });
    
    // HTTP hata kontrolü
    if (!res.ok) {
      let errorMessage = 'Request failed';
      
      // Hata mesajını response'dan almaya çalış
      try {
        const errorData = await res.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        // JSON parse hatası durumunda varsayılan mesaj
      }
      
      return { 
        ok: false, 
        status: res.status, 
        message: errorMessage 
      };
    }
    
    // Başarılı response'u parse et
    const data = await res.json();
    return { ok: true, data };
    
  } catch (networkError) {
    // Ağ hatası durumunda
    console.error('Network error:', networkError);
    return { 
      ok: false, 
      status: 0, 
      message: 'Network error - Please check your connection' 
    };
  }
}
```

**Özellikler:**
- **Tip Güvenliği**: Generic `<T>` ile response tipini belirler
- **Hata Yakalama**: Network ve HTTP hatalarını yakalar
- **Otomatik Header**: Her istekte gerekli header'ları ekler
- **Detaylı Hata Mesajları**: Backend'den gelen hata mesajlarını gösterir

#### **3. API Request Helper**

```typescript
// API istek yardımcı fonksiyonu
async function apiRequest<T>(
  endpoint: string, 
  options?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; status: number; message?: string }> {
  const url = createApiUrl(endpoint);
  return http<T>(url, options);
}
```

### **Service Layer Pattern (Servis Katmanı Deseni)**

Her entity için ayrı servis dosyası oluşturulur ve CRUD işlemlerini yönetir:

#### **1. Stok Servisi Örneği**

```typescript
// Stok yönetimi servisi
export const stockService = {
  // Stok listesi getir - Tüm stokları sayfalama ile
  getStocks: async (page: number = 1, limit: number = 10): Promise<{
    data: Stock[];
    total: number;
    page: number;
    limit: number;
  }> => {
    const result = await apiRequest<{
      data: Stock[];
      total: number;
      page: number;
      limit: number;
    }>(`/stocks?page=${page}&limit=${limit}`);
    
    if (!result.ok) {
      throw new Error(`Stok listesi alınamadı: ${result.message}`);
    }
    return result.data;
  },
  
  // Stok detayı getir - ID ile tek stok
  getStockById: async (id: string): Promise<Stock> => {
    const result = await apiRequest<Stock>(`/stocks/${id}`);
    
    if (!result.ok) {
      throw new Error(`Stok bulunamadı: ${result.message}`);
    }
    return result.data;
  },
  
  // Stok oluştur - Yeni stok ekleme
  createStock: async (stock: CreateStockDto): Promise<Stock> => {
    const result = await apiRequest<Stock>('/stocks', {
      method: 'POST',
      body: JSON.stringify(stock),
    });
    
    if (!result.ok) {
      throw new Error(`Stok oluşturulamadı: ${result.message}`);
    }
    return result.data;
  },
  
  // Stok güncelle - Mevcut stok düzenleme
  updateStock: async (id: string, stock: UpdateStockDto): Promise<Stock> => {
    const result = await apiRequest<Stock>(`/stocks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(stock),
    });
    
    if (!result.ok) {
      throw new Error(`Stok güncellenemedi: ${result.message}`);
    }
    return result.data;
  },
  
  // Stok sil - Stok silme
  deleteStock: async (id: string): Promise<void> => {
    const result = await apiRequest(`/stocks/${id}`, {
      method: 'DELETE',
    });
    
    if (!result.ok) {
      throw new Error(`Stok silinemedi: ${result.message}`);
    }
  },
  
  // Stok ara - Arama fonksiyonalitesi
  searchStocks: async (query: string): Promise<Stock[]> => {
    const result = await apiRequest<Stock[]>(`/stocks/search?q=${encodeURIComponent(query)}`);
    
    if (!result.ok) {
      throw new Error(`Arama yapılamadı: ${result.message}`);
    }
    return result.data;
  },
};
```

#### **2. Servis Katmanı Avantajları**

**Tip Güvenliği:**
- Her servis fonksiyonu belirli tipler döner
- TypeScript ile compile-time hata kontrolü
- IDE autocomplete desteği

**Hata Yönetimi:**
- Merkezi hata yakalama
- Tutarlı hata mesajları
- Kullanıcı dostu hata gösterimi

**Yeniden Kullanılabilirlik:**
- Aynı servis farklı component'lerde kullanılabilir
- Business logic'in UI'dan ayrılması
- Test edilebilir kod yapısı

**Performans:**
- Lazy loading desteği
- Cache mekanizması (gelecekte)
- Request cancellation (gelecekte)

#### **3. Servis Kullanım Örneği**

```typescript
// Component içinde servis kullanımı
const StockListPage: React.FC = () => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        setLoading(true);
        const result = await stockService.getStocks(1, 20);
        setStocks(result.data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      } finally {
        setLoading(false);
      }
    };

    fetchStocks();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  
  return <StockTable stocks={stocks} />;
};
```

### **API Endpoint Yapısı**

```typescript
// RESTful API endpoint'leri
const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile',
  },
  
  // Stock Management
  STOCKS: {
    LIST: '/stocks',
    CREATE: '/stocks',
    GET: (id: string) => `/stocks/${id}`,
    UPDATE: (id: string) => `/stocks/${id}`,
    DELETE: (id: string) => `/stocks/${id}`,
    SEARCH: '/stocks/search',
  },
  
  // Service Management
  SERVICES: {
    LIST: '/services',
    CREATE: '/services',
    GET: (id: string) => `/services/${id}`,
    UPDATE: (id: string) => `/services/${id}`,
    DELETE: (id: string) => `/services/${id}`,
  },
  
  // Company Management
  COMPANIES: {
    LIST: '/companies',
    CREATE: '/companies',
    GET: (id: string) => `/companies/${id}`,
    UPDATE: (id: string) => `/companies/${id}`,
    DELETE: (id: string) => `/companies/${id}`,
  },
};
```

Bu mimari, uygulamanın backend ile güvenli, tip güvenli ve ölçeklenebilir bir şekilde iletişim kurmasını sağlar.

---

## 🎨 UI/UX Mimarisi

### **Design System**

#### **1. Tailwind CSS Integration**
```css
/* Custom theme configuration */
@theme {
  --font-outfit: Outfit, sans-serif;
  --breakpoint-2xsm: 375px;
  --breakpoint-xsm: 425px;
  --breakpoint-3xl: 2000px;
  --text-title-2xl: 72px;
  --text-title-xl: 60px;
  --text-title-lg: 48px;
  --text-title-md: 36px;
  --text-title-sm: 30px;
}
```

#### **2. Component Library**
```typescript
// Temel UI bileşenleri
src/components/ui/
├── Button.tsx           # Buton bileşenleri
├── Input.tsx            # Input bileşenleri
├── Modal.tsx            # Modal bileşenleri
├── Table.tsx            # Tablo bileşenleri
├── Card.tsx             # Kart bileşenleri
├── Badge.tsx            # Badge bileşenleri
├── Alert.tsx            # Alert bileşenleri
├── Avatar.tsx           # Avatar bileşenleri
├── Dropdown.tsx         # Dropdown bileşenleri
├── Tabs.tsx             # Tab bileşenleri
├── Pagination.tsx       # Sayfalama bileşenleri
├── Loading.tsx          # Loading bileşenleri
├── EmptyState.tsx       # Boş durum bileşenleri
├── ErrorBoundary.tsx    # Hata sınırlayıcı
└── Tooltip.tsx          # Tooltip bileşenleri
```

#### **3. Icon System**
```typescript
// Lucide React icon integration
import {
  Home,
  CreditCard,
  FileText,
  TrendingUp,
  Users,
  BarChart3,
  Archive,
  Upload,
  Settings,
  Package,
  Briefcase,
  Scan,
  MapPin,
  Building2,
  Wallet,
  User,
  Smartphone,
  Warehouse,
  // ... diğer ikonlar
} from 'lucide-react';

// Icon mapping
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'home': Home,
  'credit-card': CreditCard,
  'file-text': FileText,
  'trending-up': TrendingUp,
  'users': Users,
  'bar-chart-3': BarChart3,
  'archive': Archive,
  'upload': Upload,
  'settings': Settings,
  'package': Package,
  'briefcase': Briefcase,
  'scan': Scan,
  'map-pin': MapPin,
  'building-2': Building2,
  'wallet': Wallet,
  'user': User,
  'smartphone': Smartphone,
  'warehouse': Warehouse,
};
```

---

## 🔒 Güvenlik Mimarisi

### **Authentication Flow**

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant S as Storage
    
    U->>F: Login Request
    F->>B: POST /auth/login
    B->>F: JWT Token + User Data
    F->>S: Store Token & User
    F->>F: Set Auth State
    F->>U: Redirect to Dashboard
    
    Note over F: Idle Timer Started
    
    U->>F: User Activity
    F->>F: Reset Idle Timer
    
    Note over F: 15 min timeout
    
    F->>F: Auto Logout
    F->>S: Clear Storage
    F->>U: Redirect to Login
```

### **Security Features**

#### **1. JWT Token Management**
- Secure token storage
- Automatic token validation
- Token expiration handling
- Refresh token support (gelecekte)

#### **2. Route Protection**
- Protected route wrapper
- Authentication checks
- Redirect to login on failure
- Loading states

#### **3. Idle Timeout**
- 15 dakika idle timeout
- 2 dakika önceden uyarı
- Otomatik logout
- Activity monitoring

#### **4. Input Validation**
- Client-side validation
- Type safety with TypeScript
- XSS protection
- CSRF protection (backend'de)

---

## 📱 Responsive Design Mimarisi

### **Breakpoint System**

```css
/* Tailwind CSS breakpoints */
--breakpoint-2xsm: 375px;   /* Extra small phones */
--breakpoint-xsm: 425px;    /* Small phones */
--breakpoint-sm: 640px;      /* Large phones */
--breakpoint-md: 768px;      /* Tablets */
--breakpoint-lg: 1024px;     /* Small laptops */
--breakpoint-xl: 1280px;     /* Large laptops */
--breakpoint-2xl: 1536px;    /* Desktops */
--breakpoint-3xl: 2000px;    /* Large desktops */
```

### **Mobile-First Approach**

```typescript
// Responsive sidebar behavior
const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileOpen(false);
      }
    };
    
    handleResize();
    window.addEventListener("resize", handleResize);
    
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);
  
  return (
    <SidebarContext.Provider
      value={{
        isExpanded: isMobile ? false : isExpanded,
        isMobileOpen,
        // ... diğer değerler
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};
```

---

## 🚀 Performance Optimizations

### **1. Code Splitting**
```typescript
// Lazy loading implementation
const StockListPage = lazy(() => import('./pages/StockPages/StockListPage'));
const ServiceListPage = lazy(() => import('./pages/ServicePages/ServiceListPage'));

// Suspense wrapper
<Suspense fallback={<LoadingSpinner />}>
  <Routes>
    <Route path="/cards/stock" element={<StockListPage />} />
    <Route path="/cards/service" element={<ServiceListPage />} />
  </Routes>
</Suspense>
```

### **2. Bundle Optimization**
- Vite build optimization
- Tree shaking
- Dead code elimination
- Asset optimization

### **3. Caching Strategy**
- LocalStorage for user data
- Session storage for temporary data
- API response caching (gelecekte)
- Service worker (gelecekte)

---

## 🔧 Development Architecture

### **Build System**

```typescript
// Vite configuration
export default defineConfig({
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        exportType: "named",
        namedExport: "ReactComponent",
      },
    }),
  ],
  server: {
    port: 5173,
  },
});
```

### **TypeScript Configuration**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
```

### **ESLint Configuration**

```javascript
export default [
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      // React specific rules
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react-refresh/only-export-components": "warn",
    },
  },
];
```

---

## 📈 Scalability Considerations

### **1. Modular Architecture**
- Her modül bağımsız geliştirilebilir
- Loose coupling between modules
- Clear separation of concerns

### **2. State Management**
- Context API for global state
- Local state for component-specific data
- Future Redux integration possible

### **3. API Design**
- RESTful API patterns
- Consistent error handling
- Type-safe API calls
- Future GraphQL integration possible

### **4. Component Reusability**
- Atomic design principles
- Component composition
- Props interface standardization
- Storybook integration (gelecekte)

---

## 🔮 Future Architecture Enhancements

### **1. State Management**
- Redux Toolkit integration
- RTK Query for API management
- Zustand for lightweight state

### **2. Testing Architecture**
- Jest + React Testing Library
- Cypress for E2E testing
- Storybook for component testing

### **3. Performance**
- React.memo optimization
- useMemo and useCallback hooks
- Virtual scrolling for large lists
- Service worker for offline support

### **4. Developer Experience**
- Hot reload optimization
- Better error boundaries
- Development tools integration
- Code generation tools

---

## 📋 Mimari Kararlar ve Gerekçeleri

### **1. Context API vs Redux**
**Karar**: Context API kullanıldı
**Gerekçe**: 
- Küçük-orta ölçekli uygulama için yeterli
- Daha az boilerplate code
- React'in built-in çözümü
- Gelecekte Redux'a geçiş mümkün

### **2. TypeScript Kullanımı**
**Karar**: Full TypeScript adoption
**Gerekçe**:
- Tip güvenliği
- Better developer experience
- Refactoring kolaylığı
- API contract validation

### **3. Tailwind CSS**
**Karar**: Tailwind CSS kullanıldı
**Gerekçe**:
- Utility-first approach
- Consistent design system
- Better performance
- Rapid development

### **4. Vite Build Tool**
**Karar**: Vite kullanıldı
**Gerekçe**:
- Faster development server
- Better HMR (Hot Module Replacement)
- Modern build tool
- Better TypeScript support

---

**Son Güncelleme**: {{ new Date().toLocaleDateString('tr-TR') }}

