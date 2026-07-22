import {
  HttpClient,
  HttpHeaders,
  HttpParams,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CreateEpicRequest,
  Epic,
  ProjectEpicsQuery,
  UpdateEpicRequest,
} from '../../models/Epic';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class EpicsApiService {
  private readonly http = inject(HttpClient);

  createEpic(epic: CreateEpicRequest): Observable<Epic[]> {
    return this.http.post<Epic[]>(environment.apiUrl + '/rest/v1/epics', epic, {
      headers: new HttpHeaders({
        Prefer: 'return=representation',
      }),
    });
  }

  getProjectEpics(query: ProjectEpicsQuery): Observable<HttpResponse<Epic[]>> {
    const headers = new HttpHeaders({
      Prefer: 'count=exact',
    });

    let params = new HttpParams()
      .set('project_id', `eq.${query.projectId}`)
      .set('limit', query.limit)
      .set('offset', query.offset);

    if (query.searchTerm) {
      params = params.set('title', `ilike.%${query.searchTerm}%`);
    }

    return this.http.get<Epic[]>(
      `${environment.apiUrl}/rest/v1/project_epics`,
      {
        params,
        headers,
        observe: 'response',
      },
    );
  }

  getEpicById(projectId: string, epicId: string): Observable<Epic[]> {
    return this.http.get<Epic[]>(
      environment.apiUrl +
        `/rest/v1/project_epics?project_id=eq.${projectId}&id=eq.${epicId}`,
      {},
    );
  }

  updateEpic(epicId: string, data: UpdateEpicRequest): Observable<Epic[]> {
    return this.http.patch<Epic[]>(
      `${environment.apiUrl}/rest/v1/epics?id=eq.${epicId}`,
      data,
      {
        headers: new HttpHeaders({
          Prefer: 'return=representation',
        }),
      },
    );
  }
}
