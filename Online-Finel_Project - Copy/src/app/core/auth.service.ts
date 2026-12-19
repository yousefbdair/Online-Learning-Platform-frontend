import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environment/environment';
import { ApiError, AuthResponse, Role, User } from './models';
import { StorageService } from './storage.service';

export const TOKEN_KEY = 'edulearn_token';
export const SESSION_KEY = 'edulearn_session';

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

interface LoginApiResponse {
  token: string;
  role: string; 
  userId: number;
  fullName: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  private readonly _user = signal<User | null>(null);

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  restore(): void {
    const user = this.storage.get<User | null>(SESSION_KEY, null);
    this._user.set(this.hasSession() ? user : null);
  }

 
  hasSession(): boolean {
    const token = this.storage.get<string | null>(TOKEN_KEY, null);
    const user = this.storage.get<User | null>(SESSION_KEY, null);
    if (!token || !user) return false;
    if (this.isExpired(token)) {
      this.logout();
      return false;
    }
    return true;
  }

  hasAdminSession(): boolean {
    return this.hasSession() && this.storage.get<User | null>(SESSION_KEY, null)?.role === 'admin';
  }

  currentUserId(): number | null {
    return this.storage.get<User | null>(SESSION_KEY, null)?.id ?? null;
  }

 
  register(data: RegisterPayload): Observable<User> {
    const body = {
      fullname: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      password: data.password,
    };

    return this.http.post(`${environment.apiUrl}/Student`, body).pipe(
      map((): User => ({ id: 0, fullName: body.fullname, email: body.email, phone: body.phone, role: 'student' })),
      catchError((err: unknown) => {
       
        if (err instanceof HttpErrorResponse && err.status === 500) {
          return throwError(() => new ApiError('This email is already registered.', 409));
        }
        return throwError(() => this.toApiError(err, 'Registration failed. Please try again.'));
      }),
    );
  }

 
  login(email: string, password: string, role: Role = 'student'): Observable<AuthResponse> {
    const endpoint = role === 'admin' ? 'admin-login' : 'student-login';

    return this.http
      .post<LoginApiResponse>(`${environment.apiUrl}/auth/${endpoint}`, {
        email: email.trim(),
        password,
      })
      .pipe(
        map((res): AuthResponse => {
          const user: User = {
            id: res.userId,
            fullName: res.fullName,
            email: email.trim().toLowerCase(),
            phone: '',
            role: res.role.toLowerCase() as Role,
          };
          this.storage.set(TOKEN_KEY, res.token);
          this.storage.set(SESSION_KEY, user);
          this._user.set(user);
          return { token: res.token, user };
        }),
        catchError((err: unknown) =>
          throwError(() => this.toApiError(err, 'Login failed. Please try again.')),
        ),
      );
  }

  logout(): void {
    this.storage.remove(TOKEN_KEY);
    this.storage.remove(SESSION_KEY);
    this._user.set(null);
  }

  private toApiError(err: unknown, fallback: string): ApiError {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) return new ApiError('Cannot reach the server. Is the API running?', 0);
      
      const message = typeof err.error === 'string' && err.error ? err.error : fallback;
      return new ApiError(message, err.status);
    }
    return new ApiError(fallback, 500);
  }

  private isExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}