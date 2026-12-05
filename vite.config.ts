
import { defineConfig } from 'vite'
import path from 'node:path'
import electron from 'vite-plugin-electron/simple'
import react from '@vitejs/plugin-react'

// Configuración de MW Tournament Manager V1
export default defineConfig({
  plugins: [
    react(),

    electron({
      main: {
        // Proceso principal de Electron
        entry: 'electron/main.ts',
      },

      preload: {
        // Comunicación entre Electron y React
        input: path.join(__dirname, 'electron/preload.ts'),
      },

      renderer:
        process.env.NODE_ENV === 'test'
          ? undefined
          : {},
    }),
  ],
})
