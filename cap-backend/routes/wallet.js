import express from "express";
import { db } from "../config/db.js";
import crypto from "crypto";
import { razorpay } from "../config/razorpay.js";



const router = express.Router();

/* ================= ENSURE WALLET ================= */
async function ensureWallet(userId) {
  // First check if user exists
  const [userRows] = await db.query(
    "SELECT id FROM users WHERE id = ?",
    [userId]
  );

  if (userRows.length === 0) {
    throw new Error("User does not exist");
  }

  // Now ensure wallet exists for that user
  const [walletRows] = await db.query(
    "SELECT id FROM wallets WHERE user_id = ?",
    [userId]
  );

  if (walletRows.length === 0) {
    await db.query(
      "INSERT INTO wallets (user_id, balance, locked_balance) VALUES (?, 0, 0)",
      [userId]
    );
  }
}

/* ================= GET WALLET ================= */
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    await ensureWallet(userId);
    const [[wallet]] = await db.query(
      "SELECT balance, locked_balance FROM wallets WHERE user_id = ?",
      [userId]
    );
    res.json(wallet || { balance: 0, locked_balance: 0 });
  } catch (err) {
    console.error("Get wallet error:", err);
    res.status(500).json({ error: "Failed to fetch wallet" });
  }
});

/* ============== GET TRANSACTIONS ============== */
router.get("/:userId/transactions", async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT * FROM wallet_transactions
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Transactions error:", err);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

/* ========== CREATE RAZORPAY ORDER ========== */
router.post("/:userId/create-order", async (req, res) => {
  const { userId } = req.params;
  const { amount } = req.body;

  if (!amount || amount <= 0)
    return res.status(400).json({ error: "Invalid amount" });

  try {
    console.log(`Received request to create order for user ${userId} with amount: ${amount}`);

    // Ensure the wallet for the user exists
    await ensureWallet(userId);

    const paiseAmount = Math.round(amount * 100);

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: paiseAmount,
      currency: "INR",
      receipt: `wallet_${userId}_${Date.now()}`
    });

    // Log the order returned by Razorpay
    console.log("Razorpay order created:", order);

    await db.query(
      `INSERT INTO razorpay_orders
       (user_id, razorpay_order_id, amount, status)
       VALUES (?, ?, ?, 'created')`,
      [userId, order.id, amount]
    );

    res.json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      order
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ error: "Order creation failed" });
  }
});

/* ========== VERIFY PAYMENT & CREDIT WALLET ========== */
router.post("/:userId/verify-payment", async (req, res) => {
  const { userId } = req.params;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  try {
    const [[order]] = await db.query(
      "SELECT * FROM razorpay_orders WHERE razorpay_order_id = ?",
      [razorpay_order_id]
    );

    if (!order)
      return res.status(400).json({ error: "Order not found" });

    if (order.status === "paid")
      return res.status(400).json({ error: "Order already processed" });

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(sign)
      .digest("hex");

    if (expectedSign !== razorpay_signature)
      return res.status(400).json({ error: "Invalid signature" });

    await db.query(
      `UPDATE razorpay_orders
       SET status='paid',
           razorpay_payment_id=?,
           paid_at=NOW()
       WHERE razorpay_order_id=?`,
      [razorpay_payment_id, razorpay_order_id]
    );

    await ensureWallet(userId);

    // ✅ CREDIT IN RUPEES (NOT PAISE)
    await db.query(
      "UPDATE wallets SET balance = balance + ? WHERE user_id = ?",
      [order.amount, userId]
    );

    await db.query(
      `INSERT INTO wallet_transactions
       (user_id, type, amount, description)
       VALUES (?, 'credit', ?, ?)`,

      [userId, order.amount, "Deposit via Razorpay"]
    );

    res.json({ success: true });
  } catch (err) {
    console.error("Verify payment error:", err);
    res.status(500).json({ error: "Payment verification failed" });
  }
});

/* ================= WITHDRAW ================= */
router.post("/:userId/withdraw", async (req, res) => {
  const { userId } = req.params;
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: "Invalid amount" });
  }

  try {
    await ensureWallet(userId);

    // 1️⃣ Check wallet balance
    const [[wallet]] = await db.query(
      "SELECT balance FROM wallets WHERE user_id = ?",
      [userId]
    );

    if (!wallet || wallet.balance < amount) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    // 2️⃣ Fetch registered bank account
    const [[bank]] = await db.query(
      `SELECT bank_name, account_number, ifsc
       FROM users
       WHERE id = ?`,
      [userId]
    );

    if (!bank?.account_number || !bank?.ifsc) {
      return res.status(400).json({
        error: "No registered bank account found"
      });
    }

    // 3️⃣ Deduct wallet balance
    await db.query(
      "UPDATE wallets SET balance = balance - ? WHERE user_id = ?",
      [amount, userId]
    );

    // 4️⃣ Record withdrawal transaction
    await db.query(
      `INSERT INTO wallet_transactions
       (user_id, type, amount, description)
       VALUES (?, 'debit', ?, ?)`,

      [
        userId,
        amount,
        `Withdrawal to bank A/C ****${bank.account_number.slice(-4)}`
      ]
    );

    // 5️⃣ Trigger Razorpay Payouts (bank transfer)
    const payout = {
      account_number: bank.account_number,
      ifsc: bank.ifsc,
      amount: amount * 100,  // Convert to paise (Razorpay Payouts requires paise)
      currency: "INR",
      purpose: "Withdrawal"
    };

    // Initiate the payout to the user's bank account
    const payoutRes = await razorpayPayouts.create(payout);

    // Handle the payout response
    if (payoutRes.status === "successful") {
      console.log("Payout successful:", payoutRes);
      res.json({
        success: true,
        message: "Withdrawal successful, funds transferred to bank account"
      });
    } else {
      console.error("Payout failed:", payoutRes);
      res.status(500).json({ error: "Failed to transfer funds to bank" });
    }

  } catch (err) {
    console.error("Withdraw error:", err);
    res.status(500).json({ error: "Withdrawal failed" });
  }
});

export default router;
