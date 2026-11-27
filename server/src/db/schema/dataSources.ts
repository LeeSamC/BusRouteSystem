import { pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { nonBlank } from './constraints'
import { permissionStatusEnum, reliabilityLevelEnum, sourceTypeEnum } from './enums'

export const dataSources = pgTable('data_sources', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 200 }).notNull(),
    type: sourceTypeEnum('type').notNull(),
    url: text('url'),
    dateAccessed: timestamp('date_accessed', { withTimezone: true }).notNull().defaultNow(),
    reliabilityLevel: reliabilityLevelEnum('reliability_level').notNull().default('unknown'),
    permissionStatus: permissionStatusEnum('permission_status').notNull().default('unknown'),
    license: text('license'),
    attribution: text('attribution'),
    notes: text('notes'),
}, (table) => [nonBlank('data_sources_name_non_blank', table.name)])
