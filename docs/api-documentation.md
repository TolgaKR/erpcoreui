# Klovo ERP - API Dokümantasyonu

## 🌐 Genel Bakış

Klovo ERP API'si, RESTful standartlara uygun olarak tasarlanmış modern bir web API'sidir. Tüm API endpoint'leri JSON formatında veri alışverişi yapar ve JWT token tabanlı kimlik doğrulama kullanır.

### 📋 Temel Bilgiler

- **Base URL**: `http://localhost:8082/api`
- **Content-Type**: `application/json`
- **Authentication**: JWT Bearer Token
- **API Version**: v1
- **Response Format**: JSON

---

## 🔐 Authentication (Kimlik Doğrulama)

### **JWT Token Yönetimi**

Tüm API istekleri (login hariç) JWT token gerektirir. Token, `Authorization` header'ında `Bearer` prefix'i ile gönderilir.

```http
Authorization: Bearer <your-jwt-token>
```

### **Token Süresi**
- **Access Token**: 15 dakika (idle timeout)
- **Refresh Token**: Gelecekte implementasyon planlanıyor

---

## 🔑 Authentication Endpoints

### **1. Kullanıcı Girişi**

```http
POST /auth/login
```

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "username": "john.doe",
  "branchId": "123e4567-e89b-12d3-a456-426614174001",
  "companyId": "123e4567-e89b-12d3-a456-426614174002"
}
```

**Error Responses:**
```json
// 401 Unauthorized
{
  "message": "Invalid username or password"
}

