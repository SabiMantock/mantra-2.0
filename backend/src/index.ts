import 'dotenv/config'
import app from './app'
import { logger } from './utils/logger'

const PORT = process.env.PORT ?? '4000'

app.listen(Number(PORT), () => {
  logger.info({ port: PORT }, 'Mantra backend started')
})
