import { date, index, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { calendarExceptionTypeEnum } from './enums'
import { serviceCalendar } from './serviceCalendar'

export const serviceCalendarExceptions = pgTable('service_calendar_exceptions', {
    serviceId: uuid('service_id').notNull().references(() => serviceCalendar.id, { onDelete: 'cascade' }),
    date: date('date').notNull(),
    exceptionType: calendarExceptionTypeEnum('exception_type').notNull(),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
}, (table) => [
    primaryKey({ columns: [table.serviceId, table.date] }),
    index('service_calendar_exceptions_date_idx').on(table.date),
    index('service_calendar_exceptions_source_idx').on(table.sourceId),
])
