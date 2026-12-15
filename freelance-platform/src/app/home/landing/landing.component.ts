import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrdersService } from '../../core/services/orders.service';
import { Order } from '../../core/models';
import { OrderTicketComponent } from '../../shared/order-ticket/order-ticket.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, OrderTicketComponent],
  templateUrl: './landing.component.html'
})
export class LandingComponent implements OnInit {
  private orders = inject(OrdersService);
  latest: Order[] = [];
  loading = true;
  error = '';

  readonly steps = [
    { title: 'Опубликуйте заказ', text: 'Опишите задачу, категорию и бюджет.' },
    { title: 'Выберите исполнителя', text: 'Сравните отклики с ценой и сообщением и выберите подходящий.' },
    { title: 'Примите работу', text: 'Проверьте результат: примите его или отправьте на доработку.' }
  ];

  ngOnInit(): void {
    this.orders.getAll({ status: 'published', _limit: 3 }).subscribe({
      next: list => { this.latest = list; this.loading = false; },
      error: () => { this.error = 'Не удалось загрузить заказы. Запущен ли json-server?'; this.loading = false; }
    });
  }
}
