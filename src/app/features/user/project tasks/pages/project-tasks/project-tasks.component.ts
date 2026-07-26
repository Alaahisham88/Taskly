import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/select-input/select-input.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Project } from '../../../models/project';
import { UserService } from '../../../projects/services/user.service';
import { Task, TaskStatus } from '../../models/Task';
import { TasksService } from '../../services/tasks.service';
import { BreadCrumbComponent } from '../../../../../shared/components/bread-crumb/bread-crumb.component';

@Component({
  selector: 'app-project-tasks',
  standalone: true,
  imports: [
    DatePipe,
    EmptyStateComponent,
    PageHeaderComponent,
    FormInputComponent,
    SelectInputComponent,
    ReactiveFormsModule,
    BreadCrumbComponent,
  ],
  templateUrl: './project-tasks.component.html',
  styleUrl: './project-tasks.component.scss',
})
export class ProjectTasksComponent {
  private readonly tasksService = inject(TasksService);
  private readonly userService = inject(UserService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  projectId: string | null = null;
  project = signal<Project | null>(null);

  searchControl = new FormControl<string>('', { nonNullable: true });

  currentView = signal<'board' | 'list'>('board');
  viewOptions: SelectOption[] = [
    { label: 'List View', value: 'list' },
    { label: 'Board View', value: 'board' },
  ];

  statusColumns: {
    status: TaskStatus;
    label: string;
    tasks: Task[];
    loading: boolean;
    error: boolean;
  }[] = [
    { status: 'TO_DO', label: 'TO DO', tasks: [], loading: true, error: false },
    {
      status: 'IN_PROGRESS',
      label: 'IN PROGRESS',
      tasks: [],
      loading: true,
      error: false,
    },
    {
      status: 'BLOCKED',
      label: 'BLOCKED',
      tasks: [],
      loading: true,
      error: false,
    },
    {
      status: 'IN_REVIEW',
      label: 'IN REVIEW',
      tasks: [],
      loading: true,
      error: false,
    },
    {
      status: 'READY_FOR_QA',
      label: 'READY FOR QA',
      tasks: [],
      loading: true,
      error: false,
    },
    {
      status: 'REOPENED',
      label: 'REOPENED',
      tasks: [],
      loading: true,
      error: false,
    },
    {
      status: 'READY_FOR_PRODUCTION',
      label: 'READY FOR PRODUCTION',
      tasks: [],
      loading: true,
      error: false,
    },
    { status: 'DONE', label: 'DONE', tasks: [], loading: true, error: false },
  ];

  headerBreadcrumbs = [
    { label: 'Projects', link: '/project' },
    { label: 'project alpha', link: `/project/${this.projectId}` },
    { label: 'Tasks' },
  ];

  getInitials(name?: string): string {
    if (!name) return '';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }
}
