const OpenAI = require('openai');
const axios = require('axios');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Local text analysis ───────────────────────────────────────────────────────
function analyzeTextLocally(text) {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z]/g, '')));
  const avgSentenceLength = words.length / (sentences.length || 1);
  const lexicalDiversity = uniqueWords.size / (words.length || 1);
  const longWords = words.filter((w) => w.length > 8).length;

  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    avgSentenceLength: Math.round(avgSentenceLength * 10) / 10,
    lexicalDiversity: Math.round(lexicalDiversity * 100) / 100,
    longWordRatio: Math.round((longWords / words.length) * 100) / 100,
  };
}

// ── LanguageTool grammar check ────────────────────────────────────────────────
async function checkGrammar(text) {
  try {
    const response = await axios.post(
      process.env.LANGUAGETOOL_URL,
      new URLSearchParams({ text, language: 'en-GB' }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 8000 }
    );
    return response.data.matches || [];
  } catch (err) {
    console.warn('⚠️  LanguageTool unavailable:', err.message);
    return [];
  }
}

// ── GPT-4o evaluator ──────────────────────────────────────────────────────────
async function evaluateWithGPT4o(essay, prompt, taskNumber = 2) {
  const taskDesc =
    taskNumber === 1
      ? 'IELTS Academic Writing Task 1 (describe a graph/chart/diagram, min 150 words)'
      : 'IELTS Writing Task 2 (argumentative/discursive essay, min 250 words)';

  const systemPrompt = `You are an expert IELTS examiner. Evaluate the following ${taskDesc} response using the official IELTS band descriptors. Return a strict JSON object with these keys:
{
  "bandScore": <number 1-9, nearest 0.5>,
  "taskAchievement": <number 1-9>,
  "coherenceCohesion": <number 1-9>,
  "lexicalResource": <number 1-9>,
  "grammaticalRange": <number 1-9>,
  "overallFeedback": "<2-3 sentence summary>",
  "strongPoints": ["<point1>", "<point2>"],
  "improvements": ["<improvement1>", "<improvement2>", "<improvement3>"],
  "vocabularySuggestions": ["<word/phrase suggestion1>", "<suggestion2>"]
}
Be honest and strict. A band 9 is near-perfect.`;

  const userMsg = `PROMPT:\n${prompt}\n\nCANDIDATE RESPONSE:\n${essay}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMsg },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  return JSON.parse(completion.choices[0].message.content);
}

// ── Main exported evaluator ───────────────────────────────────────────────────
async function evaluateWriting(essay, prompt, taskNumber = 2) {
  const [gptResult, grammarMatches, localStats] = await Promise.all([
    evaluateWithGPT4o(essay, prompt, taskNumber),
    checkGrammar(essay),
    Promise.resolve(analyzeTextLocally(essay)),
  ]);

  const grammarErrors = grammarMatches.slice(0, 20).map((m) => ({
    message: m.message,
    offset: m.offset,
    length: m.replacements ? m.context?.length || 0 : 0,
    replacements: (m.replacements || []).slice(0, 3).map((r) => r.value),
    ruleId: m.rule?.id,
    category: m.rule?.category?.id,
  }));

  return {
    ...gptResult,
    grammarErrors,
    localStats,
    wordCount: localStats.wordCount,
  };
}

module.exports = { evaluateWriting };
