# Klovo ERP - Deployment Dokümantasyonu

## 🚀 Genel Bakış

Bu dokümantasyon, Klovo ERP frontend uygulamasının production ortamına deploy edilmesi için gerekli tüm adımları, konfigürasyonları ve best practice'leri içerir.

### 📋 Deployment Senaryoları

- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **Traditional Web Server**: Nginx, Apache
- **Container Deployment**: Docker, Kubernetes
- **Cloud Platforms**: AWS S3 + CloudFront, Azure Static Web Apps

---

## 🛠️ Build Konfigürasyonu

### **Vite Build Sistemi**

Proje Vite build sistemi kullanır. `vite.config.ts` dosyası:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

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
  // Production build optimizasyonları
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          charts: ['apexcharts', 'react-apexcharts'],
        },
      },
    },
  },
});
```

### **Build Scripts**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "build:analyze": "npm run build && npx vite-bundle-analyzer dist",
    "build:staging": "NODE_ENV=staging npm run build",
    "build:production": "NODE_ENV=production npm run build"
  }
}
```

---

## 🌍 Environment Variables

### **Environment Dosyaları**

#### **`.env` (Development)**
```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:8082/api
VITE_API_TIMEOUT=30000

# App Configuration
VITE_APP_NAME=Klovo ERP
VITE_APP_VERSION=1.0.0
VITE_APP_ENVIRONMENT=development

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true
VITE_ENABLE_MOCK_DATA=true

# Authentication
VITE_JWT_STORAGE_KEY=authToken
VITE_IDLE_TIMEOUT=900000
VITE_IDLE_WARNING_TIME=120000
```

#### **`.env.staging`**
```bash
# API Configuration
VITE_API_BASE_URL=https://staging-api.klovo.com/api
VITE_API_TIMEOUT=30000

# App Configuration
VITE_APP_NAME=Klovo ERP
VITE_APP_VERSION=1.0.0
VITE_APP_ENVIRONMENT=staging

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG=false
VITE_ENABLE_MOCK_DATA=false

# Authentication
VITE_JWT_STORAGE_KEY=authToken
VITE_IDLE_TIMEOUT=900000
VITE_IDLE_WARNING_TIME=120000
```

#### **`.env.production`**
```bash
# API Configuration
VITE_API_BASE_URL=https://api.klovo.com/api
VITE_API_TIMEOUT=30000

# App Configuration
VITE_APP_NAME=Klovo ERP
VITE_APP_VERSION=1.0.0
VITE_APP_ENVIRONMENT=production

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG=false
VITE_ENABLE_MOCK_DATA=false

# Authentication
VITE_JWT_STORAGE_KEY=authToken
VITE_IDLE_TIMEOUT=900000
VITE_IDLE_WARNING_TIME=120000
```

### **Environment Variable Kullanımı**

```typescript
// src/config/environment.ts
export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082/api',
  apiTimeout: Number(import.meta.env.VITE_API_TIMEOUT) || 30000,
  appName: import.meta.env.VITE_APP_NAME || 'Klovo ERP',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  environment: import.meta.env.VITE_APP_ENVIRONMENT || 'development',
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  enableDebug: import.meta.env.VITE_ENABLE_DEBUG === 'true',
  enableMockData: import.meta.env.VITE_ENABLE_MOCK_DATA === 'true',
  jwtStorageKey: import.meta.env.VITE_JWT_STORAGE_KEY || 'authToken',
  idleTimeout: Number(import.meta.env.VITE_IDLE_TIMEOUT) || 900000,
  idleWarningTime: Number(import.meta.env.VITE_IDLE_WARNING_TIME) || 120000,
};
```

---

## 📦 Production Build

### **Build Komutları**

```bash
# Temel production build
npm run build

# Staging build
npm run build:staging

# Production build
npm run build:production

# Build analizi
npm run build:analyze
```

---

## 🧭 SPA Route (React Router) Problemi – Canlıda “Whitelabel / 404” (Örn: `/retail/pos?mode=pos`)

Bu proje `BrowserRouter` kullandığı için (React Router “history mode”), **sayfayı direkt URL ile açınca** server’ın bu path’i **`index.html`’e yönlendirmesi gerekir**.

