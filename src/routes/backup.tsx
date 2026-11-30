import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { callApiPromise } from '@/runtimes/get-runtime'

export const Route = createFileRoute('/backup')({
  head: () => ({ meta: [{ title: 'پشتیبان گیری — فاکتور' }] }),
  component: Backup,
})

function Backup() {
  const router = useRouter()
  const [message, setMessage] = useState('')

  async function exportAll() {
    const [settings, customers, products, invoices, sms, tax] = await Promise.all([
      callApiPromise((api) => api.meta.listSettings()),
      callApiPromise((api) => api.customers.list()),
      callApiPromise((api) => api.products.list()),
      callApiPromise((api) => api.invoices.list()),
      callApiPromise((api) => api.extras.smsTemplates()),
      callApiPromise((api) => api.extras.taxSubmissions()),
    ])
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), settings, customers, products, invoices, sms, tax }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `faktor-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click()
    URL.revokeObjectURL(url)
    setMessage('فایل پشتیبان دانلود شد.')
  }

  async function importAll(file: File) {
    try {
      const data = JSON.parse(await file.text()) as {
        customers?: Array<{ CustName: string; CustMobile?: string; CustCompany?: string }>
        products?: Array<{ name: string; unit?: string; price?: number }>
      }
      for (const c of data.customers ?? []) {
        await callApiPromise((api) => api.customers.create({ payload: { CustName: c.CustName, CustMobile: c.CustMobile, CustCompany: c.CustCompany } }))
      }
      for (const p of data.products ?? []) {
        await callApiPromise((api) => api.products.create({ payload: { name: p.name, unit: p.unit, price: p.price } }))
      }
      router.invalidate()
      setMessage('وارد کردن تمام شد. فاکتورها برای جلوگیری از تکرار وارد نشدند.')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'فایل پشتیبان نامعتبر است')
    }
  }

  return (
    <section className="page">
      <div className="page-head"><div><p className="eyebrow">نگهداری</p><h1>پشتیبان گیری</h1><p className="sub">برون بری و ورود اطلاعات</p></div></div>
      {message && <p className="notice">{message}</p>}
      <div className="row-actions">
        <button className="btn primary" onClick={exportAll}>دانلود پشتیبان JSON</button>
        <label className="btn">انتخاب فایل پشتیبان
          <input type="file" accept="application/json" style={{ display: 'none' }} onChange={(e) => {
            const f = e.target.files?.[0]; if (f) void importAll(f)
          }} />
        </label>
      </div>
    </section>
  )
}
