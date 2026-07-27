import { DatePipe, NgClass } from '@angular/common';
import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import { Task } from '../../models/Task';
import { TasksService } from '../../services/tasks.service';
import { ToastService } from '../../../../../shared/services/toast.service';

@Component({
  selector: 'app-task-details-modal',
  standalone: true,
  imports: [ModalComponent, DatePipe, NgClass],
  templateUrl: './task-details-modal.component.html',
  styleUrl: './task-details-modal.component.scss',
})
export class TaskDetailsModalComponent {
  private readonly tasksService = inject(TasksService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  isOpen = input.required<boolean>();
  projectId = input<string | null | undefined>(null);
  taskId = input<string | null>(null);

  closed = output<void>();

  task = signal<Task | null>(null);
  loading = signal(false);
  error = signal(false);

  constructor() {
    effect(
      () => {
        const isOpen = this.isOpen();
        const projectId = this.projectId();
        const taskId = this.taskId();

        if (isOpen && projectId && taskId) {
          this.loadTaskDetails(projectId, taskId);
        } else {
          this.task.set(null);
          this.loading.set(false);
          this.error.set(false);
        }
      },
      { allowSignalWrites: true },
    );
  }

  loadTaskDetails(projectId: string, taskId: string): void {
    this.loading.set(true);
    this.error.set(false);

    this.tasksService.getTaskById(projectId, taskId).subscribe({
      next: (tasks) => {
        if (tasks.length > 0) {
          this.task.set(tasks[0]);
        } else {
          this.task.set(null);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
        this.toastService.error('Failed to load task details');
      },
    });
  }

  close(): void {
    this.closed.emit();
  }

  getInitials(name?: string): string {
    if (!name) return '';

    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }

  getStatusColor(status: string): string {
    const statusColors: { [key: string]: string } = {
      TO_DO: 'bg-gray-100 text-gray-700',
      IN_PROGRESS: 'bg-blue-50 text-blue-700',
      BLOCKED: 'bg-red-50 text-red-700',
      IN_REVIEW: 'bg-purple-50 text-purple-700',
      READY_FOR_QA: 'bg-orange-50 text-orange-700',
      REOPENED: 'bg-pink-50 text-pink-700',
      READY_FOR_PRODUCTION: 'bg-cyan-50 text-cyan-700',
      DONE: 'bg-green-50 text-green-700',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-700';
  }
}
