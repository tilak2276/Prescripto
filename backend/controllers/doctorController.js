import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import { isValidObjectId } from "../middleware/validate.js";
import { releaseDoctorSlot } from "../utils/releaseSlot.js";

const loginDoctor = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required." });
    }

    const user = await doctorModel.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({ success: true, token });
  } catch (error) {
    next(error);
  }
};

const appointmentsDoctor = async (req, res, next) => {
  try {
    const { docId } = req.body;
    const appointments = await appointmentModel
      .find({ docId })
      .sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (error) {
    next(error);
  }
};

const appointmentCancel = async (req, res, next) => {
  try {
    const { docId, appointmentId } = req.body;
    if (!isValidObjectId(appointmentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData || String(appointmentData.docId) !== String(docId)) {
      return res
        .status(403)
        .json({ success: false, message: "Unauthorized cancellation" });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true });
    await releaseDoctorSlot(
      appointmentData.docId,
      appointmentData.slotDate,
      appointmentData.slotTime
    );
    return res.json({ success: true, message: "Appointment Cancelled" });
  } catch (error) {
    next(error);
  }
};

const appointmentComplete = async (req, res, next) => {
  try {
    const { docId, appointmentId } = req.body;
    if (!isValidObjectId(appointmentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData || String(appointmentData.docId) !== String(docId)) {
      return res
        .status(403)
        .json({ success: false, message: "Unauthorized action" });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      isCompleted: true,
    });
    return res.json({ success: true, message: "Appointment Completed" });
  } catch (error) {
    next(error);
  }
};

const doctorList = async (req, res, next) => {
  try {
    const doctors = await doctorModel.find({}).select(["-password", "-email"]);
    res.json({ success: true, doctors });
  } catch (error) {
    next(error);
  }
};

const changeAvailablity = async (req, res, next) => {
  try {
    const { docId } = req.body;
    if (!isValidObjectId(docId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid doctor ID" });
    }

    const docData = await doctorModel.findById(docId);
    if (!docData) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }
    await doctorModel.findByIdAndUpdate(docId, {
      available: !docData.available,
    });
    res.json({ success: true, message: "Availability Changed" });
  } catch (error) {
    next(error);
  }
};

const doctorProfile = async (req, res, next) => {
  try {
    const { docId } = req.body;
    const profileData = await doctorModel.findById(docId).select("-password");
    if (!profileData) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }
    res.json({ success: true, profileData });
  } catch (error) {
    next(error);
  }
};

const updateDoctorProfile = async (req, res, next) => {
  try {
    const { docId, fees, address, available } = req.body;
    await doctorModel.findByIdAndUpdate(docId, {
      fees: Number(fees),
      address,
      available,
    });
    res.json({ success: true, message: "Profile Updated" });
  } catch (error) {
    next(error);
  }
};

const doctorDashboard = async (req, res, next) => {
  try {
    const { docId } = req.body;
    const appointments = await appointmentModel
      .find({ docId })
      .sort({ date: -1 });

    let earnings = 0;
    let completed = 0;
    let cancelled = 0;
    let upcoming = 0;
    const patients = new Set();

    for (const item of appointments) {
      patients.add(String(item.userId));
      if (item.isCompleted || item.payment) {
        earnings += item.amount || 0;
      }
      if (item.cancelled) cancelled += 1;
      else if (item.isCompleted) completed += 1;
      else upcoming += 1;
    }

    const dashData = {
      earnings,
      appointments: appointments.length,
      patients: patients.size,
      latestAppointments: appointments.slice(0, 8),
      analytics: {
        statusBreakdown: { completed, upcoming, cancelled },
      },
    };

    res.json({ success: true, dashData });
  } catch (error) {
    next(error);
  }
};

export {
  loginDoctor,
  appointmentsDoctor,
  appointmentCancel,
  doctorList,
  changeAvailablity,
  appointmentComplete,
  doctorDashboard,
  doctorProfile,
  updateDoctorProfile,
};
