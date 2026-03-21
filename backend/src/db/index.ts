
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const dburl=process.env.DATABASE_URL;
if (!dburl) {
  throw new Error("DATABASE_URL environment variable is not set");
}
const sql = neon(dburl);


export const db = drizzle(sql, { schema });