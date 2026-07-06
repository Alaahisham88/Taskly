export interface CreateProject {
  name: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  created_by: string;
  created_at: string;
}

export type MemberRole = 'Owner' | 'Admin' | 'Member' | 'Viewer';

export interface Member {
  member_id: string;
  project_id: string;
  user_id: string;
  role: string;
  email: string;
  metadata: {
    name: string;
    email: string;
    department: string;
    email_verified: boolean;
    phone_verified: boolean;
  };
}
