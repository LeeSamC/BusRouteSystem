import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { router as faresRouter } from './modules/fares'
import { router as routesRouter } from './modules/routes'
import { router as schedulesRouter } from './modules/schedules'
import { router as stopsRouter } from './modules/stops'
import { router as trackingRouter } from './modules/tracking'
import { errorHandler, HttpError } from './shared/http'

export const app = express()

app.disable('x-powered-by')
app.set('query parser', 'simple')

app.use(helmet())

app.use('/api/v1', rateLimit({
  windowMs: 60_000,
  limit: 1200,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
}))

app.use(express.json({ limit: '8kb' }))

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/v1/stops', stopsRouter)

app.use('/api/v1/routes/:routeId/fares', faresRouter)
app.use('/api/v1/routes/:routeId/schedules', schedulesRouter)
app.use('/api/v1/routes', routesRouter)

app.use('/api/v1/vehicles', trackingRouter)

app.use((_req, _res, next) => {
  next(new HttpError(404, 'Endpoint not found'))
})

app.use(errorHandler)
