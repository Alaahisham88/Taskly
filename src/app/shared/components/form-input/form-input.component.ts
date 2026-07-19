import { Component, computed, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ErrorFormsComponent } from '../error-forms/error-forms.component';

@Component({
  selector: 'app-form-input',
  standalone: true,
  imports: [ErrorFormsComponent, ReactiveFormsModule],
  templateUrl: './form-input.component.html',
  styleUrl: './form-input.component.scss',
})
export class FormInputComponent {
  placeholder = input('');

  type = input<'text' | 'email' | 'password'>('text');

  id = input.required<string>();

  name = input('');

  autocomplete = input('');

  readonly = input(false);

  control = input.required<FormControl>();

  hint = input('');

  required = input(false);

  isPasswordVisible = signal(false);

  showPasswordToggle = input(true);

  showErrors = input(true);

  showHint = input(true);

  showLabel = input(true);

  prefixIcon = input<string | null>(null);

  inputType = computed(() => {
    if (this.type() !== 'password') {
      return this.type();
    }

    return this.isPasswordVisible() ? 'text' : 'password';
  });

  togglePassword() {
    this.isPasswordVisible.update((v) => !v);
  }
}
