import { Component, input, output } from '@angular/core';

/** Shown while data is loading or after loading has failed. */
@Component({
  selector: 'app-load-state',
  template: `
    @if (failed()) {
      <div role="alert">
        <p>Die Fragen konnten nicht geladen werden. Bitte prüfe deine Internetverbindung.</p>
        <button type="button" class="btn btn-light" (click)="retry.emit()">Erneut versuchen</button>
      </div>
    } @else {
      <p role="status">Fragen werden geladen …</p>
    }
  `,
})
export class LoadStateComponent {
  readonly failed = input.required<boolean>();
  readonly retry = output<void>();
}
