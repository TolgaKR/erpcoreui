import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Kullanıcı aktivitelerini dinler ve idle timeout'u yönetir
 * Bu hook'u herhangi bir component'te kullanabilirsiniz
 */
export const useIdleTimeout = () => {
  const { isAuthenticated, resetIdleTimer } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const handleActivity = () => {
      resetIdleTimer();
    };

    // Event listener'ları ekle
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    // Cleanup
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, [isAuthenticated, resetIdleTimer]);
};

















