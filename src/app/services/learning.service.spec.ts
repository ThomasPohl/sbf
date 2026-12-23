import { TestBed } from '@angular/core/testing';
import { ExamData } from '../question-overview';
import { questions } from '../testing';
import { LearningService } from './learning.service';
import { StorageService } from './storage.service';

describe('LearningService', () => {
  let learning: LearningService;
  let storage: StorageService;
  const exam: ExamData = {
    name: 'Test',
    shortName: 'T',
    categories: [{ name: 'Alle', questions: questions(1, 4) }],
    sheets: [],
  };

  beforeEach(() => {
    localStorage.clear();
    learning = TestBed.inject(LearningService);
    storage = TestBed.inject(StorageService);
  });

  const answer = (id: string, ...results: boolean[]) =>
    results.forEach((correct) => storage.recordAnswer('T', id, correct));

  it('prefers wrong questions over new ones, and new ones over learned ones', () => {
    answer('1', true, true, true);
    answer('2', true);
    answer('4', true, false);
    const [learned, started, fresh, wrong] = exam.categories[0].questions.map((q) => learning.weight('T', q));

    expect(wrong).toBeGreaterThan(fresh);
    expect(fresh).toBeGreaterThan(started);
    expect(started).toBeGreaterThan(learned);
    expect(learned).toBeGreaterThan(0);
  });

  it('does not repeat recent questions while there are others', () => {
    for (const random of [0, 0.5, 0.999]) {
      expect(learning.nextQuestion(exam, ['1', '2', '3'], () => random)?.id).toBe('4');
    }
    expect(learning.nextQuestion(exam, ['1', '2', '3', '4'])).not.toBeNull();
  });

  it('returns null for an exam without questions', () => {
    expect(learning.nextQuestion({ ...exam, categories: [] }, [])).toBeNull();
  });

  it('counts the progress, a wrong answer starts over', () => {
    answer('1', true, true, true);
    answer('2', true);
    answer('3', true, true, false);
    expect(learning.progress(exam)).toEqual({ open: 2, started: 1, learned: 1 });
  });

  it('keeps the progress saved by earlier versions', () => {
    localStorage.setItem('exam_T_question_1_correct_count', '3');
    expect(learning.progress(exam).learned).toBe(1);
  });
});
