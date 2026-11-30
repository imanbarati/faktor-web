import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { callApiPromise } from '@/runtimes/get-runtime'
import type { Invoice } from '@/api/contract'
import { faDigits, money } from '@/lib/persian'

export const Route = createFileRoute('/invoices')({
  head: () => ({ meta: [{ title: 'فاکتورها — فاکتور' }] }),
  loader: () => callApiPromise((api) => api.invoices.list()),
  component: Invoices,
})

function Invoices() {
  const rows = Route.useLoaderData() as Invoice[]
  const router = useRouter()
  const total = rows.reduce((s, i) => s + i.total, 0)

  async function remove(id: number) {
    await callApiPromise((api) => api.invoices.remove({ path: { id } }))
    router.invalidate()
  }

  return (
    <section className="page">
      <div className="page-head">
        <div><p className="eyebrow">اسناد</p><h1>فاکتورها</h1><p className="sub">{faDigits(rows.length)} سند · مجموع {money(total)}</p></div>
        <Link to="/invoices/new" className="btn primary">فاکتور جدید</Link>
      </div>
      <div className="table-wrap">
        <table><thead><tr><th>شماره</th><th>عنوان</th><th>موضوع</th><th>تاریخ جلالی</th><th className="num">مبلغ</th><th>وضعیت</th><th className="num">عملیات</th></tr></thead>
          <tbody>{rows.map((inv) => (
            <tr key={inv.id}>
              <td>{faDigits(inv.number)}</td>
              <td><Link to="/invoices/$id" params={{ id: String(inv.id) }} className="row-link">{inv.title ?? 'بدون عنوان'}</Link></td>
              <td>{inv.subject}</td><td>{faDigits(inv.jalaliDate)}</td>
              <td className="num">{money(inv.total)}</td>
              <td><span className={`pill ${inv.status === 'پرداخت شده' ? 'done' : ''}`}>{inv.status}</span></td>
              <td className="num"><div className="row-actions">
                <Link to="/invoices/$id" params={{ id: String(inv.id) }} className="btn">ویرایش</Link>
                <button className="btn danger" onClick={() => remove(inv.id)}>حذف</button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
        {rows.length === 0 && <p className="empty">موردی برای نمایش وجود ندارد</p>}
      </div>
    </section>
  )
}
