import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../../../shared/components/error-state/error-state.component';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { Member } from '../../../models/project';
import { MembersService } from '../../services/members.service';
import { InviteMembersModalComponent } from '../../components/invite-members-modal/invite-members-modal.component';

@Component({
  selector: 'app-project-members',
  standalone: true,
  imports: [
    CommonModule,
    EmptyStateComponent,
    ErrorStateComponent,
    RouterLink,
    RouterLinkActive,
    PageHeaderComponent,
    InviteMembersModalComponent,
  ],
  templateUrl: './project-members.component.html',
  styleUrl: './project-members.component.scss',
})
export class ProjectMembersComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly membersService = inject(MembersService);

  projectId: string = '';
  members: Member[] = [];
  loading = true;
  error: string | null = null;

  skeletonItems = Array(5);

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    if (projectId) {
      this.projectId = projectId;
      this.loadMembers();
    } else {
      this.error = 'Project ID not found';
      this.loading = false;
    }
  }

  headerBreadcrumbs = [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: 'Project Title',
      link: 'project/:projectId',
    },
    {
      label: 'Members',
    },
  ];

  loadMembers(): void {
    this.loading = true;
    this.error = null;

    this.membersService.getProjectMembers(this.projectId).subscribe({
      next: (data) => {
        this.members = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load project members. Please try again.';
        this.loading = false;
        console.error('Error loading members:', err);
      },
    });
  }
  getInitials(name?: string): string {
    if (!name) return '?';

    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getRoleColor(role: string): string {
    switch (role.toLowerCase()) {
      case 'owner':
        return 'bg-blue-100 text-blue-700';

      case 'admin':
        return 'bg-purple-100 text-purple-700';

      case 'member':
        return 'bg-green-100 text-green-700';

      case 'viewer':
        return 'bg-gray-100 text-gray-700';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  }

  readonly isInviteModalOpen = signal(false);

  openInviteModal(): void {
    this.isInviteModalOpen.set(true);
  }

  closeInviteModal(): void {
    this.isInviteModalOpen.set(false);
  }
}
