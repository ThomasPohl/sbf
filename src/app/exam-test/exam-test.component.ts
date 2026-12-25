import { Component, computed, DestroyRef, inject, input, linkedSignal, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { createTest, ExamVariant, TestSection, variantsOf } from '../exam-rules';
import { LoadStateComponent } from '../load-state/load-state.component';
import { QuestionCardComponent } from '../question-card/question-card.component';
import { ExamData } from '../question-overview';
import { scrollToTop } from '../scroll-to-top';
import { QuestionService } from '../services/question-service';
import { StorageService } from '../services/storage.service';

/** Simulates the theoretical exam: no feedback until the test is handed in. */
@Component({
  selector: 'app-exam-test',
  imports: [LoadStateComponent, QuestionCardComponent, RouterLink],
  templateUrl: './exam-test.component.html',
  styleUrl: './exam-test.component.scss',
})
export class ExamTestComponent {
  private readonly questionService = inject(QuestionService);
  private readonly storage = inject(StorageService);

  /** Short name of the exam, from the route. */
  readonly exam = input.required<string>();

  protected readonly data = resource({
    params: () => this.exam(),
    loader: ({ params }) => this.questionService.loadExam(params),
  });
  protected readonly variants = computed(() => (this.data.hasValue() ? variantsOf(this.data.value()) : []));

  /** Starts over whenever another exam is opened. */
  protected readonly phase = linkedSignal<string, 'start' | 'running' | 'finished'>({
    source: this.exam,
    computation: () => 'start',
  });
  protected readonly variant = signal<ExamVariant | null>(null);
  protected readonly sheet = signal<string | null>(null);
  protected readonly sections = signal<TestSection[]>([]);
  protected readonly questions = computed(() => this.sections().flatMap((section) => section.questions));
  protected readonly answers = signal<(number | null)[]>([]);
  protected readonly position = signal(0);
  protected readonly answered = computed(() => this.answers().filter((answer) => answer !== null).length);

  protected readonly results = computed(() => {
    let offset = 0;
    return this.sections().map(({ rule, questions }) => {
      const answers = this.answers().slice(offset, (offset += questions.length));
      const correct = questions.filter(({ options }, i) => {
        const answer = answers[i];
        return answer !== null && options[answer].correct;
      }).length;
      return { rule, correct, passed: correct >= rule.required };
    });
  });
  protected readonly passed = computed(() => this.results().every((result) => result.passed));
  protected readonly mistakes = computed(() =>
    this.questions()
      .map((prepared, i) => ({ prepared, answer: this.answers()[i] }))
      .filter(({ prepared, answer }) => answer === null || !prepared.options[answer].correct),
  );

  protected readonly secondsLeft = signal<number | null>(null);
  protected readonly timeLeft = computed(() => {
    const seconds = this.secondsLeft();
    return seconds === null ? null : `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;
  });
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected start(exam: ExamData, variant: ExamVariant): void {
    const test = createTest(exam, variant);
    this.variant.set(variant);
    this.sheet.set(test.sheet);
    this.sections.set(test.sections);
    this.answers.set(this.questions().map(() => null));
    this.position.set(0);
    this.phase.set('running');
    this.startTimer(variant.minutes);
    scrollToTop();
  }

  protected goTo(position: number): void {
    this.position.set(position);
    scrollToTop();
  }

  protected answer(option: number): void {
    this.answers.update((answers) => answers.map((old, i) => (i === this.position() ? option : old)));
  }

  protected finish(): void {
    if (this.phase() !== 'running') {
      return;
    }
    clearInterval(this.timer);
    this.phase.set('finished');
    scrollToTop();
    const variant = this.variant();
    // A test without any answer was not really taken
    if (variant && this.answered() > 0) {
      this.storage.recordTest(this.exam(), {
        date: new Date().toISOString(),
        variant: variant.name,
        correct: this.results().reduce((sum, result) => sum + result.correct, 0),
        total: this.questions().length,
        passed: this.passed(),
      });
    }
    this.questions().forEach(({ question, options }, i) => {
      const answer = this.answers()[i];
      // Unanswered questions say nothing about the learning progress
      if (answer !== null) {
        this.storage.recordAnswer(this.exam(), question.id, options[answer].correct);
      }
    });
  }

  private startTimer(minutes: number | undefined): void {
    clearInterval(this.timer);
    if (!minutes) {
      this.secondsLeft.set(null);
      return;
    }
    // Based on the clock, because browsers slow down timers in background tabs
    const deadline = Date.now() + minutes * 60_000;
    this.secondsLeft.set(minutes * 60);
    this.timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      this.secondsLeft.set(seconds);
      if (seconds === 0) {
        this.finish();
      }
    }, 1000);
  }
}
