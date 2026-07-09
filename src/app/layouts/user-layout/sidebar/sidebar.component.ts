import {
  Component,
  computed,
  EventEmitter,
  inject,
  input,
  Input,
  Output,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AUTH_CONSTANTS } from '../../../core/constants/auth.constants';
import { AuthAPIsService } from '../../../features/auth/services/auth-apis.service';
import { AuthService } from '../../../features/auth/services/auth-service.service';
import { ProjectSelectionService } from '../../../shared/services/project-selection.service';
export interface SidebarItem {
  label: string;
  icon: string;
  width: number;
  height: number;
  route: string[];
}
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private readonly authApi = inject(AuthAPIsService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly projectSelectionService = inject(ProjectSelectionService);
  readonly currentProjectId = this.projectSelectionService.currentProjectId;

  collapsed = input.required<boolean>();

  expanded = computed(() => !this.collapsed());

  @Input({ required: true })
  mobileMenuOpen!: boolean;

  @Output()
  sidebarToggled = new EventEmitter<void>();

  @Output()
  mobileMenuClosed = new EventEmitter<void>();

  readonly sidebarItems = computed<SidebarItem[]>(() => {
    const projectId = this.currentProjectId();

    return [
      {
        label: 'Projects',
        icon: 'icon-projects',
        width: 20,
        height: 16,
        route: ['/project'],
      },
      {
        label: 'Project Epics',
        icon: 'icon-ebics',
        width: 20,
        height: 18,
        route: ['/project', projectId!, 'epics'],
      },
      {
        label: 'Project Tasks',
        icon: 'icon-tasks',
        width: 20,
        height: 16,
        route: ['/project', projectId!, 'tasks'],
      },
      {
        label: 'Project Members',
        icon: 'icon-members',
        width: 22,
        height: 16,
        route: ['/project', projectId!, 'members'],
      },

      {
        label: 'Project Details',
        icon: 'icon-details',
        width: 20,
        height: 20,
        route: ['/project', projectId!, 'edit'],
      },
    ];
  });

  toggleSidebar() {
    this.sidebarToggled.emit();
  }

  logout() {
    if (!this.authService.getToken()) {
      this.authService.clearSession();
      this.router.navigate([AUTH_CONSTANTS.ROUTES.LOGIN]);
      return;
    }

    this.authApi.logout().subscribe({
      next: () => {
        this.authService.clearSession();
        this.router.navigate([AUTH_CONSTANTS.ROUTES.LOGIN]);
      },
      error: (err) => {
        console.error(err);

        this.authService.clearSession();
        this.router.navigate([AUTH_CONSTANTS.ROUTES.LOGIN]);
      },
    });
  }

  closeMobileMenu() {
    this.mobileMenuClosed.emit();
  }
}
