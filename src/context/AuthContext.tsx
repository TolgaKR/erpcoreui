import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from 'react';
import type { User as AppUser } from '../types/auth';
import { jwtDecode } from 'jwt-decode';

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: AppUser | null;
  login: (token: string, userData: AppUser) => void;
  logout: () => void;
  loading: boolean;
  resetIdleTimer: () => void; // Idle timer'ı sıfırlamak için
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true); // Başlangıçta true olarak ayarla
  
  // Idle timeout için ref'ler
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const IDLE_TIMEOUT = 15 * 60 * 1000; // 15 dakika (milisaniye)
  const WARNING_TIME = 2 * 60 * 1000; // 2 dakika önceden uyar

  // Timer'ları temizle
  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const clearWarningTimer = useCallback(() => {
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearIdleTimer();
    clearWarningTimer();
  }, [clearIdleTimer, clearWarningTimer]);

  // Warning timer'ı başlat
  const startWarningTimer = useCallback(() => {
    clearWarningTimer();
    
    if (isAuthenticated) {
      warningTimerRef.current = setTimeout(() => {
        const remainingTime = Math.ceil((IDLE_TIMEOUT - WARNING_TIME) / 60000);
        console.log(`⚠️ Oturumunuz ${remainingTime} dakika sonra sona erecek!`);
        
        // Toast notification göster (eğer mevcut ise)
        if (window.showNotification) {
          window.showNotification('warning', `Oturumunuz ${remainingTime} dakika sonra sona erecek. Devam etmek için herhangi bir işlem yapın.`);
        }
      }, IDLE_TIMEOUT - WARNING_TIME);
    }
  }, [isAuthenticated, clearWarningTimer]);

  // Idle timer'ı başlat
  const startIdleTimer = useCallback(() => {
    clearIdleTimer();
    
    if (isAuthenticated) {
      idleTimerRef.current = setTimeout(() => {
        console.log('⏰ 15 dakika idle timeout - otomatik logout');
        logout();
        // Kullanıcıyı login sayfasına yönlendir
        window.location.href = '/login';
      }, IDLE_TIMEOUT);
    }
  }, [isAuthenticated, clearIdleTimer]);

  // Timer'ları sıfırla (kullanıcı aktivitesi olduğunda)
  const resetIdleTimer = useCallback(() => {
    if (isAuthenticated) {
      startIdleTimer();
      startWarningTimer();
    }
  }, [isAuthenticated, startIdleTimer, startWarningTimer]);

  // Uygulama başladığında localStorage'dan bilgileri oku
  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        // Token'ı decode et
        const decoded: Record<string, unknown> = jwtDecode(storedToken);
        const companyId = typeof decoded.companyId === 'string' ? decoded.companyId : '';
        const branchId = typeof decoded.branchId === 'string' ? decoded.branchId : '';
        
        // Stored user'ı parse et
        const parsedUser = JSON.parse(storedUser);
        
        // User'a token'dan gelen bilgileri ekle (userId'yi de ekleyelim)
        const userWithIds = { ...parsedUser, companyId, branchId, id: typeof decoded.userId === 'string' ? decoded.userId : parsedUser.id };
        
        setToken(storedToken);
        setUser(userWithIds);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Token decode hatası:', error);
        // Hatalı token varsa temizle
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
      }
    }
    
    setLoading(false);
  }, []);

  // Kullanıcı aktivitelerini dinle ve idle timer'ı sıfırla
  useEffect(() => {
    if (!isAuthenticated) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const resetTimer = () => {
      resetIdleTimer();
    };

    // Event listener'ları ekle
    events.forEach(event => {
      document.addEventListener(event, resetTimer, true);
    });

    // İlk timer'ları başlat
    startIdleTimer();
    startWarningTimer();

    // Cleanup
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, resetTimer, true);
      });
      clearAllTimers();
    };
  }, [isAuthenticated, resetIdleTimer, startIdleTimer, clearIdleTimer]);

  const login = (newToken: string, userData: AppUser) => {
    // Token'dan id'leri çek
    const decoded: Record<string, unknown> = jwtDecode(newToken);
    const companyId = typeof decoded.companyId === 'string' ? decoded.companyId : '';
    const branchId = typeof decoded.branchId === 'string' ? decoded.branchId : '';
    
    // userData'ya ekle (userId'yi de ekleyelim)
    const userWithIds = { ...userData, companyId, branchId, id: typeof decoded.userId === 'string' ? decoded.userId : userData.id };
    
    localStorage.setItem('authToken', newToken);
    localStorage.setItem('user', JSON.stringify(userWithIds));
    setToken(newToken);
    setUser(userWithIds);
    setIsAuthenticated(true);
    
    // Login sonrası idle timer'ı başlat
    startIdleTimer();
  };

  const logout = () => {
    // Tüm timer'ları temizle
    clearAllTimers();
    
    // Theme'i koru, diğer herşeyi temizle
    const theme = localStorage.getItem('theme');
    
    // Tüm localStorage'ı temizle
    localStorage.clear();
    
    // Theme'i geri yükle
    if (theme) {
      localStorage.setItem('theme', theme);
    }
    
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const value: AuthContextType = {
    isAuthenticated,
    token,
    user,
    login,
    logout,
    loading,
    resetIdleTimer,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};