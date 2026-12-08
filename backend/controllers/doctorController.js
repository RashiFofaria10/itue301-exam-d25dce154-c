const Doctor = require("../models/Doctor");

// GET ALL DOCTORS
const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE DOCTOR
const updateDoctor = async (req, res, next) => {
  try {
    const { name, specialization, consultationFee, isAvailable } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (specialization !== undefined) updates.specialization = specialization;
    if (consultationFee !== undefined) updates.consultationFee = consultationFee;
    if (isAvailable !== undefined) updates.isAvailable = isAvailable;

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      doctor
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, updateDoctor };