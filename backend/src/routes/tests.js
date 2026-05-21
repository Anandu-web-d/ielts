const express = require('express');
const Test = require('../models/Test');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/tests?skill=writing&difficulty=medium
router.get('/', protect, async (req, res) => {
  const filter = { isActive: true };
  if (req.query.skill) filter.skill = req.query.skill;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;

  const tests = await Test.find(filter).select('-writingTask.sampleAnswer -readingQuestions.-1.explanation');
  res.json(tests);
});

// GET /api/tests/:id
router.get('/:id', protect, async (req, res) => {
  const test = await Test.findById(req.params.id);
  if (!test) return res.status(404).json({ message: 'Test not found' });
  res.json(test);
});

module.exports = router;
