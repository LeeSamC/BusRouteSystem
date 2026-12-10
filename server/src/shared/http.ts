import type {ErrorRequestHandler} from 'express'
import {z} from 'zod'

export class HttpError extends Error {
    constructor(public readonly status: number, message: string){
        super(message)
    }
}

export const idParams = z.object({
    id: z.uuid()
})

export const routeParams = z.object({
    routeId: z.uuid()
})

export const queryNumber = z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, 'Expected a number').transform(Number).pipe(z.number())

export const paginationFields = {
    limit: queryNumber.pipe(z.number().int().min(1).max(500)).default(200),
    offset: queryNumber.pipe(z.number().int().min(0).max(100_000)).default(0),

}

export function paginate<T>(rows: T[], limit: number, offset: number){
    const hasMore = rows.length > limit

    return {
        data: rows.slice(0, limit),
        page: {
            limit,
            offset,
            hasMore,
            nextOffset: hasMore ? offset + limit : null
        }
    }
}

export const errorHandler: ErrorRequestHandler = (
    error: unknown,
    _req,
    res,
    next
) => {
    if(res.headersSent){
        next(error)
        return
    }

    if(error instanceof HttpError){
        res.status(error.status).json({error: error.message})
        return
    }

    if (error instanceof z.ZodError) {
        res.status(400).json({
            error: 'Invalid request',
            issues: error.issues.map(issue => ({
                path: issue.path,
                message: issue.message,
            })),
        })
        return
    }
    
    if (typeof error === 'object' && error !== null && 'status' in error) {

        if (error.status === 400) {
            res.status(400).json({ error: 'Invalid JSON request body' })
            return
        }

        if (error.status === 413) {
            res.status(413).json({ error: 'Request body is too large' })
            return
        }

        if (error.status === 415) {
            res.status(415).json({ error: 'Unsupported request body encoding' })
            return
        }
    }

    console.error('Unhandled API error', {
        name: error instanceof Error ? error.name : 'UnknownError',
    })

    res.status(500).json({ error: 'Internal server error' })
}


