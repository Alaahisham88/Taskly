export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'BLOCKED' | 'IN_REVIEW' | 'READY_FOR_QA' | 'REOPENED' | 'READY_FOR_PRODUCTION' | 'DONE';

export interface CreateTaskRequest {
  project_id: string;
  epic_id?: string;
  title: string;
  description?: string;
  assignee_id?: string;
  due_date?: string;
  status?: TaskStatus;
}