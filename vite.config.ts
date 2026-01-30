import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  base: '/floraSam/',

  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
