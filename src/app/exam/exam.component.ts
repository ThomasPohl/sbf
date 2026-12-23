import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { displayName } from '../exam-names';
import { variantsOf } from '../exam-rules';
import { ExamStatusComponent } from '../exam-status/exam-status.component';
import { LoadStateComponent } from '../load-state/load-state.component';
import { QuestionService } from '../services/question-service';

@Component({
  selector: 'app-exam',
  imports: [ExamStatusComponent, LoadStateComponent, RouterLink],
  templateUrl: './exam.component.html',
  styleUrl: './exam.component.scss',
})
export class ExamComponent {
  private readonly questionService = inject(QuestionService);

  /** Short name of the exam, from the route. */
  readonly exam = input.required<string>();

  protected readonly data = resource({
    params: () => this.exam(),
    loader: ({ params }) => this.questionService.loadExam(params),
  });
  protected readonly hasQuestions = computed(
    () => this.data.hasValue() && this.data.value().categories.some((category) => category.questions.length > 0),
  );
  protected readonly hasTest = computed(() => this.data.hasValue() && variantsOf(this.data.value()).length > 0);
  protected readonly displayName = displayName;
}
