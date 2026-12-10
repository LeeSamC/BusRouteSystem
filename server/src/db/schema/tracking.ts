import {sql} from 'drizzle-orm'
import {boolean, check, doublePrecision, index, pgTable, timestamp, uuid, varchar} from 'drizzle-orm/pg-core'
import { routes } from './routes'
import { nonBlank, validLatitude, validLongitude } from './constraints'

export const vehicles = pgTable('vehicles', {
    id: uuid('id').defaultRandom().primaryKey(),
    label: varchar('label', {length: 80}).notNull(),
    routeId: uuid('route_id').notNull().references(() => routes.id, {onDelete: 'restrict'}),
    telemetryKeyHash: varchar('telemetry_key_hash', {length: 64}).notNull(),
    isActive: boolean('is_active').notNull().default(true)
}, (table) => [
    nonBlank('vehicles_label_non_blank', table.label),
    check('vehicles_telemetry_key_hash_hex', sql`${table.telemetryKeyHash} ~ '^[0-9A-Fa-f]{64}$'`),
    index('vehicles_route_idx').on(table.routeId),
])

export const vehicleLocations = pgTable('vehicle_locations', {
    vehicleId: uuid('vehicle_id').primaryKey().references(() => vehicles.id, {onDelete: 'cascade'}),
    routeId: uuid('route_id').notNull().references(() => routes.id, {onDelete: 'restrict'}),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    heading: doublePrecision('heading'),
    speedMetersPerSecond: doublePrecision('speed_meters_per_second'),
    recordedAt: timestamp('recorded_at', {withTimezone: true}).notNull(),
    receivedAt: timestamp('received_at', {withTimezone: true}).notNull().defaultNow()

}, (table) => [
    validLatitude('vehicle_locations_latitude_valid', table.latitude),
    validLongitude('vehicle_locations_longitude_valid', table.longitude),
    check('vehicle_locations_heading_valid', sql`${table.heading} >= 0 AND ${table.heading} < 360`),
    check('vehicle_locations_speed_valid', sql`${table.speedMetersPerSecond} >= 0 AND ${table.speedMetersPerSecond} <= 80`),
    index('vehicle_locations_route_recorded_idx').on(table.routeId, table.recordedAt),
    index('vehicle_locations_recorded_idx').on(table.recordedAt),
])
