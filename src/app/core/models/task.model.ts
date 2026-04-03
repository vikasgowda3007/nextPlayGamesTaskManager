export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  user_id: string;
  position: number;
  created_at: string;
  updated_at: string;
  // Joined data (populated client-side)
  assignees?: TeamMember[];
  labels?: Label[];
}

export interface TaskCreate {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  position?: number;
}

export interface TaskUpdate {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  position?: number;
  updated_at?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  avatar_color: string;
  user_id: string;
  created_at: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  user_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  task_id: string;
  user_id: string;
  action: string;
  details: Record<string, string>;
  created_at: string;
}

export interface TaskAssignee {
  id: string;
  task_id: string;
  member_id: string;
}

export interface TaskLabel {
  id: string;
  task_id: string;
  label_id: string;
}

export const COLUMN_CONFIG: { status: TaskStatus; title: string; color: string; bgColor: string }[] = [
  { status: 'todo', title: 'To Do', color: '#6b7280', bgColor: '#f3f4f6' },
  { status: 'in_progress', title: 'In Progress', color: '#3b82f6', bgColor: '#eff6ff' },
  { status: 'in_review', title: 'In Review', color: '#8b5cf6', bgColor: '#f5f3ff' },
  { status: 'done', title: 'Done', color: '#10b981', bgColor: '#ecfdf5' },
];
