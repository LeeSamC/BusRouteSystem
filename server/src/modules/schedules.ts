import {Router} from 'express'
import { and, asc, eq, gte, isNull, lte, or } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../db'

import { routes, schedules, serviceCalendar, serviceCalendarExceptions } from '../db/schema'
import { paginate, paginationFields, routeParams } from '../shared/http'

export const router = Router({mergeParams: true})

const scheduleQuery = z.object({
    date: z.iso.date().refine(value => !value.startsWith('0000-'), {
        message: 'Date year must be between 0001 and 9999',
    }),
    ...paginationFields
})

router.get('/', async (req, res) => {
    const {routeId} = routeParams.parse(req.params)
    const query = scheduleQuery.parse(req.query)

    const weekday = new Date(`${query.date}T12:00:00Z`).getUTCDay()

    const weekdayColumns = [
        serviceCalendar.sunday,
        serviceCalendar.monday,
        serviceCalendar.tuesday,
        serviceCalendar.wednesday,
        serviceCalendar.thursday,
        serviceCalendar.friday,
        serviceCalendar.saturday,
    ] as const

    const regularService = and(
        lte(serviceCalendar.startDate, query.date),
        gte(serviceCalendar.endDate, query.date),
        eq(weekdayColumns[weekday]!, true),
    )

    const rows = await db.select({
        id: schedules.id,
        routeId: schedules.routeId,
        serviceId: schedules.serviceId,
        serviceName: serviceCalendar.name,
        departureSeconds: schedules.departureSeconds,
        arrivalSeconds: schedules.arrivalSeconds,
        endDepartureSeconds: schedules.endDepartureSeconds,
        frequencyMinutes: schedules.frequencyMinutes,
    })
    .from(schedules)
    .innerJoin(
        routes,
        eq(schedules.routeId, routes.id)
    )
    .innerJoin(
        serviceCalendar,
        eq(schedules.serviceId, serviceCalendar.id)
    )
    .leftJoin(
        serviceCalendarExceptions,
        and(
            eq(serviceCalendarExceptions.serviceId, serviceCalendar.id),
            eq(serviceCalendarExceptions.date, query.date)
        )
    )
    .where(
        and(
            eq(schedules.routeId, routeId),
            eq(routes.isActive, true),
            or(
                eq(serviceCalendarExceptions.exceptionType, 'added'),
                and(
                    isNull(serviceCalendarExceptions.serviceId),
                    regularService,
                )
            )
        )
    )
    .orderBy(
        asc(schedules.departureSeconds),
        asc(schedules.id)
    )
    .limit(query.limit + 1)
    .offset(query.offset)

    res.json({
        ...paginate(rows, query.limit, query.offset),
        serviceDate: query.date,
        timezone: 'America/Port_of_Spain'
    })

})
