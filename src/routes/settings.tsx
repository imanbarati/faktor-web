import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { callApiPromise } from '@/runtimes/get-runtime'

export const Route = createFileRoute('/settings')({
  head: () => ({ meta: [{ title: 'تنظیمات — فاکتور' }] }),
  loader: () => callApiPromise((api) => api.meta.listSettings()),
  component: Settings,
})

function Settings() {
  const initial = Route.useLoaderData()
  const router = useRouter()
  const [form, setForm] = useState<Record<string, string>>({ ...initial })
  const [saved, setSaved] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    await callApiPromise((api) => api.meta.saveSettings({ payload: form }))
    setSaved(true)
    router.invalidate()
  }

  const fields = [
    ['currency', 'واحد پول', 'RIAL'],
    ['dateMode', 'تقویم', 'JALALI'],
    ['locale', 'زبان', 'FA'],
    ['decimalPlaces', 'تعداد اعشار', '2'],
    ['defaultSubject', 'موضوع پیش فرض', 'فاکتور فروش'],
    ['defaultUnit', 'واحد پیش فرض', 'عدد'],
    ['issuerName', 'نام صادرکننده', ''],
    ['issuerBCode', 'کد اقتصادی', ''],
    ['issuerPCode', 'کد ثبت نام', ''],
    ['nextNumber', 'شماره فاکتور بعدی', '1001'],
  ]

  return (
    <section className="page">
      <div className="page-head"><div><p className="eyebrow">سامانه</p><h1>تنظیمات</h1><p className="sub">مقادیر پیش فرض صدور اسناد</p></div></div>
      {saved && <p className="notice">تنظیمات ذخیره شد.</p>}
      <form onSubmit={submit}>
        <div className="cards">
          {fields.map(([key, label, fallback]) => (
            <div className="field" key={key} style={{ padding: 'var(--s4)', background: 'var(--surface)', borderRadius: 12 }}>
              <label>{label}</label>
              <input value={form[key] ?? fallback} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
        </div>
        <button className="btn primary" style={{ marginTop: 'var(--s6)' }} type="submit">ذخیره تنظیمات</button>
      </form>
    </section>
  )
}
