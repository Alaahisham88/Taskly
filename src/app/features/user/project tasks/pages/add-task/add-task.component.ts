import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DateInputComponent } from '../../../../../shared/components/date-input/date-input.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/select-input/select-input.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { futureDateValidator } from '../../../../../shared/validators/future-date.validator';
import { EpicsService } from '../../../project epics/services/epics.service';
import { MembersService } from '../../../project members/services/members.service';
import { CreateTaskRequest } from '../../models/Task';
import { TasksService } from '../../services/tasks.service';

@Component({
  selector: 'app-add-task',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    FormInputComponent,
    SelectInputComponent,
    DateInputComponent,
  ],
  templateUrl: './add-task.component.html',
  styleUrl: './add-task.component.scss',
})
export class AddTaskComponent implements OnInit {
  private readonly membersService = inject(MembersService);
  private readonly epicsService = inject(EpicsService);
  private readonly tasksService = inject(TasksService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  projectId: string | null = null;

  loading = false;
  submitting = false;

  error: string | null = null;

  searchControl = new FormControl<string>('', { nonNullable: true });

  today = new Date().toISOString().split('T')[0];
  membersOptions: SelectOption[] = [];
  statusOptions: SelectOption[] = [
    {
      label: 'TO DO',
      value: 'TO_DO',
    },
    {
      label: 'IN PROGRESS',
      value: 'IN_PROGRESS',
    },
    {
      label: 'BLOCKED',
      value: 'BLOCKED',
    },
    {
      label: 'IN REVIEW',
      value: 'IN_REVIEW',
    },
    {
      label: 'READY FOR QA',
      value: 'READY_FOR_QA',
    },
    {
      label: 'REOPENED',
      value: 'REOPENED',
    },
    {
      label: 'READY FOR PRODUCTION',
      value: 'READY_FOR_PRODUCTION',
    },
    {
      label: 'DONE',
      value: 'DONE',
    },
  ];
  epicOptions: SelectOption[] = [];

  headerBreadcrumbs = [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: 'Project alpha',
      link: `/project/${this.projectId}`,
    },
    {
      label: 'Tasks',
      link: `/project/${this.projectId}/tasks`,
    },
    {
      label: 'new task',
    },
  ];

  addTaskForm = this.fb.group({
    title: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(50)],
    ],
    status: ['TO_DO' as const],
    assignee_id: [''],
    epic_id: ['', []],
    due_date: ['', [futureDateValidator()]],
    description: ['', [Validators.maxLength(500)]],
  });

  getControl(controlName: string) {
    return this.addTaskForm.get(controlName);
  }

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId');

    if (this.projectId) {
      this.loadMembers();
      this.loadEpics();

      // Check if epicId is in query params (from Epic Details Modal)
      const epicId = this.route.snapshot.queryParamMap.get('epicId');
      if (epicId) {
        this.addTaskForm.patchValue({ epic_id: epicId });
      }
    } else {
      this.error = 'Project ID not found';
    }
  }

  loadMembers(): void {
    this.membersService.getProjectMembers(this.projectId!).subscribe({
      next: (members) => {
        this.membersOptions = members.map((member) => ({
          label: member.metadata.name,
          value: member.user_id,
        }));
      },
      error: (err) => {
        console.error('Failed to load project members:', err);
        this.toastService.error('Failed to load project members');
      },
    });
  }

  loadEpics(): void {
    this.epicsService
      .getProjectEpics({
        projectId: this.projectId!,
        limit: 100,
        offset: 0,
        searchTerm: this.searchControl.value,
      })
      .subscribe({
        next: (response) => {
          const epics = response.body ?? [];
          this.epicOptions = epics.map((epic) => {
            const truncatedTitle =
              epic.title.length > 100
                ? epic.title.substring(0, 100) + '...'
                : epic.title;
            return {
              label: `${epic.epic_id} ${truncatedTitle}`,
              value: epic.id,
            };
          });
        },
        error: (err) => {
          console.error('Failed to load epics:', err);
          this.toastService.error('Failed to load epics');
        },
      });
  }

  onSubmit(): void {
    if (this.addTaskForm.valid && this.projectId) {
      this.submitting = true;

      const formValue = this.addTaskForm.getRawValue();
      const taskData: CreateTaskRequest = {
        project_id: this.projectId,
        title: formValue.title,
        status: formValue.status || 'TO_DO',
        epic_id: formValue.epic_id || undefined,
        assignee_id: formValue.assignee_id || undefined,
        due_date: formValue.due_date || undefined,
        description: formValue.description || undefined,
      };

      this.tasksService.createTask(taskData).subscribe({
        next: () => {
          this.toastService.success('Task created successfully');
          this.router.navigate(['/project', this.projectId, 'tasks']);
        },
        error: (error) => {
          this.submitting = false;
          this.toastService.error(
            `Failed to create task: ${error.error?.message || 'Unknown error'}`,
          );
        },
      });
    } else {
      this.addTaskForm.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/project', this.projectId, 'tasks']);
  }
}
