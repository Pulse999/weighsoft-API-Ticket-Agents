
import "dotenv/config";
import app from "./app.js";
import { pool } from "./config/database.js";

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Verify the PostgreSQL connection before starting the API.
    await pool.query("SELECT 1");

    console.log("PostgreSQL database connected successfully.");

    app.listen(PORT, () => {
      console.log(`Weigh Ticket API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start API:", error.message);
    process.exit(1);
  }
}

startServer();
