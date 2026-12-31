import { Router } from 'express';
import {
  getOfficialContactConfig,
  submitContactInquiry,
  listContactInquiries,
} from '../controllers/contactController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';
import { handleValidation } from '../middleware/validate.js';
import { contactInquiryValidator } from '../validators/featureValidators.js';

const router = Router();

router.get('/config', getOfficialContactConfig);
router.post('/inquiries', optionalAuth, contactInquiryValidator, handleValidation, submitContactInquiry);
router.get('/inquiries', protect, authorizeRoles('admin'), listContactInquiries);

export default router;
