import { Component, effect, inject, input, resource, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadStateComponent } from '../load-state/load-state.component';
import { prepareQuestion } from '../prepare-question';
import { QuestionCardComponent } from '../question-card/question-card.component';
import { ExamData, PreparedQuestion } from '../question-overview';
import { scrollToTop } from '../scroll-to-top';
import { LearningService } from '../services/learning.service';
import { QuestionService } from '../services/question-service';
import { StorageService } from '../services/storage.service';

@Component({
  selector: 'app-exam-learning',
  imports: [LoadStateComponent, QuestionCardComponent, RouterLink],
  templateUrl: './exam-learning.component.html',
  styleUrl: './exam-learning.component.scss',
})
export class ExamLearningComponent {
  private readonly questionService = inject(QuestionService);
  private readonly learning = inject(LearningService);
  private readonly storage = inject(StorageService);

  /** Short name of the exam, from the route. */
  readonly exam = input.required<string>();

  protected readonly data = resource({
    params: () => this.exam(),
    loader: ({ params }) => this.questionService.loadExam(params),
  });
  protected readonly current = signal<PreparedQuestion | null>(null);
  protected readonly selected = signal<number | null>(null);
  protected readonly revealed = signal(false);

  private recentIds: string[] = [];

  constructor() {
    effect(() => {
      if (this.data.hasValue()) {
        const exam = this.data.value();
        untracked(() => {
          this.recentIds = [];
          this.nextQuestion(exam);
        });
      }
    });
  }

  /** The first click selects an answer, a second click on the same answer checks it. */
  protected choose(index: number): void {
    if (this.selected() === index) {
      this.check();
    } else {
      this.selected.set(index);
    }
  }

  protected check(): void {
    const selected = this.selected();
    const current = this.current();
    if (this.revealed() || selected === null || !current) {
      return;
    }
    this.revealed.set(true);
    this.storage.recordAnswer(this.exam(), current.question.id, current.options[selected].correct);
  }

  /** Open questions have no answers to choose from, the learner rates the own answer. */
  protected rate(known: boolean, exam: ExamData): void {
    const current = this.current();
    if (current) {
      this.storage.recordAnswer(this.exam(), current.question.id, known);
      this.nextQuestion(exam);
    }
  }

  protected nextQuestion(exam: ExamData): void {
    const question = this.learning.nextQuestion(exam, this.recentIds);
    if (question) {
      this.recentIds = [...this.recentIds.slice(-9), question.id];
    }
    this.current.set(question && prepareQuestion(question));
    this.selected.set(null);
    this.revealed.set(false);
    scrollToTop();
  }
}
