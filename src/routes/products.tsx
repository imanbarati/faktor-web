import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { callApiPromise } from '@/runtimes/get-runtime'
import type { Product } from '@/api/contract'
import { faDigits, money } from '@/lib/persian'

export const Route = createFileRoute('/products')({
  head: () => ({ meta: [{ title: 'انبار — فاکتور' }] }),
  loader: () => callApiPromise((api) => api.products.list()),
  component: Products,
})

function Products() {
  const rows = Route.useLoaderData() as Product[]
  const router = useRouter()
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [unit, setUnit] = useState('عدد')
  const [busy, setBusy] = useState(false)

  async function add(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    await callApiPromise((api) => api.products.create({ payload: { name, unit, price: Number(price) || 0 } }))
    setName(''); setPrice(''); setBusy(false)
    router.invalidate()
  }
  async function remove(id: number) {
    await callApiPromise((api) => api.products.remove({ path: { id } }))
    router.invalidate()
  }

  return (
    <section className="page">
      <div className="page-head"><div><p className="eyebrow">تعاریف</p><h1>انبار و کالاها</h1><p className="sub">{faDigits(rows.length)} کالا/خدمت ثبت شده</p></div></div>
      <form className="toolbar" onSubmit={add}>
        <div className="field"><label>نام کالا</label><input value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="field"><label>قیمت واحد</label><input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" /></div>
        <div className="field"><label>واحد</label><select value={unit} onChange={(e) => setUnit(e.target.value)}><option>عدد</option><option>بسته</option><option>کیلوگرم</option><option>نسخه</option></select></div>
        <button className="btn primary" disabled={busy} type="submit">افزودن کالا</button>
      </form>
      <div className="table-wrap">
        <table><thead><tr><th>نام</th><th>واحد</th><th className="num">قیمت</th><th>گروه</th><th className="num">عملیات</th></tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p.id}><td>{p.name}</td><td>{p.unit}</td><td className="num">{money(p.price)}</td><td>{p.group ?? '—'}</td>
              <td className="num"><button className="btn danger" onClick={() => remove(p.id)}>حذف</button></td></tr>
          ))}</tbody>
        </table>
        {rows.length === 0 && <p className="empty">موردی برای نمایش وجود ندارد</p>}
      </div>
    </section>
  )
}
