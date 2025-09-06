import dotenv from "dotenv";

dotenv.config();

export const config = {
  PORT: process.env.PORT || 3001,
  NODE_ENV: process.env.NODE_ENV || "development",

  // Database URL - PostgreSQL connection string
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/hackathon_dev",

  // CORS configuration
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",

  // OpenAI API configuration
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",

  // Crustdata API configuration
  CRUSTDATA_API_TOKEN: process.env.CRUSTDATA_API_TOKEN || "",

  // Letta API configuration
  LETTA_API_KEY: process.env.LETTA_API_KEY || "",

  // Inngest configuration
  INNGEST_EVENT_KEY: process.env.INNGEST_EVENT_KEY || "",
  INNGEST_SIGNING_KEY: process.env.INNGEST_SIGNING_KEY || "",
  INNGEST_BASE_URL: process.env.INNGEST_BASE_URL || "http://localhost:8288",
};

// Validate required environment variables
const requiredEnvVars = ["DATABASE_URL", "OPENAI_API_KEY", "CRUSTDATA_API_TOKEN", "LETTA_API_KEY"];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar] && config.NODE_ENV !== "development") {
    console.warn(`Warning: ${envVar} is not set in environment variables`);
  }
}
