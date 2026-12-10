import { createHash, randomBytes } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db, pool } from '../db'
import { routes, vehicles } from '../db/schema'

async function main(){
    const input = z.object({
        routeId: z.uuid(),
        label: z.string().trim().min(1).max(80)
    }).parse({
        routeId: process.argv[2],
        label: process.argv[3]
    })

    const [route] = await db.select({id: routes.id}).from(routes).where(
        and(
            eq(routes.id, input.routeId),
            eq(routes.isActive, true)
        )
    )
    .limit(1)

    if(!route){
        throw new Error('Active route not found')
    }

    const token = randomBytes(32).toString('hex')
    const telemetryKeyHash = createHash('sha256').update(token).digest('hex')

    const [vehicle] = await db.insert(vehicles).values({
        label: input.label,
        routeId: input.routeId,
        telemetryKeyHash
    })
    .returning({id: vehicles.id})

    console.log(JSON.stringify({
        vehicleId: vehicle!.id,
        trackerToken: token,
    }, null,2))
}

main()
    .catch(() => {
        console.error('Vehicle provision failed; check inputs and database access')
        process.exitCode = 1
    })
    .finally(async () => {
        await pool.end()
    })
