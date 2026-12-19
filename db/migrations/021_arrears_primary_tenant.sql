-- Arrears name the lease's primary tenant, whom a reminder is mailed to; a lease without one has none. The partial
-- unique index on lease_tenants (lease_id) where role = 'primary' serves the join.
create or replace view billing.arrears as
select
  c.lease_id,
  c.organization_id,
  count(*)::integer as open_charges,
  sum(c.outstanding) as balance,
  min(c.due_on) as oldest_due_on,
  c.currency,
  p.tenant_id as primary_tenant_id
from billing.rent_charges c
left join leasing.lease_tenants p on p.lease_id = c.lease_id and p.role = 'primary'
where c.paid_amount < c.amount
group by c.lease_id, c.organization_id, c.currency, p.tenant_id;
