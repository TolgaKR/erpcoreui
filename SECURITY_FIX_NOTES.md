# 🔒 Güvenlik Düzeltmeleri - Branch & Company Isolation

## ✅ Frontend'de Yapılan Değişiklikler

### 1. **Axios Interceptor (axiosConfig.ts)**
Tüm API isteklerine otomatik olarak şu header'lar eklendi:
- `X-Company-Id`: Kullanıcının company ID'si
- `X-Branch-Id`: Kullanıcının branch ID'si

### 2. **Fetch API Helper (api.ts)**
`getHeaders()` fonksiyonu güncellendi ve aynı header'lar fetch isteklerine de eklendi.

### 3. **Logout İyileştirmesi**
- `AuthContext.tsx`, `authService.ts`, `axiosConfig.ts` - Logout'ta tüm localStorage temizleniyor (sadece theme korunuyor)

---

## ⚠️ BACKEND'DE YAPILMASI GEREKENLER

### Kritik: Her API endpoint'inde aşağıdaki kontroller yapılmalı!

```java
// Backend Controller örneği (Spring Boot)
@GetMapping("/warehouses")
public ResponseEntity<List<Warehouse>> getWarehouses(
    @RequestHeader("X-Company-Id") String companyId,
    @RequestHeader("X-Branch-Id") String branchId
) {
    // 1. JWT token'dan gelen companyId ve branchId'yi doğrula
    String tokenCompanyId = jwtUtil.getCompanyIdFromToken(token);
    String tokenBranchId = jwtUtil.getBranchIdFromToken(token);
    
    // 2. Header'dan gelen ile token'daki eşleşmeli!
    if (!tokenCompanyId.equals(companyId) || !tokenBranchId.equals(branchId)) {
        throw new ForbiddenException("Yetkilendirme hatası!");
    }
    
    // 3. Veritabanı sorgusu MUTLAKA bu ID'lerle filtrelenmiş olmalı
    return warehouseService.getByCompanyAndBranch(companyId, branchId);
}
```

### Kontrol Edilmesi Gereken Endpoint'ler:

#### 1. **Warehouse (Depo) Endpoints**
- ✅ `GET /api/warehouses/company/{companyId}/branch/{branchId}` - Zaten güvenli
- ⚠️ `POST /api/warehouses` - Header kontrolü ekle
- ⚠️ `PUT /api/warehouses/{id}` - Ownership kontrolü ekle
- ⚠️ `DELETE /api/warehouses/{id}` - Ownership kontrolü ekle

#### 2. **Stock (Stok) Endpoints**
- ⚠️ `GET /api/stocks` - Company & Branch filtresi ekle
- ⚠️ `POST /api/stocks` - Header kontrolü ekle
- ⚠️ `PUT /api/stocks/{id}` - Ownership kontrolü ekle
- ⚠️ `DELETE /api/stocks/{id}` - Ownership kontrolü ekle

#### 3. **Account (Cari) Endpoints**
- ⚠️ `GET /api/accounts` - Company & Branch filtresi ekle
- ⚠️ Tüm CRUD operasyonlarında kontrol ekle

#### 4. **Service (Hizmet) Endpoints**
- ⚠️ Tüm endpoint'lerde company & branch kontrolü

#### 5. **Diğer Tüm Modüller**
- Bank, Cash, Employee, Budget, vb. için aynı kontroller

---

## 🧪 Test Senaryosu

### Test 1: Farklı Branch'ten Veri Görememe
1. User A (Branch 1, Company 1) ile giriş yap
2. Depo ekle
3. Logout yap
4. User B (Branch 2, Company 1) ile giriş yap
5. ✅ User A'nın deposunu **GÖREMEMELİ**

### Test 2: Farklı Company'den Veri Görememe
1. User A (Branch 1, Company 1) ile giriş yap
2. Depo ekle
3. Logout yap
4. User C (Branch 1, Company 2) ile giriş yap
5. ✅ User A'nın deposunu **GÖREMEMELİ**

### Test 3: Header Manipülasyonu
1. User A ile giriş yap
2. Browser Console'da network isteğini yakala
3. Header'daki `X-Company-Id`'yi değiştirmeye çalış
4. ✅ Backend **REDDETMELİ** (401/403 hatası)

---

## 📝 Backend Checklist

- [ ] Tüm Controller'larda `@RequestHeader` ile companyId ve branchId al
- [ ] JWT token'dan gelen değerlerle header'ları karşılaştır
- [ ] Tüm SELECT sorguları WHERE company_id=? AND branch_id=? filtresi içermeli
- [ ] CREATE/UPDATE işlemlerinde kullanıcının kendi company/branch'ine kayıt eklemesini kontrol et
- [ ] DELETE işlemlerinde kayıt sahibi olduğunu kontrol et
- [ ] Unit/Integration testler ekle
- [ ] Security audit yap

---

## 🚀 Deployment Sonrası

1. Production'a geçmeden önce tüm test senaryolarını çalıştır
2. Penetration test yap
3. Log sistemini kontrol et (şüpheli istekler loglanmalı)
4. Rate limiting ekle (aşırı istek önleme)

---

**Not:** Bu değişiklikler MUTLAKA backend ile birlikte deploy edilmeli!

















































