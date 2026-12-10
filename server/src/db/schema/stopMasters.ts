import { doublePrecision, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { nonBlank, validLatitude, validLongitude } from './constraints'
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
}, (table) => [
    nonBlank('stop_masters_name_non_blank', table.name),
    validLatitude('stop_masters_latitude_valid', table.latitude),
    validLongitude('stop_masters_longitude_valid', table.longitude),
])
