import express from 'express';
import { serve } from "inngest/express";
import { config } from './config/env';
import { corsMiddleware } from './middleware/cors';
import { logger } from './middleware/logger';
import { errorHandler, notFound } from './middleware/errorHandler';
import { apiRoutes } from './routes';
import { closeDatabase } from './db/connection';
import { inngest, functions } from './inngest';

const app = express();

// Middleware
app.use(logger);
app.use(corsMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api', apiRoutes);

// Inngest endpoint
app.use("/api/inngest", serve({ client: inngest, functions }));

// Error handling
app.use(notFound);
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  await closeDatabase();
  process.exit(0);
});

// Start server
const server = app.listen(config.PORT, () => {
  console.log(`🚀 Server running on port ${config.PORT}`);
  console.log(`📱 Environment: ${config.NODE_ENV}`);
  console.log(`🌐 CORS enabled for: ${config.CORS_ORIGIN}`);
  console.log(`📊 Health check: http://localhost:${config.PORT}/api/health`);
});

export default app;
