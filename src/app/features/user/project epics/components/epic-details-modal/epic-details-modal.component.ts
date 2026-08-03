import { DatePipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DateInputComponent } from '../../../../../shared/components/date-input/date-input.component';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/select-input/select-input.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Epic } from '../../../models/Epic';
import { MembersService } from '../../../project members/services/members.service';
import { TaskDetailsModalComponent } from '../../../project tasks/components/task-details-modal/task-details-modal.component';
import { Task } from '../../../project tasks/models/Task';
import { TasksService } from '../../../project tasks/services/tasks.service';
import { EpicsService } from '../../services/epics.service';

@Component({
  selector: 'app-epic-details-modal',
  standalone: true,
  imports: [
    ModalComponent,
    DatePipe,
    ReactiveFormsModule,
    SelectInputComponent,
    DateInputComponent,
    TaskDetailsModalComponent,
  ],
  templateUrl: './epic-details-modal.component.html',
  styleUrl: './epic-details-modal.component.scss',
})
export class EpicDetailsModalComponent {
  private readonly membersService = inject(MembersService);
  private readonly epicService = inject(EpicsService);
  private readonly tasksService = inject(TasksService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  isOpen = input.required<boolean>();

  epic = input<Epic | null>(null);

  updated = output<Epic>();

  membersOptions: SelectOption[] = [];
  isEditingDescription = signal(false);

  isEditingAssignee = signal(false);

  closed = output<void>();

  tasks = signal<Task[]>([]);

  isTasks = signal<boolean>(false);

  tasksLoading = signal<boolean>(false);
  tasksError = signal<string | null>(null);

  // Task Details Modal
  isTaskDetailsOpen = signal(false);
  selectedTaskId = signal<string | null>(null);

  close() {
    this.closed.emit();
  }

  openTaskDetails(taskId: string): void {
    this.selectedTaskId.set(taskId);
    this.isTaskDetailsOpen.set(true);
  }

  closeTaskDetails(): void {
    this.isTaskDetailsOpen.set(false);
    this.selectedTaskId.set(null);
  }

  getInitials(name?: string): string {
    if (!name) return '';

    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }

  titleControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  descriptionControl = new FormControl('', {
    nonNullable: true,
  });

  assigneeControl = new FormControl<string | null>(null);

  deadlineControl = new FormControl('');

  constructor() {
    effect(
      () => {
        const epic = this.epic();

        if (!epic) return;

        this.titleControl.setValue(epic.title, {
          emitEvent: false,
        });

        this.descriptionControl.setValue(epic.description ?? '', {
          emitEvent: false,
        });

        this.assigneeControl.setValue(epic.assignee?.sub ?? '', {
          emitEvent: false,
        });

        if (this.membersOptions.length === 0) {
          this.loadMembers(epic.project_id);
        }

        this.assigneeControl.valueChanges
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            if (this.isEditingAssignee()) {
              this.updateAssignee();
            }
          });

        this.deadlineControl.valueChanges
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            this.updateDeadline();
          });

        this.deadlineControl.setValue(epic.deadline ?? '', {
          emitEvent: false,
        });

