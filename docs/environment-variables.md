# Environment Variables (Frontend)

Bu proje (Vite) ile derlenir. Client tarafında sadece `VITE_` prefix'li değişkenler erişilebilir.

## Zorunlu / Önerilen

- **`VITE_API_BASE_URL`**
  - **Önerilen (Prod)**: `/api`
  - **Amaç**: Frontend’in API çağrılarında kullanacağı base URL.
  - **Not**: Prod’da genelde Nginx/Traefik ile `/api` → backend reverse proxy yapılır.

## Development (Local)

- **`VITE_BACKEND_URL`**
  - **Örnek**: `http://localhost:8082`
  - **Amaç**: `vite.config.ts` içindeki dev proxy hedefi. Frontend her zaman `/api`'ye çağrı yapar; Vite dev server bunu backend’e yönlendirir.

## Deploy Subpath (Opsiyonel)

- **`VITE_BASE_PATH`**
  - **Örnek**: `/` veya `/erp/`
  - **Amaç**: Uygulama root dışında bir path altında publish edilecekse Vite `base` ayarı.

## Örnek (.env.local)

```bash
VITE_API_BASE_URL=/api
VITE_BACKEND_URL=http://localhost:8082
VITE_BASE_PATH=/
```






