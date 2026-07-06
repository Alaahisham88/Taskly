import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { environment } from '../../../../../environments/environment';
import { CreateProject, Project, Member } from '../../models/project';

@Injectable({
  providedIn: 'root',
})
export class UserApiService {
  private readonly http = inject(HttpClient);

  addProject(project: CreateProject): Observable<CreateProject> {
    return this.http.post<CreateProject>(
      environment.apiUrl + '/rest/v1/projects',
      project,
      {
        headers: new HttpHeaders({
          Prefer: 'return=representation',
        }),
      },
    );
  }

  getProjects(
    limit: number,
    offset: number,
  ): Observable<HttpResponse<Project[]>> {
    const headers = new HttpHeaders({
      Prefer: 'count=exact',
    });

    return this.http.get<Project[]>(
      `${environment.apiUrl}/rest/v1/rpc/get_projects?limit=${limit}&offset=${offset}`,
      {
        headers,
        observe: 'response',
      },
    );
  }

  getProjectById(projectId: string): Observable<Project[]> {
    return this.http.get<Project[]>(
      environment.apiUrl + `/rest/v1/projects?id=eq.${projectId}`,
    );
  }

  updateProject(
    projectId: string,
    project: Partial<CreateProject>,
  ): Observable<Project[]> {
    return this.http.patch<Project[]>(
      environment.apiUrl + `/rest/v1/projects?id=eq.${projectId}`,
      project,
      {
        headers: new HttpHeaders({
          Prefer: 'return=representation',
        }),
      },
    );
  }

  getProjectMembers(projectId: string): Observable<Member[]> {
    return this.http.get<Member[]>(
      `${environment.apiUrl}/rest/v1/get_project_members?project_id=eq.${projectId}`,
    );
  }
}
