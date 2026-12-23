import { displayName, groupExams } from './exam-names';

const exam = (shortName: string, name = shortName) => ({ name, shortName, categories: [] });

describe('displayName', () => {
  it.each([
    ['SBF See', 'Sportbootfuehrerscheine See', 'Sportbootführerschein See'],
    ['SRC', 'Short Range Certificate (SRC)', 'Short Range Certificate'],
    ['Neu', 'Neuer Schein', 'Neuer Schein'],
  ])('%s', (shortName, name, expected) => {
    expect(displayName({ name, shortName })).toBe(expected);
  });
});

describe('groupExams', () => {
  it('keeps unknown exams and leaves out empty groups', () => {
    expect(groupExams([exam('Neu')])).toEqual([{ name: 'Führerscheine', exams: [exam('Neu')] }]);
    expect(groupExams([exam('SRC'), exam('SKS')]).map((group) => group.exams[0].shortName)).toEqual(['SKS', 'SRC']);
  });
});
