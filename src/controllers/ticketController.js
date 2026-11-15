
import {
  createTicket,
  getAllTickets,
  getTicketById
} from "../services/ticketService.js";

export async function createNewTicket(req, res, next) {
  try {
    const { grossWeight, tareWeight } = req.body;

    if (
      typeof grossWeight !== "number" ||
      typeof tareWeight !== "number" ||
      !Number.isFinite(grossWeight) ||
      !Number.isFinite(tareWeight)
    ) {
      return res.status(400).json({
        error: "Gross weight and tare weight must be valid numbers."
      });
    }

    if (grossWeight <= 0 || tareWeight < 0) {
      return res.status(400).json({
        error: "Gross weight must be positive and tare weight cannot be negative."
      });
    }

    if (grossWeight <= tareWeight) {
      return res.status(400).json({
        error: "Gross weight must be greater than tare weight."
      });
    }

    const ticket = await createTicket(grossWeight, tareWeight);

    return res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function getTickets(req, res, next) {
  try {
    const tickets = await getAllTickets();

    return res.status(200).json(tickets);
  } catch (error) {
    next(error);
  }
}

export async function getTicket(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Ticket ID must be a positive integer."
      });
    }

    const ticket = await getTicketById(id);

    if (!ticket) {
      return res.status(404).json({
        error: "Ticket not found."
      });
    }

    return res.status(200).json(ticket);
  } catch (error) {
    next(error);
  }
}
