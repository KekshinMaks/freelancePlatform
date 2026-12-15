import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { OrdersService } from '../../core/services/orders.service';
import { BidsService } from '../../core/services/bids.service';
import { UsersService } from '../../core/services/users.service';
import {
  Bid,
  ORDER_STATUS_LABELS,
  Order,
  OrderStatus,
  ROLE_LABELS,
  Role,
  User
} from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

type AdminTab = 'orders' | 'users' | 'bids';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent],
  templateUrl: './admin.component.html'
})
export class AdminComponent implements OnInit, OnDestroy {
  private ordersService = inject(OrdersService);
  private bidsService = inject(BidsService);
  private usersService = inject(UsersService);
  private auth = inject(AuthService);

  users: User[] = [];
  orders: Order[] = [];
  bids: Bid[] = [];

  activeTab: AdminTab = 'orders';
  searchQuery = '';
  statusFilter: '' | OrderStatus = '';

  loading = true;
  statusMsg = '';
  errorMsg = '';

  readonly orderStatuses = Object.entries(ORDER_STATUS_LABELS) as [OrderStatus, string][];
  readonly roles = Object.entries(ROLE_LABELS) as [Role, string][];

  private statusTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.loadAll();
  }

  ngOnDestroy(): void {
    if (this.statusTimer) {
      clearTimeout(this.statusTimer);
    }
  }

  get publishedCount(): number {
    return this.orders.filter(o => o.status === 'published').length;
  }

  get inProgressCount(): number {
    return this.orders.filter(o => o.status === 'in_progress' || o.status === 'revision').length;
  }

  get filteredOrders(): Order[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.orders.filter(o => {
      if (this.statusFilter && o.status !== this.statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        o.title.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        String(o.id ?? '').includes(q)
      );
    });
  }

  isCurrentUser(u: User): boolean {
    return u.id !== undefined && u.id === this.auth.user()?.id;
  }

  loadAll(): void {
    this.loading = true;
    this.errorMsg = '';
    forkJoin({
      users: this.usersService.getAll(),
      orders: this.ordersService.getAll(),
      bids: this.bidsService.getAll({ _expand: 'order' })
    }).subscribe({
      next: ({ users, orders, bids }) => {
        this.users = users;
        this.orders = orders;
        this.bids = bids;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Не удалось загрузить данные платформы.';
        this.loading = false;
      }
    });
  }

  changeOrderStatus(o: Order, status: OrderStatus): void {
    if (o.status === status) { return; }
    this.errorMsg = '';
    this.ordersService.update({ ...o, status }).subscribe({
      next: updated => {
        this.orders = this.orders.map(x => x.id === updated.id ? updated : x);
        this.showStatus(`Статус заказа #${updated.id} изменён на «${ORDER_STATUS_LABELS[updated.status]}».`);
      },
      error: () => {
        this.errorMsg = 'Не удалось обновить статус заказа.';
      }
    });
  }

  removeOrder(o: Order): void {
    if (!o.id || !confirm(`Удалить заказ «${o.title}» вместе со всеми откликами?`)) { return; }
    this.errorMsg = '';
    this.ordersService.remove(o.id).subscribe({
      next: () => {
        this.orders = this.orders.filter(x => x.id !== o.id);
        this.bids = this.bids.filter(b => b.orderId !== o.id);
        this.showStatus(`Заказ #${o.id} удалён.`);
      },
      error: () => {
        this.errorMsg = 'Не удалось удалить заказ.';
      }
    });
  }

  changeUserRole(u: User, role: Role): void {
    if (this.isCurrentUser(u) || u.role === role) { return; }
    this.errorMsg = '';
    this.usersService.update({ ...u, role }).subscribe({
      next: updated => {
        this.users = this.users.map(x => x.id === updated.id ? updated : x);
        this.showStatus(`Роль пользователя «${updated.name}» изменена на «${ROLE_LABELS[updated.role]}».`);
      },
      error: () => {
        this.errorMsg = 'Не удалось изменить роль пользователя.';
      }
    });
  }

  removeUser(u: User): void {
    if (this.isCurrentUser(u) || !u.id || !confirm(`Удалить пользователя «${u.name}»?`)) { return; }
    this.errorMsg = '';
    this.usersService.remove(u.id).subscribe({
      next: () => {
        this.users = this.users.filter(x => x.id !== u.id);
        this.showStatus(`Пользователь «${u.name}» удалён.`);
      },
      error: () => {
        this.errorMsg = 'Не удалось удалить пользователя.';
      }
    });
  }

  removeBid(b: Bid): void {
    if (!b.id || !confirm(`Удалить отклик #${b.id} от «${b.freelancerName}»?`)) { return; }
    this.errorMsg = '';
    this.bidsService.remove(b.id).subscribe({
      next: () => {
        this.bids = this.bids.filter(x => x.id !== b.id);
        this.showStatus(`Отклик #${b.id} удалён.`);
      },
      error: () => {
        this.errorMsg = 'Не удалось удалить отклик.';
      }
    });
  }

  private showStatus(msg: string): void {
    this.statusMsg = msg;
    if (this.statusTimer) {
      clearTimeout(this.statusTimer);
    }
    this.statusTimer = setTimeout(() => {
      this.statusMsg = '';
      this.statusTimer = null;
    }, 4000);
  }
}
