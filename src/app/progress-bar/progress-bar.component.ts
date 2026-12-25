import { Component, input } from '@angular/core';
import { Progress } from '../services/learning.service';

/** The shares of learned, started and open questions. The numbers have to be given as text next to it. */
@Component({
  selector: 'app-progress-bar',
  template: `
    <span class="learned" [style.flex-grow]="progress().learned"></span>
    <span class="started" [style.flex-grow]="progress().started"></span>
    <span [style.flex-grow]="progress().open"></span>
  `,
  styles: `
    :host {
      display: flex;
      height: 0.875rem;
      overflow: hidden;
      border-radius: 99px;
      background: var(--line);
    }

    span {
      flex: 0 0 0;
    }

    .learned {
      background: var(--right);
    }

    .started {
      background: var(--started);
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class ProgressBarComponent {
  readonly progress = input.required<Progress>();
}
