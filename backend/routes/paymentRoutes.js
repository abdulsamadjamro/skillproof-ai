import { Router } from 'express';
import {
  getGatewayStatus,
  initiateCheckout,
  handleSafepayWebhook,
  listMyTransactions,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/status', getGatewayStatus);
router.post('/checkout', protect, initiateCheckout);
router.post('/webhook/safepay', handleSafepayWebhook);
router.get('/transactions', protect, listMyTransactions);

export default router;
