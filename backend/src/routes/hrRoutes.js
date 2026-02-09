import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizePermissions } from "../middlewares/permissionMiddleware.js";
import { PERMISSIONS } from "../utils/roles.js";
import { getEmployees, getAttendance } from "../controllers/hrController.js";

const router = express.Router();

router.use(protect);

router.get(
  "/hr/employees",
  authorizePermissions(PERMISSIONS.VIEW_HR_EMPLOYEES),
  getEmployees
);

router.get(
  "/hr/attendance",
  authorizePermissions(PERMISSIONS.VIEW_HR_ATTENDANCE),
  getAttendance
);

export default router;
