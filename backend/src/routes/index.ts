import { Router, type IRouter } from 'express'
import authRouter from './auth.routes'
import categoriesRouter from './categories.routes'
import transactionsRouter from './transactions.routes'
import dashboardRouter from './dashboard.routes'

const router: IRouter = Router()

router.use('/auth', authRouter)
router.use('/categories', categoriesRouter)
router.use('/transactions', transactionsRouter)
router.use('/dashboard', dashboardRouter)

export default router
