import { Injectable, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { TeamMember } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TeamService {
  readonly members = signal<TeamMember[]>([]);

  constructor(private supabase: SupabaseService) {}

  async loadMembers(): Promise<void> {
    const { data, error } = await this.supabase.client
      .from('team_members')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data) {
      this.members.set(data as TeamMember[]);
    }
  }

  async addMember(name: string, avatarColor: string): Promise<TeamMember | null> {
    const userId = this.supabase.user()?.id;
    if (!userId) return null;

    const { data, error } = await this.supabase.client
      .from('team_members')
      .insert({ name, avatar_color: avatarColor, user_id: userId })
      .select()
      .single();

    if (!error && data) {
      const member = data as TeamMember;
      this.members.update(m => [...m, member]);
      return member;
    }
    return null;
  }

  async removeMember(id: string): Promise<void> {
    const { error } = await this.supabase.client
      .from('team_members')
      .delete()
      .eq('id', id);

    if (!error) {
      this.members.update(m => m.filter(member => member.id !== id));
    }
  }
}
