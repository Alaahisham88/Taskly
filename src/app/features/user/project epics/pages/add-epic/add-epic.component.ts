import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DateInputComponent } from '../../../../../shared/components/date-input/date-input.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/select-input/select-input.component';
import { ToastComponent } from '../../../../../shared/components/toast/toast.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { futureDateValidator } from '../../../../../shared/validators/future-date.validator';
import { CreateEpicRequest } from '../../../models/Epic';
import { MembersService } from '../../../project members/services/members.service';
import { EpicsService } from '../../services/epics.service';

@Component({
  selector: 'app-add-epic',
  standalone: true,
  imports: [
    ToastComponent,
    PageHeaderComponent,
    FormInputComponent,
    ReactiveFormsModule,
    SelectInputComponent,
    DateInputComponent,
  ],
  templateUrl: './add-epic.component.html',
  styleUrl: './add-epic.component.scss',
})
export class AddEpicComponent implements OnInit {
  private readonly membersService = inject(MembersService);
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
  headerBreadcrumbs = [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: 'Project alpha',
      link: 'project/:projectId',
    },
    {
      label: 'Epics',
      link: 'project/:projectId/epics',
    },
    {
      label: 'new epic',
    },
  ];

  addEpicForm = this.fb.group({
    title: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(50)],
    ],
    description: ['', [Validators.maxLength(500)]],
    assignee_id: [''],
    deadline: ['', [futureDateValidator()]],
  });

  getControl(controlName: string) {
    return this.addEpicForm.get(controlName);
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

  onSubmit(): void {
    if (this.addEpicForm.invalid || !this.projectId) {
      this.addEpicForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.submitting = true;

    const formValue = this.addEpicForm.getRawValue();

    const request: CreateEpicRequest = {
      ...formValue,
      project_id: this.projectId,
    };

    this.epicsService.createEpic(request).subscribe({
      next: (response) => {
        console.log('Epic created successfully:', response);

        this.toastService.success('Epic created successfully');

        this.router.navigate(['/project', this.projectId, 'epics']);
      },
      error: (error) => {
        this.loading = false;

        this.toastService.error(
          `Failed to create epic: ${error.error?.message || 'Unknown error'}`,
        );
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/project', this.projectId, 'epics']);
  }
}
