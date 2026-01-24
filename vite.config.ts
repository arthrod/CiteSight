import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { readFileSync } from "fs";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      // Proxy LlamaParse API requests to bypass CORS in development
      '/api/llamaparse': {
        target: 'https://api.cloud.llamaindex.ai/api/v2/parse',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/llamaparse/, ''),
        secure: true,
      },
    },
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(
      JSON.parse(readFileSync('./package.json', 'utf-8')).version
    ),
  },
}));
