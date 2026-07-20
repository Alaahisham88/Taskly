import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ErrorFormsComponent } from '../error-forms/error-forms.component';

@Component({
  selector: 'app-date-input',
  standalone: true,
  imports: [ReactiveFormsModule, ErrorFormsComponent],
  templateUrl: './date-input.component.html',
  styleUrl: './date-input.component.scss',
})
export class DateInputComponent {
  control = input.required<FormControl>();

  placeholder = input('');
  inputClass = input('');
  min = input('');

  max = input('');

  showErrors = input(true);

  id = input('');

  name = input('');

  readonly = input(false);
}
