import { DatePipe, NgClass } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  Input,
  OnDestroy,
  OnInit,
  OnChanges,
  signal,
  ViewChild,
  SimpleChanges,
} from '@angular/core';
import { Router } from '@angular/router';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../../../shared/components/pagination/pagination.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Task } from '../../models/Task';
import { TasksService } from '../../services/tasks.service';
import { fromEvent } from 'rxjs';
import { TaskDetailsModalComponent } from '../../components/task-details-modal/task-details-modal.component';
import { ProjectTasksQuery } from '../../services/tasks-api.service';

@Component({
  selector: 'app-tasks-list',
  standalone: true,
  imports: [
    DatePipe,
    NgClass,
    EmptyStateComponent,
    PaginationComponent,
    TaskDetailsModalComponent,
  ],
  templateUrl: './tasks-list.component.html',
  styleUrl: './tasks-list.component.scss',
})
export class TasksListComponent implements OnInit, OnChanges, OnDestroy {
  private readonly tasksService = inject(TasksService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  @Input() projectId!: string;
  @Input() searchTerm = '';

  listTasks = signal<Task[]>([]);
  listLoading = signal(true);
  listError = signal(false);
  listCurrentPage = signal(1);
  listPageSize = 10;
  listTotalCount = signal(0);
  listTotalPages = signal(1);

  isMobile = signal(window.innerWidth < 870);

  mobileObserver: IntersectionObserver | null = null;

  @ViewChild('mobileLoadMoreTrigger')
  mobileLoadMoreTrigger!: ElementRef<HTMLDivElement>;

  isTaskDetailsOpen = signal(false);
  selectedTaskId = signal<string | null>(null);

  ngOnInit(): void {
    fromEvent(window, 'resize').subscribe(() => {
      this.isMobile.set(window.innerWidth < 870);
    });
    this.loadListTasks();
  }

  ngOnChanges(): void {
    // Reload tasks when searchTerm changes
    this.listCurrentPage.set(1);
    this.loadListTasks();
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

    const query: ProjectTasksQuery = {
      projectId: this.projectId,
      limit: this.listPageSize,
      offset: offset,
      searchTerm: this.searchTerm,
    };

    this.tasksService.getTasksByProject(query).subscribe({
      next: (response) => {
        const tasks = response.body ?? [];
        const contentRange = response.headers.get('Content-Range');

        if (contentRange) {
          const totalCount = Number(contentRange.split('/')[1]);
          this.listTotalCount.set(totalCount);
          this.listTotalPages.set(Math.ceil(totalCount / this.listPageSize));
        }

        if (isLoadMore) {
          this.listTasks.update((existingTasks) => [
            ...existingTasks,
            ...tasks,
          ]);
        } else {
          this.listTasks.set(tasks);
        }
        this.listLoading.set(false);
      },
      error: (err) => {
        this.listLoading.set(false);
        this.listError.set(true);
        this.toastService.error(
          this.searchTerm ? 'Failed to search tasks' : 'Failed to load tasks',
        );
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

  @ViewChild('mobileLoadMoreTrigger')
  set mobileLoadMoreTriggerRef(
    element: ElementRef<HTMLDivElement> | undefined,
  ) {
    if (!element) return;

    if (this.mobileObserver) {
      this.mobileObserver.disconnect();
    }

    this.mobileObserver = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          this.listCurrentPage() < this.listTotalPages()
        ) {
          this.loadMoreListTasks();
        }
      },
      { threshold: 0.1 },
    );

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

  getInitials(name?: string): string {
    if (!name) return '';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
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

  onTaskUpdated(updatedTask: Task): void {
    this.listTasks.update((tasks) =>
      tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    );
  }

  ngOnDestroy(): void {
    this.mobileObserver?.disconnect();
  }
}
