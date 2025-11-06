const jwt = require('jsonwebtoken');
require("dotenv").config();

// Middleware to verify JWT token on protected routes
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Expects: Bearer TOKEN

  if (token == null) return res.sendStatus(401); // 401 Unauthorized (No token)
  
  const jwtSecret = process.env.JWT_SECRET || 'YOUR_FALLBACK_SECRET_KEY';

  jwt.verify(token, jwtSecret, (err, admin) => {
    if (err) { 
      console.error("JWT Verification Error:", err.message); 
      return res.sendStatus(403); // 403 Forbidden (Invalid token)
    }
    req.admin = admin; // Attach admin payload to request
    next();
  });
};

module.exports = {
    authenticateToken
};