import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { PaginationComponent } from '../../../../../shared/components/pagination/pagination.component';
import { EmptyStateComponent } from '../../../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../../../shared/components/error-state/error-state.component';
import { Epic } from '../../../models/Epic';
import { PageHeaderComponent } from '../../../../../shared/components/page-header/page-header.component';
import { FormInputComponent } from '../../../../../shared/components/form-input/form-input.component';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EpicsService } from '../../services/epics.service';
import { EpicCardComponent } from '../../components/epic-card/epic-card.component';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import { EpicDetailsModalComponent } from '../../components/epic-details-modal/epic-details-modal.component';

@Component({
  selector: 'app-project-ebics',
  standalone: true,
  imports: [
    PaginationComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    PageHeaderComponent,
    FormInputComponent,
    EpicCardComponent,
    RouterLink,
    ModalComponent,
    EpicDetailsModalComponent,
  ],
  templateUrl: './project-ebics.component.html',
  styleUrl: './project-ebics.component.scss',
})
export class ProjectEbicsComponent implements OnInit {
  private readonly epicService = inject(EpicsService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  epics = signal<Epic[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  currentProjectId = signal<string | null>(null);
  isEpicDetailsOpen = signal(false);
  selectedEpicId = signal<string | null>(null);
  selectedEpic = signal<Epic | null>(null);

  searchControl = new FormControl<string>('', { nonNullable: true });

  headerBreadcrumbs = [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: 'Project name',
      link: 'project/:projectId',
    },
    {
      label: 'Epics',
    },
  ];

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const projectId = params.get('projectId');

        if (!projectId) return;

        this.currentProjectId.set(projectId);
        this.loadEpics(projectId);
      });
  }

  loadEpics(projectId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.epicService.getProjectEpics(projectId).subscribe({
      next: (epics) => {
        this.epics.set(epics);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load epics');
        this.loading.set(false);
        console.error(err);
      },
    });
  }

  retry(): void {
    const projectId = this.currentProjectId();

    if (!projectId) return;

    this.loadEpics(projectId);
  }

  openEpicDetails(epicId: string) {
    const projectId = this.currentProjectId();

    if (!projectId) return;

    this.epicService
      .getEpicById(projectId, epicId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (epic) => {
          console.log(this.selectedEpic());
          this.selectedEpic.set(epic);
          this.selectedEpicId.set(epicId);
          this.isEpicDetailsOpen.set(true);
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  closeEpicDetails() {
    this.isEpicDetailsOpen.set(false);
    this.selectedEpicId.set(null);
    this.selectedEpic.set(null);
  }

  onEpicUpdated(updatedEpic: Epic) {
    this.selectedEpic.set(updatedEpic);

    this.epics.update((epics) =>
      epics.map((epic) => (epic.id === updatedEpic.id ? updatedEpic : epic)),
    );
  }
}
