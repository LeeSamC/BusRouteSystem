import { sql } from 'drizzle-orm'
import { boolean, check, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { nonBlank } from './constraints'
import { dataSources } from './dataSources'
import { directionEnum, islandEnum, transportTypeEnum } from './enums'
import { operators } from './operators'
import { terminals } from './terminals'

export const routes = pgTable('routes', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 200 }).notNull(),
    routeNum: varchar('route_num', { length: 40 }),
    operatorId: uuid('operator_id').notNull().references(() => operators.id, { onDelete: 'restrict' }),
    transportType: transportTypeEnum('transport_type').notNull().default('bus'),
    originTerminalId: uuid('origin_terminal_id').references(() => terminals.id, { onDelete: 'restrict' }),
    destinationTerminalId: uuid('destination_terminal_id').references(() => terminals.id, { onDelete: 'restrict' }),
    island: islandEnum('island').notNull(),
    direction: directionEnum('direction').notNull().default('outbound'),
    color: varchar('color', { length: 6 }).notNull().default('2563EB'),
    isActive: boolean('is_active').notNull().default(true),
    sourceId: uuid('source_id').references(() => dataSources.id, { onDelete: 'set null' }),
    notes: text('notes'),
}, (table) => [
    nonBlank('routes_name_non_blank', table.name),
    check('routes_color_hex', sql`${table.color} ~ '^[0-9A-Fa-f]{6}$'`),
])
