import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { CreateTaskRequest, Task, TaskStatus } from '../models/Task';
import { TasksApiService } from './tasks-api.service';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private readonly tasksApiService = inject(TasksApiService);

  createTask(task: CreateTaskRequest): Observable<Task[]> {
    return this.tasksApiService.createTask(task);
  }

  getTasksByEpicId(epicId: string): Observable<Task[]> {
    return this.tasksApiService.getTasksByEpicId(epicId);
  }

  getTasksByProjectAndStatus(
    projectId: string,
    status: string,
    limit?: number,
    offset?: number,
  ): Observable<HttpResponse<Task[]>> {
    return this.tasksApiService.getTasksByProjectAndStatus(
      projectId,
      status,
      limit,
      offset,
    );
  }

  getTasksByProject(
    projectId: string,
    limit?: number,
    offset?: number,
  ): Observable<HttpResponse<Task[]>> {
    return this.tasksApiService.getTasksByProject(projectId, limit, offset);
  }

  getTaskById(projectId: string, taskId: string): Observable<Task[]> {
    return this.tasksApiService.getTaskById(projectId, taskId);
  }

  updateTaskStatus(taskId: string, status: TaskStatus): Observable<void> {
    return this.tasksApiService.updateTaskStatus(taskId, status);
  }
}
