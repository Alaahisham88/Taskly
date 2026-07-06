import { Routes } from '@angular/router';
export const PROJECT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'project',
    pathMatch: 'full',
  },
  {
    path: 'project',
    loadComponent: () =>
      import('./pages/projects/projects.component').then(
        (c) => c.ProjectsComponent,
      ),
    title: 'Projects',
  },
  {
    path: 'project/add',
    loadComponent: () =>
      import('./pages/add-project/add-project.component').then(
        (c) => c.AddProjectComponent,
      ),
    title: 'Add Project',
  },
  {
    path: 'project/:projectId/edit',
    loadComponent: () =>
      import('./pages/edit-project/edit-project.component').then(
        (c) => c.EditProjectComponent,
      ),
    title: 'Edit Project',
  },
  {
    path: 'project/:projectId/members',
    loadComponent: () =>
      import('./pages/members/members.component').then(
        (c) => c.MembersComponent,
      ),
    title: 'Project Members',
  },
];
