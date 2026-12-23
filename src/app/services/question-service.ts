import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ExamData, Question, QuestionOverview, Sheet } from '../question-overview';

export const OVERVIEW_URL = 'https://thomaspohl.github.io/elwis-json/index.json';

/** Loads the catalogues. Each exam is only downloaded once it is needed. */
@Injectable({ providedIn: 'root' })
export class QuestionService {
  private readonly http = inject(HttpClient);
  private overview?: Promise<QuestionOverview[]>;
  private readonly exams = new Map<string, Promise<ExamData>>();

  loadOverview(): Promise<QuestionOverview[]> {
    this.overview ??= this.get<QuestionOverview[]>(OVERVIEW_URL).catch((err) => {
      // Forget the failed request, so that the next call tries again
      this.overview = undefined;
      throw err;
    });
    return this.overview;
  }

  loadExam(shortName: string): Promise<ExamData> {
    let exam = this.exams.get(shortName);
    if (!exam) {
      exam = this.fetchExam(shortName).catch((err) => {
        this.exams.delete(shortName);
        throw err;
      });
      this.exams.set(shortName, exam);
    }
    return exam;
  }

  private async fetchExam(shortName: string): Promise<ExamData> {
    const overview = (await this.loadOverview()).find((exam) => exam.shortName === shortName);
    if (!overview) {
      throw new Error(`Unknown exam ${shortName}`);
    }
    const [categories, sheets] = await Promise.all([
      Promise.all(
        overview.categories.map(async ({ name, url }) => ({
          name,
          questions: await this.get<Question[]>(url),
        })),
      ),
      this.loadSheets(overview.distribution),
    ]);
    return { name: overview.name, shortName, categories, sheets };
  }

  /** The sheets are optional: without them the exam mode draws random questions. */
  private async loadSheets(url: string | undefined): Promise<Sheet[]> {
    if (!url) {
      return [];
    }
    try {
      const sheets = await this.get<unknown>(url);
      return Array.isArray(sheets) ? sheets : [];
    } catch (err) {
      console.warn('Could not load the question sheets', err);
      return [];
    }
  }

  private get<T>(url: string): Promise<T> {
    return firstValueFrom(this.http.get<T>(url));
  }
}
