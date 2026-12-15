import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrdersService } from '../../core/services/orders.service';
import { CATEGORIES, Order, OrderStatus } from '../../core/models';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './order-form.component.html'
})
export class OrderFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private orders = inject(OrdersService);

  categories = CATEGORIES;
  existing: Order | null = null;
  editId: number | null = null;
  error = '';
  saving = false;

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    category: [CATEGORIES[0], [Validators.required]],
    budget: [1000, [Validators.required, Validators.min(100)]],
    description: ['', [Validators.required, Validators.minLength(20)]]
  });

  get isEdit(): boolean { return this.editId !== null; }
  get isDraft(): boolean { return !this.existing || this.existing.status === 'draft'; }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { return; }
    this.editId = Number(id);
    this.orders.getById(this.editId).subscribe({
      next: o => {
        if (o.customerId !== this.auth.user()?.id) {
          this.router.navigateByUrl('/system/my-orders');
          return;
        }
        this.existing = o;
        this.form.patchValue({
          title: o.title, category: o.category, budget: o.budget, description: o.description
        });
      },
      error: () => this.error = 'Заказ не найден.'
    });
  }

  /** publish=true → «Опубликовать», false → «Сохранить» (для нового — как черновик) */
  submit(publish: boolean): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const user = this.auth.user();
    if (!user?.id) { return; }
    this.saving = true;
    this.error = '';
    const v = this.form.getRawValue();

    if (this.existing) {
      const status: OrderStatus = this.existing.status === 'draft' && publish ? 'published' : this.existing.status;
      this.orders.update({ ...this.existing, ...v, status }).subscribe({
        next: o => this.router.navigate(['/system/orders', o.id]),
        error: () => { this.error = 'Не удалось сохранить изменения.'; this.saving = false; }
      });
    } else {
      this.orders.create({
        ...v,
        customerId: user.id,
        customerName: user.name,
        status: publish ? 'published' : 'draft',
        freelancerId: null,
        freelancerName: null,
        createdAt: new Date().toISOString()
      }).subscribe({
        next: o => this.router.navigate(['/system/orders', o.id]),
        error: () => { this.error = 'Не удалось создать заказ.'; this.saving = false; }
      });
    }
  }
}
