import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface BreadcrumbItem {
  label: string;
  link?: string;
}

@Component({
  selector: 'app-bread-crumb',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bread-crumb.component.html',
  styleUrl: './bread-crumb.component.scss',
})
export class BreadCrumbComponent {
  items = input.required<BreadcrumbItem[] | undefined>();
}
