import { Router } from 'express';
import { ContactCriteriaResultController } from '../controllers/contactCriteriaResultController';

const router = Router();

// Contact Criteria Result routes
router.get('/', ContactCriteriaResultController.getAllContactCriteriaResults);
router.get('/:id', ContactCriteriaResultController.getContactCriteriaResultById);
router.get('/contact/:contactId', ContactCriteriaResultController.getContactCriteriaResultsByContactId);
router.post('/', ContactCriteriaResultController.createContactCriteriaResult);
router.put('/:id', ContactCriteriaResultController.updateContactCriteriaResult);
router.delete('/:id', ContactCriteriaResultController.deleteContactCriteriaResult);

export { router as contactCriteriaResultRoutes }; 