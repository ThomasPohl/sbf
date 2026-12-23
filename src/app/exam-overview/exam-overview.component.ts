import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { displayName, groupExams } from '../exam-names';
import { LoadStateComponent } from '../load-state/load-state.component';
import { QuestionService } from '../services/question-service';

@Component({
  selector: 'app-exam-overview',
  imports: [LoadStateComponent, RouterLink],
  templateUrl: './exam-overview.component.html',
  styleUrl: './exam-overview.component.scss',
})
export class ExamOverviewComponent {
  private readonly questionService = inject(QuestionService);

  protected readonly exams = resource({ loader: () => this.questionService.loadOverview() });
  protected readonly groups = computed(() => (this.exams.hasValue() ? groupExams(this.exams.value()) : []));
  protected readonly displayName = displayName;
}
