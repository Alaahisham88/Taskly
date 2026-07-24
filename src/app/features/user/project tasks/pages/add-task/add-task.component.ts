import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectOption } from '../../../../../shared/components/select-input/select-input.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { futureDateValidator } from '../../../../../shared/validators/future-date.validator';
import { EpicsService } from '../../../project epics/services/epics.service';
import { UserService } from '../../../projects/services/user.service';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-add-task',
  standalone: true,
  imports: [ReactiveFormsModule, PageHeaderComponent],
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
