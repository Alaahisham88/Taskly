import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ErrorFormsComponent } from '../error-forms/error-forms.component';
import { NgClass } from '@angular/common';

export interface SelectOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-select-input',
  standalone: true,
  imports: [ErrorFormsComponent, ReactiveFormsModule, NgClass],
  templateUrl: './select-input.component.html',
  styleUrl: './select-input.component.scss',
})
export class SelectInputComponent {
  inputClass = input('');
  placeholder = input('Select');

  options = input<SelectOption[]>([]);

  control = input.required<any>();

  showErrors = input(true);
  prifixIcon = input(false);
  view = input<'board' | 'list'>();

  statusClass = input('');
}
