
const Doctor = require("../models/Doctor");
const cache = require("../config/cache");

// GET ALL DOCTORS
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get("doctors");

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");
      return res.status(200).json(cachedDoctors);
    }

    const doctors = await Doctor.find().sort({ name: 1 });

    const result = {
      success: true,
      count: doctors.length,
      doctors
    };

    cache.set("doctors", result);

    res.set("X-Cache", "MISS");
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// UPDATE DOCTOR
const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    cache.del("doctors");

    res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      doctor
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  updateDoctor
};
