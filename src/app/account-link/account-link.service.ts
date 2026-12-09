import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

export type AccountLinkType = 'invite' | 'recovery';
export type PasswordLink = { setPassword(password: string): Promise<void>; close(): Promise<void> };

export function accountToken(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const tokens = params.getAll('token_hash');
  return tokens.length === 1 && /^[A-Za-z0-9_-]{20,256}$/.test(tokens[0]) ? tokens[0] : null;
}

@Injectable({ providedIn: 'root' })
export class AccountLinkService {
  async open(token: string, type: AccountLinkType): Promise<PasswordLink> {
    const { url, anonKey } = environment.supabase;
    const temporary: SupabaseClient = createClient(url, anonKey, {
      auth: {
        storageKey: 'taskinator-account-link',
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    const close = async () => { await temporary.auth.signOut({ scope: 'local' }); };
    const { data, error } = await temporary.auth.verifyOtp({ type, token_hash: token });
    if (error || !data.session) throw new Error('Enlace no válido');
    return {
      async setPassword(password) {
        const { error: updateError } = await temporary.auth.updateUser({ password });
        if (updateError) throw updateError;
      },
      close,
    };
  }
}
