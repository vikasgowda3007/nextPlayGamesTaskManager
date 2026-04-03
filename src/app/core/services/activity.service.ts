import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { ActivityLog } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class ActivityService {
  constructor(private supabase: SupabaseService) {}

  async getActivities(taskId: string): Promise<ActivityLog[]> {
    const { data, error } = await this.supabase.client
      .from('activity_log')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data as ActivityLog[];
  }

  async log(taskId: string, action: string, details: Record<string, string>): Promise<void> {
    const userId = this.supabase.user()?.id;
    if (!userId) return;

    await this.supabase.client
      .from('activity_log')
      .insert({ task_id: taskId, user_id: userId, action, details });
  }
}
