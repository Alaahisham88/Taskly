import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription, finalize, interval } from 'rxjs';
import { AUTH_CONSTANTS } from '../../../../core/constants/auth.constants';
import { AuthAPIsService } from '../../services/auth-apis.service';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AlertMessage,
  AlertComponent,
} from '../../../../shared/components/alert/alert.component';
import { ErrorFormsComponent } from '../../../../shared/components/error-forms/error-forms.component';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AlertComponent,
    ErrorFormsComponent,
  ],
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
  message = signal<AlertMessage | null>(null);
  sendLoading = signal(false);

  resendLoading = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private timerSubscription?: Subscription;
  private readonly authAPIsService = inject(AuthAPIsService);
  private readonly fb = inject(FormBuilder).nonNullable;

  authForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  private sendResetEmail() {
    const { email } = this.authForm.getRawValue();

    return this.authAPIsService.recoverPassword(email);
  }

  private handleSuccess() {
    this.message.set({
      type: 'success',
      text: AUTH_CONSTANTS.SUCCESS_MESSAGES.PASSWORD_RESET_LINK_SENT,
    });

    this.showResend.set(true);

    this.startTimer();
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
        text: 'Something went wrong. Please try again.',
      });
    }
  }

  onSubmit() {
    if (this.authForm.invalid) {
      this.authForm.markAllAsTouched();
      return;
    }

    this.sendLoading.set(true);

    this.sendResetEmail()
      .pipe(finalize(() => this.sendLoading.set(false)))
      .subscribe({
        next: () => this.handleSuccess(),
        error: (err) => this.handleError(err),
      });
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
    if (!this.canResend() || this.resendCount() >= 3) return;

    this.resendCount.update((value) => value + 1);

    this.resendLoading.set(true);

    this.sendResetEmail()
      .pipe(finalize(() => this.resendLoading.set(false)))
      .subscribe({
        next: () => this.handleSuccess(),
        error: (err) => this.handleError(err),
      });
  }
}
