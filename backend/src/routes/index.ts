import { Router } from 'express';
import { userRoutes } from './userRoutes';
import { searchRoutes } from './searchRoutes';
import { audienceRoutes } from './audienceRoutes';
import { audienceSearchRequestRoutes } from './audienceSearchRequestRoutes';
import { contactRoutes } from './contactRoutes';
import { contactCriteriaResultRoutes } from './contactCriteriaResultRoutes';
import { researchRoutes } from './researchRoutes';
import { inngest } from '../inngest';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
  });
});

// API routes
router.use('/users', userRoutes);
router.use('/search', searchRoutes);
router.use('/audiences', audienceRoutes);
router.use('/audience-search-requests', audienceSearchRequestRoutes);
router.use('/contacts', contactRoutes);
router.use('/contact-criteria-results', contactCriteriaResultRoutes);
router.use('/research', researchRoutes);
// Inngest test routes
router.get('/test-inngest', async (req, res, next) => {
  try {
    await inngest.send({
      name: "test/hello.world",
      data: {
        email: "test@example.com",
      },
    });
    res.json({ message: 'Inngest hello world event sent!' });
  } catch (error) {
    next(error);
  }
});

router.post('/trigger-welcome', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    await inngest.send({
      name: "user/registered",
      data: {
        email: email,
        timestamp: new Date().toISOString(),
      },
    });
    
    res.json({ message: `User welcome workflow triggered for ${email}` });
  } catch (error) {
    next(error);
  }
});

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'Backend API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      users: '/api/users',
      search: '/api/search',
      audiences: '/api/audiences',
      audienceSearchRequests: '/api/audience-search-requests',
      contacts: '/api/contacts',
      contactCriteriaResults: '/api/contact-criteria-results',
      research: '/api/research',
      inngest: '/api/inngest',
      testInngest: '/api/test-inngest',
      triggerWelcome: '/api/trigger-welcome',
    },
  });
});

export { router as apiRoutes };
