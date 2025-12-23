import React, { useState, useEffect, ReactNode, useRef, useCallback } from 'react';
import type { User as AppUser } from '../types/auth';
import { jwtDecode } from 'jwt-decode';
import { AuthContext } from './authContextTypes';
import type { AuthContextType } from './authContextTypes';
import * as UserService from '../services/userService';

// Extend Window interface to include optional showNotification
declare global {
  interface Window {
    showNotification?: (type: string, message: string) => void;
  }
}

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

  // logout fonksiyonu, startIdleTimer'dan önce tanımlanmalı
  const logout = useCallback(() => {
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
    window.location.href = '/signin'; // Logout sonrası signin sayfasına yönlendir
  }, [clearAllTimers]);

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
  }, [isAuthenticated, clearWarningTimer, IDLE_TIMEOUT, WARNING_TIME]);

  // Idle timer'ı başlat
  const startIdleTimer = useCallback(() => {
    clearIdleTimer();
    
    if (isAuthenticated) {
      idleTimerRef.current = setTimeout(() => {
        console.log('⏰ 15 dakika idle timeout - otomatik logout');
        logout();
      }, IDLE_TIMEOUT);
    }
  }, [isAuthenticated, clearIdleTimer, logout, IDLE_TIMEOUT]);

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

        // Profil / yetkileri backend'den güncelle (authorizedMenuCodes + role)
        // Bu sayede admin yetki atadıktan sonra kullanıcı sayfayı yenileyince menüler güncellenir.
        (async () => {
          const meRes = await UserService.getMe();
          if (meRes.ok) {
            const me = meRes.data;
            const refreshedUser: AppUser = {
              ...(userWithIds as AppUser),
              id: me.userId,
              userId: me.userId,
              username: me.userUsername,
              userName: me.userName,
              userSurname: me.userSurname,
              userCode: me.userCode,
              userUsername: me.userUsername,
              isActive: me.isActive,
              companyId: me.companyId,
              branchId: me.branchId,
              userDepartmentId: me.userDepartmentId,
              role: me.userRole,
              authorizedMenuCodes: me.authorizedMenuCodes || [],
            };
            localStorage.setItem('user', JSON.stringify(refreshedUser));
            setUser(refreshedUser);
          } else if (meRes.status === 401) {
            // Token invalid -> temizle
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
            setIsAuthenticated(false);
          }
        })();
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
  }, [isAuthenticated, resetIdleTimer, startIdleTimer, clearAllTimers, startWarningTimer]);

  const login = useCallback((newToken: string, userData: AppUser) => {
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

    // Login sonrası profili backend'den çek (yetkiler/rol güncel olsun)
    (async () => {
      const meRes = await UserService.getMe();
      if (meRes.ok) {
        const me = meRes.data;
        const refreshedUser: AppUser = {
          ...(userWithIds as AppUser),
          id: me.userId,
          userId: me.userId,
          username: me.userUsername,
          userName: me.userName,
          userSurname: me.userSurname,
          userCode: me.userCode,
          userUsername: me.userUsername,
          isActive: me.isActive,
          companyId: me.companyId,
          branchId: me.branchId,
          userDepartmentId: me.userDepartmentId,
          role: me.userRole,
          authorizedMenuCodes: me.authorizedMenuCodes || [],
        };
        localStorage.setItem('user', JSON.stringify(refreshedUser));
        setUser(refreshedUser);
      }
    })();
  }, [startIdleTimer]);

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