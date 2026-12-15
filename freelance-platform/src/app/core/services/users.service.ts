import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api';
import { User } from '../models';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private url = `${API_URL}/users`;

  getAll(): Observable<User[]> {                   // GET
    return this.http.get<User[]>(this.url);
  }
  getById(id: number): Observable<User> {          // GET
    return this.http.get<User>(`${this.url}/${id}`);
  }
  update(user: User): Observable<User> {           // PUT
    return this.http.put<User>(`${this.url}/${user.id}`, user);
  }
  remove(id: number): Observable<void> {           // DELETE
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
