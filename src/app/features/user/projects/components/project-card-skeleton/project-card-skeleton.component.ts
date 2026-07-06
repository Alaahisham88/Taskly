import { Component } from '@angular/core';
import { SkeletonLoadingComponent } from '../../../../../shared/components/skeleton-loading/skeleton-loading.component';

@Component({
  selector: 'app-project-card-skeleton',
  standalone: true,
  imports: [SkeletonLoadingComponent],
  templateUrl: './project-card-skeleton.component.html',
  styleUrl: './project-card-skeleton.component.scss',
})
export class ProjectCardSkeletonComponent {}
