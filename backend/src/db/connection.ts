import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '../config/env';
import * as schema from './schema';

// PostgreSQL connection for Drizzle ORM (supports both local and remote databases)
let connection: postgres.Sql | null = null;
let db: ReturnType<typeof drizzle> | null = null;

if (config.DATABASE_URL) {
  // Create connection to PostgreSQL database
  connection = postgres(config.DATABASE_URL, { 
    prepare: false,
    max: 10, // Maximum number of connections
    idle_timeout: 20,
    connect_timeout: 60,
  });
  
  db = drizzle(connection, { schema });
}

// Export database instance
export const database = db;

// Helper function to get database connection
export const getDatabase = () => {
  if (!database) {
    throw new Error(
      'Database connection not initialized. Make sure DATABASE_URL is set with your PostgreSQL database URL.'
    );
  }
  return database;
};

// Graceful shutdown
export const closeDatabase = async () => {
  if (connection) {
    await connection.end();
  }
};