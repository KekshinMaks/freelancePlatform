import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrdersService } from '../../core/services/orders.service';
import { CATEGORIES, Order } from '../../core/models';
import { OrderTicketComponent } from '../../shared/order-ticket/order-ticket.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, OrderTicketComponent],
  templateUrl: './catalog.component.html'
})
export class CatalogComponent implements OnInit {
  private ordersService = inject(OrdersService);

  orders: Order[] = [];
  categories = CATEGORIES;
  search = '';
  category = '';
  loading = true;
  error = '';

  ngOnInit(): void {
    this.ordersService.getAll({ status: 'published' }).subscribe({
      next: list => { this.orders = list; this.loading = false; },
      error: () => { this.error = 'Не удалось загрузить каталог.'; this.loading = false; }
    });
  }

  get filtered(): Order[] {
    const q = this.search.trim().toLowerCase();
    return this.orders.filter(o =>
      (!this.category || o.category === this.category) &&
      (!q || o.title.toLowerCase().includes(q) || o.description.toLowerCase().includes(q))
    );
  }
}
