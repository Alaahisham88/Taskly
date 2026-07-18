export interface CreateEpicRequest {
  title: string;
  description: string;
  assignee_id: string;
  project_id: string;
  deadline: string;
}

export interface Epic {
  id: string;
  epic_id: string;
  project_id: string;
  title: string;
  description: string;
  created_by: string;
  assignee_id: string;
  created_at: string;
  deadline: string;
}
