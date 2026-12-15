import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrdersService } from '../../core/services/orders.service';
import { ORDER_STATUS_LABELS, Order, OrderStatus } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { OrderTicketComponent } from '../../shared/order-ticket/order-ticket.component';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent, OrderTicketComponent],
  templateUrl: './my-orders.component.html'
})
export class MyOrdersComponent implements OnInit {
  private auth = inject(AuthService);
  private ordersService = inject(OrdersService);

  orders: Order[] = [];
  statusFilter: '' | OrderStatus = '';
  statuses = Object.entries(ORDER_STATUS_LABELS);
  loading = true;
  error = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    const id = this.auth.user()?.id;
    if (!id) { return; }
    this.ordersService.getAll({ customerId: id }).subscribe({
      next: list => { this.orders = list; this.loading = false; },
      error: () => { this.error = 'Не удалось загрузить заказы.'; this.loading = false; }
    });
  }

  get filtered(): Order[] {
    return this.statusFilter ? this.orders.filter(o => o.status === this.statusFilter) : this.orders;
  }

  remove(o: Order): void {
    if (!confirm(`Удалить заказ «${o.title}»? Все отклики тоже будут удалены.`)) { return; }
    this.ordersService.remove(o.id!).subscribe({
      next: () => this.orders = this.orders.filter(x => x.id !== o.id),
      error: () => this.error = 'Не удалось удалить заказ.'
    });
  }
}
