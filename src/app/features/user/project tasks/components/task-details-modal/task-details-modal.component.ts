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
import { Epic, Task, TaskStatus } from '../../models/Task';
import { TasksService } from '../../services/tasks.service';
import { ToastService } from '../../../../../shared/services/toast.service';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  SelectOption,
  SelectInputComponent,
} from '../../../../../shared/components/select-input/select-input.component';
import { MembersService } from '../../../project members/services/members.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DateInputComponent } from '../../../../../shared/components/date-input/date-input.component';
import { EpicsService } from '../../../project epics/services/epics.service';

@Component({
  selector: 'app-task-details-modal',
  standalone: true,
  imports: [
    ModalComponent,
    DatePipe,
    NgClass,
    ReactiveFormsModule,
    SelectInputComponent,
    DateInputComponent,
  ],
  templateUrl: './task-details-modal.component.html',
  styleUrl: './task-details-modal.component.scss',
})
export class TaskDetailsModalComponent {
  private readonly tasksService = inject(TasksService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly membersService = inject(MembersService);
  private readonly epicsService = inject(EpicsService);

  isOpen = input.required<boolean>();
  projectId = input<string | null | undefined>(null);
  taskId = input<string | null>(null);

  closed = output<void>();

  task = signal<Task | null>(null);
  loading = signal(false);
  error = signal(false);

  updated = output<Task>();

  titleControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  descriptionControl = new FormControl('', {
    nonNullable: true,
  });

  isEditingDescription = signal(false);

  assigneeControl = new FormControl<string | null>(null);

  isEditingAssignee = signal(false);

  membersOptions: SelectOption[] = [];

  dueDateControl = new FormControl('');

  today = new Date().toISOString().split('T')[0];

  epicControl = new FormControl<string | null>(null);

  epicsOptions: SelectOption[] = [];

  isStatusMenuOpen = signal(false);

  statusControl = new FormControl<TaskStatus>('TO_DO', {
    nonNullable: true,
  });
  statusOptions: SelectOption[] = [
    { label: 'To Do', value: 'TO_DO' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Blocked', value: 'BLOCKED' },
    { label: 'In Review', value: 'IN_REVIEW' },
    { label: 'Ready For QA', value: 'READY_FOR_QA' },
    { label: 'Reopened', value: 'REOPENED' },
    { label: 'Ready For Production', value: 'READY_FOR_PRODUCTION' },
    { label: 'Done', value: 'DONE' },
  ];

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

    this.assigneeControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.isEditingAssignee()) {
          this.updateAssignee();
        }
      });

    this.dueDateControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.updateDueDate();
      });

    this.epicControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.updateEpic();
      });

    this.statusControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.updateStatus();
      });

    effect(() => {
      const task = this.task();

      if (!task) return;

      this.titleControl.setValue(task.title, {
        emitEvent: false,
      });

      this.descriptionControl.setValue(task.description ?? '', {
        emitEvent: false,
      });

      this.assigneeControl.setValue(task.assignee?.name ?? '', {
        emitEvent: false,
      });

      if (this.membersOptions.length === 0) {
        this.loadMembers(task.project_id);
      }

      this.dueDateControl.setValue(task.due_date ?? '', {
        emitEvent: false,
      });

      this.epicControl.setValue(task.epic?.id ?? '', {
        emitEvent: false,
      });

      this.loadEpics(task.project_id);
      this.statusControl.setValue(task.status as TaskStatus, {
        emitEvent: false,
      });
    });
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
    const statusColors: Record<string, string> = {
      TO_DO: 'bg-blue-50 text-blue-700',
      IN_PROGRESS: 'bg-yellow-50 text-yellow-700',
      BLOCKED: 'bg-red-50 text-red-700',
      IN_REVIEW: 'bg-purple-50 text-purple-700',
      READY_FOR_QA: 'bg-orange-50 text-orange-700',
      REOPENED: 'bg-pink-50 text-pink-700',
      READY_FOR_PRODUCTION: 'bg-cyan-50 text-cyan-700',
      DONE: 'bg-green-50 text-green-700',
    };

    return statusColors[status] ?? 'bg-gray-50 text-gray-700';
  }

  private emitUpdatedTask(updatedFields: Partial<Task>) {
    const task = this.task();

    if (!task) return;

    const updatedTask = {
      ...task,
      ...updatedFields,
    };

    this.task.set(updatedTask);
    this.updated.emit(updatedTask);
  }

  updateTitle(): void {
    const task = this.task();

    if (!task) return;

    const title = this.titleControl.value.trim();

    // Required
    if (!title) {
      this.titleControl.setValue(task.title, {
        emitEvent: false,
      });

      return;
    }

    // No changes
    if (title === task.title) {
      return;
    }

    this.tasksService.updateTask(task.id, { title }).subscribe({
      next: () => {
        this.emitUpdatedTask({
          title,
        });

        this.toastService.success('Task updated successfully');
      },
      error: () => {
        this.titleControl.setValue(task.title, {
          emitEvent: false,
        });

        this.toastService.error('Failed to update task. Please try again.');
      },
    });
  }

  updateDescription(): void {
    const task = this.task();

    if (!task) return;

    const description = this.descriptionControl.value.trim();

    if (description === (task.description ?? '')) {
      return;
    }

    this.tasksService
      .updateTask(task.id, {
        description: description || null,
      })
      .subscribe({
        next: () => {
          this.emitUpdatedTask({
            description: description || null,
          });

          this.toastService.success('Task updated successfully');
        },
        error: () => {
          this.descriptionControl.setValue(task.description ?? '', {
            emitEvent: false,
          });

          this.toastService.error('Failed to update task. Please try again.');
        },
      });
  }

  finishEditDescription(): void {
    this.updateDescription();
    this.isEditingDescription.set(false);
  }

  loadMembers(projectId: string): void {
    this.membersService.getProjectMembers(projectId).subscribe({
      next: (members) => {
        this.membersOptions = [
          {
            label: 'Unassigned',
            value: '',
          },
          ...members.map((member) => ({
            label: member.metadata.name,
            value: member.user_id,
          })),
        ];
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  updateAssignee(): void {
    const task = this.task();

    if (!task) return;

    const selectedValue = this.assigneeControl.value;
    const assigneeId = selectedValue === '' ? null : selectedValue;

    // No changes
    if ((task.assignee?.id ?? null) === assigneeId) {
      this.isEditingAssignee.set(false);
      return;
    }

    this.tasksService
      .updateTask(task.id, {
        assignee_id: assigneeId,
      })
      .subscribe({
        next: () => {
          const selectedMember = this.membersOptions.find(
            (member) => member.value === selectedValue,
          );

          this.emitUpdatedTask({
            assignee: assigneeId
              ? {
                  id: assigneeId,
                  name: selectedMember?.label ?? '',
                  email: task.assignee?.email ?? '',
                  department: task.assignee?.department ?? '',
                }
              : null,
          });

          this.isEditingAssignee.set(false);

          this.toastService.success('Task updated successfully');
        },
        error: () => {
          this.assigneeControl.setValue(task.assignee?.id ?? '', {
            emitEvent: false,
          });

          this.isEditingAssignee.set(false);

          this.toastService.error('Failed to update task. Please try again.');
        },
      });
  }
  private formatDateForInput(date: string | null): string {
    if (!date) return '';

    return date.split('T')[0];
  }
  updateDueDate(): void {
    const task = this.task();

    if (!task) return;

    const dueDate = this.dueDateControl.value || null;

    if ((task.due_date ?? null) === dueDate) {
      return;
    }

    this.tasksService
      .updateTask(task.id, {
        due_date: dueDate,
      })
      .subscribe({
        next: () => {
          this.emitUpdatedTask({
            due_date: dueDate,
          });

          this.toastService.success('Task updated successfully');
        },
        error: () => {
          this.dueDateControl.setValue(this.formatDateForInput(task.due_date), {
            emitEvent: false,
          });

          this.toastService.error('Failed to update task. Please try again.');
        },
      });
  }

  loadEpics(projectId: string): void {
    this.epicsService
      .getProjectEpics({
        projectId,
        limit: 1000,
        offset: 0,
      })
      .subscribe({
        next: (response) => {
          const epics = response.body ?? [];
          this.epicsOptions = [
            {
              label: 'No Epic',
              value: '',
            },
            ...epics.map((epic: Epic) => ({
              label: epic.epic_id,
              value: epic.id,
            })),
          ];
        },
        error: () => {
          this.toastService.error('Failed to load epics');
        },
      });
  }

  updateEpic(): void {
    const task = this.task();

    if (!task) return;

    const selectedValue = this.epicControl.value;
    const epicId = selectedValue === '' ? null : selectedValue;

    if ((task.epic?.id ?? null) === epicId) {
      return;
    }

    this.tasksService
      .updateTask(task.id, {
        epic_id: epicId,
      })
      .subscribe({
        next: () => {
          const selectedEpic = this.epicsOptions.find(
            (epic) => epic.value === selectedValue,
          );

          this.emitUpdatedTask({
            epic: epicId
              ? {
                  id: epicId,
                  title: selectedEpic?.label ?? '',
                  epic_id: task.epic?.epic_id ?? '',
                }
              : null,
          });

          this.toastService.success('Task updated successfully');
        },
        error: () => {
          this.epicControl.setValue(task.epic?.id ?? '', {
            emitEvent: false,
          });

          this.toastService.error('Failed to update task. Please try again.');
        },
      });
  }

  updateStatus(): void {
    const task = this.task();

    if (!task) return;

    const status = this.statusControl.value;

    if (task.status === status) {
      return;
    }

    this.tasksService.updateTask(task.id, { status }).subscribe({
      next: () => {
        this.emitUpdatedTask({
          status,
        });

        this.toastService.success('Task updated successfully');
      },
      error: () => {
        this.statusControl.setValue(task.status as TaskStatus, {
          emitEvent: false,
        });

        this.toastService.error('Failed to update task. Please try again.');
      },
    });
  }
}
