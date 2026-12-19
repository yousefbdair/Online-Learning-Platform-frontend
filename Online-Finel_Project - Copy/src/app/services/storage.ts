import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** localStorage wrapper that is safe during server-side rendering. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly memory = new Map<string, string>();

  get<T>(key: string, fallback: T): T {
    try {
      const raw = this.browser ? localStorage.getItem(key) : (this.memory.get(key) ?? null);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  set(key: string, value: unknown): void {
    const raw = JSON.stringify(value);
    try {
      if (this.browser) {
        localStorage.setItem(key, raw);
      } else {
        this.memory.set(key, raw);
      }
    } catch {
      /* storage unavailable: ignore */
    }
  }

  remove(key: string): void {
    try {
      if (this.browser) {
        localStorage.removeItem(key);
      } else {
        this.memory.delete(key);
      }
    } catch {
      /* ignore */
    }
  }
}
