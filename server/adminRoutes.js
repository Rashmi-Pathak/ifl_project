const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authenticateToken } = require('./middleware'); // Import middleware

// Middleware to pass dbPool and inject JWT secret
const setDbPool = (dbPool) => (req, res, next) => {
    req.dbPool = dbPool;
    next();
};

// ===================================
// 1. ADMIN LOGIN (Not Protected)
// ===================================

router.post("/login", async (req, res) => {
  const email = req.body.email?.trim(); const password = req.body.password?.trim();
  if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
  try {
    const [adminRows] = await req.dbPool.query("SELECT * FROM Admins WHERE email = ?", [email]);
    if (adminRows.length === 0) return res.status(401).json({ message: "Invalid credentials." });
    const admin = adminRows[0];
    // FIX: This comparison is where the hash issue was, but with local hash generation, it should work now
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash); 
    if (!isPasswordValid) return res.status(401).json({ message: "Invalid credentials." });
    
    const jwtSecret = process.env.JWT_SECRET || 'YOUR_FALLBACK_SECRET_KEY';
    const token = jwt.sign({ adminId: admin.admin_id, email: admin.email, role: admin.role }, jwtSecret, { expiresIn: '1h' });
    
    res.json({ message: "Login successful", token: token, admin: { id: admin.admin_id, email: admin.email, name: admin.full_name, role: admin.role } });
  } catch (err) { 
    console.error("Error during admin login:", err); 
    // This is the error that likely causes the 'stuck' login
    res.status(500).json({ error: "Server error during login", details: err.message }); 
  }
});

// ===================================
// 2. PROTECTED ADMIN CRUD ROUTES
// ===================================
// All routes below use the JWT middleware
router.use(authenticateToken); 

// --- ADMIN TEAMS ---
router.get("/teams", async (req, res) => { /* ... */ });
router.post("/teams", async (req, res) => { /* ... */ });
router.put("/teams/:id", async (req, res) => { /* ... */ });
router.delete("/teams/:id", async (req, res) => { /* ... */ });

// --- ADMIN PLAYERS ---
router.get("/players", async (req, res) => { /* ... */ });
router.post("/players", async (req, res) => { /* ... */ });
router.put("/players/:id", async (req, res) => { /* ... */ });
router.delete("/players/:id", async (req, res) => { /* ... */ });

// --- ADMIN MATCHES & EVENTS ---
router.get("/matches", async (req, res) => { /* ... */ });
router.post("/matches", async (req, res) => { /* ... */ });
router.put("/matches/:id", async (req, res) => { /* ... */ });
router.delete("/matches/:id", async (req, res) => { /* ... */ });

router.get("/matches/:id/players", async (req, res) => { /* ... */ });
router.post("/matches/events", async (req, res) => { /* ... */ });
router.delete("/matches/events/:id", async (req, res) => { /* ... */ });

// --- ADMIN NEWS ---
router.get("/news", async (req, res) => { /* ... */ });
router.post("/news", async (req, res) => { /* ... */ });
router.put("/news/:id", async (req, res) => { /* ... */ });
router.delete("/news/:id", async (req, res) => { /* ... */ });

// --- ADMIN VIDEOS ---
router.get("/videos", async (req, res) => { /* ... */ });
router.post("/videos", async (req, res) => { /* ... */ });
router.put("/videos/:id", async (req, res) => { /* ... */ });
router.delete("/videos/:id", async (req, res) => { /* ... */ });

// --- ADMIN VENUES ---
router.get("/venues", async (req, res) => { /* ... */ });

module.exports = {
    setDbPool,
    router
};