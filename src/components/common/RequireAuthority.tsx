import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context';

type RequireAuthorityProps = {
  authority: string;
  children: React.ReactNode;
  /**
   * If true, users without permission are redirected to "/" instead of seeing a message.
   */
  redirectToHome?: boolean;
};

const RequireAuthority: React.FC<RequireAuthorityProps> = ({
  authority,
  children,
  redirectToHome = false,
}) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return null;

  // Should already be protected by <ProtectedRoute />, but keep it safe for direct usage.
  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // Fallback: eski DB kayıtlarında role boş olabilir; default admin username ile de izin verelim
  const isAdmin = user?.role === 'ADMIN' || user?.username === 'admin' || user?.userUsername === 'admin';
  const authorized = user?.authorizedMenuCodes || [];
  const hasAuthority = isAdmin || authorized.includes(authority);

  if (!hasAuthority) {
    if (redirectToHome) return <Navigate to="/" replace />;

    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center max-w-md border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Yetkiniz yok</h3>
          <p className="text-sm text-gray-600">
            Bu sayfaya erişim için gerekli yetki: <span className="font-mono">{authority}</span>
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-md bg-slate-600 px-4 py-2 text-xs font-medium text-white hover:bg-slate-700"
            >
              Ana sayfaya dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default RequireAuthority;







