import { Router, type IRouter } from 'express'
import { authenticate } from '../middleware/auth'
import * as transactionsController from '../controllers/transactions.controller'

const router: IRouter = Router()

router.use(authenticate)

router.get('/', transactionsController.list)
router.post('/', transactionsController.create)
router.get('/:id', transactionsController.getOne)
router.put('/:id', transactionsController.update)
router.delete('/:id', transactionsController.remove)

export default router
