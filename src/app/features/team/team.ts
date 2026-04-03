import { Component, output, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TeamService } from '../../core/services/team.service';
import { LabelService } from '../../core/services/label.service';
import { Avatar } from '../../shared/components/avatar/avatar';
import { ToastService } from '../../core/services/toast.service';

const AVATAR_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b',
  '#10b981', '#3b82f6', '#06b6d4', '#84cc16', '#f97316',
];

const LABEL_COLORS = [
  '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#6366f1', '#f97316',
];

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [FormsModule, Avatar],
  templateUrl: './team.html',
  styleUrl: './team.scss',
})
export class TeamPanel {
  close = output<void>();

  teamService = inject(TeamService);
  labelService = inject(LabelService);
  toastService = inject(ToastService);

  newMemberName = '';
  selectedColor = AVATAR_COLORS[0];
  avatarColors = AVATAR_COLORS;

  newLabelName = '';
  selectedLabelColor = LABEL_COLORS[0];
  labelColors = LABEL_COLORS;

  activeTab = signal<'members' | 'labels'>('members');

  async addMember(): Promise<void> {
    if (!this.newMemberName.trim()) return;
    await this.teamService.addMember(this.newMemberName.trim(), this.selectedColor);
    this.newMemberName = '';
    this.selectedColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    this.toastService.show('Team member added', 'success');
  }

  async removeMember(id: string): Promise<void> {
    await this.teamService.removeMember(id);
    this.toastService.show('Team member removed', 'info');
  }

  async addLabel(): Promise<void> {
    if (!this.newLabelName.trim()) return;
    await this.labelService.createLabel(this.newLabelName.trim(), this.selectedLabelColor);
    this.newLabelName = '';
    this.selectedLabelColor = LABEL_COLORS[Math.floor(Math.random() * LABEL_COLORS.length)];
    this.toastService.show('Label created', 'success');
  }

  async removeLabel(id: string): Promise<void> {
    await this.labelService.deleteLabel(id);
    this.toastService.show('Label removed', 'info');
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close.emit();
    }
  }
}
