import express from "express";
import fs from "fs";
import path from "path";

const router = express.Router();
const dbPath = path.join(process.cwd(), 'db.json');

const readDB = () => {
  const data = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(data);
};

const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

// Set fertilizer rate
router.post("/rate", (req, res) => {
  try {
    const { rate } = req.body;
    
    if (!rate || rate <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Valid rate is required (greater than 0)" 
      });
    }
    
    const db = readDB();
    db.rate = parseFloat(rate);
    writeDB(db);
    
    res.json({
      success: true,
      rate: db.rate,
      message: `Fertilizer rate updated to ${db.rate} kg per hectare`
    });
    
  } catch (error) {
    console.error("Set rate error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to update rate" 
    });
  }
});

// Get all orders
router.get("/orders", (req, res) => {
  try {
    const db = readDB();
    res.json({
      success: true,
      orders: db.orders || [],
      count: db.orders.length
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to get orders" 
    });
  }
});

// Update order status
router.put("/order/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!["approved", "declined", "pending"].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid status. Use: approved, declined, or pending" 
      });
    }
    
    const db = readDB();
    const orderIndex = db.orders.findIndex(o => o.id === id);
    
    if (orderIndex === -1) {
      return res.status(404).json({ 
        success: false, 
        message: "Order not found" 
      });
    }
    
    db.orders[orderIndex].status = status;
    db.orders[orderIndex].updatedAt = new Date().toISOString();
    writeDB(db);
    
    res.json({
      success: true,
      order: db.orders[orderIndex],
      message: `Order ${status} successfully`
    });
    
  } catch (error) {
    console.error("Update order error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to update order" 
    });
  }
});

// Get dashboard statistics
router.get("/stats", (req, res) => {
  try {
    const db = readDB();
    const orders = db.orders || [];
    
    const stats = {
      total: orders.length,
      approved: orders.filter(o => o.status === "approved").length,
      declined: orders.filter(o => o.status === "declined").length,
      pending: orders.filter(o => o.status === "pending").length,
      totalLandArea: orders.reduce((sum, o) => sum + (o.landArea || 0), 0),
      totalFertilizer: orders.reduce((sum, o) => sum + (o.quantity || 0), 0)
    };
    
    // Calculate percentage
    if (stats.total > 0) {
      stats.approvedPercentage = ((stats.approved / stats.total) * 100).toFixed(1);
      stats.declinedPercentage = ((stats.declined / stats.total) * 100).toFixed(1);
      stats.pendingPercentage = ((stats.pending / stats.total) * 100).toFixed(1);
    } else {
      stats.approvedPercentage = 0;
      stats.declinedPercentage = 0;
      stats.pendingPercentage = 0;
    }
    
    res.json({
      success: true,
      stats,
      currentRate: db.rate || 10
    });
    
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to get statistics" 
    });
  }
});

export default router;