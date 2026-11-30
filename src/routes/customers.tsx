import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { callApiPromise } from '@/runtimes/get-runtime'
import type { Customer } from '@/api/contract'
import { faDigits } from '@/lib/persian'

export const Route = createFileRoute('/customers')({
  head: () => ({ meta: [{ title: 'مشتریان — فاکتور' }] }),
  loader: () => callApiPromise((api) => api.customers.list()),
  component: Customers,
})

function Customers() {
  const rows = Route.useLoaderData() as Customer[]
  const router = useRouter()
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [company, setCompany] = useState('')
  const [busy, setBusy] = useState(false)

  async function add(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    await callApiPromise((api) => api.customers.create({ payload: { CustName: name, CustMobile: mobile, CustCompany: company } }))
    setName(''); setMobile(''); setCompany(''); setBusy(false)
    router.invalidate()
  }

  async function remove(id: number) {
    await callApiPromise((api) => api.customers.remove({ path: { id } }))
    router.invalidate()
  }

  return (
    <section className="page">
      <div className="page-head">
        <div><p className="eyebrow">تعاریف</p><h1>مشتریان</h1><p className="sub">{faDigits(rows.length)} مشتری ثبت شده</p></div>
      </div>
      <form className="toolbar" onSubmit={add}>
        <div className="field"><label>نام مشتری</label><input value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="field"><label>موبایل</label><input value={mobile} onChange={(e) => setMobile(e.target.value)} /></div>
        <div className="field"><label>شرکت</label><input value={company} onChange={(e) => setCompany(e.target.value)} /></div>
        <button className="btn primary" disabled={busy} type="submit">افزودن مشتری</button>
      </form>
      <div className="table-wrap">
        <table><thead><tr><th>نام</th><th>شرکت</th><th>موبایل</th><th>کد</th><th className="num">عملیات</th></tr></thead>
          <tbody>{rows.map((c) => (
            <tr key={c.id}>
              <td>{c.CustName}</td><td>{c.CustCompany ?? '—'}</td><td>{c.CustMobile ? faDigits(c.CustMobile) : '—'}</td>
              <td>{c.CustCode ? faDigits(c.CustCode) : '—'}</td>
              <td className="num"><button className="btn danger" onClick={() => remove(c.id)}>حذف</button></td>
            </tr>
          ))}</tbody>
        </table>
        {rows.length === 0 && <p className="empty">موردی برای نمایش وجود ندارد</p>}
      </div>
    </section>
  )
}
