import 'dotenv/config'
import { app } from './app'
import { pool } from './db'

const portValue = process.env.PORT ?? '3000'
const port = Number(portValue)

if (!/^\d+$/.test(portValue) || !Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('PORT must be an integer between 1 and 65535')
}

const server = app.listen(port, () => {
    console.log(`Server listening on port ${port}`)
})

let stopping = false

function shutdown(exitCode: number) {
    if (stopping) return
    stopping = true
    process.exitCode = exitCode

    const deadline = setTimeout(() => {
        console.error('Server shutdown timed out')
        server.closeAllConnections()
        process.exit(1)
    }, 10_000)
    deadline.unref()

    server.close(() => {
        void pool.end().catch(() => {
            console.error('Failed to close database connections')
            process.exitCode = 1
        }).finally(() => {
            clearTimeout(deadline)
        })
    })
}

server.on('error', () => {
    console.error('HTTP server failed to listen')
    shutdown(1)
})

process.once('SIGINT', () => shutdown(0))
process.once('SIGTERM', () => shutdown(0))
