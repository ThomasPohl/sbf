import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { variantsOf } from '../exam-rules';
import { ExamStatusComponent } from '../exam-status/exam-status.component';
import { LoadStateComponent } from '../load-state/load-state.component';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { Question } from '../question-overview';
import { QuestionService } from '../services/question-service';
import { StatisticsService, successRate } from '../services/statistics.service';

/** Number of entries that a list shows before it is expanded. */
const SHORT_LIST = 10;

const DATE_FORMAT = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' });

/** Shows how the learning and the tests of an exam went so far. */
@Component({
  selector: 'app-exam-stats',
  imports: [ExamStatusComponent, LoadStateComponent, ProgressBarComponent, RouterLink],
  templateUrl: './exam-stats.component.html',
  styleUrl: './exam-stats.component.scss',
})
export class ExamStatsComponent {
  private readonly questionService = inject(QuestionService);
  private readonly statistics = inject(StatisticsService);

  /** Short name of the exam, from the route. */
  readonly exam = input.required<string>();

  protected readonly data = resource({
    params: () => this.exam(),
    loader: ({ params }) => this.questionService.loadExam(params),
  });
  protected readonly stats = computed(() =>
    this.data.hasValue() ? this.statistics.statistics(this.data.value()) : null,
  );
  protected readonly hasTest = computed(() => this.data.hasValue() && variantsOf(this.data.value()).length > 0);
  protected readonly passedTests = computed(() => this.stats()?.tests.filter((test) => test.passed).length ?? 0);

  protected readonly allTests = linkedSignal({ source: this.exam, computation: () => false });
  protected readonly allDifficult = linkedSignal({ source: this.exam, computation: () => false });

  protected readonly successRate = successRate;

  protected shorten<T>(list: T[], all: boolean): T[] {
    return all ? list : list.slice(0, SHORT_LIST);
  }

  protected formatDate(date: string): string {
    return DATE_FORMAT.format(new Date(date));
  }

  protected images({ imageSrc, moreImages = [] }: Question): string[] {
    return imageSrc ? [imageSrc, ...moreImages] : [];
  }
}
