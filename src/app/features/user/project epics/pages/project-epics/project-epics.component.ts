import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  NgZone,
  signal,
  ViewChild,
} from '@angular/core';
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
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { SkeletonLoadingComponent } from '../../../../../shared/components/skeleton-loading/skeleton-loading.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { UserService } from '../../../projects/services/user.service';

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
    SkeletonLoadingComponent,
  ],
  templateUrl: './project-epics.component.html',
  styleUrl: './project-epics.component.scss',
})
export class ProjectEbicsComponent implements OnInit, OnDestroy {
  private readonly epicService = inject(EpicsService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngZone = inject(NgZone);
  private readonly toastService = inject(ToastService);
  private readonly userService = inject(UserService);

  epics = signal<Epic[]>([]);
  loading = signal(true);
  isLoadingMore = signal(false);
  error = signal<string | null>(null);
  currentProjectId = signal<string | null>(null);
  projectName = signal('');
  isEpicDetailsOpen = signal(false);
  selectedEpicId = signal<string | null>(null);
  selectedEpic = signal<Epic | null>(null);
  searchTerm = signal('');

  // Pagination state
  currentPage = signal(1);
  pageSize = signal(5);
  totalCount = signal(0);
  totalPages = signal(0);

  skeletonCards = Array(6);

  searchControl = new FormControl<string>('', { nonNullable: true });

  // Infinite scroll
  private observer?: IntersectionObserver;
  @ViewChild('loadMoreTrigger')
  set loadMoreTrigger(element: ElementRef<HTMLDivElement> | undefined) {
    if (!element || !this.isMobile()) return;

    this.observer?.disconnect();

    this.observer = new IntersectionObserver((entries) => {
      if (
        entries[0].isIntersecting &&
        !this.isLoadingMore() &&
        this.currentPage() < this.totalPages()
      ) {
        this.isLoadingMore.set(true);
        this.currentPage.update((page) => page + 1);
        const projectId = this.currentProjectId();
        if (projectId) {
          this.loadEpics(projectId);
        }
      }
    });

    this.observer.observe(element.nativeElement);
  }

  // Re-setup observer when isMobile changes
  private setupObserver(): void {
    if (!this.isMobile()) {
      this.observer?.disconnect();
      return;
    }
  }

  isMobile = signal(window.innerWidth < 768);
  private wasMobile = window.innerWidth < 768;
  headerBreadcrumbs = computed(() => [
    {
      label: 'Projects',
      link: '/project',
    },
    {
      label: this.projectName() || 'Project',
      link: `/project/${this.currentProjectId()}`,
    },
    {
      label: 'Epics',
    },
  ]);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const projectId = params.get('projectId');

        if (!projectId) return;

        this.currentProjectId.set(projectId);
        this.loadProjectName(projectId);
        // Reset to page 1 when project changes
        this.currentPage.set(1);
        this.loadEpics(projectId);
        this.searchControl.valueChanges
          .pipe(
            debounceTime(500),
            distinctUntilChanged(),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((value) => {
            const searchTerm = value.trim();
            const projectId = this.currentProjectId();

            if (!projectId) return;

            this.searchTerm.set(searchTerm);
            this.currentPage.set(1);
            this.loadEpics(projectId);
          });
      });

    // Handle window resize to reset pagination when switching between mobile/desktop
    window.addEventListener('resize', this.handleResize);
  }

  loadProjectName(projectId: string): void {
    this.userService
      .getProjectById(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projectName.set(projects[0]?.name ?? 'Project');
        },
        error: () => {
          this.projectName.set('Project');
        },
      });
  }

  loadEpics(projectId: string, forceReplace: boolean = false): void {
    if (!this.isLoadingMore()) {
      this.loading.set(true);
    }
    this.error.set(null);

    const limit = this.pageSize();
    const offset = (this.currentPage() - 1) * limit;

    this.epicService
      .getProjectEpics({
        projectId,
        limit,
        offset,
        searchTerm: this.searchTerm(),
      })
      .subscribe({
        next: (response) => {
          const newEpics = response.body ?? [];

          // Force replace if parameter is set (highest priority)
          if (forceReplace) {
            this.epics.set(newEpics);
          } else if (this.isMobile() && this.currentPage() > 1) {
            // Only append on mobile when loading more pages
            this.epics.update((epics) => [...epics, ...newEpics]);
          } else {
            // Replace in all other cases (desktop, page 1, etc.)
            this.epics.set(newEpics);
          }

          const contentRange = response.headers.get('Content-Range');

          if (contentRange) {
            this.totalCount.set(Number(contentRange.split('/')[1]));
            this.totalPages.set(Math.ceil(this.totalCount() / limit));
          }

          this.loading.set(false);
          this.isLoadingMore.set(false);
        },
        error: (err) => {
          this.error.set(
            this.searchTerm()
              ? 'Failed to search epics'
              : 'Failed to load epics',
          );
          this.loading.set(false);
          this.isLoadingMore.set(false);
          this.toastService.error(
            this.searchTerm()
              ? 'Failed to search epics'
              : 'Failed to load epics',
          );
        },
      });
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    const projectId = this.currentProjectId();
    if (projectId) {
      this.loadEpics(projectId);
    }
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
          this.selectedEpic.set(epic);
          this.selectedEpicId.set(epicId);
          this.isEpicDetailsOpen.set(true);
        },
        error: (err) => {
          this.toastService.error('Failed to load epic details');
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

  handleResize = (): void => {
    const currentlyMobile = window.innerWidth < 768;
    // If switching from mobile to desktop, reset pagination and clear accumulated items
    if (this.wasMobile && !currentlyMobile) {
      // Update isMobile FIRST, before clearing data
      this.isMobile.set(false);
      this.setupObserver(); // Disconnect observer if switching to desktop

      // Then clear data and reset pagination
      this.currentPage.set(1);
      this.totalPages.set(0);
      this.totalCount.set(0);
      this.epics.set([]); // Clear accumulated items from mobile infinite scroll
      this.isLoadingMore.set(false);
      this.loading.set(true); // Set loading to true before fetching

      const projectId = this.currentProjectId();
      if (projectId) {
        // Use setTimeout to ensure signal updates are processed
        setTimeout(() => {
          this.loadEpics(projectId, true); // Pass forceReplace=true
        }, 50);
      }
    } else if (!this.wasMobile && currentlyMobile) {
      // Switching from desktop to mobile
      this.isMobile.set(true);
    } else {
      this.isMobile.set(currentlyMobile);
    }
    this.wasMobile = currentlyMobile;
  };

  ngOnDestroy(): void {
    this.observer?.disconnect();
    window.removeEventListener('resize', this.handleResize);
  }
}
