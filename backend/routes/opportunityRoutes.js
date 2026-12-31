import { Router } from 'express';
import {
  listOpportunities,
  getOpportunityById,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
} from '../controllers/opportunityController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';
import { handleValidation } from '../middleware/validate.js';
import {
  createOpportunityValidator,
  updateOpportunityValidator,
} from '../validators/opportunityValidators.js';

const router = Router();

router.get('/', optionalAuth, listOpportunities);
router.get('/:id', optionalAuth, getOpportunityById);
router.post(
  '/',
  protect,
  authorizeRoles('company', 'admin'),
  createOpportunityValidator,
  handleValidation,
  createOpportunity
);
router.put(
  '/:id',
  protect,
  authorizeRoles('company', 'admin'),
  updateOpportunityValidator,
  handleValidation,
  updateOpportunity
);
router.patch(
  '/:id',
  protect,
  authorizeRoles('company', 'admin'),
  updateOpportunityValidator,
  handleValidation,
  updateOpportunity
);
router.delete('/:id', protect, authorizeRoles('company', 'admin'), deleteOpportunity);

export default router;
