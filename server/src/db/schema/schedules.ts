import { sql } from 'drizzle-orm'
import {check, index, integer, pgTable, uuid } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { routes } from './routes'
import { serviceCalendar } from './serviceCalendar'

export const schedules = pgTable('schedules', {
    id: uuid('id').defaultRandom().primaryKey(),
    routeId: uuid('route_id').notNull().references(() => routes.id, {onDelete: 'cascade'}),
    serviceId: uuid('service_id').notNull().references(() => serviceCalendar.id, { onDelete: 'restrict' }),
    departureSeconds: integer('departure_seconds').notNull(),
    arrivalSeconds: integer('arrival_seconds'),
    endDepartureSeconds: integer('end_departure_seconds'),
    frequencyMinutes: integer('frequency_minutes'),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
}, (table) => [
    check('schedules_departure_nonnegative', sql`${table.departureSeconds} >= 0`),
    check('schedules_arrival_ordered', sql`${table.arrivalSeconds} >= ${table.departureSeconds}`),
    check('schedules_end_departure_ordered', sql`${table.endDepartureSeconds} >= ${table.departureSeconds}`),
    check('schedules_frequency_positive', sql`${table.frequencyMinutes} > 0`),
    index('schedules_route_departure_idx').on(table.routeId, table.departureSeconds, table.id),
])
