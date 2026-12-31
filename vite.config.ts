import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/LocalAgent-UI/' : '/',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'vendor-motion',
              test: /node_modules[\\/](?:framer-motion|motion-dom|motion-utils)[\\/]/,
            },
            {
              name: 'vendor-katex',
              test: /node_modules[\\/]katex[\\/]/,
            },
            {
              name: 'vendor-hljs',
              test: /node_modules[\\/]highlight\.js[\\/]/,
            },
            {
              name: 'vendor-markdown',
              test: /node_modules[\\/](?:react-markdown|remark-|rehype-|micromark|mdast-|hast-|unist-|vfile)/,
            },
            {
              name: 'vendor-dexie',
              test: /node_modules[\\/]dexie[\\/]/,
            },
            {
              name: 'vendor-i18n',
              test: /node_modules[\\/](?:i18next|react-i18next)/,
            },
          ],
        },
      },
    },
  },
})
