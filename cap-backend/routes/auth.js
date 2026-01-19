import express from "express";
import bcrypt from "bcrypt";
import { db } from "../config/db.js";

const router = express.Router();

/* =========================
   SIGNUP
========================= */
router.post("/signup", async (req, res) => {
  const {
    email,
    password,
    fullName,
    phone,
    dateOfBirth,
    pan,
    addressLine1,
    addressLine2,
    city,
    state,
    pincode,
    riskProfile,
  } = req.body;

  if (!phone || !password || !fullName) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const [existing] = await db.query(
    "SELECT id FROM users WHERE phone = ?",
    [phone]
  );

  if (existing.length) {
    return res.status(409).json({ error: "User already exists" });
  }

  // Format the dateOfBirth to YYYY-MM-DD (without time and timezone)
  if (dateOfBirth) {
    const formattedDateOfBirth = new Date(dateOfBirth).toISOString().split('T')[0]; // 'YYYY-MM-DD'
    req.body.dateOfBirth = formattedDateOfBirth;
  }

  const hashed = await bcrypt.hash(password, 10);

  const [result] = await db.query(
    `INSERT INTO users
     (email, phone, password, fullName, dateOfBirth, pan, addressLine1, addressLine2, city, state, pincode, riskProfile)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      email,
      phone,
      hashed,
      fullName,
      req.body.dateOfBirth,
      pan,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      riskProfile,
    ]
  );

  const [user] = await db.query(
    "SELECT * FROM users WHERE id = ?",
    [result.insertId]
  );

  delete user[0].password;
  res.json({ user: user[0], token: "dev-token" });
});


/* =========================
   LOGIN
========================= */
router.post("/login", async (req, res) => {
  const { phone, password } = req.body;

  const [rows] = await db.query(
    "SELECT * FROM users WHERE phone = ?",
    [phone]
  );

  if (!rows.length) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const user = rows[0];
  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  delete user.password;
  res.json({ user, token: "dev-token" });
});

export default router;
