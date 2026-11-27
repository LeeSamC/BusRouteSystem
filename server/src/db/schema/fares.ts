import {numeric, pgTable, uuid } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { currencyEnum, passengerTypeEnum } from './enums'
import { routes } from './routes'

export const fares = pgTable('fares', {
    id: uuid('id').defaultRandom().primaryKey(),
    routeId: uuid('route_id').notNull().references(() => routes.id, {onDelete: 'cascade'}),
    amount: numeric('amount', {precision: 10, scale: 2}).notNull(),
    currency: currencyEnum('currency').notNull().default('TTD'),
    passengerType: passengerTypeEnum('passenger_type').notNull().default('adult'),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
})
