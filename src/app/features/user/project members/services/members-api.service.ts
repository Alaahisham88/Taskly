import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { Member } from '../../models/project';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class MembersApiService {
  private readonly http = inject(HttpClient);

  getProjectMembers(projectId: string): Observable<Member[]> {
    return this.http.get<Member[]>(
      `${environment.apiUrl}/rest/v1/get_project_members?project_id=eq.${projectId}`,
    );
  }
}
