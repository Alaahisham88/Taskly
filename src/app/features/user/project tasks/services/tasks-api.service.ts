import {
  HttpClient,
  HttpHeaders,
  HttpParams,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import {
  CreateTaskRequest,
  Task,
  TaskStatus,
  UpdateTaskRequest,
} from '../models/Task';

export interface ProjectTasksQuery {
  projectId: string;
  limit?: number;
  offset?: number;
  searchTerm?: string;
  status?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TasksApiService {
  private readonly http = inject(HttpClient);

  createTask(task: CreateTaskRequest): Observable<Task[]> {
    return this.http.post<Task[]>(environment.apiUrl + '/rest/v1/tasks', task, {
      headers: new HttpHeaders({
        Prefer: 'return=representation',
      }),
    });
  }

  getTasksByEpicId(epicId: string): Observable<Task[]> {
    return this.http.get<Task[]>(
      `${environment.apiUrl}/rest/v1/project_tasks?epic_id=eq.${epicId}`,
    );
  }

  getTasksByProjectAndStatus(
    query: ProjectTasksQuery,
  ): Observable<HttpResponse<Task[]>> {
    const headers = new HttpHeaders({
      Prefer: 'count=exact',
    });

    let params = new HttpParams()
      .set('project_id', `eq.${query.projectId}`)
      .set('status', `eq.${query.status}`)
      .set('limit', query.limit || 10)
      .set('offset', query.offset || 0);

    if (query.searchTerm) {
      params = params.set('title', `ilike.%${query.searchTerm}%`);
    }

    return this.http.get<Task[]>(
      `${environment.apiUrl}/rest/v1/project_tasks`,
      {
        params,
        headers,
        observe: 'response',
      },
    );
  }

  getTasksByProject(
    query: ProjectTasksQuery,
  ): Observable<HttpResponse<Task[]>> {
    const headers = new HttpHeaders({
      Prefer: 'count=exact',
    });

    let params = new HttpParams()
      .set('project_id', `eq.${query.projectId}`)
      .set('limit', query.limit || 10)
      .set('offset', query.offset || 0);

    if (query.searchTerm) {
      params = params.set('title', `ilike.%${query.searchTerm}%`);
    }

    return this.http.get<Task[]>(
      `${environment.apiUrl}/rest/v1/project_tasks`,
      {
        params,
        headers,
        observe: 'response',
      },
    );
  }

  getTaskById(projectId: string, taskId: string): Observable<Task[]> {
    return this.http.get<Task[]>(
      `${environment.apiUrl}/rest/v1/project_tasks?project_id=eq.${projectId}&id=eq.${taskId}`,
    );
  }

  updateTaskStatus(taskId: string, status: TaskStatus): Observable<void> {
    return this.http.patch<void>(
      `${environment.apiUrl}/rest/v1/tasks?id=eq.${taskId}`,
      { status },
    );
  }

  updateTask(taskId: string, body: UpdateTaskRequest): Observable<Task[]> {
    return this.http.patch<Task[]>(
      `${environment.apiUrl}/rest/v1/tasks?id=eq.${taskId}`,
      body,
      {
        headers: new HttpHeaders({
          Prefer: 'return=representation',
        }),
      },
    );
  }
}
