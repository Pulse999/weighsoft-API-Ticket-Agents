import {
  createTicket,
  getAllTickets,
  getTicketById
} from "../services/ticketService.js";

export function createNewTicket(req, res, next) {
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

    const ticket = createTicket(grossWeight, tareWeight);

    return res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
}

export function getTickets(req, res) {
  res.status(200).json(getAllTickets());
}

export function getTicket(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Ticket ID must be a positive integer."
    });
  }

  const ticket = getTicketById(id);

  if (!ticket) {
    return res.status(404).json({
      error: "Ticket not found."
    });
  }

  res.status(200).json(ticket);
}