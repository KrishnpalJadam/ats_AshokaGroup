/**
 * Automatically evaluates MCQ quiz answers against correctOptionIndex,
 * applying positive marks per correct answer and optional negative marking.
 */
export function evaluateQuizSubmission(quiz, answersMap = {}) {
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  let total = 0;
  let earnedRaw = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const negEnabled = Boolean(quiz?.negativeMarkingEnabled);
  const negPenalty = Number(quiz?.negativeMarksPerWrong) || 0;

  for (const question of questions) {
    const marks = Number(question.marks) || 1;
    total += marks;

    const given = answersMap[question.id];
    const hasAnswer = given !== undefined && given !== null && String(given).trim() !== '';

    if (!hasAnswer) {
      unansweredCount += 1;
      continue;
    }

    const givenIndex = Number(given);
    if (!Number.isNaN(givenIndex) && givenIndex === Number(question.correctOptionIndex)) {
      earnedRaw += marks;
      correctCount += 1;
    } else {
      wrongCount += 1;
      if (negEnabled) {
        earnedRaw -= negPenalty;
      }
    }
  }

  const earned = Math.max(0, Math.round(earnedRaw * 100) / 100);
  const totalRounded = Math.round(total * 100) / 100;

  return {
    earned,
    total: totalRounded,
    correctCount,
    wrongCount,
    unansweredCount,
    display: `${earned}/${totalRounded}`,
  };
}
