import jwt from "jsonwebtoken";

const authDoctor = async (req, res, next) => {
  const token =
    req.headers.dtoken || req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Not Authorized. Please log in again." });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.docId = decoded.id;
    req.body = req.body || {};
    req.body.docId = decoded.id;
    next();
  } catch (error) {
    const msg =
      error.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid doctor token.";
    return res.status(401).json({ success: false, message: msg });
  }
};

export default authDoctor;
