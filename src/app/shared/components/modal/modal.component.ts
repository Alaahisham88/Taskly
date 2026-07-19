import { NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [NgClass],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss',
})
export class ModalComponent {
  width = input('max-w-[1024px]');
  height = input<string>();
  isOpen = input.required<boolean>();

  closed = output<void>();

  close() {
    this.closed.emit();
  }
}
