import { QuestionOverview } from './question-overview';

const RADIO_CERTIFICATES = ['SRC', 'LRC', 'UBI'];

/** The name without the abbreviation in brackets, which is displayed separately. */
export function displayName({ name, shortName }: Pick<QuestionOverview, 'name' | 'shortName'>): string {
  return name.replace('Sportbootfuehrerscheine', 'Sportbootführerschein').replace(` (${shortName})`, '');
}

export function groupExams(exams: QuestionOverview[]): { name: string; exams: QuestionOverview[] }[] {
  const isRadio = (exam: QuestionOverview) => RADIO_CERTIFICATES.includes(exam.shortName);
  return [
    { name: 'Führerscheine', exams: exams.filter((exam) => !isRadio(exam)) },
    { name: 'Funkzeugnisse', exams: exams.filter(isRadio) },
  ].filter((group) => group.exams.length > 0);
}
