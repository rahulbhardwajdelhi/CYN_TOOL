const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema(
  {
    GroupName: {
      type: String,
      required: true,
      trim: true,
    },
    user_id: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    currency: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      match: /^[A-Z]{3}$/,
    },
    type: {
      type: String,
      required: true,
      enum: ["sent", "received"],
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "reversed"],
      default: "completed",
    },
    occurredAt: {
      type: Date,
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

TransactionSchema.index({ GroupName: 1, user_id: 1, occurredAt: -1 });

module.exports = mongoose.model("Transaction", TransactionSchema);
