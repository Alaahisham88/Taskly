import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { Member } from '../../models/project';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import {
  AcceptInvitationRequest,
  InviteMemberRequest,
} from '../models/members';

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

  inviteMember(body: InviteMemberRequest): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}/rest/v1/rpc/invite_member`,
      body,
    );
  }

  acceptInvitation(body: AcceptInvitationRequest): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}/rest/v1/rpc/accept_invitation`,
      body,
    );
  }
}
