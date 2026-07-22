import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
})
export class EmptyStateComponent {
  img = input<boolean>(true);

  button = input<boolean>(true);

  project = input<boolean>();

  title = input.required<string>();

  description = input.required<string>();

  buttonText = input<string>();

  buttonLink = input<string | any[]>();
}
