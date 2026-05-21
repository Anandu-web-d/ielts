const express = require('express');
const Submission = require('../models/Submission');
const Test = require('../models/Test');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { evaluateWriting } = require('../services/writingEvaluator');
const { evaluateObjective } = require('../services/listeningEvaluator');

const router = express.Router();

// POST /api/submissions — submit writing, reading, or listening
router.post('/', protect, async (req, res) => {
  const { testId, skill, writingAnswer, answers, timeTaken } = req.body;

  const test = await Test.findById(testId);
  if (!test) return res.status(404).json({ message: 'Test not found' });

  // Create pending submission immediately
  const submission = await Submission.create({
    user: req.user._id,
    test: testId,
    skill,
    status: 'pending',
    writingAnswer,
    answers,
    timeTaken,
  });

  // Return the pending submission right away so frontend can show loading state
  res.status(202).json({ _id: submission._id, status: 'pending', message: 'Evaluating...' });

  // Process asynchronously
  setImmediate(async () => {
    try {
      let updateData = {};

      if (skill === 'writing') {
        const { taskNumber, prompt } = test.writingTask;
        const result = await evaluateWriting(writingAnswer, prompt, taskNumber);

        updateData = {
          status: 'complete',
          wordCount: result.wordCount,
          bandScore: result.bandScore,
          subscores: {
            taskAchievement: result.taskAchievement,
            coherenceCohesion: result.coherenceCohesion,
            lexicalResource: result.lexicalResource,
            grammaticalRange: result.grammaticalRange,
          },
          overallFeedback: result.overallFeedback,
          grammarErrors: result.grammarErrors,
          vocabularySuggestions: result.vocabularySuggestions,
          strongPoints: result.strongPoints,
          improvements: result.improvements,
        };
      } else if (skill === 'reading' || skill === 'listening') {
        const questions =
          skill === 'reading' ? test.readingQuestions : test.listeningQuestions;
        const result = evaluateObjective(answers, questions);

        updateData = {
          status: 'complete',
          bandScore: result.bandScore,
          correctCount: result.correctCount,
          incorrectCount: result.incorrectCount,
          spellingErrors: result.spellingErrors,
          wrongAnswers: result.wrongAnswers,
          breakdown: result.breakdown,
        };
      }

      await Submission.findByIdAndUpdate(submission._id, updateData);

      // Update user band score
      const user = await User.findById(req.user._id);
      user.updateBandScore(skill, updateData.bandScore);
      await user.save();
    } catch (err) {
      console.error('❌ Evaluation error:', err.message);
      await Submission.findByIdAndUpdate(submission._id, { status: 'error' });
    }
  });
});

// GET /api/submissions/:id — poll submission status
router.get('/:id', protect, async (req, res) => {
  const submission = await Submission.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('test', 'title skill writingTask.prompt');

  if (!submission) return res.status(404).json({ message: 'Submission not found' });
  res.json(submission);
});

// GET /api/submissions?skill=writing&limit=10
router.get('/', protect, async (req, res) => {
  const filter = { user: req.user._id, status: 'complete' };
  if (req.query.skill) filter.skill = req.query.skill;

  const submissions = await Submission.find(filter)
    .sort({ createdAt: -1 })
    .limit(parseInt(req.query.limit) || 20)
    .populate('test', 'title skill');

  res.json(submissions);
});

module.exports = router;
