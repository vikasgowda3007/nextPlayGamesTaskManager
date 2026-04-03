import { Injectable, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Label } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class LabelService {
  readonly labels = signal<Label[]>([]);

  constructor(private supabase: SupabaseService) {}

  async loadLabels(): Promise<void> {
    const { data, error } = await this.supabase.client
      .from('labels')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data) {
      this.labels.set(data as Label[]);
    }
  }

  async createLabel(name: string, color: string): Promise<Label | null> {
    const userId = this.supabase.user()?.id;
    if (!userId) return null;

    const { data, error } = await this.supabase.client
      .from('labels')
      .insert({ name, color, user_id: userId })
      .select()
      .single();

    if (!error && data) {
      const label = data as Label;
      this.labels.update(l => [...l, label]);
      return label;
    }
    return null;
  }

  async deleteLabel(id: string): Promise<void> {
    const { error } = await this.supabase.client
      .from('labels')
      .delete()
      .eq('id', id);

    if (!error) {
      this.labels.update(l => l.filter(label => label.id !== id));
    }
  }
}
