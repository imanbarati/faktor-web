import { getRequestUrl } from '@tanstack/react-start/server'
import { createFileRoute } from '@tanstack/react-router'

const paths = ['/', '/invoices', '/invoices/new', '/customers', '/products', '/reports', '/calculator', '/settings', '/backup']

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        const origin = getRequestUrl().origin
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`
        return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } })
      },
    },
  },
})
