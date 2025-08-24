import { Router } from 'express';
import { SearchController } from '../controllers/searchController';

const router = Router();

// POST /search/launch - Launch a new search with audience and document creation
router.post('/launch', SearchController.launch);

export { router as searchRoutes };
