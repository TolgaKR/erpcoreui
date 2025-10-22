import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Idle timeout'tan önce kullanıcıyı uyarır
 * @param warningTime - Uyarı verme süresi (milisaniye) - varsayılan 2 dakika
 */
export const useIdleWarning = (warningTime: number = 2 * 60 * 1000) => {
  const { isAuthenticated, resetIdleTimer } = useAuth();
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const IDLE_TIMEOUT = 15 * 60 * 1000; // 15 dakika

  const showWarning = useCallback(() => {
    const remainingTime = Math.ceil((IDLE_TIMEOUT - warningTime) / 60000); // dakika cinsinden
    
    // Toast notification göster (eğer toast sistemi varsa)
    if (window.showNotification) {
      window.showNotification('warning', `Oturumunuz ${remainingTime} dakika sonra sona erecek. Devam etmek için herhangi bir işlem yapın.`);
    } else {
      // Fallback: alert
      alert(`Oturumunuz ${remainingTime} dakika sonra sona erecek. Devam etmek için herhangi bir işlem yapın.`);
    }
  }, [warningTime]);

  const clearWarningTimer = useCallback(() => {
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
  }, []);

  const startWarningTimer = useCallback(() => {
    clearWarningTimer();
    
    if (isAuthenticated) {
      warningTimerRef.current = setTimeout(() => {
        showWarning();
      }, IDLE_TIMEOUT - warningTime);
    }
  }, [isAuthenticated, warningTime, showWarning, clearWarningTimer]);

  const resetWarningTimer = useCallback(() => {
    if (isAuthenticated) {
      startWarningTimer();
    }
  }, [isAuthenticated, startWarningTimer]);

  useEffect(() => {
    if (!isAuthenticated) {
      clearWarningTimer();
      return;
    }

    // İlk warning timer'ı başlat
    startWarningTimer();

    // Cleanup
    return () => {
      clearWarningTimer();
    };
  }, [isAuthenticated, startWarningTimer, clearWarningTimer]);

  return {
    resetWarningTimer,
    clearWarningTimer
  };
};

















