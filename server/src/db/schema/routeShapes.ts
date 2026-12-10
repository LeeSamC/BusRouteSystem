import { sql } from 'drizzle-orm'
import { check, doublePrecision, integer, pgTable, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { validLatitude, validLongitude } from './constraints'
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
}, (table) => [
    uniqueIndex('route_shapes_route_sequence_unique').on(table.routeId, table.pointSequence),
    validLatitude('route_shapes_latitude_valid', table.latitude),
    validLongitude('route_shapes_longitude_valid', table.longitude),
    check('route_shapes_sequence_nonnegative', sql`${table.pointSequence} >= 0`),
    check('route_shapes_distance_nonnegative', sql`${table.distanceTraveled} >= 0 AND ${table.distanceTraveled} < 'Infinity'::float8`),
])
