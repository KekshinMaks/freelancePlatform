import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api';
import { Order } from '../models';

type Params = Record<string, string | number | boolean>;

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private http = inject(HttpClient);
  private url = `${API_URL}/orders`;

  getAll(params: Params = {}): Observable<Order[]> {   // GET
    return this.http.get<Order[]>(this.url, {
      params: { _sort: 'createdAt', _order: 'desc', ...params }
    });
  }
  getById(id: number): Observable<Order> {             // GET
    return this.http.get<Order>(`${this.url}/${id}`);
  }
  create(order: Omit<Order, 'id'>): Observable<Order> { // POST
    return this.http.post<Order>(this.url, order);
  }
  update(order: Order): Observable<Order> {            // PUT
    return this.http.put<Order>(`${this.url}/${order.id}`, order);
  }
  remove(id: number): Observable<void> {               // DELETE (вместе с откликами)
    return this.http.delete<void>(`${this.url}/${id}`, { params: { _dependent: 'bids' } });
  }
}
