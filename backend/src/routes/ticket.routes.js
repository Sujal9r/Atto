import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";


import {
  createTicket,
  deleteTicket,
  assignTicket,
  updateTicketStatus,
  updateMyTicketStatus,
  getMyTickets,
  getAllTickets,
} from "../controllers/ticket.controller.js";

const router = express.Router();

/* ================= ADMIN ROUTES ================= */

// Create ticket
router.post(
  "/create",
  protect,
  authorizeRoles("admin"),
  createTicket
);

// Delete ticket
router.delete(
  "/:id",
   protect,
   authorizeRoles("admin"),
    deleteTicket
  );

// Assign ticket to user
router.put(
  "/assign/:id",
  protect,
  authorizeRoles("admin"),
  assignTicket
);

// Update ticket status (admin)
router.put(
  "/status/:id",
  protect,
  authorizeRoles("admin", "superadmin"),
  updateTicketStatus
);

// Get all tickets (admin)
router.get(
  "/all",
  protect,
  authorizeRoles("admin", "superadmin"),
  getAllTickets
);

/* ================= USER ROUTES ================= */

// User: view assigned tickets
router.get(
  "/my",
  protect,
  getMyTickets
);

// User: update own ticket status
router.put(
  "/my/:id",
  protect,
  updateMyTicketStatus
);

export default router;
