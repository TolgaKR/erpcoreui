import React from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../context';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    // Loading durumunda spinner gösterilebilir
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
        <div className="ml-4 text-gray-700">Yükleniyor...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Kullanıcı giriş yapmamışsa signin sayfasına yönlendir
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute; 