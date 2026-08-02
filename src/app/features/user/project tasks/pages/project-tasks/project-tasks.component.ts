import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/select-input/select-input.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Project } from '../../../models/project';
import { UserService } from '../../../projects/services/user.service';
import { BreadCrumbComponent } from '../../../../../shared/components/bread-crumb/bread-crumb.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TasksBoardComponent } from '../tasks-board/tasks-board.component';
import { TasksListComponent } from '../tasks-list/tasks-list.component';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-project-tasks',
  standalone: true,
  imports: [
    PageHeaderComponent,
    FormInputComponent,
    SelectInputComponent,
    ReactiveFormsModule,
    BreadCrumbComponent,
    TasksBoardComponent,
    TasksListComponent,
  ],
  templateUrl: './project-tasks.component.html',
  styleUrl: './project-tasks.component.scss',
})
export class ProjectTasksComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  projectId: string | null = null;
  project = signal<Project | null>(null);
  searchTerm = signal('');

  searchControl = new FormControl<string>('', { nonNullable: true });
  viewControl = new FormControl<'board' | 'list'>('board', {
    nonNullable: true,
  });

  currentView = signal<'board' | 'list'>('board');
  viewOptions: SelectOption[] = [
    { label: 'List View', value: 'list' },
    { label: 'Board View', value: 'board' },
  ];

  headerBreadcrumbs = [
    { label: 'Projects', link: '/project' },
    { label: 'project alpha', link: `/project/${this.projectId}` },
    { label: 'Tasks' },
  ];

  getInitials(name?: string): string {
    if (!name) return '';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId');
    const view = this.route.snapshot.queryParamMap.get('view') as
      | 'board'
      | 'list'
      | null;

    if (view) {
      this.currentView.set(view);
      this.viewControl.setValue(view);
    }

    // Subscribe to view control changes
    this.viewControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((newView) => {
        this.onViewChange(newView);
      });

    // Subscribe to search control changes
    this.searchControl.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => {
        const searchTerm = value.trim();
        this.searchTerm.set(searchTerm);
      });

    if (this.projectId) {
      this.loadProject();
    }
  }

  loadProject(): void {
    this.userService.getProjectById(this.projectId!).subscribe({
      next: (projects) => {
        if (projects.length > 0) {
          this.project.set(projects[0]);
          this.headerBreadcrumbs = [
            { label: 'Projects', link: '/project' },
            { label: projects[0].name, link: `/project/${this.projectId}` },
            { label: 'Tasks', link: '' },
          ];
        }
      },
      error: (err) => {
        console.error('Failed to load project:', err);
        this.toastService.error('Failed to load project');
      },
    });
  }

  onViewChange(view: 'board' | 'list'): void {
    this.currentView.set(view);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { view },
      queryParamsHandling: 'merge',
    });
  }
}
