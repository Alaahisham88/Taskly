import { Component, inject } from '@angular/core';
import { Validators, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLinkActive, RouterLink, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../../../../shared/services/toast.service';
import { ToastComponent } from '../../../../../shared/components/toast/toast.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { AUTH_CONSTANTS } from '../../../../../core/constants/auth.constants';
import { BreadCrumbComponent } from '../../../../../shared/components/bread-crumb/bread-crumb.component';
@Component({
  selector: 'app-add-project',
  standalone: true,
  imports: [
    RouterLinkActive,
    RouterLink,
    ReactiveFormsModule,
    ToastComponent,
    FormInputComponent,
    BreadCrumbComponent,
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

  breadcrumbItems = [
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
