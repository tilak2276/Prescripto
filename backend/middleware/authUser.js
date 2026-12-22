import jwt from "jsonwebtoken";

const authUser = async (req, res, next) => {
  const token = req.headers.token || req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Not Authorized. Please log in again." });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.body = req.body || {};
    req.body.userId = decoded.id;
    next();
  } catch (error) {
    const msg =
      error.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid authentication token.";
    return res.status(401).json({ success: false, message: msg });
  }
};

export default authUser;
