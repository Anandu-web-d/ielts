const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Submission = require('../models/Submission');
const Test = require('../models/Test');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { evaluateSpeaking } = require('../services/speakingEvaluator');

const router = express.Router();

// Multer config for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, `speaking_${req.user._id}_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.webm', '.mp4', '.mp3', '.wav', '.m4a', '.ogg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext) || file.mimetype.startsWith('audio/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  },
});

// POST /api/speaking — upload audio, evaluate speaking
router.post('/', protect, upload.single('audio'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No audio file uploaded' });

  const { testId } = req.body;
  const test = await Test.findById(testId);
  if (!test) return res.status(404).json({ message: 'Test not found' });

  const topic = test.speakingTopic?.cueCard || test.speakingTopic?.topic || 'General IELTS Speaking';

  // Save pending submission
  const submission = await Submission.create({
    user: req.user._id,
    test: testId,
    skill: 'speaking',
    status: 'pending',
    audioPath: req.file.path,
    timeTaken: parseInt(req.body.timeTaken) || 0,
  });

  // Return immediately with pending ID
  res.status(202).json({ _id: submission._id, status: 'pending', message: 'Transcribing and evaluating…' });

  // Evaluate asynchronously
  setImmediate(async () => {
    try {
      const result = await evaluateSpeaking(req.file.path, topic);

      await Submission.findByIdAndUpdate(submission._id, {
        status: 'complete',
        transcript: result.transcript,
        pauses: result.pauses,
        bandScore: result.bandScore,
        subscores: {
          fluencyPronunciation: result.fluencyPronunciation,
          lexicalResource: result.lexicalResource,
          grammaticalRange: result.grammaticalRange,
          taskAchievement: result.taskAchievement,
          coherenceCohesion: result.coherenceCohesion,
        },
        overallFeedback: result.overallFeedback,
        strongPoints: result.strongPoints,
        improvements: result.improvements,
        vocabularySuggestions: result.vocabularySuggestions,
        // Extra enriched fields stored in breakdown
        breakdown: {
          fluencyMetrics: result.fluencyMetrics,
          sampleBand7Answer: result.sampleBand7Answer,
          pronunciationTips: result.pronunciationTips,
          grammarPatterns: result.grammarPatterns,
        },
      });

      // Update user band score
      const user = await User.findById(req.user._id);
      user.updateBandScore('speaking', result.bandScore);
      await user.save();

      // Clean up audio file after processing
      fs.unlink(req.file.path, () => {});
    } catch (err) {
      console.error('❌ Speaking evaluation error:', err.message);
      await Submission.findByIdAndUpdate(submission._id, { status: 'error' });
    }
  });
});

// GET /api/speaking/status/:id — poll evaluation status
router.get('/status/:id', protect, async (req, res) => {
  const submission = await Submission.findOne({ _id: req.params.id, user: req.user._id })
    .select('status bandScore subscores overallFeedback transcript');
  if (!submission) return res.status(404).json({ message: 'Not found' });
  res.json(submission);
});

// GET /api/speaking/history — user's speaking history
router.get('/history', protect, async (req, res) => {
  const submissions = await Submission.find({ user: req.user._id, skill: 'speaking', status: 'complete' })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate('test', 'title speakingTopic')
    .select('bandScore subscores createdAt transcript timeTaken test breakdown');
  res.json(submissions);
});

module.exports = router;
