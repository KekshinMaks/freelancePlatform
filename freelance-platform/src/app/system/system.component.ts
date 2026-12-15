import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ROLE_LABELS } from '../core/models';

@Component({
  selector: 'app-system',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './system.component.html'
})
export class SystemComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  readonly roleLabels = ROLE_LABELS;

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/home');
  }
}
