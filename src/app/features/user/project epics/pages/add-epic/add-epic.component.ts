import { Component, inject } from '@angular/core';
import { ToastComponent } from '../../../../../shared/components/toast/toast.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { UserService } from '../../../projects/services/user.service';
import { ToastService } from '../../../../../shared/services/toast.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/select-input/select-input.component';
import { DateInputComponent } from '../../../../../shared/components/date-input/date-input.component';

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
export class AddEpicComponent {
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  loading = false;
  error: string | null = null;
  today = new Date().toISOString().split('T')[0];
  membersOptions: SelectOption[] = [
    {
      label: 'Ahmed',
      value: '1',
    },
    {
      label: 'Sara',
      value: '2',
    },
  ];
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
    name: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(50)],
    ],
    description: ['', [Validators.maxLength(500)]],
    assignee: [''],
    deadline: [''],
  });

  getControl(controlName: string) {
    return this.addEpicForm.get(controlName);
  }
}
