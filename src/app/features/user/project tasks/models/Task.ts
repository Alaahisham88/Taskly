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
  epic_id?: string | null;
  title: string;
  description?: string | null;
  assignee_id?: string | null;
  due_date?: string | null;
  status?: TaskStatus;
}

export interface Task {
  id: string;
  project_id: string;
  epic_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  created_at: string;
  due_date: string | null;
  task_id: string;
  epic: Epic | null;
  created_by: CreatedBy;
  assignee: Assignee | null;
}

export interface Epic {
  id: string;
  title: string;
  epic_id: string;
}

export interface CreatedBy {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface Assignee {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  assignee_id?: string | null;
  epic_id?: string | null;
  due_date?: string | null;
  status?: TaskStatus;
}
