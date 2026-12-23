import { prepareQuestion } from './prepare-question';

describe('prepareQuestion', () => {
  it('keeps exactly one correct answer, even if two answers have the same text', () => {
    const question = { id: '1', text: '?', answers: ['gleich', 'a', 'b', 'gleich'] };
    const { options } = prepareQuestion(question, () => 0);

    expect(options.map(({ text }) => text).sort()).toEqual(['a', 'b', 'gleich', 'gleich']);
    expect(options.filter(({ correct }) => correct)).toHaveLength(1);
    expect(question.answers).toEqual(['gleich', 'a', 'b', 'gleich']);
  });
});
