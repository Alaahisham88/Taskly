import { Component, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [],
  templateUrl: './error-state.component.html',
  styleUrl: './error-state.component.scss',
})
export class ErrorStateComponent {
  retry = output<void>();

  onRetry() {
    console.log('Retry clicked');
    this.retry.emit();
  }
}
