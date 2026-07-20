import { Component, inject, OnInit } from '@angular/core';
import { OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user.service';
import { Project } from '../../../models/project';
import { ProjectCardComponent } from '../../components/project-card/project-card.component';
import { ProjectSelectionService } from '../../../../../shared/services/project-selection.service';
import { ProjectCardSkeletonComponent } from '../../components/project-card-skeleton/project-card-skeleton.component';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../../../shared/components/error-state/error-state.component';
import { PaginationComponent } from '../../../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    ProjectCardComponent,
    RouterLink,
    ProjectCardSkeletonComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    PaginationComponent,
  ],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent implements OnInit, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly projectSelectionService = inject(ProjectSelectionService);
  forceLoading = false;
  forceError = false;
  forceEmpty = false;
  projects: Project[] = [];
  currentPage = 1;
  pageSize = 5;
  totalCount = 0;
  totalPages = 0;
  loading = true;
  isLoadingMore = false;
  error: string | null = null;

  skeletonCards = Array(6);

  ngOnInit(): void {
    this.loadProjects();
    this.projectSelectionService.clearCurrentProject();
  }

  loadProjects(): void {
    this.loading = true;
    this.error = null;
    const offset = (this.currentPage - 1) * this.pageSize;
    this.userService.getProjects(this.pageSize, offset).subscribe({
      next: (response) => {
        const newProjects = response.body ?? [];

        if (this.isMobile && this.currentPage > 1) {
          this.projects = [...this.projects, ...newProjects];
        } else {
          this.projects = newProjects;
        }

        const contentRange = response.headers.get('Content-Range');

        if (contentRange) {
          this.totalCount = Number(contentRange.split('/')[1]);
          this.totalPages = Math.ceil(this.totalCount / this.pageSize);
          console.log(this.totalPages);
        }

        this.loading = false;
        this.isLoadingMore = false;
      },
      error: (err) => {
        this.error = 'Failed to load projects';
        this.loading = false;
        this.isLoadingMore = false;
        console.error('Error loading projects:', err);
      },
    });
  }

  onSelectProject(projectId: string): void {
    this.projectSelectionService.setCurrentProject(projectId);
    this.router.navigate(['/project', projectId, 'epics']);
  }

  onEditProject(projectId: string): void {
    this.router.navigate(['/project', projectId, 'edit']);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProjects();
  }

  get isMobile(): boolean {
    return window.innerWidth < 768;
  }

  private observer?: IntersectionObserver;

  @ViewChild('loadMoreTrigger')
  set loadMoreTrigger(element: ElementRef<HTMLDivElement> | undefined) {
    if (!element || !this.isMobile) return;

    this.observer?.disconnect();

    this.observer = new IntersectionObserver((entries) => {
      if (
        entries[0].isIntersecting &&
        !this.isLoadingMore &&
        this.currentPage < this.totalPages
      ) {
        this.isLoadingMore = true;
        this.currentPage++;
        this.loadProjects();
      }
    });

    this.observer.observe(element.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
