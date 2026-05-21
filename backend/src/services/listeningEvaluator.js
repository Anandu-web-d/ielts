/**
 * Levenshtein distance between two strings
 */
function levenshtein(a, b) {
  a = a.toLowerCase().trim();
  b = b.toLowerCase().trim();
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

/**
 * Evaluate listening/reading answers
 * @param {Object} userAnswers - { "1": "answer", "2": "B", ... }
 * @param {Array} questions - Test question documents
 * @returns evaluation object
 */
function evaluateObjective(userAnswers, questions) {
  let correctCount = 0;
  let incorrectCount = 0;
  let spellingErrors = 0;
  let wrongAnswers = 0;
  const breakdown = {};

  questions.forEach((q) => {
    const qNum = String(q.questionNumber);
    const userAns = (userAnswers[qNum] || '').toString();
    const correct = q.answer.toString();

    const dist = levenshtein(userAns, correct);
    const isCorrect = dist === 0;
    const isSpelling = !isCorrect && dist <= 2;

    if (isCorrect) {
      correctCount++;
      breakdown[qNum] = { status: 'correct', userAnswer: userAns, correctAnswer: correct };
    } else if (isSpelling) {
      // Treat as spelling error (close but not exact for fill-blank questions)
      const isFilBlank = q.type === 'fill_blank';
      if (isFilBlank) {
        spellingErrors++;
        breakdown[qNum] = {
          status: 'spelling_error',
          userAnswer: userAns,
          correctAnswer: correct,
          distance: dist,
        };
        incorrectCount++;
      } else {
        wrongAnswers++;
        incorrectCount++;
        breakdown[qNum] = { status: 'wrong', userAnswer: userAns, correctAnswer: correct };
      }
    } else {
      wrongAnswers++;
      incorrectCount++;
      breakdown[qNum] = { status: 'wrong', userAnswer: userAns, correctAnswer: correct };
    }
  });

  const total = correctCount + incorrectCount;
  const rawScore = total > 0 ? correctCount / total : 0;

  // IELTS raw score → band score conversion (approximate)
  let bandScore;
  if (rawScore >= 0.9) bandScore = 9.0;
  else if (rawScore >= 0.8) bandScore = 8.0;
  else if (rawScore >= 0.7) bandScore = 7.0;
  else if (rawScore >= 0.6) bandScore = 6.0;
  else if (rawScore >= 0.5) bandScore = 5.5;
  else if (rawScore >= 0.4) bandScore = 5.0;
  else if (rawScore >= 0.3) bandScore = 4.0;
  else bandScore = 3.0;

  return { bandScore, correctCount, incorrectCount, spellingErrors, wrongAnswers, breakdown, total };
}

module.exports = { evaluateObjective, levenshtein };
