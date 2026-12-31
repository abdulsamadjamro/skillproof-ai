import { Router } from 'express';
import {
  applyToOpportunity,
  listApplications,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';
import { handleValidation } from '../middleware/validate.js';
import {
  applyOpportunityValidator,
  updateApplicationStatusValidator,
} from '../validators/opportunityValidators.js';

const router = Router();

router.get('/', protect, authorizeRoles('student', 'company', 'admin'), listApplications);
router.post(
  '/',
  protect,
  authorizeRoles('student'),
  applyOpportunityValidator,
  handleValidation,
  applyToOpportunity
);
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('student', 'company', 'admin'),
  updateApplicationStatusValidator,
  handleValidation,
  updateApplicationStatus
);
router.delete('/:id', protect, authorizeRoles('student', 'admin'), deleteApplication);

export default router;
