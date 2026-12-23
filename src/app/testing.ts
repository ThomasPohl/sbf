import { ExamData, Question } from './question-overview';

/** Test data: every question has the correct answer "richtig <id>". */
export function questions(from: number, to: number): Question[] {
  return Array.from({ length: to - from + 1 }, (_, i) => {
    const id = (from + i).toString();
    return { id, text: `Frage ${id}`, answers: [`richtig ${id}`, `falsch A`, `falsch B`, `falsch C`] };
  });
}

export function sbfSee(sheets: ExamData['sheets'] = []): ExamData {
  return {
    name: 'Sportbootführerschein See',
    shortName: 'SBF See',
    categories: [
      { name: 'Basisfragen', questions: questions(1, 72) },
      { name: 'Spezifische Fragen', questions: questions(73, 285) },
    ],
    sheets,
  };
}
