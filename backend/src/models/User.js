const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const bandScoreSchema = new mongoose.Schema({
  score: { type: Number, default: 0 },
  count: { type: Number, default: 0 },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    targetBand: { type: Number, default: 7.0 },
    bandScores: {
      reading: { type: bandScoreSchema, default: () => ({}) },
      listening: { type: bandScoreSchema, default: () => ({}) },
      writing: { type: bandScoreSchema, default: () => ({}) },
      speaking: { type: bandScoreSchema, default: () => ({}) },
    },
    overallBand: { type: Number, default: 0 },
    refreshToken: { type: String },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Update band score with weighted rolling average, rounded to nearest 0.5
userSchema.methods.updateBandScore = function (skill, newScore) {
  const current = this.bandScores[skill];
  if (current.count === 0) {
    current.score = Math.round(newScore * 2) / 2;
  } else {
    const raw = (current.score * current.count + newScore) / (current.count + 1);
    current.score = Math.round(raw * 2) / 2;
  }
  current.count += 1;

  // Recalculate overall band
  const skills = ['reading', 'listening', 'writing', 'speaking'];
  const scores = skills.map((s) => this.bandScores[s].score).filter((s) => s > 0);
  if (scores.length > 0) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    this.overallBand = Math.round(avg * 2) / 2;
  }
};

module.exports = mongoose.model('User', userSchema);
