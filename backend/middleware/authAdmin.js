import jwt from "jsonwebtoken";

const authAdmin = async (req, res, next) => {
  try {
    const token =
      req.headers.atoken || req.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not Authorized. Please log in again." });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const isValidStructured =
      decoded &&
      typeof decoded === "object" &&
      decoded.role === "admin" &&
      decoded.email === process.env.ADMIN_EMAIL;

    if (!isValidStructured) {
      return res
        .status(403)
        .json({ success: false, message: "Admin access required." });
    }
    next();
  } catch (error) {
    const msg =
      error.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid admin token.";
    return res.status(401).json({ success: false, message: msg });
  }
};

export default authAdmin;
