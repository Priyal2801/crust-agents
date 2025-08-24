import { Router } from 'express';
import { AudienceController } from '../controllers/audienceController';

const router = Router();

// Audience routes
router.get('/', AudienceController.getAllAudiences);
router.get('/:id', AudienceController.getAudienceById);
router.post('/', AudienceController.createAudience);
router.put('/:id', AudienceController.updateAudience);
router.delete('/:id', AudienceController.deleteAudience);

export { router as audienceRoutes }; 