// backend/models/generationUsageModel.js

const mongoose = require("mongoose");

const GenerationUsageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },

  plan: {
    type: String,
    default: "free"
  },

  generationsUsed: {
    type: Number,
    default: 0
  },

  extraGenerations: {
    type: Number,
    default: 0
  },

  resetDate: {
    type: Date,
    default: () => {
      const d = new Date();
      d.setMonth(d.getMonth() + 1);
      return d;
    }
  }

}, { timestamps: true });

module.exports = mongoose.model("GenerationUsage", GenerationUsageSchema);