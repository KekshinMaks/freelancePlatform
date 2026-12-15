import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api';
import { Bid } from '../models';

type Params = Record<string, string | number | boolean>;

@Injectable({ providedIn: 'root' })
export class BidsService {
  private http = inject(HttpClient);
  private url = `${API_URL}/bids`;

  getAll(params: Params = {}): Observable<Bid[]> {     // GET
    return this.http.get<Bid[]>(this.url, {
      params: { _sort: 'createdAt', _order: 'desc', ...params }
    });
  }
  create(bid: Omit<Bid, 'id'>): Observable<Bid> {      // POST
    return this.http.post<Bid>(this.url, bid);
  }
  update(bid: Bid): Observable<Bid> {                  // PUT
    const { order, ...body } = bid;                    // вложенный order на сервер не отправляем
    return this.http.put<Bid>(`${this.url}/${bid.id}`, body);
  }
  remove(id: number): Observable<void> {               // DELETE
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
