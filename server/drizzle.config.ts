import 'dotenv/config'
import {defineConfig} from 'drizzle-kit'

if (!process.env.DATABASE_URL?.trim()) {
    throw new Error('DATABASE_URL is not configured')
}

export default defineConfig({
    schema: './src/db/schema/index.ts',
    out: './drizzle',
    dialect: 'postgresql',
    dbCredentials: {
        url: process.env.DATABASE_URL
    }
})
