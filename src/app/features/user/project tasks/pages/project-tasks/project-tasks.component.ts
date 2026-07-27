import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/select-input/select-input.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Project } from '../../../models/project';
import { UserService } from '../../../projects/services/user.service';
import { Task, TaskStatus } from '../../models/Task';
import { TasksService } from '../../services/tasks.service';
import { BreadCrumbComponent } from '../../../../../shared/components/bread-crumb/bread-crumb.component';
import { PaginationComponent } from '../../../../../shared/components/pagination/pagination.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent } from 'rxjs';
import { TaskDetailsModalComponent } from '../../components/task-details-modal/task-details-modal.component';

@Component({
  selector: 'app-project-tasks',
  standalone: true,
  imports: [
    DatePipe,
    NgClass,
    EmptyStateComponent,
    PageHeaderComponent,
    FormInputComponent,
    SelectInputComponent,
    ReactiveFormsModule,
    BreadCrumbComponent,
    PaginationComponent,
    TaskDetailsModalComponent,
  ],
  templateUrl: './project-tasks.component.html',
  styleUrl: './project-tasks.component.scss',
})
export class ProjectTasksComponent implements OnInit, OnDestroy {
  private readonly tasksService = inject(TasksService);
  private readonly userService = inject(UserService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  projectId: string | null = null;
  project = signal<Project | null>(null);

  searchControl = new FormControl<string>('', { nonNullable: true });
  viewControl = new FormControl<'board' | 'list'>('board', {
    nonNullable: true,
  });

  currentView = signal<'board' | 'list'>('board');
  viewOptions: SelectOption[] = [
    { label: 'List View', value: 'list' },
    { label: 'Board View', value: 'board' },
  ];

  // List view state with pagination
  listTasks = signal<Task[]>([]);
  listLoading = signal(true);
  listError = signal(false);
  listCurrentPage = signal(1);
  listPageSize = 10;
  listTotalCount = signal(0);
  listTotalPages = signal(1);

  // Mobile/tablet detection
  isMobile = signal(window.innerWidth < 870);

  // Task Details Modal
  isTaskDetailsOpen = signal(false);
  selectedTaskId = signal<string | null>(null);

  statusColumns: {
    status: TaskStatus;
    label: string;
    tasks: Task[];
    loading: boolean;
    error: boolean;
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    isLoadingMore: boolean;
  }[] = [
    { status: 'TO_DO', label: 'TO DO', tasks: [], loading: true, error: false, currentPage: 1, pageSize: 10, totalCount: 0, totalPages: 1, isLoadingMore: false },
    {
      status: 'IN_PROGRESS',
      label: 'IN PROGRESS',
      tasks: [],
      loading: true,
      error: false,
      currentPage: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
      isLoadingMore: false,
    },
    {
      status: 'BLOCKED',
      label: 'BLOCKED',
      tasks: [],
      loading: true,
      error: false,
      currentPage: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
      isLoadingMore: false,
    },
    {
      status: 'IN_REVIEW',
      label: 'IN REVIEW',
      tasks: [],
      loading: true,
      error: false,
      currentPage: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
      isLoadingMore: false,
    },
    {
      status: 'READY_FOR_QA',
      label: 'READY FOR QA',
      tasks: [],
      loading: true,
      error: false,
      currentPage: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
      isLoadingMore: false,
    },
    {
      status: 'REOPENED',
      label: 'REOPENED',
      tasks: [],
      loading: true,
      error: false,
      currentPage: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
      isLoadingMore: false,
    },
    {
      status: 'READY_FOR_PRODUCTION',
      label: 'READY FOR PRODUCTION',
      tasks: [],
      loading: true,
      error: false,
      currentPage: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
      isLoadingMore: false,
    },
    { status: 'DONE', label: 'DONE', tasks: [], loading: true, error: false, currentPage: 1, pageSize: 10, totalCount: 0, totalPages: 1, isLoadingMore: false },
  ];

  // IntersectionObservers for infinite scroll
  boardColumnObservers: Map<TaskStatus, IntersectionObserver> = new Map();
  mobileObserver: IntersectionObserver | null = null;

  // ViewChild references for infinite scroll triggers
  @ViewChild('toDoTrigger') toDoTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('inProgressTrigger') inProgressTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('blockedTrigger') blockedTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('inReviewTrigger') inReviewTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('readyForQaTrigger') readyForQaTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('reopenedTrigger') reopenedTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('readyForProductionTrigger') readyForProductionTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('doneTrigger') doneTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('mobileLoadMoreTrigger') mobileLoadMoreTrigger!: ElementRef<HTMLDivElement>;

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

    // Handle window resize for mobile detection
    fromEvent(window, 'resize')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.isMobile.set(window.innerWidth < 870);
      });

    if (this.projectId) {
      this.loadProject();
      if (this.currentView() === 'board') {
        this.loadAllTasks();
      } else {
        this.loadListTasks();
      }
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

  loadAllTasks(): void {
    this.statusColumns.forEach((column) => {
      column.currentPage = 1;
      column.tasks = [];
      this.loadTasksForStatus(column.status);
    });
  }

  loadTasksForStatus(status: TaskStatus): void {
    const column = this.statusColumns.find((col) => col.status === status);
    if (!column || !this.projectId) return;

    const offset = (column.currentPage - 1) * column.pageSize;
    const isLoadMore = column.currentPage > 1;

    if (isLoadMore) {
      column.isLoadingMore = true;
    } else {
      column.loading = true;
    }
    column.error = false;

    this.tasksService
      .getTasksByProjectAndStatus(
        this.projectId,
        status,
        column.pageSize,
        offset,
      )
      .subscribe({
        next: (response) => {
          const newTasks = response.body ?? [];
          const contentRange = response.headers.get('Content-Range');

          if (contentRange) {
            const totalCount = Number(contentRange.split('/')[1]);
            column.totalCount = totalCount;
            column.totalPages = Math.ceil(totalCount / column.pageSize);
          }

          if (isLoadMore) {
            column.tasks = [...column.tasks, ...newTasks];
          } else {
            column.tasks = newTasks;
          }

          column.loading = false;
          column.isLoadingMore = false;
        },
        error: (err) => {
          column.loading = false;
          column.isLoadingMore = false;
          column.error = true;
          console.error(`Failed to load tasks for status ${status}:`, err);
          this.toastService.error(`Failed to load tasks for ${column.label}`);
        },
      });
  }

  onAddTask(status: TaskStatus): void {
    this.router.navigate(['/project', this.projectId, 'tasks', 'new'], {
      queryParams: { status },
    });
  }

  onRetryLoad(status: TaskStatus): void {
    const column = this.statusColumns.find((col) => col.status === status);
    if (column) {
      column.currentPage = 1;
      column.tasks = [];
    }
    this.loadTasksForStatus(status);
  }

  loadMoreTasksForStatus(status: TaskStatus): void {
    const column = this.statusColumns.find((col) => col.status === status);
    if (!column || column.isLoadingMore || column.currentPage >= column.totalPages) {
      return;
    }
    column.currentPage++;
    this.loadTasksForStatus(status);
  }

  loadListTasks(isLoadMore: boolean = false): void {
    if (!this.projectId) return;

    if (isLoadMore) {
      this.listLoading.set(false);
    } else {
      this.listLoading.set(true);
    }
    this.listError.set(false);

    const offset = (this.listCurrentPage() - 1) * this.listPageSize;

    this.tasksService
      .getTasksByProject(this.projectId, this.listPageSize, offset)
      .subscribe({
        next: (response) => {
          const tasks = response.body ?? [];
          const contentRange = response.headers.get('Content-Range');

          if (contentRange) {
            const totalCount = Number(contentRange.split('/')[1]);
            this.listTotalCount.set(totalCount);
            this.listTotalPages.set(Math.ceil(totalCount / this.listPageSize));
          }

          if (isLoadMore) {
            this.listTasks.update((existingTasks) => [...existingTasks, ...tasks]);
          } else {
            this.listTasks.set(tasks);
          }
          this.listLoading.set(false);
        },
        error: (err) => {
          this.listLoading.set(false);
          this.listError.set(true);
          this.toastService.error('Failed to load tasks');
        },
      });
  }

  loadListTasksPage(page: number): void {
    this.listCurrentPage.set(page);
    this.loadListTasks(false);
  }

  loadMoreListTasks(): void {
    if (this.listCurrentPage() >= this.listTotalPages()) {
      return;
    }
    this.listCurrentPage.update((page) => page + 1);
    this.loadListTasks(true);
  }

  onViewChange(view: 'board' | 'list'): void {
    this.currentView.set(view);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { view },
      queryParamsHandling: 'merge',
    });

    if (this.projectId) {
      if (view === 'board') {
        this.loadAllTasks();
      } else {
        this.listCurrentPage.set(1);
        this.listTasks.set([]);
        this.loadListTasks();
      }
    }
  }

  // Board column infinite scroll triggers
  @ViewChild('toDoTrigger')
  set toDoTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('TO_DO', element);
  }

  @ViewChild('inProgressTrigger')
  set inProgressTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('IN_PROGRESS', element);
  }

  @ViewChild('blockedTrigger')
  set blockedTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('BLOCKED', element);
  }

  @ViewChild('inReviewTrigger')
  set inReviewTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('IN_REVIEW', element);
  }

  @ViewChild('readyForQaTrigger')
  set readyForQaTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('READY_FOR_QA', element);
  }

  @ViewChild('reopenedTrigger')
  set reopenedTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('REOPENED', element);
  }

  @ViewChild('readyForProductionTrigger')
  set readyForProductionTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('READY_FOR_PRODUCTION', element);
  }

  @ViewChild('doneTrigger')
  set doneTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    this.setupColumnIntersectionObserver('DONE', element);
  }

  setupColumnIntersectionObserver(
    status: TaskStatus,
    element: ElementRef<HTMLDivElement> | undefined,
  ): void {
    if (!element) return;

    const column = this.statusColumns.find((col) => col.status === status);
    if (!column) return;

    const existingObserver = this.boardColumnObservers.get(status);
    if (existingObserver) {
      existingObserver.disconnect();
    }

    const observer = new IntersectionObserver((entries) => {
      if (
        entries[0].isIntersecting &&
        !column.isLoadingMore &&
        column.currentPage < column.totalPages
      ) {
        this.loadMoreTasksForStatus(status);
      }
    }, { threshold: 0.1 });

    observer.observe(element.nativeElement);
    this.boardColumnObservers.set(status, observer);
  }

  // Mobile infinite scroll trigger
  @ViewChild('mobileLoadMoreTrigger')
  set mobileLoadMoreTriggerRef(element: ElementRef<HTMLDivElement> | undefined) {
    if (!element) return;

    if (this.mobileObserver) {
      this.mobileObserver.disconnect();
    }

    this.mobileObserver = new IntersectionObserver((entries) => {
      if (
        entries[0].isIntersecting &&
        this.listCurrentPage() < this.listTotalPages()
      ) {
        this.loadMoreListTasks();
      }
    }, { threshold: 0.1 });

    this.mobileObserver.observe(element.nativeElement);
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }

  getStatusColor(status: string): string {
    const statusColors: { [key: string]: string } = {
      TO_DO: 'bg-blue-50 text-blue-700',
      IN_PROGRESS: 'bg-yellow-50 text-yellow-700',
      BLOCKED: 'bg-red-50 text-red-700',
      IN_REVIEW: 'bg-purple-50 text-purple-700',
      READY_FOR_QA: 'bg-orange-50 text-orange-700',
      REOPENED: 'bg-pink-50 text-pink-700',
      READY_FOR_PRODUCTION: 'bg-cyan-50 text-cyan-700',
      DONE: 'bg-green-50 text-green-700',
    };
    return statusColors[status] || 'bg-gray-50 text-gray-700';
  }

  getAssigneeColor(assigneeName: string): string {
    const colors = [
      'bg-main',
      'bg-light-blue',
      'bg-light-navy',
      'bg-purple',
      'bg-pink',
      'bg-orange',
      'bg-green',
      'bg-cyan',
    ];
    let hash = 0;
    for (let i = 0; i < assigneeName.length; i++) {
      hash = assigneeName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  onAddTaskList(): void {
    this.router.navigate(['/project', this.projectId, 'tasks', 'new']);
  }

  openTaskDetails(taskId: string): void {
    this.selectedTaskId.set(taskId);
    this.isTaskDetailsOpen.set(true);
  }

  closeTaskDetails(): void {
    this.isTaskDetailsOpen.set(false);
    this.selectedTaskId.set(null);
  }

  ngOnDestroy(): void {
    this.boardColumnObservers.forEach((observer) => observer.disconnect());
    this.mobileObserver?.disconnect();
  }
}
