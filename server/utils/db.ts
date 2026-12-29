// Neon Database Client (server-side only)
// Always import sql explicitly in handlers: `import { sql } from '../../utils/db';`
import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL!);

// Only use this from server/ (Nitro routes, middleware, utils).
// NEVER import @neondatabase/serverless from src/ — that bundle ships to the browser.