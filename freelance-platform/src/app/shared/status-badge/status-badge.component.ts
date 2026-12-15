import { Component, Input } from '@angular/core';
import { BID_STATUS_LABELS, ORDER_STATUS_LABELS } from '../../core/models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html'
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: string;

  get label(): string {
    const all: Record<string, string> = { ...ORDER_STATUS_LABELS, ...BID_STATUS_LABELS };
    return all[this.status] ?? this.status;
  }
}
