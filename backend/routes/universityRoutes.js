import { Router } from 'express';
import {
  getUniversityDashboard,
  updateUniversitySettings,
} from '../controllers/universityController.js';
import { protect } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';

const router = Router();

router.use(protect, authorizeRoles('university'));

router.get('/dashboard', getUniversityDashboard);
router.put('/settings', updateUniversitySettings);
router.patch('/settings', updateUniversitySettings);

export default router;
