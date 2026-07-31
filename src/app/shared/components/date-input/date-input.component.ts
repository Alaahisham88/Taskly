import { Component, ElementRef, input, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ErrorFormsComponent } from '../error-forms/error-forms.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-date-input',
  standalone: true,
  imports: [ReactiveFormsModule, ErrorFormsComponent, DatePipe],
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

  calendarIcon = input('icon-clender');
  arrowIcon = input('');
  iconPosition = input<'left' | 'right'>('right');
  arrowIconPosition = input<'left' | 'right'>('right');

  displayFormat = input('MMM d, y');

  nativeDate = viewChild<ElementRef<HTMLInputElement>>('nativeDate');

  openPicker() {
    this.nativeDate()?.nativeElement.showPicker();
  }
}
