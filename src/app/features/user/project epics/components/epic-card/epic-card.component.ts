import { Component, computed, input } from '@angular/core';
import { Epic } from '../../../models/Epic';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-epic-card',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './epic-card.component.html',
  styleUrl: './epic-card.component.scss',
})
export class EpicCardComponent {
  epic = input.required<Epic>();

  initials = computed(() => {
    const name = this.epic().assignee?.name;

    if (!name) {
      return '';
    }

    return this.epic()
      .assignee?.name.split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  });
}
