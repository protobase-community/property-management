import { view } from '@protobase/schema'
import type { arrears } from './data'

export const arrearsView = view<typeof arrears>('arrears')
  .names({ singular: 'Arrears', plural: 'Arrears' })
  .help('Leases with rent outstanding: every charge minus its payments.')
  .fields((r) => ({
    lease_id: r.lease_id.label('Lease'),
    open_charges: r.open_charges.label('Open months').help('Charges not yet paid in full.'),
    balance: r.balance.label('Outstanding').decimals(2),
    currency: r.currency.help("The lease's currency."),
    oldest_due_on: r.oldest_due_on.label('Oldest due'),
    primary_tenant_id: r.primary_tenant_id.label('Primary tenant').help('Whom "Send reminder" mails.'),
    primary_tenant_email: r.primary_tenant_email.label('Primary tenant email'),
  }))
  .list((r) => ({ columns: [r.lease_id, r.balance, r.currency, r.open_charges, r.oldest_due_on], sort: [[r.oldest_due_on, 'asc']] }))
  .filters((r, w) => [w.range(r.balance, { histogram: true }), w.range(r.open_charges)])
  .actions((a) => [
    a.flow('remind', {
      label: 'Send reminder',
      icon: 'mail',
      steps: [
        { dialog: 'remind' },
        {
          go: 'mailto:{{primary_tenant_email}}?subject=Rent%20outstanding%20on%20lease%20{{lease_number}}&body={{balance}}%20{{currency}}%20is%20outstanding%2C%20the%20oldest%20since%20{{oldest_due_on}}.%0A%0A{{@form.note}}',
        },
      ],
    }),
  ])
