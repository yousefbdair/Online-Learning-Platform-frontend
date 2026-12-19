import { Injectable, computed, inject, signal } from '@angular/core';
import { SEED_USERS } from '../data/mock-data';
import { RegisterData, Role, SessionUser, User } from '../models/models';
import { StorageService } from './storage';

const USERS_KEY = 'edulearn_users';
const TOKEN_KEY = 'edulearn_token';
const SESSION_KEY = 'edulearn_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StorageService);
  private restored = false;

  private readonly _user = signal<SessionUser | null>(null);

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  restore(): void {
    if (this.restored) return;

    this.restored = true;

    const token = this.storage.get<string | null>(TOKEN_KEY, null);
    const session = this.storage.get<SessionUser | null>(SESSION_KEY, null);

    if (token && session) {
      this._user.set(session);
    }
  }

  hasSession(): boolean {
    this.restore();
    return this.getToken() !== null && this._user() !== null;
  }

  hasAdminSession(): boolean {
    this.restore();

    return this.getToken() !== null && this._user()?.role === 'admin';
  }

  getToken(): string | null {
    return this.storage.get<string | null>(TOKEN_KEY, null);
  }

  login(email: string, password: string, role: Role = 'student'): SessionUser {
    const normalized = email.trim().toLowerCase();

    const found = this.users().find(
      (u) => u.email.toLowerCase() === normalized && u.password === password && u.role === role,
    );

    if (!found) {
      throw new Error('Invalid email or password.');
    }

    const session = this.toSession(found);

    this.storage.set(TOKEN_KEY, `mock-token-${Date.now()}-${Math.random().toString(36).slice(2)}`);

    this.storage.set(SESSION_KEY, session);

    this.restored = true;
    this._user.set(session);

    return session;
  }

  register(data: RegisterData): void {
    const users = this.users();
    const email = data.email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('This email is already registered.');
    }

    const id = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;

    const user: User = {
      id,
      fullName: data.fullName.trim(),
      email,
      phone: data.phone.trim(),
      password: data.password,
      role: 'student',
    };

    this.storage.set(USERS_KEY, [...users, user]);
  }

  logout(): void {
    this.storage.remove(TOKEN_KEY);
    this.storage.remove(SESSION_KEY);
    this._user.set(null);
    this.restored = true;
  }

  private users(): User[] {
    const stored = this.storage.get<User[] | null>(USERS_KEY, null);

    if (stored) {
      return stored;
    }

    const seed = [...SEED_USERS];
    this.storage.set(USERS_KEY, seed);

    return seed;
  }

  private toSession(u: User): SessionUser {
    return {
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      phone: u.phone,
      role: u.role,
    };
  }
}
