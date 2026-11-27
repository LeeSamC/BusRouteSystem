import { doublePrecision, integer, pgTable, uuid } from 'drizzle-orm/pg-core'
import { dataSources } from './dataSources'
import { routes } from './routes'

export const routeShapes = pgTable('route_shapes', {
    id: uuid('id').defaultRandom().primaryKey(),
    routeId: uuid('route_id').notNull().references(() => routes.id, { onDelete: 'cascade' }),
    pointSequence: integer('point_sequence').notNull(),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    distanceTraveled: doublePrecision('distance_traveled'),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
})
