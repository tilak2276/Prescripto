import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt";
import validator from "validator";
import { v2 as cloudinary } from "cloudinary";
import userModel from "../models/userModel.js";
import { isValidObjectId } from "../middleware/validate.js";
import { releaseDoctorSlot } from "../utils/releaseSlot.js";

const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(
        { role: "admin", email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
      return res.json({ success: true, token });
    }
    return res
      .status(401)
      .json({ success: false, message: "Invalid credentials" });
  } catch (error) {
    next(error);
  }
};

const appointmentsAdmin = async (req, res, next) => {
  try {
    const appointments = await appointmentModel.find({}).sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (error) {
    next(error);
  }
};

const appointmentCancel = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;
    if (!isValidObjectId(appointmentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true });
    // Also release the doctor's booked slot (fixes previous slot-leak bug)
    await releaseDoctorSlot(
      appointmentData.docId,
      appointmentData.slotDate,
      appointmentData.slotTime
    );

    res.json({ success: true, message: "Appointment Cancelled" });
  } catch (error) {
    next(error);
  }
};

const addDoctor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      speciality,
      degree,
      experience,
      about,
      fees,
      address,
    } = req.body;
    const imageFile = req.file;

    if (
      !name ||
      !email ||
      !password ||
      !speciality ||
      !degree ||
      !experience ||
      !about ||
      !fees ||
      !address
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Missing Details" });
    }

    if (!validator.isEmail(email)) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email" });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a strong password (min 8 chars)" });
    }
    if (!imageFile) {
      return res
        .status(400)
        .json({ success: false, message: "Doctor profile image is required." });
    }

    const existing = await doctorModel.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "A doctor with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
      resource_type: "image",
    });

    const doctorData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      image: imageUpload.secure_url,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees: Number(fees),
      address: typeof address === "string" ? JSON.parse(address) : address,
      date: Date.now(),
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();
    res.status(201).json({ success: true, message: "Doctor Added" });
  } catch (error) {
    next(error);
  }
};

const allDoctors = async (req, res, next) => {
  try {
    const doctors = await doctorModel.find({}).select("-password");
    res.json({ success: true, doctors });
  } catch (error) {
    next(error);
  }
};

const adminDashboard = async (req, res, next) => {
  try {
    const [doctors, users, appointments] = await Promise.all([
      doctorModel.find({}).select("speciality available"),
      userModel.find({}).select("_id"),
      appointmentModel.find({}).sort({ date: -1 }),
    ]);

    let completed = 0;
    let cancelled = 0;
    let upcoming = 0;
    let revenue = 0;
    const bySpecialityMap = {};

    for (const appt of appointments) {
      const spec = appt.docData?.speciality || "General";
      if (!bySpecialityMap[spec]) {
        bySpecialityMap[spec] = { speciality: spec, bookings: 0, revenue: 0 };
      }
      bySpecialityMap[spec].bookings += 1;

      if (appt.cancelled) {
        cancelled += 1;
      } else if (appt.isCompleted) {
        completed += 1;
        revenue += appt.amount || 0;
        bySpecialityMap[spec].revenue += appt.amount || 0;
      } else {
        upcoming += 1;
        if (appt.payment) {
          revenue += appt.amount || 0;
          bySpecialityMap[spec].revenue += appt.amount || 0;
        }
      }
    }

    const dashData = {
      doctors: doctors.length,
      appointments: appointments.length,
      patients: users.length,
      latestAppointments: appointments.slice(0, 8),
      analytics: {
        revenue,
        statusBreakdown: { completed, upcoming, cancelled },
        bySpeciality: Object.values(bySpecialityMap).sort(
          (a, b) => b.bookings - a.bookings
        ),
      },
    };

    res.json({ success: true, dashData });
  } catch (error) {
    next(error);
  }
};

export {
  loginAdmin,
  appointmentsAdmin,
  appointmentCancel,
  addDoctor,
  allDoctors,
  adminDashboard,
};
