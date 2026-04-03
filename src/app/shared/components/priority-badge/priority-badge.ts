import { Component, input, computed } from '@angular/core';
import { TaskPriority } from '../../../core/models/task.model';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  template: `
    <span class="priority-badge" [style.background-color]="config().bg" [style.color]="config().color">
      <span class="icon">{{ config().icon }}</span>
      {{ config().label }}
    </span>
  `,
  styles: [`
    .priority-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.6875rem;
      font-weight: 500;
      line-height: 1.4;
    }
    .icon {
      font-size: 0.625rem;
    }
  `],
})
export class PriorityBadge {
  priority = input.required<TaskPriority>();

  config = computed(() => {
    switch (this.priority()) {
      case 'high':
        return { label: 'High', color: '#dc2626', bg: '#fef2f2', icon: '\u25B2' };
      case 'normal':
        return { label: 'Normal', color: '#d97706', bg: '#fffbeb', icon: '\u25CF' };
      case 'low':
        return { label: 'Low', color: '#6b7280', bg: '#f3f4f6', icon: '\u25BC' };
    }
  });
}
