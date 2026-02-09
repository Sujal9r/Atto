import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizePermissions } from "../middlewares/permissionMiddleware.js";
import { PERMISSIONS } from "../utils/roles.js";
import { clockIn, clockOut } from "../controllers/attendanceController.js";

const router = express.Router();

router.post(
  "/attendance/clock-in",
  protect,
  authorizePermissions(PERMISSIONS.ATTENDANCE_CLOCK),
  clockIn
);

router.post(
  "/attendance/clock-out",
  protect,
  authorizePermissions(PERMISSIONS.ATTENDANCE_CLOCK),
  clockOut
);

export default router;
