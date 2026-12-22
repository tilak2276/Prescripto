const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_RE = /^[a-fA-F0-9]{24}$/;
const SLOT_DATE_RE = /^\d{1,2}_\d{1,2}_\d{4}$/;

export const isValidEmail = (value) =>
  typeof value === "string" && EMAIL_RE.test(value.trim());

export const isValidObjectId = (value) =>
  typeof value === "string" && OBJECT_ID_RE.test(value.trim());

export const isValidSlotDate = (value) =>
  typeof value === "string" && SLOT_DATE_RE.test(value.trim());

export const validateRegisterInput = (body = {}) => {
  const errors = [];
  if (!body.name || typeof body.name !== "string" || body.name.trim().length < 2) {
    errors.push("Name must be at least 2 characters.");
  }
  if (!isValidEmail(body.email)) {
    errors.push("Please enter a valid email address.");
  }
  if (!body.password || typeof body.password !== "string" || body.password.length < 8) {
    errors.push("Password must be at least 8 characters.");
  }
  return errors;
};

export const validateBookingInput = (body = {}) => {
  const errors = [];
  if (!isValidObjectId(body.docId)) {
    errors.push("Invalid doctor ID.");
  }
  if (!isValidSlotDate(body.slotDate)) {
    errors.push("Invalid slot date format (expected D_M_YYYY).");
  }
  if (!body.slotTime || typeof body.slotTime !== "string" || !body.slotTime.trim()) {
    errors.push("Slot time is required.");
  }
  return errors;
};

export const requireValid = (validatorFn) => (req, res, next) => {
  const errors = validatorFn(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }
  next();
};
