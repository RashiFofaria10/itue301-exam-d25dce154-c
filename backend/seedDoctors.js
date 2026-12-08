const dotenv = require("dotenv");
dotenv.config();

const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Doctor.deleteMany({});

    await Doctor.insertMany([
      {
        name: "Dr. Amit Shah",
        specialization: "Cardiologist",
        consultationFee: 1000,
        isAvailable: true
      },
      {
        name: "Dr. Priya Patel",
        specialization: "Dermatologist",
        consultationFee: 800,
        isAvailable: true
      },
      {
        name: "Dr. Rahul Mehta",
        specialization: "Neurologist",
        consultationFee: 1500,
        isAvailable: false
      }
    ]);

    console.log("3 Doctors Seeded Successfully");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();