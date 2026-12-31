import { Router } from 'express';
import {
  getPlansCatalog,
  getMySubscription,
  requestPlanChange,
  requestCreditPackage,
} from '../controllers/subscriptionController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/plans', getPlansCatalog);
router.get('/me', protect, getMySubscription);
router.post('/select-plan', protect, requestPlanChange);
router.post('/credits/request', protect, requestCreditPackage);

export default router;
