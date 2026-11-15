
import { pool } from "../config/database.js";

export async function createTicket(grossWeight, tareWeight) {
  const netWeight = grossWeight - tareWeight;

  const result = await pool.query(
    `INSERT INTO weigh_tickets
      (gross_weight, tare_weight, net_weight)
     VALUES ($1, $2, $3)
     RETURNING
       id,
       gross_weight AS "grossWeight",
       tare_weight AS "tareWeight",
       net_weight AS "netWeight",
       created_at AS "createdAt"`,
    [grossWeight, tareWeight, netWeight]
  );

  return result.rows[0];
}

export async function getAllTickets() {
  const result = await pool.query(
    `SELECT
       id,
       gross_weight AS "grossWeight",
       tare_weight AS "tareWeight",
       net_weight AS "netWeight",
       created_at AS "createdAt"
     FROM weigh_tickets
     ORDER BY id ASC`
  );

  return result.rows;
}

export async function getTicketById(id) {
  const result = await pool.query(
    `SELECT
       id,
       gross_weight AS "grossWeight",
       tare_weight AS "tareWeight",
       net_weight AS "netWeight",
       created_at AS "createdAt"
     FROM weigh_tickets
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
}
