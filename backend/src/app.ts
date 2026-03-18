import express, { type Express } from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import pinoHttp from 'pino-http'
import swaggerUi from 'swagger-ui-express'
import { logger } from './utils/logger'
import { errorHandler } from './middleware/error-handler'
import router from './routes'
import { swaggerSpec } from './docs/swagger'

const app: Express = express()

app.use(helmet())
const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:3000,http://127.0.0.1:5173,http://localhost:5173,http://localhost:4000')
  .split(',')
  .map((o) => o.trim())

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Swagger UI server-side)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`))
      }
    },
    credentials: true,
  }),
)
app.use(pinoHttp({ logger }))
app.use(cookieParser())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } })
})

// Swagger UI — available at /api-docs (development only)
if (process.env.NODE_ENV !== 'production') {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))
  app.get('/api-docs.json', (_req, res) => {
    res.json(swaggerSpec)
  })
}

app.use('/api/v1', router)

app.use(errorHandler)

export default app
