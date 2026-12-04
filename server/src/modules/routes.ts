import {Router} from 'express'
import { and, asc, eq, ilike, or } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../db'

import { directionEnum, islandEnum, operators, routeShapes, routeStops, routes,stopMasters,transportTypeEnum } from '../db/schema'
import { HttpError, idParams, paginate, paginationFields } from '../shared/http'
import { geometry } from 'drizzle-orm/pg-core'

export const router = Router()

const routeFields = {
    id: routes.id,
    name: routes.name,
    routeNum: routes.routeNum,
    island: routes.island,
    direction: routes.direction,
    transportType: routes.transportType,
    color: routes.color,
    operatorId: routes.operatorId,
    originTerminalId: routes.originTerminalId,
    destinationTerminalId: routes.destinationTerminalId,
}

const listQuery = z.object({
    q: z.string().trim().min(1).max(100).optional(),
    island: z.enum(islandEnum.enumValues).optional(),
    direction: z.enum(directionEnum.enumValues).optional(),
    transportType: z.enum(transportTypeEnum.enumValues).optional(),
    ...paginationFields,
})

router.get('/', async (req, res) => {
    const query = listQuery.parse(req.query)

    const search = query.q
        ? `%${query.q.replace(/[\\%_]/g, '\\$&')}%`
        : undefined

    const rows = await db.select(routeFields).from(routes).where(
        and(
            eq(routes.isActive, true),
            query.island ? eq(routes.island, query.island) : undefined,
            query.direction ? eq(routes.direction, query.direction) : undefined,
            query.transportType
                ? eq(routes.transportType, query.transportType)
                : undefined,
            search
                ? or(ilike(routes.name, search), ilike(routes.routeNum, search))
                : undefined,
        )
    )
    .orderBy(asc(routes.name), asc(routes.id))
    .limit(query.limit + 1)
    .offset(query.offset)

    res.json(paginate(rows, query.limit, query.offset))
})

router.get('/:id', async (req, res) => {
    const {id} = idParams.parse(req.params)

    const [route] = await db.select({
        ...routeFields,
        operator: {
            id: operators.id,
            name: operators.name,
            type: operators.type,
            website: operators.website
        }
    })
    .from(routes)
    .innerJoin(
        operators,
        eq(routes.operatorId, operators.id)
    )
    .where(
        and(
            eq(routes.id, id),
            eq(routes.isActive, true)
        )
    )
    .limit(1)

    if(!route){
        throw new HttpError(404, 'Route not found')
    }

    const [stops, points] = await Promise.all([
        db.select({
            routeStopId: routeStops.id,
            stopSequence: routeStops.stopSequence,
            pickupAllowed: routeStops.pickupAllowed,
            dropoffAllowed: routeStops.dropoffAllowed,
            estimatedTravelMinutes: routeStops.estimatedTravelMinutes,
            stop: {
                id: stopMasters.id,
                name: stopMasters.name,
                latitude: stopMasters.latitude,
                longitude: stopMasters.longitude,
                type: stopMasters.type,
                accessibility: stopMasters.accessibility,
            },
        })
        .from(routeStops)
        .innerJoin(
            stopMasters,
            eq(routeStops.stopId, stopMasters.id)
        )
        .where(
            eq(routeStops.routeId, id)
        )
        .orderBy(asc(routeStops.stopSequence), asc(routeStops.id)),

        db.select({
            latitude: routeShapes.latitude,
            longitude: routeShapes.longitude,
        })
        .from(routeShapes)
        .where(eq(routeShapes.routeId, id))
        .orderBy(asc(routeShapes.pointSequence), asc(routeShapes.id))
    ])

    res.json({
        data: {
            ...route,
            stops,
            geometry: points.length >= 2
                ?{
                    type: 'LineString',
                    coordinates: points.map(point => [
                        point.longitude,
                        point.latitude
                    ]),
                }
                : null
        }   

    })
})