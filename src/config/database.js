
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from environment variables.");
}

const databaseUrl = new URL(process.env.DATABASE_URL);

if (process.env.NODE_ENV === "test") {
  const safeTestDatabase =
  databaseUrl.hostname === "127.0.0.1" &&
  databaseUrl.port === "5433" &&
  databaseUrl.pathname === "/weighsoft_test" &&
  databaseUrl.username === "weighsoft_test";

  if (!safeTestDatabase) {
    throw new Error(
      "Unsafe test database connection. Tests must use the isolated local database."
    );
  }
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});
