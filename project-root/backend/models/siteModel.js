// backend/models/siteModel.js

const mongoose = require("mongoose");

const SiteSchema = new mongoose.Schema({

  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },

  tokens: {
    type: Object,
    default: {}
  },

  layout: {
    type: Object,
    default: {}
  },

  components: {
    type: Array,
    default: []
  },

  version: {
    type: Number,
    default: 1
  }

}, { timestamps: true });

module.exports = mongoose.model("Site", SiteSchema);