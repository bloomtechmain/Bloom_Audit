import { Router } from 'express'
import { 
  getAllSubscriptions, 
  getSubscriptionById, 
  createSubscription, 
  updateSubscription, 
  deleteSubscription 
} from '../controllers/subscriptionsController'

const router = Router()

router.get('/', getAllSubscriptions)
router.get('/:id', getSubscriptionById)
router.post('/', createSubscription)
router.put('/:id', updateSubscription)
router.delete('/:id', deleteSubscription)

export default router
