import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrdersService } from '../../core/services/orders.service';
import { AuthService } from '../../core/services/auth.service';
import { Order } from '../../core/models';

@Component({
  selector: 'app-public-order',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './public-order.component.html'
})
export class PublicOrderComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private orders = inject(OrdersService);
  auth = inject(AuthService);

  order: Order | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.orders.getById(id).subscribe({
      next: o => { this.order = o; this.loading = false; },
      error: () => { this.error = 'Заказ не найден.'; this.loading = false; }
    });
  }

  /** Отклик и работа с заказом — в закрытой части; гость сначала проходит авторизацию */
  openInSystem(): void {
    const target = `/system/orders/${this.order?.id}`;
    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl(target);
    } else {
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: target } });
    }
  }
}
