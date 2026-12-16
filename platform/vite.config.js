import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/ai-passport/',
  plugins: [react()],
  server: {
    fs: {
      allow: ['..'],
    },
  },
});
