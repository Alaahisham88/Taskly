import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { CreateTaskRequest, Task } from '../models/Task';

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
  ): Observable<Task[]> {
    return this.http.get<Task[]>(
      `${environment.apiUrl}/rest/v1/project_tasks?project_id=eq.${projectId}&status=eq.${status}`,
    );
  }

  getTasksByProject(projectId: string): Observable<Task[]> {
    return this.http.get<Task[]>(
      `${environment.apiUrl}/rest/v1/project_tasks?project_id=eq.${projectId}`,
    );
  }

  getTaskById(projectId: string, taskId: string): Observable<Task[]> {
    return this.http.get<Task[]>(
      `${environment.apiUrl}/rest/v1/project_tasks?project_id=eq.${projectId}&id=eq.${taskId}`,
    );
  }
}
