import { Router, type IRouter } from 'express'
import { authenticate } from '../middleware/auth'
import * as authController from '../controllers/auth.controller'

const router: IRouter = Router()

router.post('/register', authController.register)
router.post('/login', authController.login)
router.post('/logout', authController.logout)
router.get('/me', authenticate, authController.me)

export default router
