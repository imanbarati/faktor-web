import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { evaluate, faDigits } from '@/lib/persian'

export const Route = createFileRoute('/calculator')({
  head: () => ({ meta: [{ title: 'ماشین حساب — فاکتور' }] }),
  component: Calculator,
})

function Calculator() {
  const [expr, setExpr] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const result = evaluate(expr)

  function calculate() {
    if (result === null) return
    setHistory([`${expr} = ${faDigits(result)}`, ...history].slice(0, 8))
    setExpr(String(result))
  }

  return (
    <section className="page">
      <div className="page-head"><div><p className="eyebrow">ابزار</p><h1>ماشین حساب</h1><p className="sub">محاسبه سریع مبالغ و درصدها</p></div></div>
      <div className="toolbar">
        <div className="field"><label>عبارت</label><input value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="مثلاً 12000*1.09" onKeyDown={(e) => { if (e.key === 'Enter') calculate() }} /></div>
        <button className="btn primary" onClick={calculate}>محاسبه</button>
      </div>
      {result !== null && <p className="notice">نتیجه: {faDigits(result)}</p>}
      <div className="table-wrap"><table><thead><tr><th>تاریخچه</th></tr></thead><tbody>
        {history.map((h, i) => <tr key={i}><td dir="ltr" style={{ textAlign: 'right' }}>{h}</td></tr>)}
      </tbody></table></div>
    </section>
  )
}
