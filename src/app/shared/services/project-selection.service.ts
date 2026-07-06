import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProjectSelectionService {
  private currentProjectId = signal<string | null>(null);

  setCurrentProject(projectId: string): void {
    this.currentProjectId.set(projectId);
  }

  getCurrentProject(): string | null {
    return this.currentProjectId();
  }

  clearCurrentProject(): void {
    this.currentProjectId.set(null);
  }

  get currentProjectIdSignal() {
    return this.currentProjectId;
  }
}
