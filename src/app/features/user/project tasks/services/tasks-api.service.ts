import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { CreateTaskRequest, Task, TaskStatus } from '../models/Task';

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
    projectId: string,
    status: string,
    limit?: number,
    offset?: number,
  ): Observable<HttpResponse<Task[]>> {
    let url = `${environment.apiUrl}/rest/v1/project_tasks?project_id=eq.${projectId}&status=eq.${status}`;

    if (limit !== undefined) {
      url += `&limit=${limit}`;
    }
    if (offset !== undefined) {
      url += `&offset=${offset}`;
    }

    return this.http.get<Task[]>(url, {
      observe: 'response',
      headers: new HttpHeaders({
        Prefer: 'count=exact',
      }),
    });
  }

  getTasksByProject(
    projectId: string,
    limit?: number,
    offset?: number,
  ): Observable<HttpResponse<Task[]>> {
    let url = `${environment.apiUrl}/rest/v1/project_tasks?project_id=eq.${projectId}`;

    if (limit !== undefined) {
      url += `&limit=${limit}`;
    }
    if (offset !== undefined) {
      url += `&offset=${offset}`;
    }

    return this.http.get<Task[]>(url, {
      observe: 'response',
      headers: new HttpHeaders({
        Prefer: 'count=exact',
      }),
    });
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
}
