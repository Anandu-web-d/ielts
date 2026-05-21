const mongoose = require('mongoose');

const grammarErrorSchema = new mongoose.Schema({
  message: String,
  offset: Number,
  length: Number,
  replacements: [String],
  ruleId: String,
  category: String,
});

const pauseSchema = new mongoose.Schema({
  at: Number,       // seconds
  duration: Number, // seconds
});

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    test: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
    skill: { type: String, enum: ['reading', 'listening', 'writing', 'speaking'], required: true },
    status: { type: String, enum: ['pending', 'complete', 'error'], default: 'pending' },

    // Writing
    writingAnswer: String,
    wordCount: Number,

    // Reading / Listening answers
    answers: mongoose.Schema.Types.Mixed, // { "1": "A", "2": "True", ... }

    // Speaking
    audioPath: String,
    transcript: String,
    pauses: [pauseSchema],

    // Scores
    bandScore: Number,
    subscores: {
      taskAchievement: Number,      // Writing / Speaking
      coherenceCohesion: Number,    // Writing / Speaking
      lexicalResource: Number,      // Writing / Speaking
      grammaticalRange: Number,     // Writing / Speaking
      fluencyPronunciation: Number, // Speaking only
    },

    // Feedback
    overallFeedback: String,
    grammarErrors: [grammarErrorSchema],
    vocabularySuggestions: [String],
    strongPoints: [String],
    improvements: [String],

    // Reading / Listening breakdown
    correctCount: Number,
    incorrectCount: Number,
    spellingErrors: Number,
    wrongAnswers: Number,
    breakdown: mongoose.Schema.Types.Mixed, // per-question analysis

    timeTaken: Number, // seconds
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);
