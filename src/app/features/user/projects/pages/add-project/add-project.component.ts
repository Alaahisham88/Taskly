import { Component, inject } from '@angular/core';
import { Validators, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLinkActive, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../../../../shared/services/toast.service';
import { ToastComponent } from '../../../../../shared/components/toast/toast.component';
@Component({
  selector: 'app-add-project',
  standalone: true,
  imports: [RouterLinkActive, RouterLink, ReactiveFormsModule, ToastComponent],
  templateUrl: './add-project.component.html',
  styleUrl: './add-project.component.scss',
})
export class AddProjectComponent {
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;

  addProjectForm = this.fb.group({
    name: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(50)],
    ],
    description: ['', [Validators.maxLength(500)]],
  });

  getControl(controlName: string) {
    return this.addProjectForm.get(controlName);
  }

  // get nameValue(): string {
  //   return this.getControl('name')?.value ?? '';
  // }

  // nameRules = [
  //   {
  //     label: 'Project name is required.',
  //   },
  //   {
  //     label: 'Project name must be at least 3 characters.',
  //     test: (v: string) => v.length >= 3,
  //   },
  //   {
  //     label: 'Project name must not exceed 50 characters.',
  //     test: (v: string) => v.length <= 50,
  //   },
  // ];

  onSubmit() {
    if (this.addProjectForm.valid) {
      this.userService
        .createProject(this.addProjectForm.getRawValue())
        .subscribe({
          next: (response) => {
            console.log('Project created successfully:', response);
            this.toastService.success('Project created successfully');
            this.addProjectForm.reset();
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
