import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MembersService } from '../../services/members.service';
import { ToastService } from '../../../../../shared/services/toast.service';
import { finalize } from 'rxjs/internal/operators/finalize';
import { AUTH_CONSTANTS } from '../../../../../core/constants/auth.constants';
import { LogoComponent } from '../../../../../shared/components/logo/logo.component';

@Component({
  selector: 'app-accept-invitation',
  standalone: true,
  imports: [LogoComponent],
  templateUrl: './accept-invitation.component.html',
  styleUrl: './accept-invitation.component.scss',
})
export class AcceptInvitationComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly membersService = inject(MembersService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  token = '';
  isLoading = signal(false);
  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';

    if (!this.token) {
      this.toastService.error('Invitation token is missing.');
      this.router.navigate([AUTH_CONSTANTS.ROUTES.PROJECT]);
      return;
    }
  }

  acceptInvitation(): void {
    if (!this.token || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);

    this.membersService
      .acceptInvitation({
        p_token: this.token,
      })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => {
          this.toastService.success('Invitation accepted successfully.');
          this.router.navigate([AUTH_CONSTANTS.ROUTES.PROJECT]);
        },
        error: (error) => {
          switch (error.status) {
            case 400:
              switch (error.error?.code) {
                case 'INVALID_TOKEN':
                  this.toastService.error('This invitation link is invalid.');
                  break;

                case 'INVITATION_EXPIRED':
                  this.toastService.error('This invitation has expired.');
                  break;

                default:
                  this.toastService.error(
                    error.error?.message ?? 'Invalid invitation.',
                  );
                  break;
              }
              break;

            case 401:
              this.toastService.error('Please log in to continue.');
              break;

            case 403:
              this.toastService.error(
                'You are not authorized to accept this invitation.',
              );
              break;

            case 404:
              this.toastService.error('Invitation not found.');
              break;

            case 0:
              this.toastService.error(
                'Network error. Please check your internet connection.',
              );
              break;

            case 500:
              this.toastService.error(
                'Something went wrong. Please try again later.',
              );
              break;

            default:
              this.toastService.error(
                error.error?.message ?? 'Failed to accept invitation.',
              );
              break;
          }
        },
      });
  }
}
