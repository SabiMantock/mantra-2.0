import { Router, type IRouter } from 'express'
import { authenticate } from '../middleware/auth'
import * as categoriesController from '../controllers/categories.controller'

const router: IRouter = Router()

router.use(authenticate)

router.get('/', categoriesController.list)
router.post('/', categoriesController.create)
router.put('/:id', categoriesController.update)
router.delete('/:id', categoriesController.remove)

export default router
