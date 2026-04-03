import { Injectable, signal } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private supabase: SupabaseClient;
  readonly user = signal<User | null>(null);
  readonly loading = signal(true);

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseAnonKey);
    this.initAuth();
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  private async initAuth(): Promise<void> {
    try {
      const { data: { session } } = await this.supabase.auth.getSession();

      if (session?.user) {
        this.user.set(session.user);
      } else {
        const { data, error } = await this.supabase.auth.signInAnonymously();
        if (error) throw error;
        this.user.set(data.user);
      }
    } catch (err) {
      console.error('Auth initialization failed:', err);
    } finally {
      this.loading.set(false);
    }

    this.supabase.auth.onAuthStateChange((_event, session) => {
      this.user.set(session?.user ?? null);
    });
  }
}
