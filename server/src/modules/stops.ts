import {Router} from 'express'
import {and, asc, eq, gte, lte} from 'drizzle-orm'
import {properties, z} from 'zod'
import {db} from '../db'
import { islandEnum, routeStops, routes, stopMasters } from '../db/schema'
import { HttpError, idParams, paginate, paginationFields, queryNumber } from '../shared/http'
import { features } from 'process'
import { geometry } from 'drizzle-orm/pg-core'

export const router = Router()

const stopFields = {
    id: stopMasters.id,
    name: stopMasters.name,
    description: stopMasters.description,
    community: stopMasters.community,
    municipality: stopMasters.municipality,
    address: stopMasters.address,
    island: stopMasters.island,
    latitude: stopMasters.latitude,
    longitude: stopMasters.longitude,
    type: stopMasters.type,
    accessibility: stopMasters.accessibility,
    verificationStatus: stopMasters.verificationStatus,
}

const mapQuery = z.object({
    west: queryNumber.pipe(z.number().min(-180).max(180)),
    south: queryNumber.pipe(z.number().min(-90).max(90)),
    east: queryNumber.pipe(z.number().min(-180).max(180)),
    north: queryNumber.pipe(z.number().min(-90).max(90)),
    island: z.enum(islandEnum.enumValues).optional(),
    ...paginationFields
}).refine(
    value => value.west < value.east && value.south < value.north,
    {message: 'Invalid map bounds'}
)

router.get('/', async (req, res) => {
    const query = mapQuery.parse(req.query)

    const rows = await db.select(stopFields).from(stopMasters).where(
        and(
            gte(stopMasters.longitude, query.west),
            lte(stopMasters.longitude, query.east),
            gte(stopMasters.latitude, query.south),
            lte(stopMasters.latitude, query.north),
            query.island ? eq(stopMasters.island, query.island) : undefined
        )
    )
    .orderBy(asc(stopMasters.id))
    .limit(query.limit + 1)
    .offset(query.offset)

    const result = paginate(rows, query.limit, query.offset)

    res.json({
        type: 'FeatureCollection',
        features: result.data.map(stop => {
            const {latitude, longitude, ...properties} = stop

            return {
                type: 'Feature',
                id: stop.id,
                geometry: {
                    type: 'Point',
                    coordinates: [longitude, latitude],
                },
                properties
            }
        }),
        page: result.page
    })
})

router.get('/:id/routes', async (req, res) => {
    const {id} = idParams.parse(req.params)
    const query = z.object(paginationFields).parse(req.query)

    const rows = await db.selectDistinct({
        id: routes.id,
        name: routes.name,
        routeNum: routes.routeNum,
        direction: routes.direction,
        transportType: routes.transportType,
        color: routes.color
    })
    .from(routeStops)
    .innerJoin(
        routes,
        eq(routeStops.routeId, routes.id)
    )
    .where(
        and(
            eq(routeStops.stopId, id),
            eq(routes.isActive, true)
        )
    )
    .orderBy(asc(routes.name), asc(routes.id))
    .limit(query.limit + 1)
    .offset(query.offset)

    res.json(paginate(rows, query.limit, query.offset))
})

router.get('/:id', async (req, res) => {
    const {id} = idParams.parse(req.params)

    const [stop] = await db.select(stopFields).from(stopMasters).where(eq(stopMasters.id, id)).limit(1)

    if(!stop){
        throw new HttpError(404, 'Stop not found')
    }

    res.json({data: stop})
})