import type { dataSources } from './dataSources'
import type { fares } from './fares'
import type { operators } from './operators'
import type { routes } from './routes'
import type { routeShapes } from './routeShapes'
import type { routeStops } from './routeStops'
import type { schedules } from './schedules'
import type { serviceCalendar } from './serviceCalendar'
import type { serviceCalendarExceptions } from './serviceCalendarExceptions'
import type { stopMasters } from './stopMasters'
import type { terminals } from './terminals'
import type { users } from './users'

export type DataSource = typeof dataSources.$inferSelect
export type NewDataSource = typeof dataSources.$inferInsert
export type Fare = typeof fares.$inferSelect
export type NewFare = typeof fares.$inferInsert
export type Operator = typeof operators.$inferSelect
export type NewOperator = typeof operators.$inferInsert
export type Route = typeof routes.$inferSelect
export type NewRoute = typeof routes.$inferInsert
export type RouteShape = typeof routeShapes.$inferSelect
export type NewRouteShape = typeof routeShapes.$inferInsert
export type RouteStop = typeof routeStops.$inferSelect
export type NewRouteStop = typeof routeStops.$inferInsert
export type Schedule = typeof schedules.$inferSelect
export type NewSchedule = typeof schedules.$inferInsert
export type ServiceCalendar = typeof serviceCalendar.$inferSelect
export type NewServiceCalendar = typeof serviceCalendar.$inferInsert
export type ServiceCalendarException = typeof serviceCalendarExceptions.$inferSelect
export type NewServiceCalendarException = typeof serviceCalendarExceptions.$inferInsert
export type Stop = typeof stopMasters.$inferSelect
export type NewStop = typeof stopMasters.$inferInsert
export type Terminal = typeof terminals.$inferSelect
export type NewTerminal = typeof terminals.$inferInsert
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
