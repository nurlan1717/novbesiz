import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Hər şey bir index.html faylına yığılır: iki kliklə də açılır, istənilən hostinqə də qoyulur.
export default defineConfig({ plugins: [react(), viteSingleFile()] })
