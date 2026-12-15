import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Order } from '../../core/models';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

/** Карточка заказа в виде «билета». Кнопки действий передаются внутрь через <ng-content>. */
@Component({
  selector: 'app-order-ticket',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  templateUrl: './order-ticket.component.html'
})
export class OrderTicketComponent {
  @Input({ required: true }) order!: Order;
  /** Базовый путь страницы заказа: /home/orders или /system/orders */
  @Input() base = '/home/orders';
  @Input() showStatus = false;
}