// 400 Bad Request
{
  "message": "Username and password are required"
}
```

### **2. Kullanıcı Kaydı**

```http
POST /auth/register
```

**Request Body:**
```json
{
  "userName": "John",
  "userSurname": "Doe",
  "userCode": "EMP001",
  "userUsername": "john.doe",
  "password": "securePassword123",
  "companyId": "123e4567-e89b-12d3-a456-426614174002",
  "branchId": "123e4567-e89b-12d3-a456-426614174001",
  "userDepartmentId": "123e4567-e89b-12d3-a456-426614174003",
  "userRoleId": "123e4567-e89b-12d3-a456-426614174004",
  "subMenuId": "123e4567-e89b-12d3-a456-426614174005"
}
```

**Response (201 Created):**
```json
{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "userName": "John",
  "userSurname": "Doe",
  "userCode": "EMP001",
  "userUsername": "john.doe",
  "isActive": true,
  "companyId": "123e4567-e89b-12d3-a456-426614174002",
  "branchId": "123e4567-e89b-12d3-a456-426614174001",
  "userDepartmentId": "123e4567-e89b-12d3-a456-426614174003",
  "userRoleId": "123e4567-e89b-12d3-a456-426614174004",
  "subMenuId": "123e4567-e89b-12d3-a456-426614174005",
  "createdUserId": "123e4567-e89b-12d3-a456-426614174006",
  "creationDate": "2024-01-15T10:30:00",
  "updatedUserId": "123e4567-e89b-12d3-a456-426614174006",
  "updateDate": "2024-01-15T10:30:00"
}
```

---

## 📦 Stock Management (Stok Yönetimi)

### **1. Stok Kartları**

#### **Tüm Stok Kartlarını Listele**

```http
GET /stock/stock-cards/by-company/{companyId}
```

**Headers:**
```http
X-Company-ID: 123e4567-e89b-12d3-a456-426614174002
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "stockId": "123e4567-e89b-12d3-a456-426614174010",
    "stockCode": "STK001",
    "stockName": "Laptop Dell Inspiron",
    "stockTaxRate": 18.0,
    "isActive": true,
    "companyId": "123e4567-e89b-12d3-a456-426614174002",
    "companyName": "ABC Teknoloji A.Ş.",
    "branchId": "123e4567-e89b-12d3-a456-426614174001",
    "branchName": "Merkez Şube",
    "subMenuId": "123e4567-e89b-12d3-a456-426614174005",
    "subMenuName": "Stok Kartları",
    "stockTypeId": "123e4567-e89b-12d3-a456-426614174011",
    "stockTypeName": "Ürün",
    "unitId": "123e4567-e89b-12d3-a456-426614174012",
    "unitName": "Adet",
    "mainGroupId": "123e4567-e89b-12d3-a456-426614174013",
    "mainGroupName": "Elektronik",
    "subMainGroupId": "123e4567-e89b-12d3-a456-426614174014",
    "subMainGroupName": "Bilgisayar",
    "categoryId": "123e4567-e89b-12d3-a456-426614174015",
    "categoryName": "Laptop",
    "priceTypeId": "123e4567-e89b-12d3-a456-426614174016",
    "priceTypeName": "Satış Fiyatı",
    "barcodeTypeId": "123e4567-e89b-12d3-a456-426614174017",
    "barcodeTypeName": "EAN-13",
    "shelfNo": "A-01",
    "rackNo": "R-001",
    "createdUserId": "123e4567-e89b-12d3-a456-426614174006",
    "creationDate": "2024-01-15T10:30:00",
    "updatedUserId": "123e4567-e89b-12d3-a456-426614174006",
    "updateDate": "2024-01-15T10:30:00",
    "barcodes": [
      {
        "barcodeId": "123e4567-e89b-12d3-a456-426614174020",
        "barcodeValue": "1234567890123",
        "barcodeStockCode": "STK001",
        "barcodeMaster": true,
        "barcodeOrder": 1,
        "isActive": true,
        "companyId": "123e4567-e89b-12d3-a456-426614174002",
        "companyName": "ABC Teknoloji A.Ş.",
        "branchId": "123e4567-e89b-12d3-a456-426614174001",
        "branchName": "Merkez Şube",
        "subMenuId": "123e4567-e89b-12d3-a456-426614174005",
        "subMenuName": "Stok Kartları",
        "barcodeTypeId": "123e4567-e89b-12d3-a456-426614174017",
        "barcodeTypeName": "EAN-13",
        "unitId": "123e4567-e89b-12d3-a456-426614174012",
        "unitName": "Adet",
        "stockCardId": "123e4567-e89b-12d3-a456-426614174010",
        "stockCardName": "Laptop Dell Inspiron",
        "createdUserId": "123e4567-e89b-12d3-a456-426614174006",
        "creationDate": "2024-01-15T10:30:00",
        "updatedUserId": "123e4567-e89b-12d3-a456-426614174006",
        "updatedDate": "2024-01-15T10:30:00"
      }
    ],
    "priceDefinitions": [
      {
        "priceId": "123e4567-e89b-12d3-a456-426614174021",
        "priceListId": "123e4567-e89b-12d3-a456-426614174022",
        "priceListName": "Standart Fiyat Listesi",
        "stockId": "123e4567-e89b-12d3-a456-426614174010",
        "stockName": "Laptop Dell Inspiron",
        "companyId": "123e4567-e89b-12d3-a456-426614174002",
        "companyName": "ABC Teknoloji A.Ş.",
        "branchId": "123e4567-e89b-12d3-a456-426614174001",
        "branchName": "Merkez Şube",
        "unitId": "123e4567-e89b-12d3-a456-426614174012",
        "unitName": "Adet",
        "priceOrder": 1,
        "stockPrice": 25000.00,
        "isActive": true,
        "currency": "TRY",
        "priceType": "SATIS",
        "creationDate": "2024-01-15T10:30:00",
        "updateDate": "2024-01-15T10:30:00"
      }
    ]
  }
]
```

#### **Stok Kartı Oluştur**

```http
POST /stock/stock-cards
```

**Headers:**
```http
X-Company-ID: 123e4567-e89b-12d3-a456-426614174002
X-User-ID: 123e4567-e89b-12d3-a456-426614174006
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "stockCode": "STK002",
  "stockName": "Mouse Logitech",
  "stockTaxRate": 18.0,
  "isActive": true,
  "companyId": "123e4567-e89b-12d3-a456-426614174002",
  "branchId": "123e4567-e89b-12d3-a456-426614174001",
  "subMenuId": "123e4567-e89b-12d3-a456-426614174005",
  "stockTypeId": "123e4567-e89b-12d3-a456-426614174011",
  "unitId": "123e4567-e89b-12d3-a456-426614174012",
  "mainGroupId": "123e4567-e89b-12d3-a456-426614174013",
  "subMainGroupId": "123e4567-e89b-12d3-a456-426614174014",
  "categoryId": "123e4567-e89b-12d3-a456-426614174015",
  "priceTypeId": "123e4567-e89b-12d3-a456-426614174016",
  "barcodeTypeId": "123e4567-e89b-12d3-a456-426614174017",
  "shelfNo": "A-02",
  "rackNo": "R-002",
  "barcodes": [
    {
      "barcodeValue": "9876543210987",
      "barcodeStockCode": "STK002",
      "barcodeMaster": true,
      "barcodeOrder": 1,
      "isActive": true,
      "companyId": "123e4567-e89b-12d3-a456-426614174002",
      "branchId": "123e4567-e89b-12d3-a456-426614174001",
      "subMenuId": "123e4567-e89b-12d3-a456-426614174005",
      "barcodeTypeId": "123e4567-e89b-12d3-a456-426614174017",
      "unitId": "123e4567-e89b-12d3-a456-426614174012",
      "stockCardId": "123e4567-e89b-12d3-a456-426614174010"
    }
  ],
  "priceDefinitions": [
    {
      "companyId": "123e4567-e89b-12d3-a456-426614174002",
      "branchId": "123e4567-e89b-12d3-a456-426614174001",
      "stockId": "123e4567-e89b-12d3-a456-426614174010",
      "unitId": "123e4567-e89b-12d3-a456-426614174012",
      "priceOrder": 1,
      "stockPrice": 150.00,
      "isActive": true,
      "currency": "TRY",
      "priceType": "SATIS"
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "stockId": "123e4567-e89b-12d3-a456-426614174023",
  "stockCode": "STK002",
  "stockName": "Mouse Logitech",
  "stockTaxRate": 18.0,
  "isActive": true,
  "companyId": "123e4567-e89b-12d3-a456-426614174002",
  "companyName": "ABC Teknoloji A.Ş.",
  "branchId": "123e4567-e89b-12d3-a456-426614174001",
  "branchName": "Merkez Şube",
  "subMenuId": "123e4567-e89b-12d3-a456-426614174005",
  "subMenuName": "Stok Kartları",
  "stockTypeId": "123e4567-e89b-12d3-a456-426614174011",
  "stockTypeName": "Ürün",
  "unitId": "123e4567-e89b-12d3-a456-426614174012",
  "unitName": "Adet",
  "mainGroupId": "123e4567-e89b-12d3-a456-426614174013",
  "mainGroupName": "Elektronik",
  "subMainGroupId": "123e4567-e89b-12d3-a456-426614174014",
  "subMainGroupName": "Bilgisayar",
  "categoryId": "123e4567-e89b-12d3-a456-426614174015",
  "categoryName": "Laptop",
  "priceTypeId": "123e4567-e89b-12d3-a456-426614174016",
  "priceTypeName": "Satış Fiyatı",
  "barcodeTypeId": "123e4567-e89b-12d3-a456-426614174017",
  "barcodeTypeName": "EAN-13",
  "shelfNo": "A-02",
  "rackNo": "R-002",
  "createdUserId": "123e4567-e89b-12d3-a456-426614174006",
  "creationDate": "2024-01-15T11:00:00",
  "updatedUserId": "123e4567-e89b-12d3-a456-426614174006",
  "updateDate": "2024-01-15T11:00:00",
  "barcodes": [...],
  "priceDefinitions": [...]
}
```

#### **Stok Kartı Güncelle**

```http
PUT /stock/stock-cards/{stockId}
```

**Headers:**
```http
X-Company-ID: 123e4567-e89b-12d3-a456-426614174002
X-User-ID: 123e4567-e89b-12d3-a456-426614174006
Authorization: Bearer <token>
```

**Request Body:** (Oluşturma ile aynı format)

**Response (200 OK):** (Güncellenmiş stok kartı)

#### **Stok Kartı Sil**

```http
DELETE /stock/stock-cards/{stockId}
```

**Headers:**
```http
X-Company-ID: 123e4567-e89b-12d3-a456-426614174002
X-User-ID: 123e4567-e89b-12d3-a456-426614174006
Authorization: Bearer <token>
```

**Response (204 No Content)**

#### **Stok Kartı Durumu Güncelle**

```http
PATCH /stock/stock-cards/{stockId}/status?isActive={boolean}
```

**Headers:**
```http
X-Company-ID: 123e4567-e89b-12d3-a456-426614174002
X-User-ID: 123e4567-e89b-12d3-a456-426614174006
Authorization: Bearer <token>
```

**Response (200 OK):** (Güncellenmiş stok kartı)

---

## 🏢 Company Management (Şirket Yönetimi)

### **1. Şirket Kartları**

#### **Tüm Şirket Kartlarını Listele**

```http
GET /company-cards
```

**Headers:**
```http
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "companyId": "123e4567-e89b-12d3-a456-426614174002",
    "companyCode": "ABC001",
    "companyName": "ABC Teknoloji A.Ş.",
    "companyShortName": "ABC Tech",
    "taxNumber": "1234567890",
    "taxOffice": "Kadıköy Vergi Dairesi",
    "address": "Atatürk Mah. Teknoloji Cad. No:123",
    "cityId": "123e4567-e89b-12d3-a456-426614174030",
    "cityName": "İstanbul",
    "townId": "123e4567-e89b-12d3-a456-426614174031",
    "townName": "Kadıköy",
    "countryId": "123e4567-e89b-12d3-a456-426614174032",
    "countryName": "Türkiye",
    "phone": "+90 216 123 45 67",
    "email": "info@abctech.com",
    "website": "www.abctech.com",
    "isActive": true,
    "parentCompanyId": null,
    "parentCompanyName": null,
    "createdUserId": "123e4567-e89b-12d3-a456-426614174006",
    "creationDate": "2024-01-15T10:30:00",
    "updatedUserId": "123e4567-e89b-12d3-a456-426614174006",
    "updateDate": "2024-01-15T10:30:00"
  }
]
```

#### **Şirket Kartı Oluştur**

```http
POST /company-cards
```

**Request Body:**
```json
{
  "companyCode": "XYZ001",
  "companyName": "XYZ Yazılım Ltd. Şti.",
  "companyShortName": "XYZ Software",
  "taxNumber": "0987654321",
  "taxOffice": "Beşiktaş Vergi Dairesi",
  "address": "Levent Mah. Yazılım Sok. No:456",
  "cityId": "123e4567-e89b-12d3-a456-426614174030",
  "townId": "123e4567-e89b-12d3-a456-426614174033",
  "countryId": "123e4567-e89b-12d3-a456-426614174032",
  "phone": "+90 212 987 65 43",
  "email": "info@xyzsoftware.com",
  "website": "www.xyzsoftware.com",
  "isActive": true,
  "parentCompanyId": "123e4567-e89b-12d3-a456-426614174002"
}
```

**Response (201 Created):** (Oluşturulan şirket kartı)

#### **Şirket Kartı Güncelle**

```http
PUT /company-cards/{id}
```

**Request Body:** (Oluşturma ile aynı format)

**Response (200 OK):** (Güncellenmiş şirket kartı)

#### **Şirket Kartı Sil**

```http
DELETE /company-cards/{id}
```

**Response (204 No Content)**

---

## 🔧 Service Management (Hizmet Yönetimi)

### **1. Hizmet Kartları**

#### **Tüm Hizmet Kartlarını Listele**

```http
GET /v1/service-cards
```

**Headers:**
```http
companyId: 123e4567-e89b-12d3-a456-426614174002
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "serviceId": "123e4567-e89b-12d3-a456-426614174040",
    "serviceCode": "SRV001",
    "serviceName": "Web Tasarım Hizmeti",
    "unitId": "123e4567-e89b-12d3-a456-426614174012",
    "unitName": "Saat",
    "taxRate": 18.0,
    "isActive": true,
    "companyId": "123e4567-e89b-12d3-a456-426614174002",
    "companyName": "ABC Teknoloji A.Ş.",
    "branchId": "123e4567-e89b-12d3-a456-426614174001",
    "branchName": "Merkez Şube",
    "createdUserId": "123e4567-e89b-12d3-a456-426614174006",
    "creationDate": "2024-01-15T10:30:00",
    "updatedUserId": "123e4567-e89b-12d3-a456-426614174006",
    "updateDate": "2024-01-15T10:30:00"
  }
]
```

#### **Hizmet Kartı Oluştur**

```http
POST /v1/service-cards
```

**Headers:**
```http
companyId: 123e4567-e89b-12d3-a456-426614174002
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "serviceCode": "SRV002",
  "serviceName": "Mobil Uygulama Geliştirme",
  "unitId": "123e4567-e89b-12d3-a456-426614174012",
  "taxRate": 18.0,
  "isActive": true,
  "companyId": "123e4567-e89b-12d3-a456-426614174002",
  "branchId": "123e4567-e89b-12d3-a456-426614174001"
}
```

**Response (201 Created):** (Oluşturulan hizmet kartı)

---

## 📊 Error Handling (Hata Yönetimi)

### **HTTP Status Kodları**

| Status Code | Açıklama |
|-------------|----------|
| **200** | OK - İstek başarılı |
| **201** | Created - Kaynak başarıyla oluşturuldu |
| **204** | No Content - İstek başarılı, içerik yok |
| **400** | Bad Request - Geçersiz istek |
| **401** | Unauthorized - Kimlik doğrulama gerekli |
| **403** | Forbidden - Yetki yok |
| **404** | Not Found - Kaynak bulunamadı |
| **409** | Conflict - Çakışma (örn: duplicate code) |
| **422** | Unprocessable Entity - Validasyon hatası |
| **500** | Internal Server Error - Sunucu hatası |

### **Error Response Format**

Tüm hata yanıtları aynı formatı kullanır:

```json
{
  "message": "Hata açıklaması",
  "error": "DETAYLI_HATA_MESAJI",
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/stock-cards",
  "status": 400
}
```

### **Yaygın Hata Senaryoları**

#### **1. Authentication Errors**

```json
// 401 Unauthorized
{
  "message": "Token geçersiz veya süresi dolmuş",
  "error": "INVALID_TOKEN",
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/stock-cards",
  "status": 401
}
```

#### **2. Validation Errors**

```json
// 422 Unprocessable Entity
{
  "message": "Validasyon hatası",
  "error": "VALIDATION_FAILED",
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/stock-cards",
  "status": 422,
  "validationErrors": [
    {
      "field": "stockCode",
      "message": "Stok kodu zorunludur"
    },
    {
      "field": "stockName",
      "message": "Stok adı en az 3 karakter olmalıdır"
    }
  ]
}
```

#### **3. Business Logic Errors**

```json
// 409 Conflict
{
  "message": "Bu stok kodu zaten kullanımda",
  "error": "DUPLICATE_STOCK_CODE",
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/stock-cards",
  "status": 409
}
```

#### **4. Resource Not Found**

```json
// 404 Not Found
{
  "message": "Stok kartı bulunamadı",
  "error": "STOCK_CARD_NOT_FOUND",
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/stock-cards/123e4567-e89b-12d3-a456-426614174010",
  "status": 404
}
```

---

## 🔧 Request Headers

### **Zorunlu Headers**

```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer <jwt-token>
```

### **Opsiyonel Headers**

```http
X-Company-ID: 123e4567-e89b-12d3-a456-426614174002
X-User-ID: 123e4567-e89b-12d3-a456-426614174006
companyId: 123e4567-e89b-12d3-a456-426614174002
```

### **Header Açıklamaları**

- **X-Company-ID**: İşlem yapılacak şirket ID'si
- **X-User-ID**: İşlemi yapan kullanıcı ID'si
- **companyId**: Bazı endpoint'lerde şirket ID'si için kullanılır

---

## 📝 Pagination (Sayfalama)

### **Pagination Parameters**

```http
GET /api/v1/stock-cards?page=1&limit=20&sort=stockName&order=asc
```

**Query Parameters:**
- `page`: Sayfa numarası (varsayılan: 1)
- `limit`: Sayfa başına kayıt sayısı (varsayılan: 10, maksimum: 100)
- `sort`: Sıralama alanı
- `order`: Sıralama yönü (`asc` veya `desc`)

### **Pagination Response**

```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 95,
    "itemsPerPage": 20,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

