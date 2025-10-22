const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ==========================
// REGISTER ROUTE
// ==========================
router.post('/register', async (req, res) => {
  try {
    const { username, email, phone, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      email,
      phone,
      password: hashed
    });

    console.log("✅ New user registered:", user.username);

    res.json({
      success: true,
      user: { id: user._id, username: user.username }
    });
  } catch (err) {
    console.error("❌ Registration error:", err.message);
    res.status(400).json({ success: false, error: err.message });
  }
});

// ==========================
// LOGIN ROUTE
// ==========================
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log("🔹 Login attempt:", username, password);

    // Find user by trimmed username
    const user = await User.findOne({ username: username.trim() });
    console.log("🔹 Found user:", user ? user.username : "❌ None");

    if (!user) return res.status(404).json({ error: 'User not found' });

    // Compare password with hash
    const ok = await bcrypt.compare(password, user.password);
    console.log("🔹 Password match:", ok);

    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    // Create token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log("✅ Login successful for:", user.username);

    res.json({
      token,
      user: { id: user._id, username: user.username }
    });
  } catch (err) {
    console.error("❌ Error in /login:", err.message);
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
