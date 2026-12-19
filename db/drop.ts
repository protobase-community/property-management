import { connect } from './connection'

const sql = connect({ max: 1 })

await sql.unsafe('drop schema if exists core, portfolio, leasing, billing, maintenance cascade')
// The record of applied migrations goes too, so `protobase migrate` applies every one again.
await sql.unsafe('drop schema if exists migrations cascade')
await sql.unsafe('drop table if exists public.schema_migrations, public.seed_info')
console.log('dropped all real estate schemas')

await sql.end()
