import { Injectable } from '@angular/core';

/** The result of a test that was handed in. */
export interface TestResult {
  /** ISO 8601 */
  date: string;
  variant: string;
  correct: number;
  total: number;
  passed: boolean;
}

/** How often a question was answered. Not counted before the statistics were introduced. */
export interface AnswerTotals {
  right: number;
  wrong: number;
}

/** Stores the learning progress in the browser. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  getSuccessfulAttempts(exam: string, questionId: string): number {
    return this.getNumber(this.countKey(exam, questionId));
  }

  /** True if the most recent answer was wrong. */
  wasWrong(exam: string, questionId: string): boolean {
    return localStorage.getItem(this.wrongKey(exam, questionId)) !== null;
  }

  recordAnswer(exam: string, questionId: string, correct: boolean): void {
    const count = correct ? this.getSuccessfulAttempts(exam, questionId) + 1 : 0;
    localStorage.setItem(this.countKey(exam, questionId), count.toString());
    const totalKey = this.totalKey(exam, questionId, correct);
    localStorage.setItem(totalKey, (this.getNumber(totalKey) + 1).toString());
    if (correct) {
      localStorage.removeItem(this.wrongKey(exam, questionId));
    } else {
      localStorage.setItem(this.wrongKey(exam, questionId), '1');
    }
  }

  getAnswerTotals(exam: string, questionId: string): AnswerTotals {
    return {
      right: this.getNumber(this.totalKey(exam, questionId, true)),
      wrong: this.getNumber(this.totalKey(exam, questionId, false)),
    };
  }

  /** The results of all tests, the oldest first. */
  getTests(exam: string): TestResult[] {
    try {
      const tests: unknown = JSON.parse(localStorage.getItem(this.testsKey(exam)) ?? '[]');
      return Array.isArray(tests) ? tests : [];
    } catch {
      return [];
    }
  }

  recordTest(exam: string, result: TestResult): void {
    localStorage.setItem(this.testsKey(exam), JSON.stringify([...this.getTests(exam), result]));
  }

  private getNumber(key: string): number {
    return parseInt(localStorage.getItem(key) || '0', 10) || 0;
  }

  private totalKey(exam: string, questionId: string, correct: boolean): string {
    return `exam_${exam}_question_${questionId}_${correct ? 'right' : 'wrong'}_total`;
  }

  private testsKey(exam: string): string {
    return `exam_${exam}_tests`;
  }

  private countKey(exam: string, questionId: string): string {
    return `exam_${exam}_question_${questionId}_correct_count`;
  }

  private wrongKey(exam: string, questionId: string): string {
    return `exam_${exam}_question_${questionId}_wrong`;
  }
}
