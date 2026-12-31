import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // @gcds-core/components-react is linked from ../.., which has its own copy of
  // react. Without this the production build bundles two Reacts and crashes.
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
})
