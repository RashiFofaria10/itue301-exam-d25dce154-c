
const mongoose = require("mongoose");

const allowedSlots = [
  "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30"
];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Valid doctorId is required"
    });
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({
      success: false,
      message: "Valid date is required in YYYY-MM-DD format"
    });
  }

  const appointmentDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(appointmentDate.getTime()) ||
    appointmentDate.toISOString().slice(0, 10) !== date
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment date"
    });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (appointmentDate < today) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past"
    });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment time slot"
    });
  }

  if (!["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Visit type must be in-person or video"
    });
  }

  next();
};

module.exports = validateAppointment;
