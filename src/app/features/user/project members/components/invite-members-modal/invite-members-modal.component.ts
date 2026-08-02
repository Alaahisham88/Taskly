import { Component, input, output } from '@angular/core';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
@Component({
  selector: 'app-invite-members-modal',
  standalone: true,
  imports: [ModalComponent, FormInputComponent, ReactiveFormsModule],
  templateUrl: './invite-members-modal.component.html',
  styleUrl: './invite-members-modal.component.scss',
})
export class InviteMembersModalComponent {
  isOpen = input.required<boolean>();

  closed = output<void>();

  close() {
    this.closed.emit();
  }

  inviteForm = new FormGroup({
    email: new FormControl('', {
      validators: [Validators.required, Validators.email],
    }),
  });
}
