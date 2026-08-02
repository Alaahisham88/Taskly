import { Routes } from '@angular/router';
export const PROJECT_MEMBERS_ROUTES: Routes = [
  {
    path: 'project/:projectId/members',
    loadComponent: () =>
      import('./pages/project-members/project-members.component').then(
        (m) => m.ProjectMembersComponent,
      ),
    title: 'Project Members',
  },

  {
    path: 'invite',
    loadComponent: () =>
      import('./pages/accept-invitation/accept-invitation.component').then(
        (m) => m.AcceptInvitationComponent,
      ),
  },
];
