import { doublePrecision, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { accessibilityEnum, islandEnum, stopTypeEnum, verificationStatusEnum } from './enums'

export const stopMasters = pgTable('stop_masters', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 200 }).notNull(),
    description: text('description'),
    community: varchar('community', { length: 150 }),
    municipality: varchar('municipality', { length: 150 }),
    address: text('address'),
    island: islandEnum('island').notNull(),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    type: stopTypeEnum('type').notNull().default('bus_stop'),
    accessibility: accessibilityEnum('accessibility').notNull().default('unknown'),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
    verificationStatus: verificationStatusEnum('verification_status').notNull().default('unverified'),
})
