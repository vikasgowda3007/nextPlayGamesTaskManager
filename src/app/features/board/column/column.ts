import { Component, input, output } from '@angular/core';
import { CdkDropList, CdkDrag, CdkDragDrop } from '@angular/cdk/drag-drop';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { TaskCard } from '../task-card/task-card';

@Component({
  selector: 'app-column',
  standalone: true,
  imports: [CdkDropList, CdkDrag, TaskCard],
  templateUrl: './column.html',
  styleUrl: './column.scss',
})
export class Column {
  status = input.required<TaskStatus>();
  title = input.required<string>();
  color = input.required<string>();
  bgColor = input.required<string>();
  tasks = input.required<Task[]>();
  connectedTo = input.required<string[]>();

  addTask = output<TaskStatus>();
  openTaskDetail = output<string>();
  dropped = output<CdkDragDrop<TaskStatus>>();

  get dropListId(): string {
    return `column-${this.status()}`;
  }

  onAddTask(): void {
    this.addTask.emit(this.status());
  }

  onOpenDetail(taskId: string): void {
    this.openTaskDetail.emit(taskId);
  }

  onDrop(event: CdkDragDrop<TaskStatus>): void {
    this.dropped.emit(event);
  }
}
