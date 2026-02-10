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

// Get current fertilizer rate
router.get("/rate", (req, res) => {
  try {
    const db = readDB();
    res.json({
      success: true,
      rate: db.rate || 10,
      unit: "kg per hectare"
    });
  } catch (error) {
    console.error("Get rate error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to get rate" 
    });
  }
});

// Submit fertilizer order
router.post("/order", (req, res) => {
  try {
    const { farmerId, farmerName, landArea } = req.body;
    
    if (!farmerId) {
      return res.status(400).json({ 
        success: false, 
        message: "Farmer ID is required" 
      });
    }
    
    if (!landArea || landArea <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Valid land area is required (greater than 0)" 
      });
    }
    
    const db = readDB();
    const rate = db.rate || 10;
    const quantity = parseFloat(landArea) * rate;
    
    const order = {
      id: uuidv4(),
      farmerId,
      farmerName: farmerName || `Farmer ${farmerId.slice(0, 4)}`,
      landArea: parseFloat(landArea),
      rate: rate,
      quantity: parseFloat(quantity.toFixed(2)),
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.orders.push(order);
    writeDB(db);
    
    res.json({
      success: true,
      order,
      message: "Order submitted successfully! Waiting for admin approval."
    });
    
  } catch (error) {
    console.error("Submit order error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to submit order" 
    });
  }
});

// Get farmer's orders
router.get("/orders/:farmerId", (req, res) => {
  try {
    const { farmerId } = req.params;
    const db = readDB();
    
    const farmerOrders = db.orders.filter(order => order.farmerId === farmerId);
    
    res.json({
      success: true,
      orders: farmerOrders,
      count: farmerOrders.length
    });
    
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to get orders" 
    });
  }
});

export default router;