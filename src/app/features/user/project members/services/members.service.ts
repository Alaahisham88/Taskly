import { inject, Injectable } from '@angular/core';
import { Member } from '../../models/project';
import { Observable } from 'rxjs/internal/Observable';
import { MembersApiService } from './members-api.service';
import { InviteMemberRequest } from '../models/members';

@Injectable({
  providedIn: 'root',
})
export class MembersService {
  private readonly membersApiService = inject(MembersApiService);

  getProjectMembers(projectId: string): Observable<Member[]> {
    console.log(projectId);
    return this.membersApiService.getProjectMembers(projectId);
  }

  inviteMember(body: InviteMemberRequest): Observable<void> {
    return this.membersApiService.inviteMember(body);
  }
}
