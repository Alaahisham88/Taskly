import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { ToastComponent } from '../../../../../shared/components/toast/toast.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { UserService } from '../../services/user.service';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { SelectInputComponent } from '../../../../../shared/components/select-input/select-input.component';

@Component({
  selector: 'app-edit-project',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ToastComponent,
    RouterLink,
    RouterLinkActive,
    FormInputComponent,
    PageHeaderComponent,
    SelectInputComponent,
  ],
  templateUrl: './edit-project.component.html',
  styleUrl: './edit-project.component.scss',
})
export class EditProjectComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  editProjectForm = this.fb.group({
    name: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(50)],
    ],
    description: ['', [Validators.maxLength(500)]],
    assignee_id: [''],
  });

  membersOptions = [
    {
      label: 'Ahmed',
      value: '1',
    },
    {
      label: 'Sara',
      value: '2',
    },
  ];

  projectId: string | null = null;
  loading = true;
  submitting = false;
  error: string | null = null;

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId');
    if (this.projectId) {
      this.loadProject();
    } else {
      this.error = 'Project ID not found';
      this.loading = false;
    }
  }

  headerBreadcrumbs = [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: 'Project Title',
      link: 'project/:projectId',
    },
    {
      label: 'Edit',
    },
  ];

  loadProject(): void {
    this.userService.getProjectById(this.projectId!).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          const project = data[0];
          this.editProjectForm.patchValue({
            name: project.name,
            description: project.description,
          });
        } else {
          this.error = 'Project not found';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load project';
        this.loading = false;
        console.error('Error loading project:', err);
      },
    });
  }

  getControl(controlName: string) {
    return this.editProjectForm.get(controlName);
  }

  onSubmit(): void {
    if (this.editProjectForm.valid && this.projectId) {
      this.submitting = true;
      this.userService
        .updateProject(this.projectId, this.editProjectForm.getRawValue())
        .subscribe({
          next: (response) => {
            console.log('Project updated successfully:', response);
            this.toastService.success('Project updated successfully');
            this.editProjectForm.reset();
            this.router.navigate(['/project']);
          },
          error: (error) => {
            this.submitting = false;
            this.toastService.error(
              `Failed to update project: ${error.error?.message || 'Unknown error'}`,
            );
          },
        });
    } else {
      this.editProjectForm.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/project']);
  }
}
