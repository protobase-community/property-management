import { createAdmin } from '@protobase/server'
import { configExports } from '@protobase/server/config-exports'
import { describe, expect, it } from 'vitest'
import reminderMail from '../functions/reminder-mail'
import * as config from './index'
import { roles } from './roles'

describe('real estate sidebar and user menu', () => {
  const { resources, views, pages, dialogs, userMenu } = configExports(config)

  it('has recent groups that fit their resources', async () => {
    const grouped = views.map((view) => view.toModel()).filter((view) => view.nav?.recent)
    expect(grouped.map((view) => view.resource).sort()).toEqual(['tickets', 'units'])
    // createAdmin refuses a group or a user menu entry that does not fit, before any request.
    expect(await createAdmin({ resources, views, pages, dialogs, userMenu, functions: { 'reminder-mail': reminderMail }, db: {} as never, authenticate: () => { throw new Error('No requests in this test') }, options: { roles } })).toBeDefined()
  })

  it('moves the account pages into the user menu', () => {
    expect(userMenu?.toUserMenuModel().items.map((item) => (item.kind === 'resource' ? item.resource : item.kind === 'page' ? item.page : item.label))).toEqual(['organizations', 'accounts', 'Documentation', 'Support'])
  })
})
