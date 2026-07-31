import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [],
  templateUrl: './error-state.component.html',
  styleUrl: './error-state.component.scss',
})
export class ErrorStateComponent {
  title = input('Something went wrong');

  description = input(
    "We're having trouble retrieving your projects right now. Please try again in a moment.",
  );
  retry = output<void>();

  onRetry() {
    console.log('Retry clicked');
    this.retry.emit();
  }
}
