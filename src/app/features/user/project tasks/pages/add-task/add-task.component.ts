import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  SelectOption,
  SelectInputComponent,
} from '../../../../../shared/components/select-input/select-input.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { futureDateValidator } from '../../../../../shared/validators/future-date.validator';
import { EpicsService } from '../../../project epics/services/epics.service';
import { UserService } from '../../../projects/services/user.service';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { DateInputComponent } from "../../../../../shared/components/date-input/date-input.component";

@Component({
  selector: 'app-add-task',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    FormInputComponent,
    SelectInputComponent,
    DateInputComponent
],
  templateUrl: './add-task.component.html',
  styleUrl: './add-task.component.scss',
})
export class AddTaskComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly epicsService = inject(EpicsService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  projectId: string | null = null;

  loading = false;
  submitting = false;

  error: string | null = null;
  today = new Date().toISOString().split('T')[0];
  membersOptions: SelectOption[] = [];
  statusOptions: SelectOption[] = [
    {
      label: 'TO DO',
      value: 'TO DO',
    },
    {
      label: 'IN PROGRESS',
      value: 'IN PROGRESS',
    },
    {
      label: 'BLOCKED',
      value: 'BLOCKED',
    },
    {
      label: 'READY FOR QA',
      value: 'READY FOR QA',
    },
    {
      label: 'REOPENED',
      value: 'REOPENED',
    },
    {
      label: 'READY FOR PRODUCTION',
      value: 'READY FOR PRODUCTION',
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
    status: [''],
    assignee_id: [''],
    epic_id: [''],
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
    } else {
      this.error = 'Project ID not found';
    }
  }

  loadMembers(): void {
    this.userService.getProjectMembers(this.projectId!).subscribe({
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
}
