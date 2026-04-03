import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Comment } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class CommentService {
  constructor(private supabase: SupabaseService) {}

  async getComments(taskId: string): Promise<Comment[]> {
    const { data, error } = await this.supabase.client
      .from('comments')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });

    if (error) return [];
    return data as Comment[];
  }

  async addComment(taskId: string, content: string): Promise<Comment | null> {
    const userId = this.supabase.user()?.id;
    if (!userId) return null;

    const { data, error } = await this.supabase.client
      .from('comments')
      .insert({ task_id: taskId, user_id: userId, content })
      .select()
      .single();

    if (error) return null;
    return data as Comment;
  }

  async deleteComment(id: string): Promise<void> {
    await this.supabase.client
      .from('comments')
      .delete()
      .eq('id', id);
  }
}
