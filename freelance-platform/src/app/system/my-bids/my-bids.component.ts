import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BidsService } from '../../core/services/bids.service';
import { Bid } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-my-bids',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  templateUrl: './my-bids.component.html'
})
export class MyBidsComponent implements OnInit {
  private auth = inject(AuthService);
  private bidsService = inject(BidsService);

  bids: Bid[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    const id = this.auth.user()?.id;
    if (!id) { return; }
    // _expand=order — json-server подставляет связанный заказ
    this.bidsService.getAll({ freelancerId: id, _expand: 'order' }).subscribe({
      next: list => { this.bids = list; this.loading = false; },
      error: () => { this.error = 'Не удалось загрузить отклики.'; this.loading = false; }
    });
  }

  withdraw(b: Bid): void {
    if (!confirm('Отозвать отклик?')) { return; }
    this.bidsService.remove(b.id!).subscribe({
      next: () => this.bids = this.bids.filter(x => x.id !== b.id),
      error: () => this.error = 'Не удалось отозвать отклик.'
    });
  }
}
