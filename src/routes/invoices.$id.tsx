import { createFileRoute } from '@tanstack/react-router'
import { callApiPromise } from '@/runtimes/get-runtime'
import { InvoiceEditor } from '@/components/invoice-editor'

export const Route = createFileRoute('/invoices/$id')({
  head: () => ({ meta: [{ title: 'ویرایش فاکتور — فاکتور' }] }),
  loader: ({ params }) => callApiPromise((api) => api.invoices.get({ path: { id: Number(params.id) } })),
  component: () => <InvoiceEditor data={Route.useLoaderData()} />,
})
