import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import {
  CreateTaskRequest,
  Task,
  TaskStatus,
  UpdateTaskRequest,
} from '../models/Task';
import { TasksApiService, ProjectTasksQuery } from './tasks-api.service';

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
    query: ProjectTasksQuery,
  ): Observable<HttpResponse<Task[]>> {
    return this.tasksApiService.getTasksByProjectAndStatus(query);
  }

  getTasksByProject(
    query: ProjectTasksQuery,
  ): Observable<HttpResponse<Task[]>> {
    return this.tasksApiService.getTasksByProject(query);
  }

  getTaskById(projectId: string, taskId: string): Observable<Task[]> {
    return this.tasksApiService.getTaskById(projectId, taskId);
  }

  updateTaskStatus(taskId: string, status: TaskStatus): Observable<void> {
    return this.tasksApiService.updateTaskStatus(taskId, status);
  }

  updateTask(taskId: string, body: UpdateTaskRequest): Observable<Task | null> {
    return this.tasksApiService
      .updateTask(taskId, body)
      .pipe(map((tasks) => tasks[0] ?? null));
  }
}
