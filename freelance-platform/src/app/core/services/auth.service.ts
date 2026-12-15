import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, throwError } from 'rxjs';
import { API_URL } from '../api';
import { SessionUser, User } from '../models';

const STORAGE_KEY = 'fp_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  readonly user = signal<SessionUser | null>(this.restore());
  readonly isLoggedIn = computed(() => this.user() !== null);

  /** GET /users?email=... — ищем пользователя по ключу и сверяем пароль */
  login(email: string, password: string): Observable<SessionUser> {
    return this.http
      .get<User[]>(`${API_URL}/users`, { params: { email: email.trim().toLowerCase() } })
      .pipe(
        map(list => {
          const found = list.find(u => u.password === password);
          if (!found) {
            throw new Error('Неверный email или пароль');
          }
          return this.startSession(found);
        })
      );
  }

  /** POST /users — после проверки, что email свободен */
  register(data: Omit<User, 'id'>): Observable<SessionUser> {
    const email = data.email.trim().toLowerCase();
    return this.http.get<User[]>(`${API_URL}/users`, { params: { email } }).pipe(
      switchMap(list =>
        list.length
          ? throwError(() => new Error('Пользователь с таким email уже существует'))
          : this.http.post<User>(`${API_URL}/users`, { ...data, email })
      ),
      map(created => this.startSession(created))
    );
  }

  logout(): void {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    this.user.set(null);
  }

  /** Обновить данные в сессии после редактирования профиля */
  refreshSession(u: User): void {
    this.startSession(u);
  }

  private startSession(u: User): SessionUser {
    const { password, ...session } = u;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(session)); } catch { /* ignore */ }
    this.user.set(session);
    return session;
  }

  private restore(): SessionUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch {
      return null;
    }
  }
}
