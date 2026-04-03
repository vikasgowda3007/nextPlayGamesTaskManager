import { Component, output, signal, inject, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { TeamService } from '../../core/services/team.service';
import { LabelService } from '../../core/services/label.service';
import { TaskPriority } from '../../core/models/task.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  openCreateTask = output<void>();
  openTeamPanel = output<void>();
  searchChange = output<string>();
  filterPriorityChange = output<TaskPriority | null>();
  filterAssigneeChange = output<string | null>();
  filterLabelChange = output<string | null>();

  taskService = inject(TaskService);
  teamService = inject(TeamService);
  labelService = inject(LabelService);

  searchQuery = '';
  filterPriority: string = '';
  filterAssignee: string = '';
  filterLabel: string = '';

  stats = this.taskService.stats;

  onSearchChange(): void {
    this.searchChange.emit(this.searchQuery);
  }

  onFilterPriority(): void {
    this.filterPriorityChange.emit(this.filterPriority ? this.filterPriority as TaskPriority : null);
  }

  onFilterAssignee(): void {
    this.filterAssigneeChange.emit(this.filterAssignee || null);
  }

  onFilterLabel(): void {
    this.filterLabelChange.emit(this.filterLabel || null);
  }
}
