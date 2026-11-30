import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from '@effect/platform'
import { Schema } from 'effect'

const txt = Schema.NullOr(Schema.String)
const num = Schema.Number

export const Customer = Schema.Struct({
  id: num, CustCode: txt, CustName: Schema.String, CustPName: txt, CustBCode: txt,
  CustPCode: txt, CustTell: txt, CustMobile: txt, CustWeb: txt, CustAdr: txt,
  CustAdrOstan: txt, CustAdrMCity: txt, CustAdrCity: txt, CustSMCode: txt,
  CustSSCode: txt, CustEmail: txt, CustFax: txt, CustAcc: txt, CustBDate: txt,
  SocialAdr: txt, CustCompany: txt,
})
export type Customer = typeof Customer.Type

export const CustomerInput = Schema.Struct({
  CustCode: Schema.optional(Schema.String), CustName: Schema.String,
  CustPName: Schema.optional(Schema.String), CustMobile: Schema.optional(Schema.String),
  CustTell: Schema.optional(Schema.String), CustEmail: Schema.optional(Schema.String),
  CustAdr: Schema.optional(Schema.String), CustCompany: Schema.optional(Schema.String),
})

export const Product = Schema.Struct({
  id: num, code: txt, name: Schema.String, unit: Schema.String, price: num,
  barcode: txt, group: txt,
})
export type Product = typeof Product.Type

export const ProductInput = Schema.Struct({
  code: Schema.optional(Schema.String), name: Schema.String,
  unit: Schema.optional(Schema.String), price: Schema.optional(num),
  barcode: Schema.optional(Schema.String), group: Schema.optional(Schema.String),
})

export const Invoice = Schema.Struct({
  id: num, number: Schema.String, title: txt, subject: Schema.String, date: Schema.String,
  jalaliDate: Schema.String, issuerProfile: num, status: Schema.String, total: num, note: txt,
})
export type Invoice = typeof Invoice.Type

export const InvoiceInput = Schema.Struct({
  number: Schema.String, title: Schema.optional(Schema.String), subject: Schema.optional(Schema.String),
  status: Schema.optional(Schema.String), note: Schema.optional(Schema.String),
  lines: Schema.Array(Schema.Struct({
    productId: Schema.optional(num), description: Schema.String,
    quantity: Schema.optional(num), unit: Schema.optional(Schema.String),
    unitPrice: Schema.optional(num), discount: Schema.optional(num), taxRate: Schema.optional(num),
  })),
})

export const InvoiceLine = Schema.Struct({
  id: num, invoiceId: num, productId: Schema.NullOr(num), description: Schema.String,
  quantity: num, unit: Schema.String, unitPrice: num, discount: num, taxRate: num,
})
export type InvoiceLine = typeof InvoiceLine.Type

export const InvoiceWithLines = Schema.Struct({ invoice: Invoice, lines: Schema.Array(InvoiceLine) })

export const SmsTemplate = Schema.Struct({ id: num, name: Schema.String, data: Schema.String, enabled: num })
export type SmsTemplate = typeof SmsTemplate.Type
export const TaxSubmission = Schema.Struct({
  id: num, date: num, file: txt, data: txt, status: num, ins: num,
  status_msg: txt, last_request: num, taxid: txt,
})
export type TaxSubmission = typeof TaxSubmission.Type
export const Settings = Schema.Record({ key: Schema.String, value: Schema.String })

export const Summary = Schema.Struct({
  invoiceCount: num, totalSales: num, customerCount: num, productCount: num,
  bySubject: Schema.Array(Schema.Struct({ subject: Schema.String, count: num, total: num })),
})

export class NotFound extends Schema.TaggedError<NotFound>()('NotFound', {
  message: Schema.String,
}, HttpApiSchema.annotations({ status: 404 })) {}

class MetaGroup extends HttpApiGroup.make('meta')
  .add(HttpApiEndpoint.get('listSettings', '/settings').addSuccess(Settings))
  .add(HttpApiEndpoint.post('saveSettings', '/settings').setPayload(Settings).addSuccess(Settings)) {}

class CustomersGroup extends HttpApiGroup.make('customers')
  .add(HttpApiEndpoint.get('list', '/customers').addSuccess(Schema.Array(Customer)))
  .add(HttpApiEndpoint.post('create', '/customers').setPayload(CustomerInput).addSuccess(Customer))
  .add(HttpApiEndpoint.put('update', '/customers/:id').setPath(Schema.Struct({ id: Schema.NumberFromString })).setPayload(CustomerInput).addSuccess(Customer).addError(NotFound))
  .add(HttpApiEndpoint.del('remove', '/customers/:id').setPath(Schema.Struct({ id: Schema.NumberFromString })).addSuccess(Schema.Struct({ ok: Schema.Boolean }))) {}

class ProductsGroup extends HttpApiGroup.make('products')
  .add(HttpApiEndpoint.get('list', '/products').addSuccess(Schema.Array(Product)))
  .add(HttpApiEndpoint.post('create', '/products').setPayload(ProductInput).addSuccess(Product))
  .add(HttpApiEndpoint.del('remove', '/products/:id').setPath(Schema.Struct({ id: Schema.NumberFromString })).addSuccess(Schema.Struct({ ok: Schema.Boolean }))) {}

class InvoicesGroup extends HttpApiGroup.make('invoices')
  .add(HttpApiEndpoint.get('list', '/invoices').addSuccess(Schema.Array(Invoice)))
  .add(HttpApiEndpoint.get('get', '/invoices/:id').setPath(Schema.Struct({ id: Schema.NumberFromString })).addSuccess(InvoiceWithLines).addError(NotFound))
  .add(HttpApiEndpoint.post('create', '/invoices').setPayload(InvoiceInput).addSuccess(Invoice))
  .add(HttpApiEndpoint.put('update', '/invoices/:id').setPath(Schema.Struct({ id: Schema.NumberFromString })).setPayload(InvoiceInput).addSuccess(Invoice).addError(NotFound))
  .add(HttpApiEndpoint.del('remove', '/invoices/:id').setPath(Schema.Struct({ id: Schema.NumberFromString })).addSuccess(Schema.Struct({ ok: Schema.Boolean }))) {}

class ExtrasGroup extends HttpApiGroup.make('extras')
  .add(HttpApiEndpoint.get('smsTemplates', '/sms-templates').addSuccess(Schema.Array(SmsTemplate)))
  .add(HttpApiEndpoint.post('createSmsTemplate', '/sms-templates').setPayload(Schema.Struct({ name: Schema.String, data: Schema.String })).addSuccess(SmsTemplate))
  .add(HttpApiEndpoint.get('taxSubmissions', '/tax-submissions').addSuccess(Schema.Array(TaxSubmission)))
  .add(HttpApiEndpoint.get('summary', '/reports/summary').addSuccess(Summary)) {}

export class ApiContract extends HttpApi.make('faktor')
  .add(MetaGroup).add(CustomersGroup).add(ProductsGroup).add(InvoicesGroup).add(ExtrasGroup)
  .prefix('/api') {}
