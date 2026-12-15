import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { OrdersService } from '../../core/services/orders.service';
import { BidsService } from '../../core/services/bids.service';
import { Bid, Order, OrderStatus } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

/**
 * Карточка заказа внутри кабинета. Для заказчика и исполнителя показывает разные действия.
 * Жизненный цикл заказа:
 * draft → published → in_progress → review → (done | revision → review …); cancelled — из draft/published/in_progress.
 */
@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, StatusBadgeComponent],
  templateUrl: './order-detail.component.html'
})
export class OrderDetailComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private ordersService = inject(OrdersService);
  private bidsService = inject(BidsService);

  order: Order | null = null;
  bids: Bid[] = [];
  loading = true;
  error = '';
  busy = false;

  /** Этапы жизненного цикла для индикатора прогресса */
  readonly steps = ['Опубликован', 'В работе', 'На проверке', 'Завершён'];

  get stepIndex(): number {
    switch (this.order?.status) {
      case 'published': return 0;
      case 'in_progress':
      case 'revision': return 1;
      case 'review': return 2;
      case 'done': return 3;
      default: return -1; // черновик и отменённый заказ — вне цепочки
    }
  }

  bidForm = this.fb.nonNullable.group({
    price: [0, [Validators.required, Validators.min(100)]],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  get me() { return this.auth.user(); }
  get isOwner(): boolean { return !!this.order && this.order.customerId === this.me?.id; }
  get isAssignee(): boolean { return !!this.order && this.order.freelancerId === this.me?.id; }
  get isFreelancer(): boolean { return this.me?.role === 'freelancer'; }
  get isAdmin(): boolean { return this.me?.role === 'admin'; }
  get myBid(): Bid | undefined { return this.bids.find(b => b.freelancerId === this.me?.id); }
  get canBid(): boolean {
    return this.isFreelancer && this.order?.status === 'published' && !this.myBid;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.ordersService.getById(id).subscribe({
      next: o => {
        // Чужой черновик не показываем (администратор видит все заказы)
        if (o.status === 'draft' && o.customerId !== this.me?.id && !this.isAdmin) {
          this.error = 'Заказ недоступен.';
          this.loading = false;
          return;
        }
        this.order = o;
        this.bidForm.patchValue({ price: o.budget });
        this.loadBids();
      },
      error: () => { this.error = 'Заказ не найден.'; this.loading = false; }
    });
  }

  private loadBids(): void {
    const params: Record<string, string | number> = { orderId: this.order!.id! };
    if (this.isFreelancer && !this.isAdmin) { params['freelancerId'] = this.me!.id!; } // исполнитель видит только свой отклик
    this.bidsService.getAll(params).subscribe({
      next: list => { this.bids = list; this.loading = false; },
      error: () => { this.error = 'Не удалось загрузить отклики.'; this.loading = false; }
    });
  }

  // ---------- действия заказчика и администратора ----------
  setStatus(status: OrderStatus): void {
    if (!this.order) { return; }
    this.busy = true;
    this.ordersService.update({ ...this.order, status }).subscribe({
      next: o => { this.order = o; this.busy = false; },
      error: () => { this.error = 'Не удалось изменить статус.'; this.busy = false; }
    });
  }

  removeOrder(): void {
    if (!this.order || !confirm('Удалить заказ вместе с откликами?')) { return; }
    this.ordersService.remove(this.order.id!).subscribe({
      next: () => this.router.navigateByUrl(this.isAdmin ? '/system/admin' : '/system/my-orders'),
      error: () => this.error = 'Не удалось удалить заказ.'
    });
  }

  /** Принять отклик: он → accepted, остальные → rejected, заказ → in_progress с исполнителем */
  acceptBid(bid: Bid): void {
    if (!this.order) { return; }
    this.busy = true;
    const requests = [
      ...this.bids.filter(b => b.status === 'sent').map(b =>
        this.bidsService.update({ ...b, status: b.id === bid.id ? 'accepted' : 'rejected' })),
      this.ordersService.update({
        ...this.order,
        status: 'in_progress',
        freelancerId: bid.freelancerId,
        freelancerName: bid.freelancerName,
        budget: bid.price
      })
    ];
    forkJoin(requests).subscribe({
      next: () => { this.busy = false; this.load(); },
      error: () => { this.error = 'Не удалось принять отклик.'; this.busy = false; }
    });
  }

  rejectBid(bid: Bid): void {
    this.bidsService.update({ ...bid, status: 'rejected' }).subscribe({
      next: b => this.bids = this.bids.map(x => x.id === b.id ? b : x),
      error: () => this.error = 'Не удалось отклонить отклик.'
    });
  }

  // ---------- действия исполнителя ----------
  sendBid(): void {
    if (this.bidForm.invalid || !this.order || !this.me?.id) {
      this.bidForm.markAllAsTouched();
      return;
    }
    const v = this.bidForm.getRawValue();
    this.bidsService.create({
      orderId: this.order.id!,
      freelancerId: this.me.id,
      freelancerName: this.me.name,
      price: v.price,
      message: v.message,
      status: 'sent',
      createdAt: new Date().toISOString()
    }).subscribe({
      next: b => this.bids = [b],
      error: () => this.error = 'Не удалось отправить отклик.'
    });
  }

  withdrawBid(): void {
    const bid = this.myBid;
    if (!bid || !confirm('Отозвать отклик?')) { return; }
    this.bidsService.remove(bid.id!).subscribe({
      next: () => this.bids = this.bids.filter(b => b.id !== bid.id),
      error: () => this.error = 'Не удалось отозвать отклик.'
    });
  }
}
