import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres/neon-http';

const db = drizzle(process.env.DATABASE_URL!);

exports { db };