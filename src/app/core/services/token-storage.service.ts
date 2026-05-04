import { Injectable } from '@angular/core';
import { CurrentUser } from '../models';

const TOKEN_KEY = 'techsyslog.token';
const EXPIRES_KEY = 'techsyslog.expiresAt';
const USER_KEY = 'techsyslog.user';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  save(token: string, expiresAtUtc: string, user: CurrentUser): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(EXPIRES_KEY, expiresAtUtc);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  readToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const expires = localStorage.getItem(EXPIRES_KEY);
    if (expires && new Date(expires).getTime() < Date.now()) {
      this.clear();
      return null;
    }
    return token;
  }

  readUser(): CurrentUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRES_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
