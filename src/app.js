import express from "express";
import ticketRoutes from "./routes/ticketRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy💝",
    service: "Weighsoft Weigh Ticket API"
  });
});

app.use("/tickets", ticketRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found.⛓️‍💥"
  });
});

app.use(errorHandler);

export default app;