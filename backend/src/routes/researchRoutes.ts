import { Router } from 'express';
import { ResearchController } from '../controllers/researchController';

const router = Router();

// Research routes
router.get('/', ResearchController.getAllResearch);
router.get('/:id', ResearchController.getResearchById);
router.get('/contact/:contactId', ResearchController.getResearchByContactId);
router.post('/', ResearchController.createResearch);
router.put('/:id', ResearchController.updateResearch);
router.delete('/:id', ResearchController.deleteResearch);

export { router as researchRoutes }; 