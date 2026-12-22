import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import userRouter from "./routes/userRoute.js";
import doctorRouter from "./routes/doctorRoute.js";
import adminRouter from "./routes/adminRoute.js";
import securityHeaders from "./middleware/security.js";
import { createRateLimiter } from "./middleware/rateLimiter.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 4000;

connectDB();
connectCloudinary();

app.disable("x-powered-by");
app.use(securityHeaders);
app.use(express.json({ limit: "2mb" }));
app.use(cors());
app.use(createRateLimiter({ windowMs: 60 * 1000, max: 180 }));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// OpenAPI spec & interactive Swagger UI (loaded cleanly via CDN)
const openApiPath = path.join(__dirname, "docs", "openapi.json");
app.get("/api-docs/openapi.json", (req, res) => {
  res.type("application/json").send(fs.readFileSync(openApiPath, "utf8"));
});
app.get("/api-docs", (req, res) => {
  res.type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Prescripto API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body style="margin:0">
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({ url: "/api-docs/openapi.json", dom_id: "#swagger-ui" });
  </script>
</body>
</html>`);
});

// API routes
app.use("/api/user", userRouter);
app.use("/api/admin", adminRouter);
app.use("/api/doctor", doctorRouter);

app.get("/", (req, res) => {
  res.send("Prescripto API Working — visit /api-docs for OpenAPI documentation.");
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, () => console.log(`Server started on PORT:${port}`));
