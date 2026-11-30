import { HttpApiBuilder } from '@effect/platform'
import { Effect, Layer } from 'effect'
import {
  ApiContract, NotFound,
  type Customer, type Invoice, type InvoiceLine, type Product, type SmsTemplate, type TaxSubmission,
} from './contract'
import { Db } from '@/services/db.server'
import { jalaliString } from '@/lib/persian'

type Row = Record<string, unknown>

const q = <A>(sql: string, params: readonly unknown[] = []): Effect.Effect<A[], never, Db> =>
  Effect.flatMap(Db, (db) => db.all(sql, params)).pipe(
    Effect.map((rows) => rows as unknown as A[]),
    Effect.orDie,
  )

const exec = (sql: string, params: readonly unknown[] = []): Effect.Effect<number, never, Db> =>
  Effect.flatMap(Db, (db) => db.run(sql, params)).pipe(Effect.orDie)

const ok = { ok: true } as const

const CUSTOMER_COLUMNS = [
  'CustCode', 'CustName', 'CustPName', 'CustBCode', 'CustPCode', 'CustTell',
  'CustMobile', 'CustWeb', 'CustAdr', 'CustAdrOstan', 'CustAdrMCity', 'CustAdrCity',
  'CustSMCode', 'CustSSCode', 'CustEmail', 'CustFax', 'CustAcc', 'CustBDate',
  'SocialAdr', 'CustCompany',
] as const

