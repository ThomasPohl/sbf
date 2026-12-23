import { Injectable } from '@angular/core';

/** Stores the learning progress in the browser. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  getSuccessfulAttempts(exam: string, questionId: string): number {
    return parseInt(localStorage.getItem(this.countKey(exam, questionId)) || '0', 10) || 0;
  }

  /** True if the most recent answer was wrong. */
  wasWrong(exam: string, questionId: string): boolean {
    return localStorage.getItem(this.wrongKey(exam, questionId)) !== null;
  }

  recordAnswer(exam: string, questionId: string, correct: boolean): void {
    const count = correct ? this.getSuccessfulAttempts(exam, questionId) + 1 : 0;
    localStorage.setItem(this.countKey(exam, questionId), count.toString());
    if (correct) {
      localStorage.removeItem(this.wrongKey(exam, questionId));
    } else {
      localStorage.setItem(this.wrongKey(exam, questionId), '1');
    }
  }

  private countKey(exam: string, questionId: string): string {
    return `exam_${exam}_question_${questionId}_correct_count`;
  }

  private wrongKey(exam: string, questionId: string): string {
    return `exam_${exam}_question_${questionId}_wrong`;
  }
}
