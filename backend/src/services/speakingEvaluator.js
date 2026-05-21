const OpenAI = require('openai');
const fs = require('fs');
const FormData = require('form-data');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Pause detection from Whisper verbose_json segments ────────────────────────
function detectPauses(segments, threshold = 2.0) {
  const pauses = [];
  for (let i = 1; i < segments.length; i++) {
    const gap = segments[i].start - segments[i - 1].end;
    if (gap > threshold) {
      pauses.push({ at: segments[i].start, duration: Math.round(gap * 10) / 10 });
    }
  }
  return pauses;
}

// ── Calculate fluency metrics ─────────────────────────────────────────────────
function calculateFluencyMetrics(transcript, segments, pauses) {
  const words = transcript.split(/\s+/).filter((w) => w.length > 0);
  const duration = segments.length > 0 ? segments[segments.length - 1].end : 60;
  const wordsPerMinute = Math.round((words.length / duration) * 60);
  const significantPauses = pauses.filter((p) => p.duration > 3.0).length;

  return { wordsPerMinute, pauseCount: pauses.length, significantPauses, wordCount: words.length, duration };
}

// ── GPT-4o speaking evaluator ─────────────────────────────────────────────────
async function evaluateWithGPT4o(transcript, topic, fluencyMetrics) {
  const systemPrompt = `You are an expert IELTS Speaking examiner. Evaluate the following transcript using the official IELTS band descriptors. Return a strict JSON object:
{
  "bandScore": <number 1-9, nearest 0.5>,
  "fluencyPronunciation": <1-9>,
  "lexicalResource": <1-9>,
  "grammaticalRange": <1-9>,
  "taskAchievement": <1-9>,
  "coherenceCohesion": <1-9>,
  "overallFeedback": "<2-3 sentence summary>",
  "strongPoints": ["<point1>", "<point2>"],
  "improvements": ["<improvement1>", "<improvement2>"],
  "vocabularySuggestions": ["<word1>", "<word2>"]
}`;

  const userMsg = `TOPIC: ${topic}
TRANSCRIPT: ${transcript}
FLUENCY METRICS: ${JSON.stringify(fluencyMetrics)}`;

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

// ── Main evaluator ────────────────────────────────────────────────────────────
async function evaluateSpeaking(audioPath, topic) {
  // Step 1: Transcribe with Whisper verbose_json for segment timestamps
  const audioStream = fs.createReadStream(audioPath);
  const transcription = await openai.audio.transcriptions.create({
    file: audioStream,
    model: 'whisper-1',
    response_format: 'verbose_json',
  });

  const { text: transcript, segments = [] } = transcription;

  // Step 2: Detect pauses from segment timestamps
  const pauses = detectPauses(segments);

  // Step 3: Calculate fluency metrics
  const fluencyMetrics = calculateFluencyMetrics(transcript, segments, pauses);

  // Step 4: GPT-4o evaluation
  const evaluation = await evaluateWithGPT4o(transcript, topic, fluencyMetrics);

  return {
    transcript,
    pauses,
    fluencyMetrics,
    ...evaluation,
  };
}

module.exports = { evaluateSpeaking };
