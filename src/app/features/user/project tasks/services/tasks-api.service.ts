import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { CreateTaskRequest } from '../models/Task';

@Injectable({
  providedIn: 'root',
})
export class TasksApiService {
  private readonly http = inject(HttpClient);

  createTask(task: CreateTaskRequest): Observable<any> {
    return this.http.post(environment.apiUrl + '/rest/v1/tasks', task, {
      headers: new HttpHeaders({
        Prefer: 'return=representation',
      }),
    });
  }
}
