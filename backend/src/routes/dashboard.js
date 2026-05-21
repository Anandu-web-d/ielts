const express = require('express');
const User = require('../models/User');
const Submission = require('../models/Submission');
const { protect } = require('../middleware/auth');
const { getAISuggestions } = require('../services/bandScoreService');

const router = express.Router();

// GET /api/dashboard — full dashboard data
router.get('/', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password -refreshToken');

  // Recent submissions across all skills
  const recentSubmissions = await Submission.find({
    user: req.user._id,
    status: 'complete',
  })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('test', 'title skill');

  // Band score history for charts (last 30 submissions per skill)
  const scoreHistory = {};
  for (const skill of ['reading', 'listening', 'writing', 'speaking']) {
    const subs = await Submission.find({ user: req.user._id, skill, status: 'complete' })
      .sort({ createdAt: 1 })
      .limit(30)
      .select('bandScore createdAt');
    scoreHistory[skill] = subs.map((s) => ({
      date: s.createdAt,
      score: s.bandScore,
    }));
  }

  // AI suggestions (served from cache if not stale)
  let aiSuggestions = null;
  try {
    const overallBand = user.overallBand || 5.0;
    aiSuggestions = await getAISuggestions(req.user._id, 'overall', overallBand);
  } catch (err) {
    console.warn('⚠️  AI suggestions unavailable:', err.message);
  }

  res.json({
    user,
    recentSubmissions,
    scoreHistory,
    aiSuggestions,
  });
});

// GET /api/dashboard/skill/:skill — skill-specific AI tips
router.get('/skill/:skill', protect, async (req, res) => {
  const { skill } = req.params;
  const user = await User.findById(req.user._id).select('bandScores');
  const bandScore = user.bandScores[skill]?.score || 5.0;

  const suggestions = await getAISuggestions(req.user._id, skill, bandScore);
  res.json(suggestions);
});

module.exports = router;
