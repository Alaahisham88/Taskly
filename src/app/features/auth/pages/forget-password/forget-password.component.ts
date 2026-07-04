import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service.service';
import { AuthAPIsService } from '../../services/auth-apis.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AUTH_CONSTANTS } from '../../../../core/constants/auth.constants';
import { finalize } from 'rxjs';
import { DestroyRef } from '@angular/core';
import { Subscription, interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.scss',
})
export class ForgetPasswordComponent {
  showResend = signal(false);

  canResend = signal(false);

  remainingTime = signal(300);

  resendCount = signal(0);
  formattedTime = computed(() => {
    const total = this.remainingTime();

    const minutes = Math.floor(total / 60);

    const seconds = total % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  });
  errorMessage = signal('');
  successMessage = signal('');
  sendLoading = signal(false);

  resendLoading = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private timerSubscription?: Subscription;
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly authAPIsService = inject(AuthAPIsService);
  private readonly fb = inject(FormBuilder).nonNullable;

  authForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  getControl(controlName: string) {
    return this.authForm.get(controlName);
  }

  onSubmit() {
    if (this.authForm.valid) {
      const { email } = this.authForm.getRawValue();
      this.sendLoading.set(true);

      this.authAPIsService
        .recoverPassword(email)
        .pipe(finalize(() => this.sendLoading.set(false)))
        .subscribe({
          next: () => {
            this.successMessage.set(
              AUTH_CONSTANTS.SUCCESS_MESSAGES.PASSWORD_RESET_LINK_SENT,
            );

            this.showResend.set(true);

            this.startTimer();
          },
          error: (err) => {
            if (err.status === 0) {
              this.errorMessage.set('Please try again later.');
            } else {
              this.errorMessage.set('Something went wrong. Please try again.');
            }
          },
        });
    } else {
      this.authForm.markAllAsTouched();
    }
  }

  startTimer() {
    this.timerSubscription?.unsubscribe();

    this.canResend.set(false);

    this.remainingTime.set(300);

    this.timerSubscription = interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const current = this.remainingTime();

        if (current <= 1) {
          this.remainingTime.set(0);

          this.canResend.set(true);

          this.timerSubscription?.unsubscribe();

          return;
        }

        this.remainingTime.set(current - 1);
      });
  }
  resend() {
    if (!this.canResend()) return;

    if (this.resendCount() >= 3) return;

    this.resendCount.update((value) => value + 1);

    this.resendLoading.set(true);
    this.onSubmit();
  }
}
