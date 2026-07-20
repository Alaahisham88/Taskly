import { DatePipe } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import { Epic } from '../../../models/Epic';

@Component({
  selector: 'app-epic-details-modal',
  standalone: true,
  imports: [ModalComponent, DatePipe],
  templateUrl: './epic-details-modal.component.html',
  styleUrl: './epic-details-modal.component.scss',
})
export class EpicDetailsModalComponent {
  isOpen = input.required<boolean>();

  epic = input<Epic | null>(null);

  closed = output<void>();

  tasks = signal<boolean>(false);

  close() {
    this.closed.emit();
  }

  getInitials(name?: string): string {
    if (!name) return '';

    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }
}
