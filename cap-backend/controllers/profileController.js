import { db } from "../config/db.js";

/* =========================
   GET PROFILE
========================= */
export const getProfile = async (req, res) => {
  const userId = req.userId;

  const [rows] = await db.query(
    "SELECT * FROM users WHERE id = ?",
    [userId]
  );

  if (!rows.length) {
    return res.status(404).json({ error: "User not found" });
  }

  delete rows[0].password;
  res.json(rows[0]);
};

/* =========================
   UPDATE PROFILE
========================= */
export const updateProfile = async (req, res) => {
  const userId = req.userId;

  const [exists] = await db.query(
    "SELECT id FROM users WHERE id = ?",
    [userId]
  );

  if (!exists.length) {
    return res.status(404).json({ error: "User not found" });
  }

  // ✅ IMPORTANT:
  // dateOfBirth must be sent as 'YYYY-MM-DD'
  // DO NOT use new Date() or toISOString()

  delete req.body.email;

  await db.query(
    "UPDATE users SET ? WHERE id = ?",
    [req.body, userId]
  );

  const [updated] = await db.query(
    "SELECT * FROM users WHERE id = ?",
    [userId]
  );

  delete updated[0].password;

  res.json({ success: true, user: updated[0] });
};
