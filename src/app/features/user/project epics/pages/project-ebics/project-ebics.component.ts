import { Component } from '@angular/core';
import { PaginationComponent } from '../../../../../shared/components/pagination/pagination.component';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../../../shared/components/error-state/error-state.component';
import { Epic } from '../../../models/Epic';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-project-ebics',
  standalone: true,
  imports: [
    PaginationComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    PageHeaderComponent,
    FormInputComponent,
  ],
  templateUrl: './project-ebics.component.html',
  styleUrl: './project-ebics.component.scss',
})
export class ProjectEbicsComponent {
  epics: Epic[] = [];
  error: string | null = null;

  searchControl = new FormControl<string>('', { nonNullable: true });

  headerBreadcrumbs = [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: 'Project name',
      link: 'project/:projectId',
    },
    {
      label: 'Epics',
    },
  ];
}
