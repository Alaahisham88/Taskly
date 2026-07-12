import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AUTH_CONSTANTS } from '../../../../core/constants/auth.constants';
import { AuthAPIsService } from '../../services/auth-apis.service';
import { AuthService } from '../../services/auth-service.service';
import { ErrorFormsComponent } from '../../../../shared/components/error-forms/error-forms.component';
import {
  AlertMessage,
  AlertComponent,
} from '../../../../shared/components/alert/alert.component';

@Component({
  selector: 'app-log-in',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ErrorFormsComponent,
    AlertComponent,
  ],
  templateUrl: './log-in.component.html',
  styleUrl: './log-in.component.scss',
})
export class LogInComponent {
  isShowPassword = true;
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly authAPIsService = inject(AuthAPIsService);
  private readonly fb = inject(FormBuilder).nonNullable;

  message = signal<AlertMessage | null>(null);

  authForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],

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
    rememberMe: [false],
  });

  onSubmit() {
    if (this.authForm.valid) {
      const { rememberMe, ...loginData } = this.authForm.getRawValue();

      this.authAPIsService.login(loginData).subscribe({
        next: (res) => {
          this.authService.saveInitialSession(res, rememberMe);
          this.message.set({
            type: 'success',
            text: 'Log In Successfuly',
          });
          this.router.navigate([AUTH_CONSTANTS.ROUTES.PROJECT]);
        },
        error: (err) => {
          if (err.error.code === 'invalid_credentials') {
            this.message.set({
              type: 'error',
              text: AUTH_CONSTANTS.ERROR_MESSAGES.INVALID_CREDENTIALS,
            });
          } else {
            this.message.set({
              type: 'error',
              text: AUTH_CONSTANTS.ERROR_MESSAGES.GENERIC_ERROR,
            });
          }
        },
      });
    } else {
      this.authForm.markAllAsTouched();
    }
  }

  showPassword() {
    this.isShowPassword = !this.isShowPassword;
  }
}
