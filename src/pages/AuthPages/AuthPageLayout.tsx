import React from "react";
import ThemeTogglerTwo from "../../components/common/ThemeTogglerTwo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              CoreUI Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Hesabınıza giriş yapın
            </p>
          </div>
          
          {children}
        </div>
      </div>
      
      {/* Theme Toggler */}
      <div className="fixed top-4 right-4">
        <ThemeTogglerTwo />
      </div>
    </div>
  );
}

// Animasyon için tailwind.config.js'e ekle:
// 'slide-in-right': {
//   '0%': { transform: 'translateX(100%)' },
//   '100%': { transform: 'translateX(0)' },
// },
