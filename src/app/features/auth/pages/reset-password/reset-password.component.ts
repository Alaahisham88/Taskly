import { Component, inject, signal, OnInit } from '@angular/core';
import { AuthAPIsService } from '../../services/auth-apis.service';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../../services/auth-service.service';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/internal/operators/finalize';
import {
  AlertMessage,
  AlertComponent,
} from '../../../../shared/components/alert/alert.component';
import { HttpErrorResponse } from '@angular/common/http';
import { FormInputComponent } from '../../../../shared/components/form-input/form-input.component';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AlertComponent,
    FormInputComponent,
  ],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
})
export class ResetPasswordComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly authAPIsService = inject(AuthAPIsService);
  private readonly fb = inject(FormBuilder).nonNullable;
  isValidLink = signal(true);
  loading = signal(false);
  message = signal<AlertMessage | null>(null);

  ngOnInit() {
    const token = this.authService.getRecoveryToken();

    console.log('Recovery token:', token);
    if (!token) {
      this.isValidLink.set(false);
    }
  }

  authForm = this.fb.group(
    {
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(64),
          Validators.pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[^\s]{8,64}$/,
          ),
        ],
      ],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: this.checkPasswordValidators },
  );

  get passwordValue(): string {
    return this.getControl('password')?.value ?? '';
  }

  passwordRules = [
    {
      label: '8-64 characters',
      test: (v: string) => v.length >= 8 && v.length <= 64,
    },
    {
      label: 'Uppercase letter',
      test: (v: string) => /[A-Z]/.test(v),
    },
    {
      label: 'Lowercase letter',
      test: (v: string) => /[a-z]/.test(v),
    },

    {
      label: 'One digit',
      test: (v: string) => /\d/.test(v),
    },
    {
      label: 'Special character',
      test: (v: string) => /[!@#$%^&*]/.test(v),
    },
  ];

  getControl(controlName: string) {
    return this.authForm.get(controlName);
  }
  checkPasswordValidators(control: AbstractControl) {
    return control.get('password')?.value ==
      control.get('confirmPassword')?.value
      ? null
      : {
          mismatch: true,
        };
  }

  private handleSuccess() {
    this.message.set({
      type: 'success',
      text: 'Your password has been updated successfully. You can now log in',
    });
  }

  private handleError(err: HttpErrorResponse) {
    if (err.status === 0) {
      this.message.set({
        type: 'error',
        text: 'Please try again later.',
      });
    } else {
      this.message.set({
        type: 'error',
        text: 'Invalid or expired reset link.',
      });
    }
  }

  onSubmit() {
    if (this.authForm.invalid) {
      this.authForm.markAllAsTouched();
      return;
    }

    const token = this.authService.getRecoveryToken();

    if (!token) {
      this.message.set({
        type: 'error',
        text: 'Invalid or expired reset link.',
      });
      return;
    }

    const { password } = this.authForm.getRawValue();

    this.loading.set(true);

    this.authAPIsService
      .resetPassword(password as string, token)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.handleSuccess();
          this.authService.clearRecoveryToken();

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 3000);
        },

        error: (err) => {
          this.handleError(err);
        },
      });
  }
}
