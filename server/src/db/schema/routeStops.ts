import { boolean,integer, pgTable, uuid } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { routes } from './routes'
import { stopMasters } from './stopMasters'

export const routeStops = pgTable('route_stops', {
    id: uuid('id').defaultRandom().primaryKey(),
    routeId: uuid('route_id').notNull().references(() => routes.id, {onDelete: 'cascade'}),
    stopId: uuid('stop_id').notNull().references(() => stopMasters.id, { onDelete: 'restrict' }),
    stopSequence: integer('stop_sequence').notNull(),
    pickupAllowed: boolean('pickup_allowed').notNull().default(true),
    dropoffAllowed: boolean('dropoff_allowed').notNull().default(true),
    estimatedTravelMinutes: integer('estimated_travel_minutes'),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
})
