export type TaskStatus =
  | 'TO_DO'
  | 'IN_PROGRESS'
  | 'BLOCKED'
  | 'IN_REVIEW'
  | 'READY_FOR_QA'
  | 'REOPENED'
  | 'READY_FOR_PRODUCTION'
  | 'DONE';

export interface CreateTaskRequest {
  project_id: string;
  epic_id?: string;
  title: string;
  description?: string;
  assignee_id?: string;
  due_date?: string;
  status?: TaskStatus;
}

export interface Task {
  id: string;
  epic_id: string;
  project_id: string;
  title: string;
  description: string;
  created_by: string;
  assignee_id: string;
  created_at: string;
  due_date: string;
  status: TaskStatus;
  task_id: string;
  assignee_name?: string;
  assignee_avatar?: string;
}
