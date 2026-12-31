import { Router } from 'express';
import {
  getAdminOverview,
  listAllUsers,
  moderateOpportunity,
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', listAllUsers);
router.patch('/opportunities/:id/moderate', moderateOpportunity);

export default router;
