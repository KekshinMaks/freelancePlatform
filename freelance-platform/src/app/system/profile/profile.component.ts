import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UsersService } from '../../core/services/users.service';
import { ROLE_LABELS, User } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private users = inject(UsersService);
  private router = inject(Router);

  user: User | null = null;
  message = '';
  error = '';

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    bio: [''],
    skills: ['']  // через запятую
  });

  readonly roleLabels = ROLE_LABELS;

  get isFreelancer(): boolean { return this.user?.role === 'freelancer'; }
  get isAdmin(): boolean { return this.user?.role === 'admin'; }

  ngOnInit(): void {
    const id = this.auth.user()?.id;
    if (!id) { return; }
    this.users.getById(id).subscribe({
      next: u => {
        this.user = u;
        this.form.patchValue({ name: u.name, bio: u.bio ?? '', skills: (u.skills ?? []).join(', ') });
      },
      error: () => this.error = 'Не удалось загрузить профиль.'
    });
  }

  save(): void {
    if (this.form.invalid || !this.user) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const updated: User = {
      ...this.user,
      name: v.name.trim(),
      bio: v.bio.trim(),
      skills: v.skills.split(',').map(s => s.trim()).filter(Boolean)
    };
    this.message = '';
    this.error = '';
    this.users.update(updated).subscribe({
      next: u => {
        this.user = u;
        this.auth.refreshSession(u);
        this.message = 'Профиль сохранён';
      },
      error: () => this.error = 'Не удалось сохранить профиль.'
    });
  }

  deleteAccount(): void {
    if (!this.user?.id || !confirm('Удалить аккаунт? Это действие необратимо.')) { return; }
    this.users.remove(this.user.id).subscribe({
      next: () => {
        this.auth.logout();
        this.router.navigateByUrl('/home');
      },
      error: () => this.error = 'Не удалось удалить аккаунт.'
    });
  }
}
