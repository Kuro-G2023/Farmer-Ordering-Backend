import express from "express";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();
const dbPath = path.join(process.cwd(), 'db.json');

const readDB = () => {
  const data = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(data);
};

const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

// Farmer login/register
router.post("/farmer/login", (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    // Validate input
    if (!phone || !otp) {
      return res.status(400).json({ 
        success: false, 
        message: "Phone and OTP are required" 
      });
    }
    
    // For demo: any OTP works for farmers
    // In real app, verify OTP here
    const db = readDB();
    
    // Check if farmer exists
    let farmer = db.farmers.find(f => f.phone === phone);
    
    if (!farmer) {
      // Register new farmer
      farmer = {
        id: uuidv4(),
        phone,
        name: `Farmer ${phone.slice(-4)}`,
        createdAt: new Date().toISOString()
      };
      db.farmers.push(farmer);
      writeDB(db);
    }
    
    res.json({
      success: true,
      role: "farmer",
      farmer,
      token: `demo-farmer-token-${farmer.id}`,
      message: "Login successful"
    });
    
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Login failed" 
    });
  }
});

// Admin login
router.post("/admin/login", (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    if (phone === "25078815000" && otp === "0001") {
      res.json({
        success: true,
        role: "admin",
        token: "demo-admin-token",
        admin: { phone, id: "admin1" },
        message: "Admin login successful"
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Invalid admin credentials. Use phone: 25078815000, OTP: 0001"
      });
    }
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Admin login failed" 
    });
  }
});

export default router;