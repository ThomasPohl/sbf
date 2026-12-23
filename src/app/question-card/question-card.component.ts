import { Component, computed, input, output } from '@angular/core';
import { PreparedQuestion } from '../question-overview';

/** Shows a question and its answers. */
@Component({
  selector: 'app-question-card',
  templateUrl: './question-card.component.html',
  styleUrl: './question-card.component.scss',
})
export class QuestionCardComponent {
  readonly prepared = input.required<PreparedQuestion>();
  readonly selected = input<number | null>(null);
  /** Marks the correct answer and locks the selection. */
  readonly revealed = input(false);
  /** Emits on every click, also if the answer is already selected. */
  readonly choose = output<number>();

  protected readonly images = computed(() => {
    const { imageSrc, moreImages = [] } = this.prepared().question;
    return imageSrc ? [imageSrc, ...moreImages] : [];
  });

  /** Keeps the radio groups apart if several cards are on the page. */
  protected readonly group = computed(() => `question-${this.prepared().question.id}`);
}
