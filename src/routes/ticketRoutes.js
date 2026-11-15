import express from "express";

import {
  createNewTicket,
  getTickets,
  getTicket
} from "../controllers/ticketController.js";

const router = express.Router();

router.post("/", createNewTicket);
router.get("/", getTickets);
router.get("/:id", getTicket);

export default router;