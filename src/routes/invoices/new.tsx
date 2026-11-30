import { createFileRoute } from '@tanstack/react-router'
import { callApiPromise } from '@/runtimes/get-runtime'
import { InvoiceEditor } from '@/components/invoice-editor'

export const Route = createFileRoute('/invoices/new')({
  head: () => ({ meta: [{ title: 'فاکتور جدید — فاکتور' }] }),
  loader: () => callApiPromise((api) => api.meta.listSettings()),
  component: () => <InvoiceEditor nextNumber={Route.useLoaderData().nextNumber ?? '1001'} />,
})
