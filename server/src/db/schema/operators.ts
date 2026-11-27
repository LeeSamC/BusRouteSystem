import { index, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { nonBlank } from './constraints'
import { dataSources } from './dataSources'
import { operatorTypeEnum } from './enums'

export const operators = pgTable('operators', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 200 }).notNull(),
    type: operatorTypeEnum('type').notNull(),
    contactPerson: varchar('contact_person', { length: 200 }),
    telephone: varchar('telephone', { length: 40 }),
    email: varchar('email', { length: 254 }),
    website: text('website'),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
    notes: text('notes'),
}, (table) => [
    nonBlank('operators_name_non_blank', table.name),
    index('operators_source_idx').on(table.sourceId),
])
