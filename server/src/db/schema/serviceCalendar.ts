import { sql } from 'drizzle-orm'
import { boolean, check, date, pgTable, uuid, varchar } from 'drizzle-orm/pg-core'
import { nonBlank } from './constraints'
import { dataSources } from './dataSources'

export const serviceCalendar = pgTable('service_calendar', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 200 }).notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),
    monday: boolean('monday').notNull().default(false),
    tuesday: boolean('tuesday').notNull().default(false),
    wednesday: boolean('wednesday').notNull().default(false),
    thursday: boolean('thursday').notNull().default(false),
    friday: boolean('friday').notNull().default(false),
    saturday: boolean('saturday').notNull().default(false),
    sunday: boolean('sunday').notNull().default(false),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
}, (table) => [
    nonBlank('service_calendar_name_non_blank', table.name),
    check('service_calendar_dates_ordered', sql`${table.startDate} <= ${table.endDate}`),
])
