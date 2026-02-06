const express = require("express");
const router = express.Router();
const Transaction = require("../models/transaction");

/* ===============================
   1️⃣ Add Income / Expense
================================ */
router.post("/", async (req, res) => {
  try {
    const transaction = new Transaction(req.body);
    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/* ===============================
   2️⃣ Get All Transactions
================================ */
router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   3️⃣ Delete Transaction
================================ */
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Transaction.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    res.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   4️⃣ Update Transaction (12 hours only)
================================ */
router.put("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const createdTime = new Date(transaction.createdAt);
    const currentTime = new Date();

    const hoursDiff =
      (currentTime.getTime() - createdTime.getTime()) / (1000 * 60 * 60);

    if (hoursDiff > 12) {
      return res
        .status(403)
        .json({ message: "Editing not allowed after 12 hours" });
    }

    const updated = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   5️⃣ Filter Transactions
================================ */
router.get("/filter", async (req, res) => {
  try {
    const { division, category, startDate, endDate } = req.query;
    let query = {};

    if (division) query.division = division;
    if (category) query.category = category;

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const transactions = await Transaction.find(query).sort({
      createdAt: -1,
    });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   6️⃣ Category Summary
================================ */
router.get("/summary/category", async (req, res) => {
  try {
    const summary = await Transaction.aggregate([
      {
        $group: {
          _id: "$category",
          totalAmount: { $sum: "$amount" },
        },
      },
    ]);

    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
