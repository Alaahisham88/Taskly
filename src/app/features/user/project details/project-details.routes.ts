import { Routes } from '@angular/router';
export const PROJECT_DETAILS_ROUTES: Routes = [
  {
    path: 'project/:projectId/details',
    loadComponent: () =>
      import('./pages/project-details/project-details.component').then(
        (m) => m.ProjectDetailsComponent,
      ),
    title: 'Project Details',
  },
];
