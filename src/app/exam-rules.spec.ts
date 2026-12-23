import { createTest, variantsOf } from './exam-rules';
import { ExamData } from './question-overview';
import { questions, sbfSee } from './testing';

const range = (from: number, to: number) => questions(from, to).map(({ id }) => id);

describe('exam rules', () => {
  it('draws random questions in the official proportions without sheets', () => {
    const exam = sbfSee();
    const test = createTest(exam, variantsOf(exam)[0]);

    expect(test.sheet).toBeNull();
    expect(test.sections.map((section) => section.questions.length)).toEqual([7, 23]);
    const ids = test.sections.flatMap((section) => section.questions.map(({ question }) => question.id));
    expect(new Set(ids).size).toBe(30);
  });

  it('uses an official sheet', () => {
    const exam = sbfSee([{ id: '3:', questions: [...range(1, 7), ...range(73, 95)] }]);
    const test = createTest(exam, variantsOf(exam)[0]);

    expect(test.sheet).toBe('3');
    expect(test.sections[1].questions.map(({ question }) => question.id)).toEqual(range(73, 95));
  });

  it('ignores incomplete sheets', () => {
    const exam = sbfSee([{ id: '1', questions: ['1', '2'] }]);
    expect(createTest(exam, variantsOf(exam)[0]).sheet).toBeNull();
  });

  it('offers sailing as a separate variant', () => {
    const exam: ExamData = {
      ...sbfSee([{ id: '1', questions: [...range(1, 7), ...range(73, 95), ...range(254, 260)] }]),
      shortName: 'SBF Binnen',
    };
    exam.categories = [
      { name: 'Basisfragen', questions: questions(1, 72) },
      { name: 'Spezifische Fragen', questions: questions(73, 253) },
      { name: 'Spezifische Fragen Segeln', questions: questions(254, 300) },
    ];
    const sizes = variantsOf(exam).map((variant) => {
      const test = createTest(exam, variant);
      expect(test.sheet).toBe('1');
      return test.sections.flatMap((section) => section.questions).length;
    });
    expect(sizes).toEqual([30, 37]);
  });

  it('has no exam mode for open questions or unknown exams', () => {
    expect(variantsOf({ ...sbfSee(), shortName: 'SKS' })).toEqual([]);
    expect(variantsOf({ ...sbfSee(), categories: [] })).toEqual([]);
  });
});
