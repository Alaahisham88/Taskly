import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton-loading',
  standalone: true,
  imports: [],
  templateUrl: './skeleton-loading.component.html',
  styleUrl: './skeleton-loading.component.scss',
})
export class SkeletonLoadingComponent {
  width = input('100%');
  height = input('20px');
  borderRadius = input('8px');
}
