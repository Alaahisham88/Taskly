import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ProjectSelectionService } from '../../../shared/services/project-selection.service';
export interface BottomNavItem {
  label: string;
  icon: string;
  width: number;
  height: number;
  route: string[];
}
@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.component.html',
  styleUrl: './bottom-nav.component.scss',
})
export class BottomNavComponent {
  private readonly projectSelectionService = inject(ProjectSelectionService);

  readonly currentProjectId = this.projectSelectionService.currentProjectId;

  readonly bottomnavItems = computed<BottomNavItem[]>(() => {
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
        label: 'Epics',
        icon: 'icon-ebics',
        width: 20,
        height: 18,
        route: ['/project', projectId!, 'epics'],
      },
      {
        label: 'Tasks',
        icon: 'icon-tasks',
        width: 20,
        height: 16,
        route: ['/project', projectId!, 'tasks'],
      },
      {
        label: 'Members',
        icon: 'icon-members',
        width: 22,
        height: 16,
        route: ['/project', projectId!, 'members'],
      },

      {
        label: 'Details',
        icon: 'icon-details',
        width: 20,
        height: 20,
        route: ['/project', projectId!, 'edit'],
      },
    ];
  });
}
