import { TestBed } from '@angular/core/testing';
import { sbfSee } from '../testing';
import { StatisticsService, successRate } from './statistics.service';
import { StorageService } from './storage.service';

describe('StatisticsService', () => {
  let statistics: StatisticsService;
  let storage: StorageService;

  beforeEach(() => {
    localStorage.clear();
    statistics = TestBed.inject(StatisticsService);
    storage = TestBed.inject(StorageService);
  });

  const answer = (id: string, ...results: boolean[]) =>
    results.forEach((correct) => storage.recordAnswer('SBF See', id, correct));

  it('counts all answers per category', () => {
    answer('1', true, false, true);
    answer('73', false);
    const { answers, categories } = statistics.statistics(sbfSee());

    expect(answers).toEqual({ right: 2, wrong: 2 });
    expect(categories.map((category) => category.answers)).toEqual([
      { right: 2, wrong: 1 },
      { right: 0, wrong: 1 },
    ]);
    expect(categories[0]).toMatchObject({ questions: 72, progress: { open: 71, started: 1, learned: 0 } });
  });

  it('lists the questions answered wrong most recently, frequent mistakes first', () => {
    answer('1', false);
    answer('2', false, true);
    answer('3', false, false);
    // Saved by a version that did not count the answers
    localStorage.setItem('exam_SBF See_question_4_wrong', '1');
    const { difficult } = statistics.statistics(sbfSee());

    expect(difficult.map(({ question, wrong }) => [question.id, wrong])).toEqual([
      ['3', 2],
      ['1', 1],
      ['4', 0],
    ]);
  });

  it('returns the most recent test first and ignores broken data', () => {
    const test = { variant: 'See', correct: 25, total: 30, passed: true };
    storage.recordTest('SBF See', { ...test, date: '2026-12-01T10:00:00Z' });
    storage.recordTest('SBF See', { ...test, date: '2026-12-02T10:00:00Z' });
    expect(statistics.statistics(sbfSee()).tests.map(({ date }) => date.slice(0, 10))).toEqual([
      '2026-12-02',
      '2026-12-01',
    ]);

    localStorage.setItem('exam_SBF See_tests', '{');
    expect(statistics.statistics(sbfSee()).tests).toEqual([]);
  });

  it('has no success rate without answers', () => {
    expect(successRate({ right: 0, wrong: 0 })).toBeNull();
    expect(successRate({ right: 2, wrong: 1 })).toBe(67);
  });
});
