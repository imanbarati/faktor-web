import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

const nav = [
  { to: '/', label: 'داشبورد' },
  { to: '/invoices', label: 'فاکتورها' },
  { to: '/customers', label: 'مشتریان' },
  { to: '/products', label: 'انبار' },
  { to: '/reports', label: 'گزارشات' },
  { to: '/calculator', label: 'ماشین حساب' },
  { to: '/backup', label: 'پشتیبان گیری' },
  { to: '/settings', label: 'تنظیمات' },
] as const

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">فاکتور<span className="brand-dot">.</span></Link>
        <nav className="nav" aria-label="ناوبری اصلی">
          {nav.map((item) => (
            <Link key={item.to} to={item.to} className="nav-link" activeOptions={{ exact: item.to === '/' }}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="main">{children}</main>
      <footer className="footer">فاکتور — نسخه وب · تاریخ جلالی · واحد پول ریال</footer>
    </div>
  )
}
