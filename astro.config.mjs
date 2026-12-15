import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://linkletter.dev',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'never' },
  redirects: {
    '/cv': '/resume',
    '/repositories': '/projects',
  },
})
