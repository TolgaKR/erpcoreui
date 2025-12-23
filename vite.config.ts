import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Vite env'lerini hem config'te hem client'ta kullanıyoruz.
  // Not: loadEnv ile .env, .env.development, .env.production vb. okunur.
  const env = loadEnv(mode, process.cwd(), "");

  // Deploy subpath desteği:
  // - root için: VITE_BASE_PATH=/
  // - subpath için: VITE_BASE_PATH=/erp/
  const basePath = env.VITE_BASE_PATH || "/";

  // Dev proxy target (backend)
  // - default: http://localhost:8082
  // - override: VITE_BACKEND_URL
  const backendUrl = env.VITE_BACKEND_URL || "http://localhost:8082";

  return {
    base: basePath,
    plugins: [
      react(),
      svgr({
        svgrOptions: {
          icon: true,
          // This will transform your SVG to a React component
          exportType: "named",
          namedExport: "ReactComponent",
        },
      }),
    ],
    server: {
      port: 5173,
      proxy: {
        // Frontend her zaman /api kullanır. Dev'de bunu backend'e proxyle.
        "/api": {
          target: backendUrl,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
