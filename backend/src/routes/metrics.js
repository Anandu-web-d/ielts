const express = require('express');
const Submission = require('../models/Submission');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/metrics/:skill — detailed per-skill analytics
router.get('/:skill', protect, async (req, res) => {
  const { skill } = req.params;
  const validSkills = ['reading', 'listening', 'speaking', 'writing', 'overall'];
  if (!validSkills.includes(skill)) {
    return res.status(400).json({ message: 'Invalid skill' });
  }

  const query = { user: req.user._id, status: 'complete' };
  if (skill !== 'overall') query.skill = skill;

  const submissions = await Submission.find(query)
    .sort({ createdAt: 1 })
    .select('bandScore correctCount incorrectCount spellingErrors timeTaken createdAt skill subscores wordCount grammarErrors');

  const totalAttempts = submissions.length;

  if (totalAttempts === 0) {
    return res.json({
      totalAttempts: 0,
      avgBandScore: null,
      avgAccuracy: null,
      avgTimeTaken: null,
      scoreHistory: [],
      questionTypeBreakdown: {},
      spellingErrors: 0,
      improvementRate: null,
      subscoreAverages: {},
      weeklyActivity: [],
    });
  }

  // Average band score
  const avgBandScore = parseFloat(
    (submissions.reduce((sum, s) => sum + (s.bandScore || 0), 0) / totalAttempts).toFixed(1)
  );

  // Average accuracy (reading/listening)
  const withAccuracy = submissions.filter((s) => s.correctCount != null);
  let avgAccuracy = null;
  if (withAccuracy.length > 0) {
    const totalCorrect = withAccuracy.reduce((sum, s) => sum + (s.correctCount || 0), 0);
    const totalAnswered = withAccuracy.reduce((sum, s) => sum + ((s.correctCount || 0) + (s.incorrectCount || 0)), 0);
    avgAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;
  }

  // Average time taken (in seconds)
  const withTime = submissions.filter((s) => s.timeTaken != null);
  const avgTimeTaken = withTime.length > 0
    ? Math.round(withTime.reduce((sum, s) => sum + (s.timeTaken || 0), 0) / withTime.length)
    : null;

  // Score history for chart
  const scoreHistory = submissions.map((s) => ({
    date: s.createdAt,
    score: s.bandScore,
    skill: s.skill,
  }));

  // Spelling errors total (listening)
  const spellingErrors = submissions.reduce((sum, s) => sum + (s.spellingErrors || 0), 0);

  // Improvement rate: compare first half vs second half avg
  let improvementRate = null;
  if (totalAttempts >= 4) {
    const half = Math.floor(totalAttempts / 2);
    const firstHalf = submissions.slice(0, half);
    const secondHalf = submissions.slice(half);
    const firstAvg = firstHalf.reduce((sum, s) => sum + (s.bandScore || 0), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, s) => sum + (s.bandScore || 0), 0) / secondHalf.length;
    const diff = parseFloat((secondAvg - firstAvg).toFixed(1));
    improvementRate = diff >= 0 ? `+${diff}` : `${diff}`;
  }

  // Sub-score averages (writing/speaking)
  const subscoredSubs = submissions.filter((s) => s.subscores);
  const subscoreAverages = {};
  if (subscoredSubs.length > 0) {
    const keys = ['taskAchievement', 'coherenceCohesion', 'lexicalResource', 'grammaticalRange', 'fluencyPronunciation'];
    keys.forEach((key) => {
      const vals = subscoredSubs.filter((s) => s.subscores?.[key] != null).map((s) => s.subscores[key]);
      if (vals.length > 0) {
        subscoreAverages[key] = parseFloat((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
      }
    });
  }

  // Weekly activity (last 8 weeks)
  const now = new Date();
  const weeklyActivity = Array.from({ length: 8 }, (_, i) => {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (7 * (7 - i)));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    const count = submissions.filter((s) => {
      const d = new Date(s.createdAt);
      return d >= weekStart && d < weekEnd;
    }).length;
    return {
      week: `W${i + 1}`,
      count,
    };
  });

  res.json({
    totalAttempts,
    avgBandScore,
    avgAccuracy,
    avgTimeTaken,
    scoreHistory,
    spellingErrors,
    improvementRate,
    subscoreAverages,
    weeklyActivity,
  });
});

module.exports = router;
