import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        // Remove todos os consoles e debuggers no código final de produção
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
});