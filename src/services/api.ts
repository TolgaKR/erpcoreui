const API_BASE_URL = 'http://localhost:8082/api';

// Token'ı localStorage'dan al
const getToken = () => {
  return localStorage.getItem('authToken');
};

// API istekleri için headers (companyId ve branchId dahil)
const getHeaders = () => {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // CompanyId ve BranchId'yi header'a ekle (güvenlik için)
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      if (user.companyId) {
        headers['X-Company-Id'] = user.companyId;
      }
      if (user.branchId) {
        headers['X-Branch-Id'] = user.branchId;
      }
    } catch (e) {
      console.warn('User parse error in getHeaders:', e);
    }
  }
  
  return headers;
};

import { JwtResponseDto } from '../types/auth';

// Global fetch helper: HTTP hatalarını düzgün handle eder
async function http<T>(input: RequestInfo | URL, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; status: number; message?: string }> {
  try {
    console.log('🌐 API Request:', {
      url: input,
      method: init?.method || 'GET',
      headers: init?.headers,
      body: init?.body
    });

    const res = await fetch(input, init);
    
    console.log('📡 API Response:', {
      url: input,
      status: res.status,
      statusText: res.statusText,
      headers: Object.fromEntries(res.headers.entries())
    });
    
    if (!res.ok) {
      let message = 'Request failed';
      
      try {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const err = (await res.json()) as { message?: string; error?: string };
          message = err?.message || err?.error || `HTTP ${res.status}: ${res.statusText}`;
          console.error('❌ Backend Error Response:', JSON.stringify(err, null, 2));
        } else {
          message = `HTTP ${res.status}: ${res.statusText}`;
        }
      } catch (parseError) {
        console.warn('⚠️ Response parse error:', parseError);
        message = `HTTP ${res.status}: ${res.statusText}`;
      }
      
      return { ok: false, status: res.status, message };
    }
    
    // Başarılı response
    let data: T;
    try {
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = (await res.json()) as T;
        console.log('✅ Success Response Data:', JSON.stringify(data, null, 2));
      } else {
        // JSON olmayan response (örn: DELETE işlemi)
        data = {} as T;
        console.log('✅ Non-JSON Success Response');
      }
    } catch (parseError) {
      console.warn('⚠️ Success response parse error:', parseError);
      data = {} as T;
    }
    
    return { ok: true, data };
    
  } catch (networkError) {
    console.error('🚫 Network Error:', {
      error: networkError,
      message: (networkError as Error)?.message,
      stack: (networkError as Error)?.stack,
      url: input,
      method: init?.method || 'GET'
    });
    
    // Network hatası türünü belirle
    let errorMessage = 'Bağlantı hatası';
    if (networkError instanceof TypeError) {
      if (networkError.message.includes('Failed to fetch')) {
        errorMessage = 'Sunucuya bağlanılamıyor. Backend çalışıyor mu?';
      } else if (networkError.message.includes('NetworkError')) {
        errorMessage = 'Ağ bağlantısı sorunu';
      } else {
        errorMessage = `Bağlantı hatası: ${networkError.message}`;
      }
    } else {
      errorMessage = `Bilinmeyen hata: ${(networkError as Error)?.message || 'Bağlantı kurulamadı'}`;
    }
    
    return { 
      ok: false, 
      status: 0, 
      message: errorMessage
    };
  }
}

// Login API
export const loginAPI = async (username: string, password: string): Promise<JwtResponseDto> => {
  const result = await http<JwtResponseDto>(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!result.ok) {
    throw new Error(result.message || 'Login failed');
  }
  return result.data;
};

// Logout API - Backend'de logout endpoint'i yoksa bu kısmı kaldırabilirsiniz
export const logoutAPI = async () => {
  const token = getToken();
  if (!token) return;
  // Opsiyonel: backend logout endpoint'iniz varsa burada çağırın
};

// Kullanıcı bilgilerini getir (token doğrulama için kullanılabilir)
export const getUserProfile = async () => {
  const result = await http<{ id?: number }>(`${API_BASE_URL}/auth/profile`, {
    headers: getHeaders(),
  });
  return result;
};

// Genel API istekleri için wrapper (401 yakalayıp, üst kata statü ile iletir)
export const apiRequest = async <T = unknown>(endpoint: string, options: RequestInit = {}) => {
  // Default headers
  const defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...getHeaders(),
  };

  // Merge headers
  const finalHeaders = {
    ...defaultHeaders,
    ...options.headers,
  };

  const fullUrl = `${API_BASE_URL}${endpoint}`;
  
  console.log('🔗 API Request Details:', {
    fullUrl,
    endpoint,
    method: options.method || 'GET',
    headers: finalHeaders,
    hasBody: !!options.body,
    bodyLength: options.body ? (options.body as string).length : 0
  });

  const result = await http<T>(fullUrl, {
    ...options,
    headers: finalHeaders,
  });
  
  return result;
};

// Header'ları destekleyen API istekleri için wrapper
export const apiRequestWithHeaders = async <T = unknown>(
  endpoint: string, 
  options: RequestInit = {},
  customHeaders: Record<string, string> = {}
) => {
  // Default headers
  const defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...getHeaders(),
  };

  // Merge headers: default + custom + options
  const finalHeaders = {
    ...defaultHeaders,
    ...customHeaders,
    ...options.headers,
  };

  const fullUrl = `${API_BASE_URL}${endpoint}`;
  
  console.log('🔗 API Request with Custom Headers:', {
    fullUrl,
    endpoint,
    method: options.method || 'GET',
    headers: finalHeaders,
    hasBody: !!options.body,
    bodyLength: options.body ? (options.body as string).length : 0
  });

  const result = await http<T>(fullUrl, {
    ...options,
    headers: finalHeaders,
  });
  
  return result;
}; 