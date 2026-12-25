import { inject, Injectable } from '@angular/core';
import { ExamData, Question } from '../question-overview';
import { LearningService, Progress } from './learning.service';
import { AnswerTotals, StorageService, TestResult } from './storage.service';

export interface CategoryStatistics {
  name: string;
  questions: number;
  progress: Progress;
  answers: AnswerTotals;
}

export interface DifficultQuestion {
  question: Question;
  /** How often it was answered wrong. 0 if that was before the answers were counted. */
  wrong: number;
}

export interface ExamStatistics {
  answers: AnswerTotals;
  categories: CategoryStatistics[];
  /** Questions whose most recent answer was wrong, the most frequent mistakes first. */
  difficult: DifficultQuestion[];
  /** The most recent test first. */
  tests: TestResult[];
}

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly storage = inject(StorageService);
  private readonly learning = inject(LearningService);

  statistics(exam: ExamData): ExamStatistics {
    const categories = exam.categories
      .filter((category) => category.questions.length > 0)
      .map((category) => ({
        name: category.name,
        questions: category.questions.length,
        progress: this.learning.progress({ ...exam, categories: [category] }),
        answers: sum(category.questions.map(({ id }) => this.storage.getAnswerTotals(exam.shortName, id))),
      }));
    return {
      answers: sum(categories.map((category) => category.answers)),
      categories,
      difficult: exam.categories
        .flatMap((category) => category.questions)
        .filter(({ id }) => this.storage.wasWrong(exam.shortName, id))
        .map((question) => ({ question, wrong: this.storage.getAnswerTotals(exam.shortName, question.id).wrong }))
        .sort((a, b) => b.wrong - a.wrong),
      tests: this.storage.getTests(exam.shortName).reverse(),
    };
  }
}

/** The share of right answers in percent, null without answers. */
export function successRate({ right, wrong }: AnswerTotals): number | null {
  return right + wrong === 0 ? null : Math.round((right / (right + wrong)) * 100);
}

function sum(totals: AnswerTotals[]): AnswerTotals {
  return totals.reduce((a, b) => ({ right: a.right + b.right, wrong: a.wrong + b.wrong }), { right: 0, wrong: 0 });
}
