import { Component, input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `
    <div
      class="avatar"
      [style.background-color]="color()"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [style.font-size.px]="size() * 0.4"
      [title]="name()"
    >
      {{ initials() }}
    </div>
  `,
  styles: [`
    .avatar {
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      flex-shrink: 0;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
  `],
})
export class Avatar {
  name = input.required<string>();
  color = input<string>('#6366f1');
  size = input<number>(28);

  initials(): string {
    const parts = this.name().trim().split(/\s+/);
    if (parts.length >= 2) {
      return parts[0][0] + parts[1][0];
    }
    return parts[0]?.substring(0, 2) || '?';
  }
}
