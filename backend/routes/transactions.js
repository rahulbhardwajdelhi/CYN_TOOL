const express = require("express");
const mongoose = require("mongoose");
const Transaction = require("../model/Transaction");

const router = express.Router();
const writableFields = [
  "GroupName",
  "user_id",
  "amount",
  "currency",
  "type",
  "status",
  "occurredAt",
  "description",
];
const maximumPageSize = 100;
const transactionStatuses = ["pending", "completed", "failed", "reversed"];

function sendError(res, error, operation) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: error.message });
  }

  console.error(`Transaction ${operation} failed:`, error);
  return res.status(500).json({ error: `Failed to ${operation} transaction.` });
}

function validId(id, res) {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Transaction id must be a valid MongoDB id." });
    return false;
  }
  return true;
}

function parsePageValue(value, fallback, minimum, maximum, name) {
  if (value === undefined) {
    return { value: fallback };
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    return { error: `${name} must be an integer between ${minimum} and ${maximum}.` };
  }
  return { value: parsed };
}

router.get("/", async (req, res) => {
  const limit = parsePageValue(req.query.limit, 50, 1, maximumPageSize, "limit");
  const skip = parsePageValue(req.query.skip, 0, 0, Number.MAX_SAFE_INTEGER, "skip");
  if (limit.error || skip.error) {
    return res.status(400).json({ error: limit.error || skip.error });
  }

  const filter = {};
  for (const field of ["GroupName", "user_id"]) {
    if (req.query[field] !== undefined) {
      if (typeof req.query[field] !== "string" || !req.query[field].trim()) {
        return res.status(400).json({ error: `${field} must be a non-empty string.` });
      }
      filter[field] = req.query[field].trim();
    }
  }
  if (req.query.status !== undefined) {
    if (typeof req.query.status !== "string" || !transactionStatuses.includes(req.query.status)) {
      return res.status(400).json({
        error: `status must be one of: ${transactionStatuses.join(", ")}.`,
      });
    }
    filter.status = req.query.status;
  }

  try {
    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ occurredAt: -1, _id: -1 })
        .skip(skip.value)
        .limit(limit.value)
        .lean(),
      Transaction.countDocuments(filter),
    ]);

    return res.json({ transactions, total, limit: limit.value, skip: skip.value });
  } catch (error) {
    return sendError(res, error, "list");
  }
});

router.post("/", async (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "A transaction object is required." });
  }

  const unknownFields = Object.keys(req.body).filter((field) => !writableFields.includes(field));
  if (unknownFields.length > 0) {
    return res.status(400).json({ error: `Unsupported field: ${unknownFields[0]}.` });
  }

  try {
    const transaction = await Transaction.create(req.body);
    return res.status(201).json(transaction);
  } catch (error) {
    return sendError(res, error, "create");
  }
});

router.get("/:id", async (req, res) => {
  if (!validId(req.params.id, res)) {
    return;
  }

  try {
    const transaction = await Transaction.findById(req.params.id).lean();
    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found." });
    }
    return res.json(transaction);
  } catch (error) {
    return sendError(res, error, "read");
  }
});

router.put("/:id", async (req, res) => {
  if (!validId(req.params.id, res)) {
    return;
  }
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "A transaction object is required." });
  }

  const unknownFields = Object.keys(req.body).filter((field) => !writableFields.includes(field));
  if (unknownFields.length > 0) {
    return res.status(400).json({ error: `Unsupported field: ${unknownFields[0]}.` });
  }
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "At least one transaction field is required." });
  }

  try {
    const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found." });
    }
    return res.json(transaction);
  } catch (error) {
    return sendError(res, error, "update");
  }
});

router.delete("/:id", async (req, res) => {
  if (!validId(req.params.id, res)) {
    return;
  }

  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id).lean();
    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found." });
    }
    return res.json({ message: "Transaction deleted successfully.", id: transaction._id });
  } catch (error) {
    return sendError(res, error, "delete");
  }
});

module.exports = router;
