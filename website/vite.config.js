import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative base works cleanly both on GitHub Pages (/optilink-850/) and localhost!
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing', 'postprocessing'],
          plotly: ['plotly.js-dist-min'],
          audio: ['tone'],
          flow: ['@xyflow/react']
        }
      }
    }
  }
});
