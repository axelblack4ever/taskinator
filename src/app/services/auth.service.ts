// src/app/services/auth.service.ts
import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, distinctUntilChanged, filter, map } from 'rxjs';
import { SupabaseService } from './supabase.service';
import { ErrorService } from './error.service';

export interface AuthUser {
  id: string;
  email?: string;
  email_confirmed_at?: string;
  user_metadata?: {
    name?: string;
    avatar_url?: string;
  };
  app_metadata?: any;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: AuthUser;
}

export interface AuthResponse {
  session: AuthSession | null;
  user: AuthUser | null;
  error: any | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _currentUser = new BehaviorSubject<AuthUser | null>(null);
  private _authLoading = new BehaviorSubject<boolean>(true);
  private _authInitialized = new BehaviorSubject<boolean>(false);
  
  constructor(
    private supabase: SupabaseService,
    @Inject(DOCUMENT) private document: Document,
    private errorService: ErrorService
  ) {
    // Inicializar el estado de autenticación
    this.initializeAuth();
  }
  
  /**
   * Inicializa el estado de autenticación al cargar la aplicación
   */
  private initializeAuth(): void {
    try {
      this._authLoading.next(true);
      
      this.supabase.client.auth.onAuthStateChange((event, session) => {
        const previousId = this._currentUser.value?.id;
        const nextUser = session?.user ?? null;
        this._currentUser.next(nextUser);
        if (event === 'INITIAL_SESSION') {
          this._authInitialized.next(true);
          this._authLoading.next(false);
        }
        // Un nuevo contexto elimina también la caché y las páginas retenidas por Ionic.
        if (previousId && previousId !== nextUser?.id) {
          this.document.defaultView?.location.replace('/login');
        }
      });
    } catch {
      this._currentUser.next(null);
      this._authInitialized.next(true);
      this._authLoading.next(false);
    }
  }

  /**
   * Inicia sesión con email y contraseña
   */
  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
      this._authLoading.next(true);
      const { data, error } = await this.supabase.client.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) throw error;
      
      return {
        session: data.session ? { ...data.session, expires_at: data.session.expires_at ?? 0 } : null,
        user: data.user,
        error: null
      };
    } catch (error) {
      const appError = this.errorService.handleError(error, { 
        operation: 'signIn',
        email
      });
      
      return {
        session: null,
        user: null,
        error: appError
      };
    } finally {
      this._authLoading.next(false);
    }
  }
  
  /**
   * Cierra la sesión del usuario actual
   */
  async signOut(): Promise<boolean> {
    try {
      this._authLoading.next(true);
      const { error } = await this.supabase.client.auth.signOut({ scope: 'local' });
      
      if (error) throw error;
      
      this._currentUser.next(null);
      return true;
    } catch (error) {
      const appError = this.errorService.handleError(error, { operation: 'signOut' });
      await this.errorService.showErrorMessage(appError);
      return false;
    } finally {
      this._authLoading.next(false);
    }
  }
  
  /**
   * Envía un correo de restablecimiento de contraseña
   */
  async resetPassword(email: string): Promise<{ success: boolean; error: any }> {
    try {
      this._authLoading.next(true);
      const { error } = await this.supabase.client.auth.resetPasswordForEmail(email, {
        redirectTo: this.document.location.origin + '/reset-password'
      });
      
      if (error) throw error;
      
      return { success: true, error: null };
    } catch (error) {
      const appError = this.errorService.handleError(error, { 
        operation: 'resetPassword',
        email
      });
      
      return { success: false, error: appError };
    } finally {
      this._authLoading.next(false);
    }
  }
  
  /**
   * Actualiza la contraseña del usuario
   */
  async updatePassword(password: string): Promise<{ success: boolean; error: any }> {
    try {
      this._authLoading.next(true);
      const { error } = await this.supabase.client.auth.updateUser({
        password
      });
      
      if (error) throw error;
      
      return { success: true, error: null };
    } catch (error) {
      const appError = this.errorService.handleError(error, { operation: 'updatePassword' });
      return { success: false, error: appError };
    } finally {
      this._authLoading.next(false);
    }
  }
  
  /**
   * Actualiza los datos del perfil del usuario
   */
  async updateProfile(data: { name?: string; avatar_url?: string }): Promise<{ success: boolean; error: any }> {
    try {
      this._authLoading.next(true);
      const { error } = await this.supabase.client.auth.updateUser({
        data
      });
      
      if (error) throw error;
      
      // Actualizar el usuario local
      const currentUser = this._currentUser.value;
      if (currentUser) {
        this._currentUser.next({
          ...currentUser,
          user_metadata: {
            ...(currentUser.user_metadata || {}),
            ...data
          }
        });
      }
      
      return { success: true, error: null };
    } catch (error) {
      const appError = this.errorService.handleError(error, { 
        operation: 'updateProfile',
        profileData: data
      });
      
      return { success: false, error: appError };
    } finally {
      this._authLoading.next(false);
    }
  }
  
  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated(): Observable<boolean> {
    return combineLatest([this._authInitialized, this._currentUser]).pipe(
      filter(([initialized]) => initialized),
      map(([, user]) => !!user),
      distinctUntilChanged(),
    );
  }
  
  /**
   * Obtiene el usuario actual
   */
  get currentUser$(): Observable<AuthUser | null> {
    return this._currentUser.asObservable();
  }
  
  /**
   * Obtiene el estado de carga de la autenticación
   */
  get authLoading$(): Observable<boolean> {
    return this._authLoading.asObservable();
  }
  
  /**
   * Indica si la autenticación se ha inicializado
   */
  get authInitialized$(): Observable<boolean> {
    return this._authInitialized.asObservable();
  }
  
  /**
   * Verifica si el token actual es válido
   */
  async isTokenValid(): Promise<boolean> {
    try {
      const { data } = await this.supabase.client.auth.getSession();
      return !!data.session;
    } catch (error) {
      const appError = this.errorService.handleError(error, { operation: 'isTokenValid' });
      return false;
    }
  }
  
  /**
   * Fuerza la actualización del token
   */
  async refreshToken(): Promise<boolean> {
    try {
      const { data, error } = await this.supabase.client.auth.refreshSession();
      
      if (error) throw error;
      
      return !!data.session;
    } catch (error) {
      const appError = this.errorService.handleError(error, { operation: 'refreshToken' });
      return false;
    }
  }
}