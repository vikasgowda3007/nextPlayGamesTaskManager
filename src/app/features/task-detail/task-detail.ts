import { Component, input, output, signal, inject, OnInit, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task, TaskPriority, Comment, ActivityLog, Label, TeamMember } from '../../core/models/task.model';
import { TaskService } from '../../core/services/task.service';
import { CommentService } from '../../core/services/comment.service';
import { ActivityService } from '../../core/services/activity.service';
import { LabelService } from '../../core/services/label.service';
import { TeamService } from '../../core/services/team.service';
import { ToastService } from '../../core/services/toast.service';
import { Avatar } from '../../shared/components/avatar/avatar';
import { PriorityBadge } from '../../shared/components/priority-badge/priority-badge';
import { DueDateBadge } from '../../shared/components/due-date-badge/due-date-badge';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [FormsModule, Avatar, PriorityBadge, DueDateBadge],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail implements OnInit, OnChanges {
  task = input.required<Task>();
  close = output<void>();

  taskService = inject(TaskService);
  commentService = inject(CommentService);
  activityService = inject(ActivityService);
  labelService = inject(LabelService);
  teamService = inject(TeamService);
  toastService = inject(ToastService);

  editTitle = '';
  editDescription = '';
  editPriority: TaskPriority = 'normal';
  editDueDate = '';
  newComment = '';
  comments = signal<Comment[]>([]);
  activities = signal<ActivityLog[]>([]);
  activeTab = signal<'comments' | 'activity'>('comments');
  isEditing = signal(false);

  ngOnInit(): void {
    this.loadTaskData();
  }

  ngOnChanges(): void {
    this.loadTaskData();
  }

  private loadTaskData(): void {
    const t = this.task();
    this.editTitle = t.title;
    this.editDescription = t.description;
    this.editPriority = t.priority;
    this.editDueDate = t.due_date || '';
    this.loadComments();
    this.loadActivities();
  }

  async loadComments(): Promise<void> {
    const data = await this.commentService.getComments(this.task().id);
    this.comments.set(data);
  }

  async loadActivities(): Promise<void> {
    const data = await this.activityService.getActivities(this.task().id);
    this.activities.set(data);
  }

  async saveChanges(): Promise<void> {
    await this.taskService.updateTask(this.task().id, {
      title: this.editTitle,
      description: this.editDescription,
      priority: this.editPriority,
      due_date: this.editDueDate || null,
    });
    this.isEditing.set(false);
    this.toastService.show('Task updated', 'success');
    this.loadActivities();
  }

  async addComment(): Promise<void> {
    if (!this.newComment.trim()) return;
    await this.commentService.addComment(this.task().id, this.newComment.trim());
    this.newComment = '';
    this.loadComments();
  }

  async deleteTask(): Promise<void> {
    await this.taskService.deleteTask(this.task().id);
    this.toastService.show('Task deleted', 'info');
    this.close.emit();
  }

  async toggleAssignee(memberId: string): Promise<void> {
    const isAssigned = this.task().assignees?.some(a => a.id === memberId);
    if (isAssigned) {
      await this.taskService.unassignMember(this.task().id, memberId);
    } else {
      await this.taskService.assignMember(this.task().id, memberId);
    }
    this.loadActivities();
  }

  async toggleLabel(labelId: string): Promise<void> {
    const hasLabel = this.task().labels?.some(l => l.id === labelId);
    if (hasLabel) {
      await this.taskService.removeLabel(this.task().id, labelId);
    } else {
      await this.taskService.addLabel(this.task().id, labelId);
    }
    this.loadActivities();
  }

  isAssigned(memberId: string): boolean {
    return this.task().assignees?.some(a => a.id === memberId) || false;
  }

  hasLabel(labelId: string): boolean {
    return this.task().labels?.some(l => l.id === labelId) || false;
  }

  formatActivityMessage(activity: ActivityLog): string {
    const details = activity.details || {};
    switch (activity.action) {
      case 'created':
        return `Created task "${details['title'] || ''}"`;
      case 'status_change':
        return `Moved from ${this.formatStatus(details['from'])} to ${this.formatStatus(details['to'])}`;
      case 'edit':
        return `Updated ${details['field']}`;
      case 'assignee_added':
        return 'Added an assignee';
      case 'assignee_removed':
        return 'Removed an assignee';
      case 'label_added':
        return 'Added a label';
      case 'label_removed':
        return 'Removed a label';
      default:
        return activity.action;
    }
  }

  private formatStatus(status: string): string {
    const map: Record<string, string> = {
      todo: 'To Do',
      in_progress: 'In Progress',
      in_review: 'In Review',
      done: 'Done',
    };
    return map[status] || status;
  }

  timeAgo(date: string): string {
    const now = new Date();
    const then = new Date(date);
    const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('panel-backdrop')) {
      this.close.emit();
    }
  }
}
