import { sql } from 'drizzle-orm'
import { check, type AnyPgColumn } from 'drizzle-orm/pg-core'

export const nonBlank = (name: string, column: AnyPgColumn) =>
    check(name, sql`length(btrim(${column})) > 0`)

export const validLatitude = (name: string, column: AnyPgColumn) =>
    check(name, sql`${column} between -90 and 90`)

export const validLongitude = (name: string, column: AnyPgColumn) =>
    check(name, sql`${column} between -180 and 180`)
