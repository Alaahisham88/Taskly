import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateTaskRequest } from '../models/Task';
import { TasksApiService } from './tasks-api.service';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private readonly tasksApiService = inject(TasksApiService);

  createTask(task: CreateTaskRequest): Observable<any> {
    return this.tasksApiService.createTask(task);
  }
}
