import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ProjectSelectionService } from '../../../shared/services/project-selection.service';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.component.html',
  styleUrl: './bottom-nav.component.scss',
})
export class BottomNavComponent {
  private readonly projectSelectionService = inject(ProjectSelectionService);

  get currentProjectId(): string | null {
    return this.projectSelectionService.getCurrentProject();
  }
}