## 🔍 Filtering & Searching (Filtreleme ve Arama)

### **Search Parameters**

```http
GET /api/v1/stock-cards?search=laptop&categoryId=123&isActive=true
```

**Query Parameters:**
- `search`: Genel arama terimi
- `stockCode`: Stok kodu ile filtreleme
- `stockName`: Stok adı ile filtreleme
- `categoryId`: Kategori ID ile filtreleme
- `isActive`: Aktiflik durumu ile filtreleme
- `companyId`: Şirket ID ile filtreleme
- `branchId`: Şube ID ile filtreleme

---

## 📋 Rate Limiting (Hız Sınırlaması)

### **Rate Limit Headers**

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642248600
```

### **Rate Limit Responses**

```json
// 429 Too Many Requests
{
  "message": "Çok fazla istek gönderildi",
  "error": "RATE_LIMIT_EXCEEDED",
  "retryAfter": 60,
  "timestamp": "2024-01-15T10:30:00Z",
  "status": 429
}
```

---

## 🧪 Testing (Test)

### **Test Environment**

- **Base URL**: `http://localhost:8082/api`
- **Test Token**: Test için özel token kullanılabilir
- **Mock Data**: Test verileri için özel endpoint'ler

### **Postman Collection**

API endpoint'leri için Postman collection'ı hazırlanmıştır. Collection'ı import ederek tüm endpoint'leri test edebilirsiniz.

---

## 📚 SDK ve Client Libraries

### **JavaScript/TypeScript Client**

```typescript
import { KlovoApiClient } from '@klovo/api-client';

const client = new KlovoApiClient({
  baseUrl: 'http://localhost:8082/api',
  token: 'your-jwt-token'
});

// Stok kartları listele
const stocks = await client.stocks.getAll('company-id');

// Yeni stok kartı oluştur
const newStock = await client.stocks.create({
  stockCode: 'STK001',
  stockName: 'Test Ürün',
  // ... diğer alanlar
});
```

---

## 🔄 Webhook Support (Gelecekte)

Webhook desteği gelecek sürümlerde eklenecektir:

- **Stock Created**: Yeni stok kartı oluşturulduğunda
- **Stock Updated**: Stok kartı güncellendiğinde
- **Stock Deleted**: Stok kartı silindiğinde
- **Price Changed**: Fiyat değiştiğinde

---

## 📞 Support (Destek)

API ile ilgili sorularınız için:

- **Email**: api-support@klovo.com
- **Documentation**: https://docs.klovo.com/api
- **Status Page**: https://status.klovo.com

---

**Son Güncelleme**: {{ new Date().toLocaleDateString('tr-TR') }}

**API Versiyonu**: v1.0.0




































































