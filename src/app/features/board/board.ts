import { Component, inject, OnInit, signal, computed, effect } from '@angular/core';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { TaskService } from '../../core/services/task.service';
import { TeamService } from '../../core/services/team.service';
import { LabelService } from '../../core/services/label.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { ToastService } from '../../core/services/toast.service';
import { Task, TaskStatus, TaskPriority, COLUMN_CONFIG } from '../../core/models/task.model';
import { Column } from './column/column';
import { Header } from '../header/header';
import { CreateTask, CreateTaskData } from '../create-task/create-task';
import { TaskDetail } from '../task-detail/task-detail';
import { TeamPanel } from '../team/team';
import { ToastComponent } from '../../shared/components/toast/toast';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [Column, Header, CreateTask, TaskDetail, TeamPanel, ToastComponent],
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board implements OnInit {
  taskService = inject(TaskService);
  teamService = inject(TeamService);
  labelService = inject(LabelService);
  supabase = inject(SupabaseService);
  toastService = inject(ToastService);

  columns = COLUMN_CONFIG;
  showCreateTask = signal(false);
  createTaskStatus = signal<TaskStatus>('todo');
  selectedTaskId = signal<string | null>(null);
  showTeamPanel = signal(false);

  // Filters
  searchQuery = signal('');
  filterPriority = signal<TaskPriority | null>(null);
  filterAssignee = signal<string | null>(null);
  filterLabel = signal<string | null>(null);

  isLoading = this.supabase.loading;

  selectedTask = computed(() => {
    const id = this.selectedTaskId();
    if (!id) return null;
    return this.taskService.tasks().find(t => t.id === id) || null;
  });

  filteredTasksByStatus = computed(() => {
    const byStatus = this.taskService.tasksByStatus();
    const search = this.searchQuery().toLowerCase();
    const priority = this.filterPriority();
    const assignee = this.filterAssignee();
    const label = this.filterLabel();

    const result: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };

    for (const status of Object.keys(byStatus) as TaskStatus[]) {
      result[status] = byStatus[status].filter(task => {
        if (search && !task.title.toLowerCase().includes(search)) return false;
        if (priority && task.priority !== priority) return false;
        if (assignee && !task.assignees?.some(a => a.id === assignee)) return false;
        if (label && !task.labels?.some(l => l.id === label)) return false;
        return true;
      });
    }

    return result;
  });

  connectedDropLists = this.columns.map(c => `column-${c.status}`);

  constructor() {
    // Load data when auth is ready
    effect(() => {
      if (!this.supabase.loading() && this.supabase.user()) {
        this.loadData();
      }
    });
  }

  ngOnInit(): void {}

  private async loadData(): Promise<void> {
    await Promise.all([
      this.taskService.loadTasks(),
      this.teamService.loadMembers(),
      this.labelService.loadLabels(),
    ]);
  }

  onDrop(event: CdkDragDrop<TaskStatus>): void {
    const task: Task = event.item.data;
    const newStatus = event.container.data;
    const newIndex = event.currentIndex;

    this.taskService.moveTask(task.id, newStatus, newIndex);
  }

  openCreateTask(status: TaskStatus): void {
    this.createTaskStatus.set(status);
    this.showCreateTask.set(true);
  }

  async onCreateTask(data: CreateTaskData): Promise<void> {
    const task = await this.taskService.createTask({
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      due_date: data.due_date,
    });

    if (task) {
      // Assign members and labels
      for (const memberId of data.assigneeIds) {
        await this.taskService.assignMember(task.id, memberId);
      }
      for (const labelId of data.labelIds) {
        await this.taskService.addLabel(task.id, labelId);
      }
      this.toastService.show('Task created', 'success');
    }
    this.showCreateTask.set(false);
  }

  openTaskDetail(taskId: string): void {
    this.selectedTaskId.set(taskId);
  }

  closeTaskDetail(): void {
    this.selectedTaskId.set(null);
  }
}
