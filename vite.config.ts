import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  build: {
    // Landing roxa na raiz (index.html, prévia aprovada em 16/12/2026)
    // e app intacto em /app (app.html = antigo index.html).
    rolldownOptions: {
      input: {
        main: 'index.html',
        app: 'app.html'
      },
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'catalog', test: /src[\\/]data[\\/]mockData/ }
          ]
        }
      }
    }
  },
  server: {
    port: 3000,
    host: true
  }
});
