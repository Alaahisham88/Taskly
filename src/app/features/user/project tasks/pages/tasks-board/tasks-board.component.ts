import { DatePipe, NgClass } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  Input,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Task, TaskStatus } from '../../models/Task';
import { TasksService } from '../../services/tasks.service';
import { TaskDetailsModalComponent } from '../../components/task-details-modal/task-details-modal.component';
import {
  DragDropModule,
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { OnChanges, SimpleChanges } from '@angular/core';
import { ProjectTasksQuery } from '../../services/tasks-api.service';

@Component({
  selector: 'app-tasks-board',
  standalone: true,
  imports: [DatePipe, NgClass, TaskDetailsModalComponent, DragDropModule],
  templateUrl: './tasks-board.component.html',
  styleUrl: './tasks-board.component.scss',
})
export class TasksBoardComponent implements OnInit, OnChanges, OnDestroy {
  private readonly tasksService = inject(TasksService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  @Input() projectId!: string;

  @Input() searchTerm = '';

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
    {
      status: 'TO_DO',
      label: 'TO DO',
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
    {
      status: 'DONE',
      label: 'DONE',
      tasks: [],
      loading: true,
      error: false,
      currentPage: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 1,
      isLoadingMore: false,
    },
  ];

  boardColumnObservers: Map<TaskStatus, IntersectionObserver> = new Map();

  @ViewChild('toDoTrigger') toDoTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('inProgressTrigger')
  inProgressTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('blockedTrigger') blockedTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('inReviewTrigger') inReviewTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('readyForQaTrigger')
  readyForQaTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('reopenedTrigger') reopenedTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('readyForProductionTrigger')
  readyForProductionTrigger!: ElementRef<HTMLDivElement>;
  @ViewChild('doneTrigger') doneTrigger!: ElementRef<HTMLDivElement>;

  isTaskDetailsOpen = signal(false);
  selectedTaskId = signal<string | null>(null);

  ngOnInit(): void {
    this.loadAllTasks();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchTerm'] && !changes['searchTerm'].firstChange) {
      this.loadAllTasks();
    }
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

    const query: ProjectTasksQuery = {
      projectId: this.projectId,
      status,
      limit: column.pageSize,
      offset,
      searchTerm: this.searchTerm,
    };

    this.tasksService.getTasksByProjectAndStatus(query).subscribe({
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
        this.toastService.error(
          this.searchTerm
            ? 'Failed to search tasks'
            : `Failed to load tasks for ${column.label}`,
        );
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
    if (
      !column ||
      column.isLoadingMore ||
      column.currentPage >= column.totalPages
    ) {
      return;
    }
    column.currentPage++;
    this.loadTasksForStatus(status);
  }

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
  set readyForProductionTriggerRef(
    element: ElementRef<HTMLDivElement> | undefined,
  ) {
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

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !column.isLoadingMore &&
          column.currentPage < column.totalPages
        ) {
          this.loadMoreTasksForStatus(status);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(element.nativeElement);
    this.boardColumnObservers.set(status, observer);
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

  getStatusIndicatorColor(status: string): string {
    const statusColors: { [key: string]: string } = {
      TO_DO: 'bg-light-grey',
      IN_PROGRESS: 'bg-main',
      BLOCKED: 'bg-red-600',
      IN_REVIEW: 'bg-purple-500',
      READY_FOR_QA: 'bg-orange-500',
      REOPENED: 'bg-pink-500',
      READY_FOR_PRODUCTION: 'bg-cyan-500',
      DONE: 'bg-green-500',
    };
    return statusColors[status] || 'bg-gray-500';
  }

  isTaskDelayed(dueDate: string | null): boolean {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    return due < today;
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

  openTaskDetails(taskId: string): void {
    this.selectedTaskId.set(taskId);
    this.isTaskDetailsOpen.set(true);
  }

  closeTaskDetails(): void {
    this.isTaskDetailsOpen.set(false);
    this.selectedTaskId.set(null);
  }

  connectedDropLists = this.statusColumns.map((column) => column.status);

  drop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      return;
    }

    const previousContainer = event.previousContainer.data;
    const currentContainer = event.container.data;

    const previousIndex = event.previousIndex;
    const currentIndex = event.currentIndex;

    transferArrayItem(
      previousContainer,
      currentContainer,
      previousIndex,
      currentIndex,
    );

    const movedTask = event.container.data[currentIndex];
    const newStatus = event.container.id as TaskStatus;

    this.tasksService.updateTaskStatus(movedTask.id, newStatus).subscribe({
      next: () => {
        movedTask.status = newStatus;
      },
      error: () => {
        transferArrayItem(
          currentContainer,
          previousContainer,
          currentIndex,
          previousIndex,
        );

        this.toastService.error('Failed to update task status');
      },
    });
  }

  onTaskUpdated(updatedTask: Task): void {
    this.statusColumns = this.statusColumns.map((column) => {
      // شيل التاسك من أي عمود موجود فيه
      const tasks = column.tasks.filter((task) => task.id !== updatedTask.id);

      // لو ده العمود الجديد ضيفه
      if (column.status === updatedTask.status) {
        tasks.unshift(updatedTask);
      }

      return {
        ...column,
        tasks,
      };
    });
  }

  ngOnDestroy(): void {
    this.boardColumnObservers.forEach((observer) => observer.disconnect());
  }
}
