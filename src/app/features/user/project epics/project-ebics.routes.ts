import { Routes } from '@angular/router';
export const PROJECT_EBICS_ROUTES: Routes = [
  {
    path: 'project/:projectId/epics',
    loadComponent: () =>
      import('./pages/project-ebics/project-ebics.component').then(
        (c) => c.ProjectEbicsComponent,
      ),
    title: 'Project Ebics',
  },
  {
    path: 'project/:projectId/epics/new',
    loadComponent: () =>
      import('./pages/add-epic/add-epic.component').then(
        (c) => c.AddEpicComponent,
      ),
    title: 'Create Epic',
  },
];
