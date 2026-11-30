import { getRequestUrl } from '@tanstack/react-start/server'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => {
        const origin = getRequestUrl().origin
        return new Response(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, {
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        })
      },
    },
  },
})
