import { Injectable, signal, computed } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { ActivityService } from './activity.service';
import { Task, TaskCreate, TaskUpdate, TaskStatus, TaskAssignee, TaskLabel, Label, TeamMember } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly tasksByStatus = computed(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };
    for (const task of this.tasks()) {
      grouped[task.status].push(task);
    }
    // Sort by position within each column
    for (const status of Object.keys(grouped) as TaskStatus[]) {
      grouped[status].sort((a, b) => a.position - b.position);
    }
    return grouped;
  });

  readonly stats = computed(() => {
    const all = this.tasks();
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return {
      total: all.length,
      completed: all.filter(t => t.status === 'done').length,
      inProgress: all.filter(t => t.status === 'in_progress').length,
      overdue: all.filter(t => {
        if (!t.due_date || t.status === 'done') return false;
        return new Date(t.due_date) < now;
      }).length,
    };
  });

  constructor(
    private supabase: SupabaseService,
    private activityService: ActivityService,
  ) {}

  async loadTasks(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const { data, error } = await this.supabase.client
        .from('tasks')
        .select('*')
        .order('position', { ascending: true });

      if (error) throw error;

      const tasks = data as Task[];

      // Load assignees and labels for all tasks
      const taskIds = tasks.map(t => t.id);
      if (taskIds.length > 0) {
        const [assigneesRes, labelsRes] = await Promise.all([
          this.supabase.client
            .from('task_assignees')
            .select('task_id, member_id, team_members(*)')
            .in('task_id', taskIds),
          this.supabase.client
            .from('task_labels')
            .select('task_id, label_id, labels(*)')
            .in('task_id', taskIds),
        ]);

        const assigneeMap = new Map<string, TeamMember[]>();
        if (assigneesRes.data) {
          for (const row of assigneesRes.data as any[]) {
            const list = assigneeMap.get(row.task_id) || [];
            if (row.team_members) list.push(row.team_members);
            assigneeMap.set(row.task_id, list);
          }
        }

        const labelMap = new Map<string, Label[]>();
        if (labelsRes.data) {
          for (const row of labelsRes.data as any[]) {
            const list = labelMap.get(row.task_id) || [];
            if (row.labels) list.push(row.labels);
            labelMap.set(row.task_id, list);
          }
        }

        for (const task of tasks) {
          task.assignees = assigneeMap.get(task.id) || [];
          task.labels = labelMap.get(task.id) || [];
        }
      }

      this.tasks.set(tasks);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load tasks');
    } finally {
      this.loading.set(false);
    }
  }

  async createTask(input: TaskCreate): Promise<Task | null> {
    this.error.set(null);
    try {
      const userId = this.supabase.user()?.id;
      if (!userId) throw new Error('Not authenticated');

      // Get next position for the target status
      const status = input.status || 'todo';
      const existing = this.tasks().filter(t => t.status === status);
      const maxPos = existing.length > 0 ? Math.max(...existing.map(t => t.position)) : -1;

      const { data, error } = await this.supabase.client
        .from('tasks')
        .insert({
          title: input.title,
          description: input.description || '',
          status,
          priority: input.priority || 'normal',
          due_date: input.due_date || null,
          user_id: userId,
          position: maxPos + 1,
        })
        .select()
        .single();

      if (error) throw error;
      const task = { ...data, assignees: [], labels: [] } as Task;
      this.tasks.update(tasks => [...tasks, task]);

      await this.activityService.log(task.id, 'created', { title: task.title });

      return task;
    } catch (err: any) {
      this.error.set(err.message || 'Failed to create task');
      return null;
    }
  }

  async updateTask(id: string, updates: TaskUpdate): Promise<void> {
    this.error.set(null);
    try {
      const oldTask = this.tasks().find(t => t.id === id);
      const { error } = await this.supabase.client
        .from('tasks')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      this.tasks.update(tasks =>
        tasks.map(t => t.id === id ? { ...t, ...updates } : t)
      );

      // Log activity for status changes
      if (updates.status && oldTask && oldTask.status !== updates.status) {
        await this.activityService.log(id, 'status_change', {
          from: oldTask.status,
          to: updates.status,
        });
      }
      if (updates.title && oldTask && oldTask.title !== updates.title) {
        await this.activityService.log(id, 'edit', {
          field: 'title',
          from: oldTask.title,
          to: updates.title,
        });
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update task');
    }
  }

  async moveTask(taskId: string, newStatus: TaskStatus, newIndex: number): Promise<void> {
    const task = this.tasks().find(t => t.id === taskId);
    if (!task) return;

    const oldStatus = task.status;

    // Optimistic update: reorder locally first
    this.tasks.update(tasks => {
      const updated = tasks.map(t => ({ ...t }));
      const moving = updated.find(t => t.id === taskId)!;

      // Remove from old position
      const oldColumn = updated
        .filter(t => t.status === oldStatus && t.id !== taskId)
        .sort((a, b) => a.position - b.position);
      oldColumn.forEach((t, i) => t.position = i);

      // Insert into new position
      moving.status = newStatus;
      const newColumn = updated
        .filter(t => t.status === newStatus && t.id !== taskId)
        .sort((a, b) => a.position - b.position);
      newColumn.splice(newIndex, 0, moving);
      newColumn.forEach((t, i) => t.position = i);

      return updated;
    });

    // Persist to Supabase
    const tasksInNewColumn = this.tasks()
      .filter(t => t.status === newStatus)
      .sort((a, b) => a.position - b.position);

    const updates = tasksInNewColumn.map((t, i) =>
      this.supabase.client
        .from('tasks')
        .update({ status: newStatus, position: i, updated_at: new Date().toISOString() })
        .eq('id', t.id)
    );

    await Promise.all(updates);

    if (oldStatus !== newStatus) {
      await this.activityService.log(taskId, 'status_change', {
        from: oldStatus,
        to: newStatus,
      });
    }
  }

  async deleteTask(id: string): Promise<void> {
    this.error.set(null);
    try {
      const { error } = await this.supabase.client
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
      this.tasks.update(tasks => tasks.filter(t => t.id !== id));
    } catch (err: any) {
      this.error.set(err.message || 'Failed to delete task');
    }
  }

  async assignMember(taskId: string, memberId: string): Promise<void> {
    const { error } = await this.supabase.client
      .from('task_assignees')
      .insert({ task_id: taskId, member_id: memberId });

    if (!error) {
      await this.activityService.log(taskId, 'assignee_added', { member_id: memberId });
      await this.loadTasks(); // Refresh to get joined data
    }
  }

  async unassignMember(taskId: string, memberId: string): Promise<void> {
    await this.supabase.client
      .from('task_assignees')
      .delete()
      .eq('task_id', taskId)
      .eq('member_id', memberId);

    await this.activityService.log(taskId, 'assignee_removed', { member_id: memberId });
    await this.loadTasks();
  }

  async addLabel(taskId: string, labelId: string): Promise<void> {
    const { error } = await this.supabase.client
      .from('task_labels')
      .insert({ task_id: taskId, label_id: labelId });

    if (!error) {
      await this.activityService.log(taskId, 'label_added', { label_id: labelId });
      await this.loadTasks();
    }
  }

  async removeLabel(taskId: string, labelId: string): Promise<void> {
    await this.supabase.client
      .from('task_labels')
      .delete()
      .eq('task_id', taskId)
      .eq('label_id', labelId);

    await this.activityService.log(taskId, 'label_removed', { label_id: labelId });
    await this.loadTasks();
  }
}
