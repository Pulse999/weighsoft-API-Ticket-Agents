let tickets = [];
let nextId = 1;

export function createTicket(grossWeight, tareWeight) {
  const ticket = {
    id: nextId++,
    grossWeight,
    tareWeight,
    netWeight: grossWeight - tareWeight,
    createdAt: new Date().toISOString()
  };

  tickets.push(ticket);

  return ticket;
}

export function getAllTickets() {
  return tickets;
}

export function getTicketById(id) {
  return tickets.find(ticket => ticket.id === id);
}

export function resetTickets() {
  tickets = [];
  nextId = 1;
}