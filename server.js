import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import routes
import authRoutes from "./routes/auth.js";
import farmerRoutes from "./routes/farmer.js";
import adminRoutes from "./routes/admin.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Ensure db.json exists
const dbPath = path.join(__dirname, 'db.json');
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify({
    farmers: [],
    orders: [],
    rate: 10,
    admins: [{ phone: "25078815000", otp: "0001", id: "admin1" }]
  }, null, 2));
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/farmer", farmerRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ 
    message: "Farmer Ordering System API",
    version: "1.0.0",
    endpoints: [
      "POST /api/auth/farmer/login",
      "POST /api/auth/admin/login",
      "POST /api/farmer/order",
      "GET /api/farmer/orders/:farmerId",
      "GET /api/farmer/rate",
      "POST /api/admin/rate",
      "GET /api/admin/orders",
      "PUT /api/admin/order/:id",
      "GET /api/admin/stats"
    ]
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`📊 API Documentation: http://localhost:${PORT}`);
});