const MetaGroupLive = HttpApiBuilder.group(ApiContract, 'meta', (handlers) =>
  handlers
    .handle('listSettings', () =>
      q<{ key: string; value: string }>('SELECT key, value FROM settings').pipe(
        Effect.map((rows) => Object.fromEntries(rows.map((r) => [r.key, r.value]))),
      ))
    .handle('saveSettings', ({ payload }) =>
      Effect.forEach(Object.entries(payload), ([key, value]) =>
        exec('INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [key, value]),
      ).pipe(Effect.map(() => payload as Record<string, string>))),
)

const CustomersGroupLive = HttpApiBuilder.group(ApiContract, 'customers', (handlers) =>
  handlers
    .handle('list', () => q<Customer>('SELECT * FROM cust ORDER BY CustName COLLATE NOCASE'))
    .handle('create', ({ payload }) => {
      const values = CUSTOMER_COLUMNS.map((c) => (payload as Record<string, string | undefined>)[c] ?? null)
      return Effect.zipRight(
        exec(`INSERT INTO cust(${CUSTOMER_COLUMNS.join(',')}) VALUES(${CUSTOMER_COLUMNS.map(() => '?').join(',')})`, values),
        q<Customer>('SELECT * FROM cust WHERE id = last_insert_rowid()').pipe(Effect.map((r) => r[0]!)),
      )
    })
    .handle('update', ({ path, payload }) =>
      q<Customer>('SELECT * FROM cust WHERE id = ?', [path.id]).pipe(
        Effect.flatMap((rows) =>
          rows.length === 0
            ? Effect.fail(new NotFound({ message: 'مشتری یافت نشد' }))
            : Effect.zipRight(
                exec(`UPDATE cust SET ${CUSTOMER_COLUMNS.map((c) => `${c}=?`).join(',')} WHERE id=?`, [
                  ...CUSTOMER_COLUMNS.map((c) => (payload as Record<string, string | undefined>)[c] ?? null), path.id,
                ]),
                Effect.succeed(rows[0]!),
              )),
      ))
    .handle('remove', ({ path }) => Effect.as(exec('DELETE FROM cust WHERE id=?', [path.id]), ok)),
)

const ProductsGroupLive = HttpApiBuilder.group(ApiContract, 'products', (handlers) =>
  handlers
    .handle('list', () => q<Product>('SELECT * FROM products ORDER BY name COLLATE NOCASE'))
    .handle('create', ({ payload }) =>
      Effect.zipRight(
        exec('INSERT INTO products(code,name,unit,price,barcode,"group") VALUES(?,?,?,?,?,?)', [
          payload.code ?? null, payload.name, payload.unit ?? 'عدد', payload.price ?? 0,
          payload.barcode ?? null, payload.group ?? null,
        ]),
        q<Product>('SELECT * FROM products WHERE id = last_insert_rowid()').pipe(Effect.map((r) => r[0]!)),
      ))
    .handle('remove', ({ path }) => Effect.as(exec('DELETE FROM products WHERE id=?', [path.id]), ok)),
)

function lineTotal(line: { quantity?: number; unitPrice?: number; discount?: number }): number {
  const qty = line.quantity ?? 1
  const price = line.unitPrice ?? 0
  const discount = line.discount ?? 0
  return Math.round(qty * price * (1 - discount / 100) * 100) / 100
}

const InvoicesGroupLive = HttpApiBuilder.group(ApiContract, 'invoices', (handlers) =>
  handlers
    .handle('list', () => q<Invoice>('SELECT * FROM invoices ORDER BY date DESC'))
    .handle('get', ({ path }) =>
      q<Invoice>('SELECT * FROM invoices WHERE id=?', [path.id]).pipe(
        Effect.flatMap((rows) =>
          rows.length === 0
            ? Effect.fail(new NotFound({ message: 'فاکتور یافت نشد' }))
            : q<InvoiceLine>('SELECT * FROM invoice_lines WHERE invoiceId=? ORDER BY id', [path.id]).pipe(
                Effect.map((lines) => ({ invoice: rows[0]!, lines })),
              )),
      ))
    .handle('create', ({ payload }) => {
      const total = payload.lines.reduce((sum: number, line: { quantity?: number; unitPrice?: number; discount?: number }) => sum + lineTotal(line), 0)
      const now = new Date()
      return Effect.zipRight(
        exec('INSERT INTO invoices(number,title,subject,date,jalaliDate,issuerProfile,status,total,note) VALUES(?,?,?,?,?,?,?,?,?)', [
          payload.number, payload.title ?? '', payload.subject ?? 'فاکتور فروش', now.toISOString(),
          jalaliString(now), 1, payload.status ?? 'پیش نویس', total, payload.note ?? '',
        ]),
        q<Invoice>('SELECT * FROM invoices WHERE id = last_insert_rowid()').pipe(
          Effect.flatMap((rows) => {
            const invoice = rows[0]!
            return Effect.zipRight(
              exec('UPDATE settings SET value=? WHERE key=?', [String(Number(payload.number) + 1), 'nextNumber']),
              Effect.forEach(payload.lines, (line) =>
                exec('INSERT INTO invoice_lines(invoiceId,productId,description,quantity,unit,unitPrice,discount,taxRate) VALUES(?,?,?,?,?,?,?,?)', [
                  invoice.id, line.productId ?? null, line.description, line.quantity ?? 1,
                  line.unit ?? 'عدد', line.unitPrice ?? 0, line.discount ?? 0, line.taxRate ?? 0,
                ]),
              ).pipe(Effect.map(() => invoice)),
            )
          }),
        ),
      )
    })
    .handle('update', ({ path, payload }) => {
      const total = payload.lines.reduce((sum: number, line: { quantity?: number; unitPrice?: number; discount?: number }) => sum + lineTotal(line), 0)
      return Effect.gen(function* () {
        const existing = yield* q<Invoice>('SELECT * FROM invoices WHERE id=?', [path.id])
        if (existing.length === 0) {
          return yield* Effect.fail(new NotFound({ message: 'فاکتور یافت نشد' }))
        }
        yield* exec('UPDATE invoices SET number=?,title=?,subject=?,status=?,total=?,note=? WHERE id=?', [
          payload.number, payload.title ?? '', payload.subject ?? 'فاکتور فروش',
          payload.status ?? 'پیش نویس', total, payload.note ?? '', path.id,
        ])
        yield* exec('DELETE FROM invoice_lines WHERE invoiceId=?', [path.id])
        for (const line of payload.lines) {
          yield* exec('INSERT INTO invoice_lines(invoiceId,productId,description,quantity,unit,unitPrice,discount,taxRate) VALUES(?,?,?,?,?,?,?,?)', [
            path.id, line.productId ?? null, line.description, line.quantity ?? 1,
            line.unit ?? 'عدد', line.unitPrice ?? 0, line.discount ?? 0, line.taxRate ?? 0,
          ])
        }
        return existing[0]!
      })
    })
    .handle('remove', ({ path }) => Effect.as(exec('DELETE FROM invoice_lines WHERE invoiceId=?', [path.id]).pipe(
      Effect.zipRight(exec('DELETE FROM invoices WHERE id=?', [path.id])),
    ), ok)),
)

const ExtrasGroupLive = HttpApiBuilder.group(ApiContract, 'extras', (handlers) =>
  handlers
    .handle('smsTemplates', () => q<SmsTemplate>('SELECT * FROM sms_templates ORDER BY id'))
    .handle('createSmsTemplate', ({ payload }) =>
      Effect.zipRight(
        exec('INSERT INTO sms_templates(name,data,enabled) VALUES(?,?,1)', [payload.name, payload.data]),
        q<SmsTemplate>('SELECT * FROM sms_templates WHERE id=last_insert_rowid()').pipe(Effect.map((r) => r[0]!)),
      ))
    .handle('taxSubmissions', () => q<TaxSubmission>('SELECT * FROM tax_submissions ORDER BY date DESC'))
    .handle('summary', () => Effect.all([
      q<{ c: number }>('SELECT COUNT(*) AS c FROM invoices'),
      q<{ t: number }>('SELECT COALESCE(SUM(total),0) AS t FROM invoices'),
      q<{ c: number }>('SELECT COUNT(*) AS c FROM cust'),
      q<{ c: number }>('SELECT COUNT(*) AS c FROM products'),
      q<{ subject: string; c: number; t: number }>('SELECT subject, COUNT(*) AS c, SUM(total) AS t FROM invoices GROUP BY subject'),
    ]).pipe(Effect.map(([invoices, sales, customers, products, bySubject]) => ({
      invoiceCount: invoices[0]?.c ?? 0,
      totalSales: sales[0]?.t ?? 0,
      customerCount: customers[0]?.c ?? 0,
      productCount: products[0]?.c ?? 0,
      bySubject: bySubject.map((r) => ({ subject: r.subject, count: r.c, total: r.t })),
    })))),
)

export const ApiImplLive = HttpApiBuilder.api(ApiContract).pipe(
  Layer.provide(MetaGroupLive),
  Layer.provide(CustomersGroupLive),
  Layer.provide(ProductsGroupLive),
  Layer.provide(InvoicesGroupLive),
  Layer.provide(ExtrasGroupLive),
)
