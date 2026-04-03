import { Component, input } from '@angular/core';

@Component({
  selector: 'app-label-badge',
  standalone: true,
  template: `
    <span class="label-badge" [style.background-color]="color() + '20'" [style.color]="color()">
      {{ name() }}
    </span>
  `,
  styles: [`
    .label-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 0.6875rem;
      font-weight: 500;
      line-height: 1.4;
      white-space: nowrap;
    }
  `],
})
export class LabelBadge {
  name = input.required<string>();
  color = input<string>('#6366f1');
}
