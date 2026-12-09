import { ErrorService } from './error.service';
import { AuthService, AuthUser } from './auth.service';
import { SupabaseService } from './supabase.service';

describe('AuthService', () => {
  let service: AuthService;
  let emit: (event: string, session: { user: AuthUser } | null) => void;
  let replace: jasmine.Spy;
  let values: boolean[];

  beforeEach(() => {
    replace = jasmine.createSpy('replace');
    const auth = {
      onAuthStateChange: (listener: typeof emit) => { emit = listener; },
    };
    service = new AuthService({ client: { auth } } as unknown as SupabaseService,
      { defaultView: { location: { replace } } } as unknown as Document, {} as ErrorService);
    values = [];
    service.isAuthenticated().subscribe(value => values.push(value));
  });

  it('waits for the initial session before deciding access', () => {
    expect(values).toEqual([]);
    emit('INITIAL_SESSION', { user: { id: 'alice' } });
    expect(values).toEqual([true]);
  });

  it('reports a signed-out initial session normally', () => {
    emit('INITIAL_SESSION', null);
    expect(values).toEqual([false]);
    expect(replace).not.toHaveBeenCalled();
  });

  it('does not navigate on token renewal for the same account', () => {
    emit('INITIAL_SESSION', { user: { id: 'alice' } });
    emit('TOKEN_REFRESHED', { user: { id: 'alice' } });
    expect(values).toEqual([true]);
    expect(replace).not.toHaveBeenCalled();
  });

  it('flushes the app when signing out or changing account in another tab', () => {
    emit('INITIAL_SESSION', { user: { id: 'alice' } });
    emit('SIGNED_IN', { user: { id: 'bob' } });
    emit('SIGNED_OUT', null);
    expect(replace.calls.allArgs()).toEqual([['/login'], ['/login']]);
    expect(values).toEqual([true, false]);
  });
});
