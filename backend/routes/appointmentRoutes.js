
const express = require("express");
const router = express.Router();

const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} = require("../controllers/appointmentController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

// Patient routes
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  bookAppointment
);

router.get(
  "/my",
  authGuard,
  authorize("patient"),
  getMyAppointments
);

router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  cancelAppointment
);

// Doctor route
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  updateAppointmentStatus
);

module.exports = router;
