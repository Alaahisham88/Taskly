import { inject, Injectable } from '@angular/core';
import { Member } from '../../models/project';
import { Observable } from 'rxjs/internal/Observable';
import { MembersApiService } from './members-api.service';
import {
  AcceptInvitationRequest,
  InviteMemberRequest,
} from '../models/members';

@Injectable({
  providedIn: 'root',
})
export class MembersService {
  private readonly membersApiService = inject(MembersApiService);

  getProjectMembers(projectId: string): Observable<Member[]> {
    return this.membersApiService.getProjectMembers(projectId);
  }

  inviteMember(body: InviteMemberRequest): Observable<void> {
    return this.membersApiService.inviteMember(body);
  }

  acceptInvitation(body: AcceptInvitationRequest): Observable<void> {
    return this.membersApiService.acceptInvitation(body);
  }
}
