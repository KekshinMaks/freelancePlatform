import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { OrdersService } from '../../core/services/orders.service';
import { BidsService } from '../../core/services/bids.service';
import { UsersService } from '../../core/services/users.service';

interface Stat { label: string; value: number; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  auth = inject(AuthService);
  private orders = inject(OrdersService);
  private bids = inject(BidsService);
  private users = inject(UsersService);

  stats: Stat[] = [];
  loading = true;

  ngOnInit(): void {
    const u = this.auth.user();
    if (!u?.id) { return; }

    if (u.role === 'admin') {
      forkJoin({
        users: this.users.getAll(),
        orders: this.orders.getAll(),
        bids: this.bids.getAll()
      }).subscribe(({ users, orders, bids }) => {
        const count = (s: string) => orders.filter(o => o.status === s).length;
        this.stats = [
          { label: 'Пользователей', value: users.length },
          { label: 'Всего заказов', value: orders.length },
          { label: 'Опубликовано', value: count('published') },
          { label: 'В работе', value: count('in_progress') + count('revision') },
          { label: 'Всего откликов', value: bids.length }
        ];
        this.loading = false;
      });
    } else if (u.role === 'customer') {
      this.orders.getAll({ customerId: u.id }).subscribe(list => {
        const count = (s: string) => list.filter(o => o.status === s).length;
        this.stats = [
          { label: 'Всего заказов', value: list.length },
          { label: 'Опубликовано', value: count('published') },
          { label: 'В работе', value: count('in_progress') + count('revision') },
          { label: 'Ждут проверки', value: count('review') },
          { label: 'Завершено', value: count('done') }
        ];
        this.loading = false;
      });
    } else {
      this.bids.getAll({ freelancerId: u.id }).subscribe(bids => {
        this.orders.getAll({ freelancerId: u.id! }).subscribe(orders => {
          this.stats = [
            { label: 'Отправлено откликов', value: bids.length },
            { label: 'Ожидают ответа', value: bids.filter(b => b.status === 'sent').length },
            { label: 'Заказов в работе', value: orders.filter(o => o.status === 'in_progress' || o.status === 'revision').length },
            { label: 'Сдано на проверку', value: orders.filter(o => o.status === 'review').length },
            { label: 'Выполнено', value: orders.filter(o => o.status === 'done').length }
          ];
          this.loading = false;
        });
      });
    }
  }
}
