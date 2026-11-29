import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { jogosInexistentes404 } from './server/utils/jogosInexistentes'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), jogosInexistentes404()],
})
