import {createHash, timingSafeEqual} from 'node:crypto'
import {Router} from 'express'
import { and, asc, eq, gte, lt } from 'drizzle-orm'
import { properties, z } from 'zod'
import { db } from '../db'
import { routes, vehicleLocations, vehicles } from '../db/schema'
import { HttpError, idParams, paginate, paginationFields } from '../shared/http'
import { features } from 'node:process'
import { geometry } from 'drizzle-orm/pg-core'

export const router = Router()

const listQuery = z.object({
    routeId: z.uuid().optional(),
    ...paginationFields
})

const locationBody = z.strictObject({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    heading: z.number().min(0).lt(360).optional(),
    speedMetersPerSecond: z.number().min(0).max(80).optional(),
    recordedAt: z.iso.datetime({ offset: true }).transform(value => new Date(value)),
})

function tokenMatches(token: string, storedHash: string): boolean {
    const actual = createHash('sha256').update(token).digest()
    const expected = Buffer.from(storedHash, 'hex')

    return expected.length === actual.length && timingSafeEqual(actual, expected)
}

router.get('/', async (req, res) => {
    const query = listQuery.parse(req.query)
    const freshSince = new Date(Date.now() - 90_000)

    const rows = await db.select({
        id: vehicles.id,
        label: vehicles.label,
        routeId: vehicleLocations.routeId,
        latitude: vehicleLocations.latitude,
        longitude: vehicleLocations.longitude,
        heading: vehicleLocations.heading,
        speedMetersPerSecond: vehicleLocations.speedMetersPerSecond,
        recordedAt: vehicleLocations.recordedAt,
        receivedAt: vehicleLocations.receivedAt,
    })
    .from(vehicleLocations)
    .innerJoin(
        vehicles,
        eq(vehicleLocations.vehicleId, vehicles.id)
    )
    .innerJoin(
        routes,
        eq(vehicleLocations.routeId, routes.id)
    )
    .where(
        and(
            eq(vehicles.isActive, true),
            eq(routes.isActive, true),

            eq(vehicleLocations.routeId, vehicles.routeId),
            gte(vehicleLocations.recordedAt, freshSince),

            query.routeId
                ? eq(vehicleLocations.routeId, query.routeId)
                : undefined
        )
    )
    .orderBy(asc(vehicles.id))
    .limit(query.limit + 1)
    .offset(query.offset)

    const result = paginate(rows, query.limit, query.offset)

    res.setHeader('Cache-Control', 'no-store')

    res.json({
        type: 'FeatureCollection',
        features: result.data.map(vehicle => {
            const {latitude, longitude, ...properties} = vehicle

            return{
                type: 'Feature',
                id: vehicle.id,
                geometry: {
                    type: 'Point',
                    coordinates: [longitude, latitude]
                },
                properties,
            }
        }),
        page: result.page
    })
})

router.post('/:id/location', async (req, res) => {
    const {id} = idParams.parse(req.params)

    const match = /^Bearer ([0-9a-f]{64})$/i.exec(
        req.get('authorization') ?? '',
    )

    if(!match){
        throw new HttpError(401, 'Invalid tracker credentials')
    }

    const token = match[1]!

    const accepted = await db.transaction(async tx => {
        const [vehicle] = await tx.select({
            id: vehicles.id,
            routeId: vehicles.routeId,
            telemetryKeyHash: vehicles.telemetryKeyHash,
            isActive: vehicles.isActive,
        })
        .from(vehicles)
        .where(eq(vehicles.id, id))
        .for('update')
        .limit(1)

        if(!vehicle || !vehicle.isActive || !tokenMatches(token, vehicle.telemetryKeyHash)){
            throw new HttpError(401, 'Invalid tracker credentials')
        }

        const input = locationBody.parse(req.body)
        const now = new Date()
        const age = now.getTime() - input.recordedAt.getTime()

        if(age < -10_000 || age > 120_000){
            throw new HttpError(400, 'recordedAt must be within the last 2 minutes and at most 10 seconds ahead')
        }

        const [activeRoute] = await tx.select({
            id: routes.id
        })
        .from(routes)
        .where(and(
            eq(routes.id, vehicle.routeId),
            eq(routes.isActive, true),
        ))
        .limit(1)

        if (!activeRoute) {
            throw new HttpError(409, 'Vehicle has no active route assignment')
        }

        const values = {
            vehicleId: vehicle.id,
            routeId: vehicle.routeId,
            latitude: input.latitude,
            longitude: input.longitude,
            heading: input.heading ?? null,
            speedMetersPerSecond: input.speedMetersPerSecond ?? null,
            recordedAt: input.recordedAt,
            receivedAt: now,
        }

        const updated = await tx.insert(vehicleLocations).values(values).onConflictDoUpdate({
            target: vehicleLocations.vehicleId,
            set: {
                routeId: values.routeId,
                latitude: values.latitude,
                longitude: values.longitude,
                heading: values.heading,
                speedMetersPerSecond: values.speedMetersPerSecond,
                recordedAt: values.recordedAt,
                receivedAt: values.receivedAt
            },
            setWhere: lt(vehicleLocations.recordedAt, input.recordedAt)
        })
        .returning({ vehicleId: vehicleLocations.vehicleId })

        return updated.length > 0
    })

    res.setHeader('Cache-Control', 'no-store')
    res.json({ accepted })
})
