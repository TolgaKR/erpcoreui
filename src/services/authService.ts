import { apiRequestWithHeaders } from './api';
import { 
  AuthLoginRequestDto, 
  AuthLoginResponseDto, 
  AuthRegisterRequestDto, 
  AuthRegisterResponseDto
} from '../types/auth.ts';

const API_URL = '/v1/auth';

// Kullanıcı kayıt işlemi. (POST /api/auth/register)
export const register = (request: AuthRegisterRequestDto) => {
  return apiRequestWithHeaders<AuthRegisterResponseDto>(`${API_URL}/register`, {
    method: 'POST',
    body: JSON.stringify(request),
  });
};

// Kullanıcı giriş işlemi. (POST /api/auth/login)
export const login = async (request: AuthLoginRequestDto): Promise<AuthLoginResponseDto> => {
  const response = await apiRequestWithHeaders<AuthLoginResponseDto>(`${API_URL}/login`, {
    method: 'POST',
    body: JSON.stringify(request),
  });

  if (response.ok && response.data) {
    const loginData = response.data;
    setToken(loginData.token);
    // AuthContext zaten localStorage'dan okuyup user'ı oluşturuyor,
    // burada sadece temel bilgileri saklıyoruz; authorizedMenuCodes'u da ekleyelim.
    setUser({
      id: loginData.userId,
      username: loginData.username,
      companyId: loginData.companyId,
      branchId: loginData.branchId,
      authorizedMenuCodes: loginData.authorizedMenuCodes,
    } as any);
    return loginData;
  }
  
  throw new Error(response.ok ? 'Login failed' : (response.message || 'Login failed'));
};

// Kullanıcı çıkış işlemi (token'ı temizle)
export const logout = () => {
  // Token'ı localStorage'dan temizle
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  
  // Sayfayı yenile veya login sayfasına yönlendir
  window.location.href = '/login';
};

// Token'ı localStorage'dan al
export const getToken = (): string | null => {
  return localStorage.getItem('token');
};

// Token'ı localStorage'a kaydet
export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

// Kullanıcı bilgilerini localStorage'dan al
export const getUser = (): { id: string; username: string; companyId: string; branchId: string; authorizedMenuCodes?: string[]; role?: 'ADMIN' | 'USER'; } | null => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

// Kullanıcı bilgilerini localStorage'a kaydet
export const setUser = (user: { id: string; username: string; companyId: string; branchId: string; authorizedMenuCodes?: string[]; role?: 'ADMIN' | 'USER'; }): void => {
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
