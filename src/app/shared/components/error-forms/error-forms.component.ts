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
  @Input() control!: AbstractControl | null;
}
