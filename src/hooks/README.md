# Idle Timeout Sistemi

Bu sistem kullanıcıların 15 dakika boyunca hiçbir aktivite yapmaması durumunda otomatik olarak logout olmasını sağlar.

## Özellikler

- ⏰ **15 dakika idle timeout**: Kullanıcı 15 dakika boyunca hiçbir aktivite yapmazsa otomatik logout
- ⚠️ **2 dakika önceden uyarı**: Timeout'tan 2 dakika önce kullanıcıya uyarı gösterilir
- 🎯 **Aktivite takibi**: Mouse, keyboard, scroll, touch aktiviteleri takip edilir
- 🔄 **Otomatik sıfırlama**: Her aktivitede timer otomatik olarak sıfırlanır
- 🚪 **Otomatik yönlendirme**: Timeout sonrası login sayfasına yönlendirme

## Kullanım

### 1. Otomatik Kullanım (Önerilen)

Sistem otomatik olarak çalışır. Herhangi bir ek kod yazmanıza gerek yok:

```tsx
// AuthContext zaten tüm sistemi yönetir
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { isAuthenticated, user } = useAuth();
  
  // Sistem otomatik olarak çalışır
  return <div>Merhaba {user?.userName}</div>;
}
```

### 2. Manuel Timer Sıfırlama

Eğer özel bir durumda timer'ı manuel olarak sıfırlamak isterseniz:

```tsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { resetIdleTimer } = useAuth();
  
  const handleSpecialAction = () => {
    // Özel bir işlem yap
    doSomething();
    
    // Timer'ı manuel olarak sıfırla
    resetIdleTimer();
  };
  
  return <button onClick={handleSpecialAction}>Özel İşlem</button>;
}
```

### 3. Hook Kullanımı

Eğer component seviyesinde kontrol istiyorsanız:

```tsx
import { useIdleTimeout } from '../hooks/useIdleTimeout';

function MyComponent() {
  // Bu hook otomatik olarak aktiviteleri dinler
  useIdleTimeout();
  
  return <div>Component içeriği</div>;
}
```

## Konfigürasyon

### Timeout Süreleri

```typescript
// AuthContext.tsx içinde
const IDLE_TIMEOUT = 15 * 60 * 1000; // 15 dakika
const WARNING_TIME = 2 * 60 * 1000; // 2 dakika önceden uyar
```

### Takip Edilen Aktivite Türleri

```typescript
const events = [
  'mousedown',    // Mouse tıklama
  'mousemove',    // Mouse hareketi
  'keypress',     // Klavye tuş basma
  'scroll',       // Sayfa kaydırma
  'touchstart',   // Dokunmatik ekran
  'click'         // Tıklama
];
```

## Güvenlik

- ✅ Token localStorage'da güvenli şekilde saklanır
- ✅ Timeout sonrası tüm veriler temizlenir
- ✅ Otomatik yönlendirme ile güvenlik sağlanır
- ✅ Memory leak'leri önlenir (cleanup fonksiyonları)

## Test Etme

### 1. Console'da Test

```javascript
// Browser console'da
console.log('Timer test başlıyor...');

// 13 dakika bekle, sonra uyarı görmelisin
// 15 dakika sonra otomatik logout olmalısın
```

### 2. Geliştirme Modunda Test

```typescript
// Geliştirme için timeout süresini kısaltabilirsiniz
const IDLE_TIMEOUT = 30 * 1000; // 30 saniye (test için)
const WARNING_TIME = 10 * 1000; // 10 saniye önceden uyar
```

## Sorun Giderme

### Timer Çalışmıyor
- AuthContext'in doğru şekilde wrap edildiğinden emin olun
- `isAuthenticated` state'inin true olduğunu kontrol edin

### Uyarı Gösterilmiyor
- `window.showNotification` fonksiyonunun tanımlı olduğundan emin olun
- Console'da uyarı mesajlarını kontrol edin

### Otomatik Logout Olmuyor
- Browser'ın popup blocker'ını kontrol edin
- Console'da hata mesajlarını kontrol edin

## Özelleştirme

### Farklı Timeout Süreleri

```typescript
// AuthContext.tsx'te değiştirin
const IDLE_TIMEOUT = 30 * 60 * 1000; // 30 dakika
const WARNING_TIME = 5 * 60 * 1000;  // 5 dakika önceden uyar
```

### Özel Aktivite Türleri

```typescript
// Daha fazla aktivite türü ekleyin
const events = [
  'mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click',
  'focus',     // Pencere odaklanma
  'blur',      // Pencere odak kaybetme
  'resize'     // Pencere boyut değişikliği
];
```

### Özel Uyarı Mesajları

```typescript
// AuthContext.tsx'te özelleştirin
if (window.showNotification) {
  window.showNotification('warning', 
    `Oturumunuz ${remainingTime} dakika sonra sona erecek. 
     Devam etmek için herhangi bir işlem yapın.`);
}
```

















