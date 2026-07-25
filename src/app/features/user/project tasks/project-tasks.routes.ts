import { Routes } from '@angular/router';
export const PROJECT_TASKS_ROUTES: Routes = [
  {
    path: 'project/:projectId/tasks',
    loadComponent: () =>
      import('./pages/project-tasks/project-tasks.component').then(
        (c) => c.ProjectTasksComponent,
      ),
  },

  {
    path: 'project/:projectId/tasks/new',
    loadComponent: () =>
      import('./pages/add-task/add-task.component').then(
        (c) => c.AddTaskComponent,
      ),
  },
];
