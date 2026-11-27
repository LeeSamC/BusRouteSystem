import { sql } from 'drizzle-orm'
import { pgTable, uuid, varchar, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'
import { nonBlank } from './constraints'

export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    firstName: varchar('first_name').notNull(),
    lastName: varchar('last_name').notNull(),
    username: varchar('username').notNull(),
    passwordHash: varchar('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
    nonBlank('users_first_name_non_blank', table.firstName),
    nonBlank('users_last_name_non_blank', table.lastName),
    nonBlank('users_username_non_blank', table.username),
    nonBlank('users_password_hash_non_blank', table.passwordHash),
    uniqueIndex('users_username_unique').on(sql`lower(btrim(${table.username}))`),
])
