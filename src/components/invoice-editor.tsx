import { Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { callApiPromise } from '@/runtimes/get-runtime'
import type { Invoice, InvoiceLine } from '@/api/contract'
import { evaluate, faDigits, money, toJalali } from '@/lib/persian'

type Line = { description: string; quantity: number; unitPrice: number; discount: number }

export function InvoiceEditor({ data, nextNumber }: { data?: { invoice: Invoice; lines: InvoiceLine[] }; nextNumber?: string }) {
  const router = useRouter()
  const invoice = data?.invoice
  const [number, setNumber] = useState(invoice?.number ?? nextNumber ?? '1001')
  const [title, setTitle] = useState(invoice?.title ?? '')
  const [subject, setSubject] = useState(invoice?.subject ?? 'فاکتور فروش')
  const [status, setStatus] = useState(invoice?.status ?? 'پیش نویس')
  const [note, setNote] = useState(invoice?.note ?? '')
  const [lines, setLines] = useState<Line[]>(
    data?.lines.map((l) => ({ description: l.description, quantity: l.quantity, unitPrice: l.unitPrice, discount: l.discount }))
    ?? [{ description: '', quantity: 1, unitPrice: 0, discount: 0 }],
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const total = lines.reduce((sum, l) => sum + l.quantity * l.unitPrice * (1 - l.discount / 100), 0)
  const jalali = toJalali(new Date())

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  }

  async function save() {
    if (!number.trim() || lines.every((l) => !l.description.trim())) {
      setError('شماره فاکتور و حداقل یک ردیف الزامی است.')
      return
    }
    setBusy(true); setError('')
    const payload = {
      number, title, subject, status, note,
      lines: lines.filter((l) => l.description.trim()).map((l) => ({
        description: l.description, quantity: l.quantity, unitPrice: l.unitPrice,
        discount: l.discount, unit: 'عدد',
      })),
    }
    try {
      if (invoice) {
        await callApiPromise((api) => api.invoices.update({ path: { id: invoice.id }, payload }))
      } else {
        await callApiPromise((api) => api.invoices.create({ payload }))
      }
      router.invalidate()
      await router.navigate({ to: '/invoices' })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطا در ذخیره فاکتور')
      setBusy(false)
    }
  }

  return (
    <section className="page">
      <div className="page-head">
        <div><p className="eyebrow">اسناد</p><h1>{invoice ? `ویرایش فاکتور ${faDigits(invoice.number)}` : 'فاکتور جدید'}</h1>
          <p className="sub">تاریخ امروز: {faDigits(`${jalali.year}/${jalali.month}/${jalali.day}`)}</p></div>
        <div className="row-actions">
          <Link to="/invoices" className="btn">بازگشت</Link>
          <button className="btn primary" onClick={save} disabled={busy}>{busy ? 'در حال ذخیره…' : 'ذخیره فاکتور'}</button>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="toolbar">
        <div className="field"><label>شماره فاکتور</label><input value={number} onChange={(e) => setNumber(e.target.value)} /></div>
        <div className="field"><label>عنوان</label><input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="field"><label>موضوع</label><select value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option>فاکتور فروش</option><option>پیش فاکتور</option><option>فاکتور خرید</option><option>رسید پرداخت</option>
        </select></div>
        <div className="field"><label>وضعیت</label><select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>پیش نویس</option><option>ارسال شده</option><option>پرداخت شده</option>
        </select></div>
      </div>
      <div className="table-wrap">
        <table><thead><tr><th>شرح</th><th className="num">تعداد</th><th className="num">قیمت واحد</th><th className="num">تخفیف ٪</th><th className="num">مبلغ ردیف</th><th className="num">—</th></tr></thead>
          <tbody>{lines.map((line, i) => {
            const parsedQty = evaluate(String(line.quantity))
            return (
              <tr key={i}>
                <td><input value={line.description} placeholder="نام کالا یا خدمت" onChange={(e) => updateLine(i, { description: e.target.value })} /></td>
                <td className="num"><input inputMode="decimal" value={line.quantity} onChange={(e) => {
                  const v = evaluate(e.target.value)
                  updateLine(i, { quantity: v ?? (Number(e.target.value) || 0) })
                }} title={parsedQty !== null ? `= ${faDigits(parsedQty)}` : undefined} /></td>
                <td className="num"><input inputMode="decimal" value={line.unitPrice} onChange={(e) => updateLine(i, { unitPrice: Number(e.target.value) || 0 })} /></td>
                <td className="num"><input inputMode="decimal" value={line.discount} onChange={(e) => updateLine(i, { discount: Number(e.target.value) || 0 })} /></td>
                <td className="num">{money(line.quantity * line.unitPrice * (1 - line.discount / 100))}</td>
                <td className="num"><button className="btn danger" onClick={() => setLines((prev) => prev.filter((_, j) => j !== i))}>حذف</button></td>
              </tr>
            )
          })}</tbody>
        </table>
      </div>
      <button className="btn" style={{ marginTop: 'var(--s4)' }} onClick={() => setLines((prev) => [...prev, { description: '', quantity: 1, unitPrice: 0, discount: 0 }])}>
        افزودن ردیف
      </button>
      <div className="total-bar"><strong>جمع کل: {money(total)}</strong></div>
      <div className="field" style={{ marginTop: 'var(--s4)' }}><label>توضیحات</label><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></div>
      <p className="notice" style={{ marginTop: 'var(--s4)' }}>از عبارت‌هایی مانند <code>2+2</code> یا <code>1000*1.09</code> در فیلد تعداد می‌توانید برای محاسبه آنی استفاده کنید.</p>
    </section>
  )
}
