import { badRequest, defineFunction, readJson } from '@protobase/server'
import { reminderMail } from './mail'

/** The body "Send reminder" posts: the lease in arrears and the note its dialog asked for. */
const readBody = async (request: Request) => {
  const body = (await readJson(request)) as { lease_id?: unknown; note?: unknown }
  const leaseId = typeof body.lease_id === 'number' || typeof body.lease_id === 'string' ? String(body.lease_id) : ''
  if (!/^\d+$/.test(leaseId)) throw badRequest('invalid-body', 'lease_id must be a lease id')
  if (body.note !== undefined && typeof body.note !== 'string') throw badRequest('invalid-body', 'note must be text')
  return { leaseId, note: body.note }
}

// POST /api/functions/reminder-mail { lease_id, note? }: the mail to the lease's primary tenant about what is outstanding,
// as { email, subject, body }. It reads the arrears record as the caller, so it shows only what their access lets them read.
export default defineFunction({ capability: 'arrears.read' }, async (request, { records }) => {
  const { leaseId, note } = await readBody(request)
  const { record } = await records.get('arrears', leaseId)
  return Response.json(
    reminderMail({
      email: String(record.primary_tenant_email ?? ''),
      number: String(record.lease_number),
      balance: String(record.balance),
      currency: String(record.currency),
      oldest_due_on: String(record.oldest_due_on),
      note,
    }),
  )
})
