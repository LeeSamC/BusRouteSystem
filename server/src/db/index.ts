import 'dotenv/config'
import {drizzle} from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema'

const {Pool} = pg

if(!process.env.DATABASE_URL?.trim()){
    throw new Error('DATABASE_URL is not configured')
}

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    statement_timeout: 10_000,
    query_timeout: 15_000,
})

pool.on('error', () => {
    console.error('Unexpected error on an idle database connection')
})

export const db = drizzle(pool, {schema})
