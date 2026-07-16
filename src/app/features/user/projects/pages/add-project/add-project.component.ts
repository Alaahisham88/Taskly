import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AUTH_CONSTANTS } from '../../../../../core/constants/auth.constants';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { ToastComponent } from '../../../../../shared/components/toast/toast.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { UserService } from '../../services/user.service';
@Component({
  selector: 'app-add-project',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    ToastComponent,
    FormInputComponent,
    PageHeaderComponent,
  ],
  templateUrl: './add-project.component.html',
  styleUrl: './add-project.component.scss',
})
export class AddProjectComponent {
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly route = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  addProjectForm = this.fb.group({
    name: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(50)],
    ],
    description: ['', [Validators.maxLength(500)]],
  });

  headerBreadcrumbs = [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: 'Add New Project',
    },
  ];

  getControl(controlName: string) {
    return this.addProjectForm.get(controlName);
  }

  onSubmit() {
    if (this.addProjectForm.valid) {
      this.userService
        .createProject(this.addProjectForm.getRawValue())
        .subscribe({
          next: (response) => {
            console.log('Project created successfully:', response);
            this.toastService.success('Project created successfully');
            this.addProjectForm.reset();
            this.route.navigate([AUTH_CONSTANTS.ROUTES.PROJECT]);
          },
          error: (error) => {
            this.toastService.error(
              `Failed to create project: ${error.error.message}`,
            );
          },
        });
    } else {
      this.addProjectForm.markAllAsTouched();
    }
  }
}