Eğer canlıda `http://.../retail/pos?mode=pos` gibi bir route açılınca:
- **Spring Boot Whitelabel Error Page**
- **404 Not Found**
alıyorsanız, sebep genelde şudur: server `/retail/pos` için statik dosya arar ve bulamayınca hata döner; React uygulaması hiç yüklenmez.

### ✅ Netlify (Static Hosting)
Bu repo `public/_redirects` dosyasını içerir:

- `/* /index.html 200`

Deploy’da otomatik olarak `dist/` içine kopyalanır.

### ✅ Vercel (Static Hosting)
Bu repo `vercel.json` içerir:

- Tüm route’ları `index.html`’e rewrite eder.

### ✅ Nginx (Traditional Server) – Önerilen Config

```nginx
server {
  listen 80;
  server_name your-domain.com;

  root /var/www/klovo-erp/dist;
  index index.html;

  location /api/ {
    proxy_pass http://localhost:8082;
  }

  # SPA fallback
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

### ✅ Spring Boot (Whitelabel Fix) – SPA Forward

Frontend build’i Spring Boot üzerinden servis ediyorsanız (ör. `src/main/resources/static` içinde `index.html`):
API path’leri hariç tüm route’ları `index.html`’e forward etmeniz gerekir.

Örnek controller:

```java
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class SpaForwardingController {

  // API dışındaki tüm path'leri index.html'e forward et
  @RequestMapping(value = {
      "/",
      "/signin", "/signup",
      "/cards/**",
      "/groups/**",
      "/settings/**",
      "/documents/**",
      "/reports/**",
      "/movements/**",
      "/retail/**"
  })
  public String forward() {
    return "forward:/index.html";
  }
}
```

> Not: Kendi backend’inizde API prefix’i `/api/**` ise onu forward etmeyin.

### **Build Optimizasyonları**

#### **1. Code Splitting**
```typescript
// Lazy loading ile sayfa yükleme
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

#### **2. Bundle Analysis**
```bash
# Bundle boyutunu analiz et
npm run build:analyze

# Manuel chunk kontrolü
npm run build -- --analyze
```

#### **3. Asset Optimization**
```typescript
// vite.config.ts - Asset optimization
export default defineConfig({
  build: {
    assetsInlineLimit: 4096, // 4kb altındaki asset'leri inline yap
    rollupOptions: {
      output: {
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },
  },
});
```

---

## 🐳 Docker Deployment

### **Dockerfile**

```dockerfile
# Multi-stage build
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build:production

# Production stage
FROM nginx:alpine AS production

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

### **Docker Compose**

```yaml
# docker-compose.yml
version: '3.8'

services:
  klovo-frontend:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "80:80"
    environment:
      - NODE_ENV=production
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:80"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Backend service (örnek)
  klovo-backend:
    image: klovo/backend:latest
    ports:
      - "8082:8082"
    environment:
      - SPRING_PROFILES_ACTIVE=production
    restart: unless-stopped
```

### **Nginx Konfigürasyonu**

```nginx
# nginx.conf
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/javascript
        application/xml+rss
        application/json;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        # Static assets caching
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # API proxy
        location /api/ {
            proxy_pass http://klovo-backend:8082/api/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # SPA routing
        location / {
            try_files $uri $uri/ /index.html;
        }

        # Health check
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
    }
}
```

---

## ☁️ Cloud Platform Deployments

### **1. Vercel Deployment**

#### **vercel.json**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "https://api.klovo.com/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "env": {
    "VITE_API_BASE_URL": "https://api.klovo.com/api",
    "VITE_APP_ENVIRONMENT": "production"
  }
}
```

#### **Deployment Komutları**
```bash
# Vercel CLI ile deploy
npm install -g vercel
vercel login
vercel --prod

# GitHub Actions ile otomatik deploy
# .github/workflows/deploy.yml
```

### **2. Netlify Deployment**

#### **netlify.toml**
```toml
[build]
  publish = "dist"
  command = "npm run build:production"

[build.environment]
  NODE_VERSION = "20"
  NPM_VERSION = "10"

[[redirects]]
  from = "/api/*"
  to = "https://api.klovo.com/api/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[headers]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"

[headers]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### **3. AWS S3 + CloudFront**

#### **AWS CLI Deployment Script**
```bash
#!/bin/bash
# deploy-aws.sh

# Build the application
npm run build:production

# Upload to S3
aws s3 sync dist/ s3://klovo-frontend-bucket --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id E1234567890ABC \
  --paths "/*"

echo "Deployment completed successfully!"
```

#### **CloudFront Konfigürasyonu**
```json
{
  "Origins": {
    "S3-klovo-frontend": {
      "DomainName": "klovo-frontend-bucket.s3.amazonaws.com",
      "OriginPath": "",
      "CustomOriginConfig": {
        "HTTPPort": 80,
        "HTTPSPort": 443,
        "OriginProtocolPolicy": "https-only"
      }
    }
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-klovo-frontend",
    "ViewerProtocolPolicy": "redirect-to-https",
    "Compress": true,
    "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
  }
}
```

---

## 🔄 CI/CD Pipeline

### **GitHub Actions**

#### **`.github/workflows/deploy.yml`**
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linting
        run: npm run lint
      
      - name: Run type checking
        run: npx tsc --noEmit
      
      - name: Build application
        run: npm run build
        env:
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}

  deploy-staging:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build for staging
        run: npm run build:staging
        env:
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL_STAGING }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'

  deploy-production:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build for production
        run: npm run build:production
        env:
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL_PROD }}
      
      - name: Deploy to AWS S3
        run: |
          aws s3 sync dist/ s3://${{ secrets.S3_BUCKET }} --delete
          aws cloudfront create-invalidation --distribution-id ${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }} --paths "/*"
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          AWS_DEFAULT_REGION: us-east-1
```

### **GitLab CI/CD**

#### **`.gitlab-ci.yml`**
```yaml
stages:
  - test
  - build
  - deploy

variables:
  NODE_VERSION: "20"

test:
  stage: test
  image: node:${NODE_VERSION}-alpine
  script:
    - npm ci
    - npm run lint
    - npx tsc --noEmit
  only:
    - merge_requests
    - main
    - develop

build:
  stage: build
  image: node:${NODE_VERSION}-alpine
  script:
    - npm ci
    - npm run build:production
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour
  only:
    - main
    - develop

deploy_staging:
  stage: deploy
  image: alpine:latest
  script:
    - apk add --no-cache aws-cli
    - aws s3 sync dist/ s3://$STAGING_S3_BUCKET --delete
    - aws cloudfront create-invalidation --distribution-id $STAGING_CLOUDFRONT_ID --paths "/*"
  environment:
    name: staging
    url: https://staging.klovo.com
  only:
    - develop

deploy_production:
  stage: deploy
  image: alpine:latest
  script:
    - apk add --no-cache aws-cli
    - aws s3 sync dist/ s3://$PROD_S3_BUCKET --delete
    - aws cloudfront create-invalidation --distribution-id $PROD_CLOUDFRONT_ID --paths "/*"
  environment:
    name: production
    url: https://klovo.com
  only:
    - main
  when: manual
```

---

## 🔒 Security Konfigürasyonu

### **Security Headers**

#### **Nginx Security Headers**
```nginx
# Security headers
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.klovo.com;" always;
```

#### **CSP (Content Security Policy)**
```typescript
// src/utils/security.ts
export const CSP_POLICY = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", "data:", "https:"],
  'font-src': ["'self'", "data:"],
  'connect-src': ["'self'", "https://api.klovo.com"],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
};
```

### **Environment Security**

```bash
# .env.production - Güvenli değerler
VITE_API_BASE_URL=https://api.klovo.com/api
VITE_APP_ENVIRONMENT=production
VITE_ENABLE_DEBUG=false
VITE_ENABLE_MOCK_DATA=false

# Hassas bilgileri environment variable olarak sakla
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
VITE_GOOGLE_ANALYTICS_ID=GA-XXXXXXXXX
```

---

## 📊 Monitoring ve Logging

### **Error Tracking**

#### **Sentry Konfigürasyonu**
```typescript
// src/utils/monitoring.ts
import * as Sentry from "@sentry/react";

if (import.meta.env.VITE_APP_ENVIRONMENT === 'production') {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.VITE_APP_ENVIRONMENT,
    tracesSampleRate: 0.1,
    beforeSend(event) {
      // Hassas bilgileri filtrele
      if (event.user) {
        delete event.user.email;
        delete event.user.ip_address;
      }
      return event;
    },
  });
}
```

### **Performance Monitoring**

#### **Web Vitals Tracking**
```typescript
// src/utils/analytics.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric: any) {
  if (import.meta.env.VITE_ENABLE_ANALYTICS === 'true') {
    // Google Analytics 4
    gtag('event', metric.name, {
      event_category: 'Web Vitals',
      value: Math.round(metric.value),
      event_label: metric.id,
      non_interaction: true,
    });
  }
}

// Web Vitals'ı izle
getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

---

## 🔧 Troubleshooting

### **Yaygın Deployment Sorunları**

#### **1. Build Hataları**
```bash
# Dependency sorunları
npm ci --legacy-peer-deps

# TypeScript hataları
npx tsc --noEmit

# Memory hatası
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

#### **2. Environment Variable Sorunları**
```bash
# Environment variable kontrolü
echo $VITE_API_BASE_URL

# Build sırasında environment variable'ları kontrol et
npm run build -- --mode production
```

#### **3. Routing Sorunları**
```nginx
# Nginx SPA routing
location / {
    try_files $uri $uri/ /index.html;
}

# Apache .htaccess
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

### **Performance Optimizasyonu**

#### **Bundle Size Optimization**
```bash
# Bundle analizi
npm run build:analyze

# Tree shaking kontrolü
npm run build -- --analyze

# Dead code elimination
npm run build -- --mode production
```

#### **Caching Strategy**
```nginx
# Static assets caching
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# HTML caching
location ~* \.html$ {
    expires 1h;
    add_header Cache-Control "public";
}


## 📋 Deployment Checklist

### **Pre-Deployment Checklist**

- [ ] **Environment Variables**: Tüm environment variable'lar doğru set edildi
- [ ] **API Endpoints**: Backend API endpoint'leri doğru konfigüre edildi
- [ ] **Build Success**: Production build başarıyla tamamlandı
- [ ] **Type Checking**: TypeScript hataları yok
- [ ] **Linting**: ESLint hataları yok
- [ ] **Security Headers**: Security header'ları konfigüre edildi
- [ ] **CSP Policy**: Content Security Policy ayarlandı
- [ ] **Error Tracking**: Sentry veya benzeri error tracking aktif
- [ ] **Analytics**: Google Analytics veya benzeri analytics aktif
- [ ] **Performance**: Web Vitals monitoring aktif

### **Post-Deployment Checklist**

- [ ] **Health Check**: Uygulama erişilebilir durumda
- [ ] **API Connection**: Backend API'ye bağlantı başarılı
- [ ] **Authentication**: Login/logout işlemleri çalışıyor
- [ ] **Routing**: SPA routing doğru çalışıyor
- [ ] **Static Assets**: CSS, JS, image dosyaları yükleniyor
- [ ] **Error Tracking**: Error tracking çalışıyor
- [ ] **Performance**: Sayfa yükleme süreleri kabul edilebilir
- [ ] **Mobile**: Mobil cihazlarda test edildi
- [ ] **Browser Compatibility**: Farklı tarayıcılarda test edildi

---

## 🚀 Quick Deployment Commands

### **Local Development**
```bash
# Development server
npm run dev

# Build ve preview
npm run build
npm run preview
```

### **Staging Deployment**
```bash
# Staging build
npm run build:staging

# Docker ile staging
docker build -t klovo-staging .
docker run -p 80:80 klovo-staging
```

### **Production Deployment**
```bash
# Production build
npm run build:production

# AWS S3 deployment
aws s3 sync dist/ s3://klovo-frontend-bucket --delete
aws cloudfront create-invalidation --distribution-id E1234567890ABC --paths "/*"

# Docker production
docker build -t klovo-production .
docker run -p 80:80 klovo-production
```

---

## 📞 Destek

Deployment ile ilgili sorularınız için:

- **Email**: deployment@klovo.com
- **Documentation**: https://docs.klovo.com/deployment
- **GitHub Issues**: https://github.com/klovo/frontend/issues

---

**Son Güncelleme**: {{ new Date().toLocaleDateString('tr-TR') }}

**Deployment Versiyonu**: v1.0.0




































































