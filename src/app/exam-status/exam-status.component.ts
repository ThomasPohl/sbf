import { Component, computed, inject, input } from '@angular/core';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { ExamData } from '../question-overview';
import { LearningService } from '../services/learning.service';

@Component({
  selector: 'app-exam-status',
  imports: [ProgressBarComponent],
  templateUrl: './exam-status.component.html',
  styleUrl: './exam-status.component.scss',
})
export class ExamStatusComponent {
  private readonly learning = inject(LearningService);

  readonly exam = input.required<ExamData>();
  protected readonly progress = computed(() => this.learning.progress(this.exam()));
  protected readonly total = computed(() => {
    const { open, started, learned } = this.progress();
    return open + started + learned;
  });
}
