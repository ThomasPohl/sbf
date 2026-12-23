import { ExamData, PreparedQuestion } from './question-overview';
import { prepareQuestion } from './prepare-question';
import { RandomFn, shuffled } from './random';

export interface SectionRule {
  name: string;
  /** Name of the catalogue category. If omitted, the whole catalogue is used. */
  category?: string;
  questions: number;
  required: number;
}

export interface ExamVariant {
  name: string;
  /** If omitted, there is no time limit. */
  minutes?: number;
  sections: SectionRule[];
  hint?: string;
}

export interface TestSection {
  rule: SectionRule;
  questions: PreparedQuestion[];
}

const BASIS: SectionRule = { name: 'Basisfragen', category: 'Basisfragen', questions: 7, required: 5 };
const SPECIFIC: SectionRule = {
  name: 'Spezifische Fragen',
  category: 'Spezifische Fragen',
  questions: 23,
  required: 18,
};
const SAILING: SectionRule = {
  name: 'Segeln',
  category: 'Spezifische Fragen Segeln',
  questions: 7,
  required: 5,
};

/** Size and pass marks of the theoretical exams, by the short name of the exam. */
const VARIANTS: Record<string, ExamVariant[]> = {
  'SBF Binnen': [
    { name: 'Motor', minutes: 45, sections: [BASIS, SPECIFIC] },
    { name: 'Motor und Segeln', minutes: 60, sections: [BASIS, SPECIFIC, SAILING] },
  ],
  'SBF See': [
    {
      name: 'See',
      minutes: 60,
      sections: [BASIS, SPECIFIC],
      hint: 'Die Navigationsaufgabe der echten Prüfung ist hier nicht enthalten.',
    },
  ],
  SRC: [
    {
      name: 'SRC',
      minutes: 30,
      sections: [{ name: 'Fragen', questions: 24, required: 19 }],
    },
  ],
  LRC: [
    {
      name: 'LRC',
      sections: [{ name: 'Fragen', questions: 14, required: 11 }],
      hint: 'Geübt wird der LRC-Teil. Zur Vollprüfung gehört auch der SRC-Fragebogen.',
    },
  ],
  UBI: [
    {
      name: 'UBI',
      minutes: 60,
      sections: [{ name: 'Fragen', questions: 22, required: 17 }],
    },
  ],
};

/** The variants that can be taken with the loaded questions. Empty if there is no exam mode. */
export function variantsOf(exam: ExamData): ExamVariant[] {
  return (VARIANTS[exam.shortName] ?? []).filter((variant) =>
    variant.sections.every((rule) => pool(exam, rule).length >= rule.questions),
  );
}

/**
 * Puts together a test. Uses a random official sheet if there is a complete one,
 * otherwise random questions.
 */
export function createTest(
  exam: ExamData,
  variant: ExamVariant,
  random: RandomFn = Math.random,
): { sheet: string | null; sections: TestSection[] } {
  for (const sheet of shuffled(exam.sheets, random)) {
    const ids = new Set(sheet.questions);
    const sections = variant.sections.map((rule) => ({
      rule,
      questions: pool(exam, rule)
        .filter((question) => ids.has(question.id))
        .map((question) => prepareQuestion(question, random)),
    }));
    if (sections.every(({ rule, questions }) => questions.length === rule.questions)) {
      return { sheet: sheet.id.replace(/:$/, ''), sections };
    }
  }
  return {
    sheet: null,
    sections: variant.sections.map((rule) => ({
      rule,
      questions: shuffled(pool(exam, rule), random)
        .slice(0, rule.questions)
        .map((question) => prepareQuestion(question, random)),
    })),
  };
}

function pool(exam: ExamData, rule: SectionRule) {
  return exam.categories
    .filter((category) => !rule.category || category.name === rule.category)
    .flatMap((category) => category.questions)
    .filter((question) => question.answers.length > 1);
}
