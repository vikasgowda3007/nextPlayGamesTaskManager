import { Component, input, output, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskStatus, TaskPriority, Label, TeamMember } from '../../core/models/task.model';
import { LabelService } from '../../core/services/label.service';
import { TeamService } from '../../core/services/team.service';

export interface CreateTaskData {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  assigneeIds: string[];
  labelIds: string[];
}

@Component({
  selector: 'app-create-task',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './create-task.html',
  styleUrl: './create-task.scss',
})
export class CreateTask {
  defaultStatus = input<TaskStatus>('todo');
  close = output<void>();
  create = output<CreateTaskData>();

  labelService = inject(LabelService);
  teamService = inject(TeamService);

  title = '';
  description = '';
  priority: TaskPriority = 'normal';
  dueDate = '';
  selectedAssignees = signal<string[]>([]);
  selectedLabels = signal<string[]>([]);

  get status(): TaskStatus {
    return this.defaultStatus();
  }

  toggleAssignee(id: string): void {
    this.selectedAssignees.update(list =>
      list.includes(id) ? list.filter(a => a !== id) : [...list, id]
    );
  }

  toggleLabel(id: string): void {
    this.selectedLabels.update(list =>
      list.includes(id) ? list.filter(l => l !== id) : [...list, id]
    );
  }

  onSubmit(): void {
    if (!this.title.trim()) return;

    this.create.emit({
      title: this.title.trim(),
      description: this.description.trim(),
      status: this.status,
      priority: this.priority,
      due_date: this.dueDate || null,
      assigneeIds: this.selectedAssignees(),
      labelIds: this.selectedLabels(),
    });
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close.emit();
    }
  }
}
