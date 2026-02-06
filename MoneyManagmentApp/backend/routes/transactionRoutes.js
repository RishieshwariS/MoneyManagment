const express = require("express");
const router = express.Router();


// 1️⃣ Add income or expense
router.post("/", async (req, res) => {
  try {
    const transaction = new Transaction(req.body);
    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 2️⃣ Get all transactions
router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3️⃣ Edit transaction (only within 12 hours)
router.put("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const now = new Date();
    const createdTime = new Date(transaction.createdAt);
    const hoursDiff = (now - createdTime) / (1000 * 60 * 60);

    if (hoursDiff > 12) {
      return res
        .status(403)
        .json({ message: "Editing not allowed after 12 hours" });
    }

    const updatedTransaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedTransaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;

