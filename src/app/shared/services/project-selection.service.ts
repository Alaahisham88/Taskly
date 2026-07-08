import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProjectSelectionService {
  private readonly _currentProjectId = signal<string | null>(null);

  readonly currentProjectId = this._currentProjectId.asReadonly();

  setCurrentProject(id: string) {
    this._currentProjectId.set(id);
  }

  clearCurrentProject() {
    this._currentProjectId.set(null);
  }
}
