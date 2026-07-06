import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { CreateProject, Project, Member } from '../../models/project';
import { UserApiService } from './user-api.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly userapiService = inject(UserApiService);

  createProject(project: CreateProject): Observable<CreateProject> {
    return this.userapiService.addProject(project);
  }
  getProjects(limit: number, offset: number) {
    return this.userapiService.getProjects(limit, offset);
  }

  getProjectById(projectId: string): Observable<Project[]> {
    return this.userapiService.getProjectById(projectId);
  }

  updateProject(
    projectId: string,
    project: Partial<CreateProject>,
  ): Observable<Project[]> {
    return this.userapiService.updateProject(projectId, project);
  }

  getProjectMembers(projectId: string): Observable<Member[]> {
    console.log(projectId);
    return this.userapiService.getProjectMembers(projectId);
  }
}
