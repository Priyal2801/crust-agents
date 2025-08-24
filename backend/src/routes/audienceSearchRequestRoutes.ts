import { Router } from 'express';
import { AudienceSearchRequestController } from '../controllers/audienceSearchRequestController';

const router = Router();

// Audience Search Request routes
router.get('/', AudienceSearchRequestController.getAllAudienceSearchRequests);
router.get('/:id', AudienceSearchRequestController.getAudienceSearchRequestById);
router.get('/audience/:audienceId', AudienceSearchRequestController.getAudienceSearchRequestsByAudienceId);
router.post('/', AudienceSearchRequestController.createAudienceSearchRequest);
router.put('/:id', AudienceSearchRequestController.updateAudienceSearchRequest);
router.delete('/:id', AudienceSearchRequestController.deleteAudienceSearchRequest);

export { router as audienceSearchRequestRoutes }; 