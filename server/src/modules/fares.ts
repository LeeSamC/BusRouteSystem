import {Router} from 'express'
import {and, asc, eq} from 'drizzle-orm'
import {z} from 'zod'
import {db} from '../db'

import { fares, passengerTypeEnum, routes } from '../db/schema'
import { paginate, paginationFields, routeParams } from '../shared/http'

export const router = Router({mergeParams: true})

const fareQuery = z.object({
    passengerType: z.enum(passengerTypeEnum.enumValues).default('adult'),
    ...paginationFields
})

router.get('/', async (req, res) => {
    const {routeId} = routeParams.parse(req.params)
    const query = fareQuery.parse(req.query)

    const rows = await db.select({
        id: fares.id,
        routeId: fares.routeId,
        amount: fares.amount,
        currency: fares.currency,
        passengerType: fares.passengerType
    })
    .from(fares)
    .innerJoin(
        routes,
        eq(fares.routeId, routes.id)
    )
    .where(
        and(
            eq(fares.routeId, routeId),
            eq(fares.passengerType, query.passengerType),
            eq(routes.isActive, true),
        )
    )
    .orderBy(asc(fares.id))
    .limit(query.limit + 1)
    .offset(query.offset)

    res.json(paginate(rows, query.limit, query.offset))
})