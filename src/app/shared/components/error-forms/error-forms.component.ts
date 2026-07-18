import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-error-forms',
  standalone: true,
  imports: [],
  templateUrl: './error-forms.component.html',
  styleUrl: './error-forms.component.scss',
})
export class ErrorFormsComponent {
  @Input() control!: AbstractControl;

  errorMessages: Record<string, string> = {
    required: 'Input is required.',
    email: 'Please enter a valid email address.',
    pattern: 'Project name contains invalid characters.',
    pastDate: 'Deadline must be today or a future date.',
  };

  get errorMessage(): string | null {
    if (!this.control.errors || !this.control.touched) {
      return null;
    }

    const errors = this.control.errors;

    if (errors['minlength']) {
      return `Input must be at least ${errors['minlength'].requiredLength} characters long.`;
    }

    if (errors['maxlength']) {
      return `Input must not exceed ${errors['maxlength'].requiredLength} characters.`;
    }

    const firstError = Object.keys(errors)[0];

    return this.errorMessages[firstError] ?? 'Invalid value.';
  }
}
