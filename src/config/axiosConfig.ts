import axios from 'axios';

// Axios instance oluştur
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8082',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Her istekte token, companyId ve branchId ekle
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('user');
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // CompanyId ve BranchId'yi header'a ekle (güvenlik için)
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.companyId && config.headers) {
          config.headers['X-Company-Id'] = user.companyId;
        }
        if (user.branchId && config.headers) {
          config.headers['X-Branch-Id'] = user.branchId;
        }
      } catch (e) {
        console.warn('User parse error:', e);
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









