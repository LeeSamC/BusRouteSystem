import {integer, pgTable, uuid } from 'drizzle-orm/pg-core'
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
})
