import React from "react";
import ThemeTogglerTwo from "../../components/common/ThemeTogglerTwo";

export default function AuthLayout({
  children,
  title = "Klovo ERP Sistemi",
  subtitle = "Hesabınıza giriş yapın",
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-theme-md p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-brand-500 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-theme-sm">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {subtitle}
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
