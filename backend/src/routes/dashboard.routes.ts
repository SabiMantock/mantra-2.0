import { Router, type IRouter } from 'express'
import { authenticate } from '../middleware/auth'
import * as dashboardController from '../controllers/dashboard.controller'

const router: IRouter = Router()

router.use(authenticate)

router.get('/summary', dashboardController.summary)
router.get('/spending-by-category', dashboardController.spendingByCategory)

export default router
