import { inject, Injectable } from '@angular/core';
import { ExamData, Question } from '../question-overview';
import { pickWeighted, RandomFn } from '../random';
import { StorageService } from './storage.service';

/** A question counts as learned after this many correct answers in a row. */
export const LEARNED_AFTER = 3;

/** The most recent questions are not asked again right away. */
const RECENT_QUESTIONS = 5;

export interface Progress {
  open: number;
  started: number;
  learned: number;
}

@Injectable({ providedIn: 'root' })
export class LearningService {
  private readonly storage = inject(StorageService);

  /** Wrong and new questions come up most often, learned ones only now and then. */
  weight(exam: string, question: Question): number {
    if (this.storage.wasWrong(exam, question.id)) {
      return 12;
    }
    const attempts = this.storage.getSuccessfulAttempts(exam, question.id);
    return attempts >= LEARNED_AFTER ? 1 : [8, 4, 2][attempts];
  }

  nextQuestion(exam: ExamData, recentIds: readonly string[], random: RandomFn = Math.random): Question | null {
    const all = exam.categories.flatMap((category) => category.questions);
    const recent = recentIds.slice(-RECENT_QUESTIONS);
    const candidates = all.filter((question) => !recent.includes(question.id));
    return pickWeighted(
      candidates.length ? candidates : all,
      (question) => this.weight(exam.shortName, question),
      random,
    );
  }

  progress(exam: ExamData): Progress {
    const progress: Progress = { open: 0, started: 0, learned: 0 };
    for (const question of exam.categories.flatMap((category) => category.questions)) {
      const attempts = this.storage.getSuccessfulAttempts(exam.shortName, question.id);
      if (attempts === 0) {
        progress.open++;
      } else if (attempts < LEARNED_AFTER) {
        progress.started++;
      } else {
        progress.learned++;
      }
    }
    return progress;
  }
}
