export interface QuestionOverview {
  name: string;
  shortName: string;
  categories: Category[];
  /** URL of the official question sheets, only available for the SBF exams. */
  distribution?: string;
}

export interface Category {
  name: string;
  url: string;
}

export interface Question {
  id: string;
  text: string;
  imageSrc?: string;
  /** Further pictures, if the question has more than one. */
  moreImages?: string[];
  /** In the official catalogues the first answer is always the correct one. Empty for open questions. */
  answers: string[];
  /** Model answer of an open question (SKS). */
  modelAnswer?: string;
  modelAnswerImages?: string[];
}

/** An official question sheet. */
export interface Sheet {
  id: string;
  questions: string[];
}

export interface QuestionCategory {
  name: string;
  questions: Question[];
}

export interface ExamData {
  name: string;
  shortName: string;
  categories: QuestionCategory[];
  sheets: Sheet[];
}

export interface AnswerOption {
  text: string;
  correct: boolean;
}

/** A question together with its answers in the order in which they are displayed. */
export interface PreparedQuestion {
  question: Question;
  options: AnswerOption[];
}
