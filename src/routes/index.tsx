import { createFileRoute, Link } from '@tanstack/react-router'
import { callApiPromise } from '@/runtimes/get-runtime'
import { faDigits, money } from '@/lib/persian'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'داشبورد — فاکتور' }] }),
  loader: () => callApiPromise((api) => api.extras.summary()),
  component: Home,
})

function Home() {
  const s = Route.useLoaderData() as { invoiceCount: number; totalSales: number; customerCount: number; productCount: number }
  return (
    <section className="page">
      <div className="page-head">
        <div><p className="eyebrow">نمای کلی</p><h1>داشبورد</h1><p className="sub">مدیریت فاکتورها، مشتریان و انبار در یک جا.</p></div>
        <Link to="/invoices/new" className="btn primary">فاکتور جدید</Link>
      </div>
      <div className="cards">
        <Link to="/invoices" className="card card-link"><p className="eyebrow">فاکتورها</p><h2 className="num">{faDigits(s.invoiceCount)}</h2><p className="sub">مشاهده تمام اسناد</p></Link>
        <Link to="/customers" className="card card-link"><p className="eyebrow">مشتریان</p><h2 className="num">{faDigits(s.customerCount)}</h2><p className="sub">تعاریف طرف حساب</p></Link>
        <Link to="/products" className="card card-link"><p className="eyebrow">کالاها</p><h2 className="num">{faDigits(s.productCount)}</h2><p className="sub">انبار و خدمات</p></Link>
        <div className="card"><p className="eyebrow">مجموع فروش</p><h2 className="num">{money(s.totalSales)}</h2><p className="sub">جمع اسناد ثبت شده</p></div>
      </div>
    </section>
  )
}
