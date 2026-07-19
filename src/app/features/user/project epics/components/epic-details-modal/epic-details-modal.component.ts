import { Component, input, output } from '@angular/core';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import { SelectInputComponent } from '../../../../../shared/components/select-input/select-input.component';
import { DateInputComponent } from '../../../../../shared/components/date-input/date-input.component';

@Component({
  selector: 'app-epic-details-modal',
  standalone: true,
  imports: [ModalComponent, SelectInputComponent, DateInputComponent],
  templateUrl: './epic-details-modal.component.html',
  styleUrl: './epic-details-modal.component.scss',
})
export class EpicDetailsModalComponent {
  isOpen = input.required<boolean>();

  closed = output<void>();

  close() {
    this.closed.emit();
  }
}
