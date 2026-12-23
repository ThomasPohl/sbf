import { PreparedQuestion, Question } from './question-overview';
import { RandomFn, shuffled } from './random';

/**
 * Shuffles the answers. The correct answer is tracked by its position in the catalogue instead of
 * its text, so that two answers with the same text cannot be mixed up.
 */
export function prepareQuestion(question: Question, random: RandomFn = Math.random): PreparedQuestion {
  const options = question.answers.map((text, index) => ({ text, correct: index === 0 }));
  return { question, options: shuffled(options, random) };
}
