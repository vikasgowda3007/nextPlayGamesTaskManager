import { Component, input, computed } from '@angular/core';

@Component({
  selector: 'app-due-date-badge',
  standalone: true,
  template: `
    @if (dueDate()) {
      <span class="due-date-badge" [class]="urgency().cls">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        {{ urgency().label }}
      </span>
    }
  `,
  styles: [`
    .due-date-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.6875rem;
      font-weight: 500;
      line-height: 1.4;
    }
    .overdue {
      color: #dc2626;
      background: #fef2f2;
    }
    .due-soon {
      color: #d97706;
      background: #fffbeb;
    }
    .upcoming {
      color: #6b7280;
      background: #f3f4f6;
    }
  `],
})
export class DueDateBadge {
  dueDate = input.required<string | null>();

  urgency = computed(() => {
    const date = this.dueDate();
    if (!date) return { cls: '', label: '' };

    const due = new Date(date);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { cls: 'overdue', label: `${Math.abs(diffDays)}d overdue` };
    } else if (diffDays === 0) {
      return { cls: 'due-soon', label: 'Due today' };
    } else if (diffDays === 1) {
      return { cls: 'due-soon', label: 'Due tomorrow' };
    } else if (diffDays <= 3) {
      return { cls: 'due-soon', label: `Due in ${diffDays}d` };
    } else {
      const formatted = due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return { cls: 'upcoming', label: formatted };
    }
  });
}
