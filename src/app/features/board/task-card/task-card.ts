import { Component, input, output } from '@angular/core';
import { Task } from '../../../core/models/task.model';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { LabelBadge } from '../../../shared/components/label-badge/label-badge';
import { PriorityBadge } from '../../../shared/components/priority-badge/priority-badge';
import { DueDateBadge } from '../../../shared/components/due-date-badge/due-date-badge';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [Avatar, LabelBadge, PriorityBadge, DueDateBadge],
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
})
export class TaskCard {
  task = input.required<Task>();
  openDetail = output<string>();

  onClick(): void {
    this.openDetail.emit(this.task().id);
  }
}
