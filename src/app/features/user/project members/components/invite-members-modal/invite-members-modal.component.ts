import { Component, inject, input, output } from '@angular/core';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { MembersService } from '../../services/members.service';
import { environment } from '../../../../../../environments/environment';
import { ToastService } from '../../../../../shared/services/toast.service';
@Component({
  selector: 'app-invite-members-modal',
  standalone: true,
  imports: [ModalComponent, FormInputComponent, ReactiveFormsModule],
  templateUrl: './invite-members-modal.component.html',
  styleUrl: './invite-members-modal.component.scss',
})
export class InviteMembersModalComponent {
  private readonly membersService = inject(MembersService);
  private readonly toastService = inject(ToastService);
  isOpen = input.required<boolean>();

  closed = output<void>();

  projectId = input.required<string>();

  close() {
    this.closed.emit();
  }

  inviteForm = new FormGroup({
    email: new FormControl('', {
      validators: [Validators.required, Validators.email],
    }),
  });

  inviteMember(): void {
    if (this.inviteForm.invalid) {
      this.inviteForm.markAllAsTouched();
      return;
    }
    const email = this.inviteForm.controls.email.value;

    if (!email) {
      return;
    }

    this.membersService
      .inviteMember({
        p_email: email,
        p_project_id: this.projectId(),
        p_app_url: window.location.origin,
        p_base_url: environment.apiUrl,
      })
      .subscribe({
        next: () => {
          this.toastService.success('Invitation sent successfully.');
          this.inviteForm.reset();
          this.close();
        },
        error: (error) => {
          this.toastService.error(
            error.error?.message ?? 'Failed to send invitation.',
          );
        },
      });
  }
}
