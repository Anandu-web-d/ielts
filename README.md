# IELTSPro — AI-Powered IELTS Preparation Platform

A production-level IELTS preparation system with AI evaluation for all four skills.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Frontend | React (Vite) |
| AI — Writing | GPT-4o + LanguageTool (parallel via `Promise.all`) |
| AI — Speaking | Whisper-1 (`verbose_json`) + GPT-4o |
| Auth | JWT access + refresh tokens |
| Caching | MongoDB TTL (24h AI suggestions) |

## Quick Start

### 1. MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a database user
3. Whitelist `0.0.0.0/0` for dev (or your IP)
4. Copy the connection URI

### 2. OpenAI API Key
- Needs access to **GPT-4o** and **Whisper-1** (same key)
- Get one at [platform.openai.com](https://platform.openai.com)

### 3. Configure Backend
```bash
cd backend
cp .env.example .env
# Edit .env — fill in MONGO_URI and OPENAI_API_KEY
```

### 4. Install & Seed
```bash
# Backend
cd backend
npm install
npm run seed     # Populates MongoDB with sample tests

# Frontend
cd ../frontend
npm install
```

### 5. Run
```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

Open: http://localhost:5173

---

## Key Architecture Notes

### Writing Evaluation — Parallel (6–8s target)
```js
const [gptResult, grammarResult, localStats] = await Promise.all([
  evaluateWithGPT4o(essay, prompt),
  checkGrammar(essay),       // LanguageTool
  analyzeTextLocally(essay), // local stats
]);
```

### Speaking — Pause Detection via Whisper verbose_json
```js
// segments[i].start - segments[i-1].end > 2.0s = hesitation
const pauses = detectPauses(segments);
```

### Band Score — Weighted Rolling Average (nearest 0.5)
```js
const raw = (prevScore * count + newScore) / (count + 1);
const band = Math.round(raw * 2) / 2;
```

### Listening — Levenshtein Spelling vs Wrong Answer
```js
const dist = levenshtein(userAnswer, correctAnswer);
const type = dist <= 2 ? 'spelling_error' : 'wrong_answer';
```

### AI Suggestions — 24h MongoDB TTL Cache
```js
// AISuggestion schema: createdAt with expires: 86400
// Dashboard load: check cache → serve from DB → else call GPT-4o
```

### Speaking Audio Upload (CRITICAL)
```js
// Do NOT set Content-Type manually!
const formData = new FormData();
formData.append('audio', audioBlob, 'speaking.webm');
await axiosInstance.post('/speaking', formData); // Axios auto-detects multipart
```

---

## Project Structure
```
ielts/
├── backend/
│   ├── src/
│   │   ├── models/         # User, Test, Submission, AISuggestion
│   │   ├── routes/         # auth, tests, submissions, speaking, dashboard
│   │   ├── services/       # writingEvaluator, speakingEvaluator, listeningEvaluator, bandScoreService
│   │   ├── middleware/     # auth.js, errorHandler.js
│   │   ├── db.js
│   │   └── server.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # axiosInstance.js
│   │   ├── components/     # Navbar, BandGauge, ProgressChart, AudioRecorder, FeedbackCard
│   │   ├── context/        # AuthContext.jsx
│   │   ├── pages/          # Landing, Login, Register, Dashboard, *Practice, Results
│   │   └── App.jsx
│   └── package.json
└── seed/
    └── index.js
```

## API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh JWT |
| GET | /api/auth/me | Get current user |
| GET | /api/tests?skill= | List tests by skill |
| GET | /api/tests/:id | Get test by ID |
| POST | /api/submissions | Submit writing/reading/listening |
| GET | /api/submissions/:id | Poll submission status |
| POST | /api/speaking | Upload audio (multipart) |
| GET | /api/dashboard | Full dashboard data |
| GET | /api/dashboard/skill/:skill | Skill-specific AI tips |
