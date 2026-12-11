const mongoose = require("mongoose");

const AnalysisRunSchema = new mongoose.Schema(
  {
    GroupName: {
      type: String,
      required: true,
      trim: true,
    },
    total_user: {
      type: Number,
      required: true,
      min: 0,
    },
    normal_count: {
      type: Number,
      required: true,
      min: 0,
    },
    suspicious_count: {
      type: Number,
      required: true,
      min: 0,
    },
    top_k: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

AnalysisRunSchema.index({ GroupName: 1, createdAt: -1 });

module.exports = mongoose.model("AnalysisRun", AnalysisRunSchema);
