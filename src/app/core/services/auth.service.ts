import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import {
  CreateUserRequest, CreateUserResponse,
  CurrentUser, LoginRequest, LoginResponse
} from '../models';
import { API_BASE_URL } from '../tokens/api-base-url.token';
import { NotificationHubService } from './notification-hub.service';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(TokenStorageService);
  private readonly router = inject(Router);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly hub = inject(NotificationHubService);

  readonly currentUser = signal<CurrentUser | null>(this.storage.readUser());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  constructor() {
    // Se o usuário já está autenticado (token salvo, app reload), inicia o hub.
    if (this.isAuthenticated()) {
      void this.hub.start();
    }
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiBaseUrl}/auth/login`, request).pipe(
      tap(res => {
        const user: CurrentUser = { id: res.userId, name: res.name, email: res.email };
        this.storage.save(res.token, res.expiresAtUtc, user);
        this.currentUser.set(user);
        void this.hub.start();
      })
    );
  }

  register(request: CreateUserRequest): Observable<CreateUserResponse> {
    return this.http.post<CreateUserResponse>(`${this.apiBaseUrl}/users`, request);
  }

  logout(): void {
    void this.hub.stop();
    this.storage.clear();
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  token(): string | null {
    return this.storage.readToken();
  }
}
