import { Component, input } from '@angular/core';
import {
  BreadcrumbItem,
  BreadCrumbComponent,
} from '../bread-crumb/bread-crumb.component';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [BreadCrumbComponent],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
})
export class PageHeaderComponent {
  title = input.required<string>();

  description = input('');

  breadcrumbs = input.required<BreadcrumbItem[]>();
}
