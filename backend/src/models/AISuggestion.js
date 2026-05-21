const mongoose = require('mongoose');

const aiSuggestionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skill: { type: String, enum: ['reading', 'listening', 'writing', 'speaking', 'overall'] },
    suggestions: [String],
    studyPlan: String,
    weakAreas: [String],
    createdAt: { type: Date, default: Date.now, expires: 86400 }, // TTL: 24 hours
  },
  { timestamps: false }
);

// Compound index: one cache record per user per skill
aiSuggestionSchema.index({ user: 1, skill: 1 }, { unique: true });

module.exports = mongoose.model('AISuggestion', aiSuggestionSchema);
