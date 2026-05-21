const mongoose = require('mongoose');

// Reading question types: MCQ, TFNG (True/False/Not Given), short_answer, matching
const readingQuestionSchema = new mongoose.Schema({
  questionNumber: Number,
  type: { type: String, enum: ['mcq', 'tfng', 'short_answer', 'matching', 'fill_blank'] },
  question: String,
  options: [String], // for MCQ
  answer: mongoose.Schema.Types.Mixed, // string or array
  explanation: String,
});

const listeningQuestionSchema = new mongoose.Schema({
  questionNumber: Number,
  type: { type: String, enum: ['fill_blank', 'mcq', 'matching'] },
  question: String,
  options: [String],
  answer: mongoose.Schema.Types.Mixed,
  timestamp: Number, // seconds into audio where answer appears
});

const testSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      enum: ['reading', 'listening', 'writing', 'speaking'],
      required: true,
    },
    title: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    timeLimit: { type: Number, default: 60 }, // minutes

    // Reading
    passage: String,
    readingQuestions: [readingQuestionSchema],

    // Listening
    audioUrl: String,
    transcript: String,
    listeningQuestions: [listeningQuestionSchema],

    // Writing
    writingTask: {
      taskNumber: { type: Number, enum: [1, 2] },
      prompt: String,
      imageUrl: String, // for Task 1 graphs/charts
      wordLimit: { type: Number, default: 250 },
      sampleAnswer: String,
    },

    // Speaking
    speakingTopic: {
      part: { type: Number, enum: [1, 2, 3] },
      topic: String,
      cueCard: String,
      followUpQuestions: [String],
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Test', testSchema);
