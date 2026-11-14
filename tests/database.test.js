
import "dotenv/config";
import { pool } from "../src/config/database.js";

try {
  const result = await pool.query(
    "SELECT NOW() AS current_time, current_database() AS database"
  );

  console.log("Database connection successful!");
  console.log(result.rows[0]);
} catch (error) {
  console.error("Database connection failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
