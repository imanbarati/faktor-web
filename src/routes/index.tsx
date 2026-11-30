import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'داشبورد — فاکتور' }] }),
  component: Home,
})

function Home() {
  return (
    <section className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">نمای کلی</p>
          <h1>داشبورد</h1>
          <p className="sub">مدیریت فاکتورها، مشتریان و انبار در یک جا.</p>
        </div>
        <Link to="/invoices" className="btn primary">فاکتورها</Link>
      </div>
      <div className="cards">
        <div className="card"><p className="eyebrow">فاکتورها</p><h2 className="num">۰</h2><p className="sub">بارگذاری از پایگاه داده</p></div>
        <div className="card"><p className="eyebrow">مشتریان</p><h2 className="num">۰</h2><p className="sub">بارگذاری از پایگاه داده</p></div>
        <div className="card"><p className="eyebrow">کالاها</p><h2 className="num">۰</h2><p className="sub">بارگذاری از پایگاه داده</p></div>
      </div>
    </section>
  )
}
