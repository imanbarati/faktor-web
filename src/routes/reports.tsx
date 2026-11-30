import { createFileRoute } from '@tanstack/react-router'
import { callApiPromise } from '@/runtimes/get-runtime'
import { faDigits, money } from '@/lib/persian'

export const Route = createFileRoute('/reports')({
  head: () => ({ meta: [{ title: 'گزارشات — فاکتور' }] }),
  loader: () => callApiPromise((api) => api.extras.summary()),
  component: Reports,
})

function Reports() {
  const s = Route.useLoaderData() as { invoiceCount: number; totalSales: number; customerCount: number; productCount: number; bySubject: Array<{ subject: string; count: number; total: number }> }
  return (
    <section className="page">
      <div className="page-head"><div><p className="eyebrow">تحلیل</p><h1>گزارشات</h1><p className="sub">خلاصه وضعیت اسناد و موجودی</p></div></div>
      <div className="cards">
        <div className="card"><p className="eyebrow">تعداد فاکتور</p><h2 className="num">{faDigits(s.invoiceCount)}</h2></div>
        <div className="card"><p className="eyebrow">مجموع فروش</p><h2 className="num">{money(s.totalSales)}</h2></div>
        <div className="card"><p className="eyebrow">مشتریان</p><h2 className="num">{faDigits(s.customerCount)}</h2></div>
        <div className="card"><p className="eyebrow">کالاها</p><h2 className="num">{faDigits(s.productCount)}</h2></div>
      </div>
      <h2 style={{ marginTop: 'var(--s8)' }}>فروش بر اساس موضوع</h2>
      <div className="table-wrap"><table><thead><tr><th>موضوع</th><th className="num">تعداد</th><th className="num">مبلغ</th></tr></thead>
        <tbody>{s.bySubject.map((r) => <tr key={r.subject}><td>{r.subject}</td><td className="num">{faDigits(r.count)}</td><td className="num">{money(r.total)}</td></tr>)}</tbody>
      </table></div>
    </section>
  )
}
