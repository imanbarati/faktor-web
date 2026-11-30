import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { AppShell } from '@/components/app-shell'
import '@/styles.css'

const siteUrl = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/$/, '')

function canonical(pathname: string) {
  return siteUrl ? `${siteUrl}${pathname}` : undefined
}

export const Route = createRootRoute({
  head: () => {
    const pathname = typeof window === 'undefined' ? '/' : window.location.pathname
    const url = canonical(pathname)
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { title: 'فاکتور — صدور فاکتور و حسابداری' },
        { name: 'description', content: 'نرم افزار تحت وب صدور فاکتور، مدیریت مشتریان و انبار， با تاریخ جلالی و واحد پول ریال.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'فاکتور — صدور فاکتور و حسابداری' },
        { property: 'og:description', content: 'مدیریت فاکتورها، مشتریان، انبار و گزارش ها.' },
        ...(url ? [{ property: 'og:url', content: url }] : []),
        { name: 'twitter:card', content: 'summary' },
      ],
      links: [...(url ? [{ rel: 'canonical', href: url }] : [])],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'فاکتور',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            inLanguage: 'fa',
          }),
        },
      ],
    }
  },
  component: () => (
    <html lang="fa" dir="rtl">
      <head><HeadContent /></head>
      <body>
        <AppShell><Outlet /></AppShell>
        <Scripts />
      </body>
    </html>
  ),
})
