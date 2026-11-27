import { pgTable, text, uuid } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { terminalTypeEnum } from './enums'
import { operators } from './operators'
import { stopMasters } from './stopMasters'

export const terminals = pgTable('terminals', {
    id: uuid('id').defaultRandom().primaryKey(),
    stopId: uuid('stop_id').notNull().unique().references(() => stopMasters.id, { onDelete: 'cascade' }),
    operatorId: uuid('operator_id').references(() => operators.id, { onDelete: 'set null' }),
    terminalType: terminalTypeEnum('terminal_type').notNull().default('bus_terminal'),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
    notes: text('notes'),
})
