const OpenAI = require('openai');
const fs = require('fs');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Common filler words to flag ───────────────────────────────────────────────
const FILLER_WORDS = ['um', 'uh', 'er', 'like', 'you know', 'i mean', 'basically', 'literally', 'sort of', 'kind of', 'actually', 'right'];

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

// ── Filler word analysis ──────────────────────────────────────────────────────
function detectFillerWords(transcript) {
  const lower = transcript.toLowerCase();
  const detected = [];
  for (const filler of FILLER_WORDS) {
    const regex = new RegExp(`\\b${filler}\\b`, 'g');
    const matches = lower.match(regex);
    if (matches) {
      detected.push({ word: filler, count: matches.length });
    }
  }
  return detected.sort((a, b) => b.count - a.count);
}

// ── Calculate fluency metrics ─────────────────────────────────────────────────
function calculateFluencyMetrics(transcript, segments, pauses) {
  const words = transcript.split(/\s+/).filter((w) => w.length > 0);
  const duration = segments.length > 0 ? segments[segments.length - 1].end : 60;
  const wordsPerMinute = duration > 0 ? Math.round((words.length / duration) * 60) : 0;
  const significantPauses = pauses.filter((p) => p.duration > 3.0).length;
  const fillerWords = detectFillerWords(transcript);
  const fillerCount = fillerWords.reduce((sum, f) => sum + f.count, 0);

  // Fluency grade
  let fluencyGrade = 'Developing';
  if (wordsPerMinute >= 120 && wordsPerMinute <= 160 && significantPauses <= 2 && fillerCount <= 3) {
    fluencyGrade = 'Excellent';
  } else if (wordsPerMinute >= 100 && significantPauses <= 4 && fillerCount <= 6) {
    fluencyGrade = 'Good';
  } else if (wordsPerMinute >= 80) {
    fluencyGrade = 'Average';
  }

  return {
    wordsPerMinute,
    pauseCount: pauses.length,
    significantPauses,
    wordCount: words.length,
    duration: Math.round(duration),
    fillerWords,
    fillerCount,
    fluencyGrade,
  };
}

// ── GPT-4o speaking evaluator ─────────────────────────────────────────────────
async function evaluateWithGPT4o(transcript, topic, fluencyMetrics) {
  const systemPrompt = `You are a certified IELTS Speaking examiner with 10+ years of experience. Evaluate the following transcript using the official IELTS band descriptors for all four criteria.

Return a strict JSON object with these exact fields:
{
  "bandScore": <number 1-9, nearest 0.5>,
  "fluencyPronunciation": <1-9, nearest 0.5>,
  "lexicalResource": <1-9, nearest 0.5>,
  "grammaticalRange": <1-9, nearest 0.5>,
  "taskAchievement": <1-9, nearest 0.5>,
  "coherenceCohesion": <1-9, nearest 0.5>,
  "overallFeedback": "<2-3 sentence holistic summary with examiner tone>",
  "strongPoints": ["<specific strength 1>", "<specific strength 2>", "<specific strength 3>"],
  "improvements": ["<actionable improvement 1>", "<actionable improvement 2>", "<actionable improvement 3>"],
  "vocabularySuggestions": ["<word or phrase upgrade 1>", "<word or phrase upgrade 2>", "<word or phrase upgrade 3>"],
  "sampleBand7Answer": "<A 3-4 sentence sample answer that would score Band 7+ for this topic>",
  "pronunciationTips": ["<pronunciation tip 1>", "<pronunciation tip 2>"],
  "grammarPatterns": ["<grammar structure to improve 1>", "<grammar structure to improve 2>"]
}`;

  const userMsg = `SPEAKING TOPIC: ${topic}
  
CANDIDATE TRANSCRIPT:
${transcript}

FLUENCY METRICS:
- Words per minute: ${fluencyMetrics.wordsPerMinute}
- Total words: ${fluencyMetrics.wordCount}  
- Duration: ${fluencyMetrics.duration}s
- Significant pauses (>3s): ${fluencyMetrics.significantPauses}
- Total pauses: ${fluencyMetrics.pauseCount}
- Filler words used: ${fluencyMetrics.fillerWords.map(f => `"${f.word}" x${f.count}`).join(', ') || 'None detected'}
- Fluency grade: ${fluencyMetrics.fluencyGrade}

Evaluate thoroughly based on official IELTS speaking band descriptors.`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMsg },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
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
    language: 'en',
  });

  const { text: transcript, segments = [] } = transcription;

  // Step 2: Detect pauses from segment timestamps
  const pauses = detectPauses(segments);

  // Step 3: Calculate fluency metrics (now enriched)
  const fluencyMetrics = calculateFluencyMetrics(transcript, segments, pauses);

  // Step 4: GPT-4o full evaluation
  const evaluation = await evaluateWithGPT4o(transcript, topic, fluencyMetrics);

  return {
    transcript,
    pauses,
    fluencyMetrics,
    ...evaluation,
  };
}

module.exports = { evaluateSpeaking };
