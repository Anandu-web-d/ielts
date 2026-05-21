const OpenAI = require('openai');
const AISuggestion = require('../models/AISuggestion');
const Submission = require('../models/Submission');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Get or generate AI suggestions for a user's skill area.
 * Cached in MongoDB for 24 hours (TTL index on AISuggestion).
 */
async function getAISuggestions(userId, skill, bandScore) {
  // Check cache first
  const cached = await AISuggestion.findOne({ user: userId, skill });
  if (cached) {
    console.log(`💾 Cache hit: AI suggestions for user ${userId} skill ${skill}`);
    return cached;
  }

  // Fetch recent submissions for context
  const recentSubs = await Submission.find({ user: userId, skill, status: 'complete' })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('bandScore improvements weakPoints overallFeedback');

  const context = recentSubs
    .map((s, i) => `Submission ${i + 1}: Band ${s.bandScore}. ${s.overallFeedback || ''}`)
    .join('\n');

  const prompt = `You are an expert IELTS coach. A student has a current ${skill.toUpperCase()} band score of approximately ${bandScore}.
Their recent performance summary:
${context || 'No recent submissions yet.'}

Generate personalized improvement suggestions as a JSON object:
{
  "suggestions": ["<actionable tip 1>", "<tip 2>", "<tip 3>", "<tip 4>", "<tip 5>"],
  "weakAreas": ["<weak area 1>", "<weak area 2>"],
  "studyPlan": "<2-3 sentence personalized weekly study plan>"
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.4,
  });

  const data = JSON.parse(completion.choices[0].message.content);

  // Save to cache (upsert)
  const aiSuggestion = await AISuggestion.findOneAndUpdate(
    { user: userId, skill },
    { ...data, user: userId, skill, createdAt: new Date() },
    { upsert: true, new: true }
  );

  return aiSuggestion;
}

module.exports = { getAISuggestions };
