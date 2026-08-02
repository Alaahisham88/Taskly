import { Routes } from '@angular/router';
import { isLoggedInGuard } from './core/guards/is-logged-in.guard';
import { loggedInCheckGuard } from './core/guards/logged-in-check.guard';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.authRoutes),
    canActivate: [isLoggedInGuard],
  },
  {
    path: 'invite',
    loadComponent: () =>
      import('./features/user/project members/pages/accept-invitation/accept-invitation.component').then(
        (m) => m.AcceptInvitationComponent,
      ),
    canActivate: [loggedInCheckGuard],
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/user/user.routes').then((m) => m.USER_ROUTES),
    canActivate: [loggedInCheckGuard],
  },
];
