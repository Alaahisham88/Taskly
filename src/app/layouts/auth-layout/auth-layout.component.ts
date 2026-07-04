import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { LogoComponent } from '../../shared/components/logo/logo.component';
import { OnInit } from '@angular/core';
import { AuthService } from '../../features/auth/services/auth-service.service';
@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, LogoComponent],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  ngOnInit() {
    this.handleRecoveryLink();
  }

  private handleRecoveryLink() {
    const hash = window.location.hash;

    if (!hash) return;

    const params = new URLSearchParams(hash.substring(1));

    const type = params.get('type');
    const token = params.get('access_token');

    if (type === 'recovery' && token) {
      this.authService.setRecoveryToken(token);

      this.router.navigate(['/reset-password']);
    }
  }
}
