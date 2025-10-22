import { apiRequestWithHeaders } from './api';
import { 
  AuthLoginRequestDto, 
  AuthLoginResponseDto, 
  AuthRegisterRequestDto, 
  AuthRegisterResponseDto 
} from '../types/auth.ts';

const API_URL = '/auth';

// Kullanıcı kayıt işlemi. (POST /api/auth/register)
export const register = (request: AuthRegisterRequestDto) => {
  return apiRequestWithHeaders<AuthRegisterResponseDto>(`${API_URL}/register`, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Kullanıcı giriş işlemi. (POST /api/auth/login)
export const login = (request: AuthLoginRequestDto) => {
  return apiRequestWithHeaders<AuthLoginResponseDto>(`${API_URL}/login`, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Kullanıcı çıkış işlemi (token'ı temizle)
export const logout = () => {
  // Theme'i koru, diğer herşeyi temizle
  const theme = localStorage.getItem('theme');
  localStorage.clear();
  if (theme) {
    localStorage.setItem('theme', theme);
  }
  
  // Sayfayı yenile veya login sayfasına yönlendir
  window.location.href = '/login';
};

// Token'ı localStorage'dan al (AuthContext ile tutarlı olması için authToken anahtarı kullan)
export const getToken = (): string | null => {
  return localStorage.getItem('authToken');
};

// Token'ı localStorage'a kaydet (AuthContext ile tutarlı olması için authToken anahtarı kullan)
export const setToken = (token: string): void => {
  localStorage.setItem('authToken', token);
};

// Kullanıcı bilgilerini localStorage'dan al
export const getUser = (): any | null => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

// Kullanıcı bilgilerini localStorage'a kaydet
export const setUser = (user: any): void => {
  localStorage.setItem('user', JSON.stringify(user));
};

// Kullanıcının giriş yapıp yapmadığını kontrol et
export const isAuthenticated = (): boolean => {
  const token = getToken();
  return token !== null && token !== '';
};

// Token'ın geçerli olup olmadığını kontrol et (opsiyonel)
export const isTokenValid = (): boolean => {
  const token = getToken();
  if (!token) return false;
  
  try {
    // JWT token'ı decode et ve expire time'ı kontrol et
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp > currentTime;
  } catch (error) {
    return false;
  }
};
