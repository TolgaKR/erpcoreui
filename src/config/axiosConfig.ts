import axios from 'axios';

// Axios instance oluştur
// Dev: local backend -> http://localhost:8082/api
// Prod: vercel/nginx rewrite ile -> /api
const axiosInstance = axios.create({
  baseURL: import.meta.env.DEV ? 'http://localhost:8082/api' : '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Her istekte token ekle
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Backend bazı endpointlerde audit için userId header'ı bekliyor (örn: /api/v1/sales-offers)
    // user localStorage'da JSON olarak tutuluyor.
    const storedUser = localStorage.getItem('user');
    if (storedUser && config.headers) {
      try {
        const parsed = JSON.parse(storedUser) as { userId?: string; id?: string };
        const userId = parsed.userId || parsed.id;
        if (userId) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (config.headers as any).userId = userId;
        }
      } catch {
        // ignore parse errors
      }
    }
    console.log('🔵 Axios Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`,
      headers: config.headers
    });
    
    if (config.data && config.url?.includes('/warehouses')) {
      console.log('📦 Warehouse Request Data:', JSON.stringify(config.data, null, 2));
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - 401 hatalarını yakala
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ Axios Response:', {
      status: response.status,
      statusText: response.statusText,
      url: response.config.url,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('❌ Axios Error:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      data: error.response?.data
    });
    
    if (error.response?.status === 401) {
      // Token süresi dolmuş, kullanıcıyı login sayfasına yönlendir
      // Theme'i koru, diğer herşeyi temizle
      const theme = localStorage.getItem('theme');
      localStorage.clear();
      if (theme) {
        localStorage.setItem('theme', theme);
      }
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;







