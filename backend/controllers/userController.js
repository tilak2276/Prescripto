import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import { v2 as cloudinary } from "cloudinary";
import Stripe from "stripe";
import Razorpay from "razorpay";
import { isValidObjectId } from "../middleware/validate.js";
import { releaseDoctorSlot } from "../utils/releaseSlot.js";

const TOKEN_TTL = "7d";

// Lazy gateway initialization so missing keys never crash server startup
const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Missing Details" });
    }
    if (!validator.isEmail(normalizedEmail)) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email" });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a strong password (min 8 chars)" });
    }

    const existing = await userModel.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "An account with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });
    const user = await newUser.save();
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: TOKEN_TTL,
    });

    res.status(201).json({ success: true, token });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required." });
    }

    const user = await userModel.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: TOKEN_TTL,
    });
    res.json({ success: true, token });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const userData = await userModel.findById(userId).select("-password");
    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, userData });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { userId, name, phone, address, dob, gender } = req.body;
    const imageFile = req.file;

    if (!name || !phone || !dob || !gender) {
      return res.status(400).json({ success: false, message: "Data Missing" });
    }

    let parsedAddress = address;
    if (typeof address === "string") {
      try {
        parsedAddress = JSON.parse(address);
      } catch {
        return res
          .status(400)
          .json({ success: false, message: "Invalid address format" });
      }
    }

    await userModel.findByIdAndUpdate(userId, {
      name: name.trim(),
      phone,
      address: parsedAddress,
      dob,
      gender,
    });

    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      await userModel.findByIdAndUpdate(userId, {
        image: imageUpload.secure_url,
      });
    }

    res.json({ success: true, message: "Profile Updated" });
  } catch (error) {
    next(error);
  }
};

// Atomic slot reservation prevents race conditions / double booking
const bookAppointment = async (req, res, next) => {
  try {
    const { userId, docId, slotDate, slotTime } = req.body;
    const slotKey = `slots_booked.${slotDate}`;

    const reservedDoctor = await doctorModel
      .findOneAndUpdate(
        {
          _id: docId,
          available: true,
          [slotKey]: { $ne: slotTime },
        },
        {
          $push: { [slotKey]: slotTime },
        },
        { new: true }
      )
      .select("-password");

    if (!reservedDoctor) {
      const existingDoc = await doctorModel.findById(docId).select("available");
      if (!existingDoc) {
        return res
          .status(404)
          .json({ success: false, message: "Doctor not found" });
      }
      if (!existingDoc.available) {
        return res
          .status(400)
          .json({ success: false, message: "Doctor Not Available" });
      }
      return res
        .status(409)
        .json({ success: false, message: "Slot Not Available" });
    }

    try {
      const userData = await userModel.findById(userId).select("-password");
      if (!userData) {
        await releaseDoctorSlot(docId, slotDate, slotTime);
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      const docSnapshot = reservedDoctor.toObject();
      delete docSnapshot.slots_booked;

      const appointmentData = {
        userId,
        docId,
        userData,
        docData: docSnapshot,
        amount: docSnapshot.fees,
        slotTime,
        slotDate,
        date: Date.now(),
      };

      const newAppointment = new appointmentModel(appointmentData);
      await newAppointment.save();

      res.status(201).json({
        success: true,
        message: "Appointment Booked",
        appointmentId: newAppointment._id,
      });
    } catch (saveError) {
      // Roll back the reserved slot if saving the appointment fails
      await releaseDoctorSlot(docId, slotDate, slotTime);
      throw saveError;
    }
  } catch (error) {
    next(error);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const { userId, appointmentId } = req.body;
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
    if (String(appointmentData.userId) !== String(userId)) {
      return res
        .status(403)
        .json({ success: false, message: "Unauthorized action" });
    }
    if (appointmentData.cancelled) {
      return res
        .status(400)
        .json({ success: false, message: "Appointment already cancelled" });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true });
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

const listAppointment = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const appointments = await appointmentModel
      .find({ userId })
      .sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (error) {
    next(error);
  }
};

const paymentRazorpay = async (req, res, next) => {
  try {
    const razorpayInstance = getRazorpay();
    if (!razorpayInstance) {
      return res
        .status(503)
        .json({ success: false, message: "Razorpay is not configured on the server." });
    }

    const { appointmentId } = req.body;
    if (!isValidObjectId(appointmentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData || appointmentData.cancelled) {
      return res.status(404).json({
        success: false,
        message: "Appointment cancelled or not found",
      });
    }

    const options = {
      amount: appointmentData.amount * 100,
      currency: process.env.CURRENCY || "INR",
      receipt: appointmentId,
    };

    const order = await razorpayInstance.orders.create(options);
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

const verifyRazorpay = async (req, res, next) => {
  try {
    const razorpayInstance = getRazorpay();
    if (!razorpayInstance) {
      return res
        .status(503)
        .json({ success: false, message: "Razorpay is not configured on the server." });
    }

    const { razorpay_order_id } = req.body;
    if (!razorpay_order_id) {
      return res
        .status(400)
        .json({ success: false, message: "Missing Razorpay order ID" });
    }

    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);
    if (orderInfo.status === "paid") {
      await appointmentModel.findByIdAndUpdate(orderInfo.receipt, {
        payment: true,
      });
      res.json({ success: true, message: "Payment Successful" });
    } else {
      res.status(400).json({ success: false, message: "Payment Failed" });
    }
  } catch (error) {
    next(error);
  }
};

const paymentStripe = async (req, res, next) => {
  try {
    const stripeInstance = getStripe();
    if (!stripeInstance) {
      return res
        .status(503)
        .json({ success: false, message: "Stripe is not configured on the server." });
    }

    const { appointmentId } = req.body;
    const { origin } = req.headers;

    if (!isValidObjectId(appointmentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData || appointmentData.cancelled) {
      return res.status(404).json({
        success: false,
        message: "Appointment cancelled or not found",
      });
    }

    const currency = (process.env.CURRENCY || "INR").toLowerCase();
    const session = await stripeInstance.checkout.sessions.create({
      success_url: `${origin}/verify?success=true&appointmentId=${appointmentData._id}`,
      cancel_url: `${origin}/verify?success=false&appointmentId=${appointmentData._id}`,
      line_items: [
        {
          price_data: {
            currency,
            product_data: {
              name: `Appointment with ${appointmentData.docData.name}`,
            },
            unit_amount: appointmentData.amount * 100,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
    });

    res.json({ success: true, session_url: session.url });
  } catch (error) {
    next(error);
  }
};

const verifyStripe = async (req, res, next) => {
  try {
    const { appointmentId, success } = req.body;
    if (!isValidObjectId(appointmentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid appointment ID" });
    }

    if (success === "true") {
      await appointmentModel.findByIdAndUpdate(appointmentId, { payment: true });
      return res.json({ success: true, message: "Payment Successful" });
    }

    res.status(400).json({ success: false, message: "Payment Failed" });
  } catch (error) {
    next(error);
  }
};

export {
  loginUser,
  registerUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  paymentRazorpay,
  verifyRazorpay,
  paymentStripe,
  verifyStripe,
};
