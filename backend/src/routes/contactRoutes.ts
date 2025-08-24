import { Router } from 'express';
import { ContactController } from '../controllers/contactController';

const router = Router();

// Contact routes
router.get('/', ContactController.getAllContacts);
router.get('/:id', ContactController.getContactById);
router.get('/audience/:audienceId', ContactController.getContactsByAudienceId);
router.get('/search-request/:audienceSearchRequestId', ContactController.getContactsByAudienceSearchRequestId);
router.get('/search', ContactController.searchContacts);
router.post('/', ContactController.createContact);
router.put('/:id', ContactController.updateContact);
router.delete('/:id', ContactController.deleteContact);

export { router as contactRoutes }; 