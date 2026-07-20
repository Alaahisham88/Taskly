import { inject, Injectable } from '@angular/core';
import { EpicsApiService } from './epics-api.service';
import { CreateEpicRequest, Epic, UpdateEpicRequest } from '../../models/Epic';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EpicsService {
  private readonly epicapiService = inject(EpicsApiService);

  createEpic(epic: CreateEpicRequest): Observable<Epic[]> {
    return this.epicapiService.createEpic(epic);
  }

  getProjectEpics(projectId: string): Observable<Epic[]> {
    return this.epicapiService.getProjectEpics(projectId);
  }

  getEpicById(projectId: string, epicId: string): Observable<Epic | null> {
    return this.epicapiService
      .getEpicById(projectId, epicId)
      .pipe(map((epics) => epics[0] ?? null));
  }

  updateEpic(epicId: string, data: UpdateEpicRequest): Observable<Epic | null> {
    return this.epicapiService
      .updateEpic(epicId, data)
      .pipe(map((epics) => epics[0] ?? null));
  }
}