        this.loadTasks(epic.id);
      },
      { allowSignalWrites: true },
    );

    // Reload tasks when modal opens
    effect(
      () => {
        const isOpen = this.isOpen();
        const epic = this.epic();

        if (isOpen && epic) {
          this.loadTasks(epic.id);
        }
      },
      { allowSignalWrites: true },
    );
  }

  updateTitle(): void {
    const epic = this.epic();

    if (!epic) return;

    const title = this.titleControl.value.trim();

    // Required
    if (!title) {
      this.titleControl.setValue(epic.title, {
        emitEvent: false,
      });
      return;
    }

    // No changes
    if (title === epic.title) {
      return;
    }

    this.epicService.updateEpic(epic.id, { title }).subscribe({
      next: (updatedEpic) => {
        if (!updatedEpic) return;

        this.updated.emit({
          ...epic,
          title,
        });

        this.toastService.success('Epic updated successfully');
      },
      error: () => {
        this.titleControl.setValue(epic.title, {
          emitEvent: false,
        });

        this.toastService.error('Failed to update epic. Please try again.');
      },
    });
  }

  updateDescription(): void {
    const epic = this.epic();

    if (!epic) return;

    const description = this.descriptionControl.value.trim();

    if (description === (epic.description ?? '')) {
      return;
    }

    this.epicService.updateEpic(epic.id, { description }).subscribe({
      next: () => {
        this.updated.emit({
          ...epic,
          description,
        });

        this.toastService.success('Epic updated successfully');
      },
      error: () => {
        this.descriptionControl.setValue(epic.description ?? '', {
          emitEvent: false,
        });

        this.toastService.error('Failed to update epic. Please try again.');
      },
    });
  }

  updateAssignee(): void {
    const epic = this.epic();

    if (!epic) return;

    const selectedValue = this.assigneeControl.value;

    const assigneeId = selectedValue === '' ? null : selectedValue;

    // لو مفيش تغيير
    if ((epic.assignee?.sub ?? null) === assigneeId) {
      this.isEditingAssignee.set(false);
      return;
    }

    this.epicService
      .updateEpic(epic.id, {
        assignee_id: assigneeId,
      })
      .subscribe({
        next: () => {
          const selectedMember = this.membersOptions.find(
            (member) => member.value === selectedValue,
          );

          this.updated.emit({
            ...epic,
            assignee: assigneeId
              ? {
                  sub: assigneeId,
                  name: selectedMember?.label ?? '',
                  email: epic.assignee?.email ?? '',
                  department: epic.assignee?.department ?? '',
                }
              : null,
          });

          this.isEditingAssignee.set(false);

          this.toastService.success('Epic updated successfully');
        },
        error: () => {
          this.assigneeControl.setValue(epic.assignee?.sub ?? '', {
            emitEvent: false,
          });

          this.isEditingAssignee.set(false);

          this.toastService.error('Failed to update epic. Please try again.');
        },
      });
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

  updateDeadline(): void {
    const epic = this.epic();

    if (!epic) return;

    const deadline = this.deadlineControl.value || null;

    if ((epic.deadline ?? null) === deadline) {
      return;
    }

    this.epicService
      .updateEpic(epic.id, {
        deadline,
      })
      .subscribe({
        next: () => {
          this.updated.emit({
            ...epic,
            deadline: deadline ?? '',
          });

          this.toastService.success('Epic updated successfully');
        },
        error: () => {
          this.deadlineControl.setValue(epic.deadline ?? '', {
            emitEvent: false,
          });

          this.toastService.error('Failed to update epic. Please try again.');
        },
      });
  }

  startEditDescription(): void {
    this.isEditingDescription.set(true);
  }

  finishEditDescription(): void {
    this.updateDescription();
    this.isEditingDescription.set(false);
  }

  loadTasks(epicId: string): void {
    this.tasksLoading.set(true);
    this.tasksError.set(null);

    this.tasksService.getTasksByEpicId(epicId).subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.isTasks.set(tasks.length > 0);
        this.tasksLoading.set(false);
      },
      error: (err) => {
        this.tasksError.set('Failed to load tasks');
        this.tasksLoading.set(false);
        console.error('Error loading tasks:', err);
      },
    });
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  }

  onCreateTask(): void {
    const epic = this.epic();
    if (!epic) return;

    this.router.navigate(['/project', epic.project_id, 'tasks', 'new'], {
      queryParams: { epicId: epic.id },
    });

    this.close();
  }

  onTaskUpdated(updatedTask: Task): void {
    this.tasks.update((tasks) =>
      tasks.map((task) =>
        task.id === updatedTask.id
          ? {
              ...updatedTask,
              due_date: updatedTask.due_date ?? '',
            }
          : task,
      ),
    );
  }
}
