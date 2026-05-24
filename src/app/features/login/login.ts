import { Component, OnInit } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api/api.service';
import { AuthService } from '@core/services/auth/auth.service';
import { CartService } from '@core/services/cart/cart.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  register = '/register';
  email = '';
  password = '';
  message = '';
  messageType: 'success' | 'error' | '' = '';
  loading = false;
  returnUrl = '/home';

  constructor(
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private cartService: CartService,
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.redirectAfterAuth();
      return;
    }
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/home';
  }

  login(): void {
    const email = this.email.trim();
    if (!email || !this.password) {
      this.showMessage('Email and password are required', 'error');
      return;
    }

    this.loading = true;
    this.api.login(email, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'success' && res.user) {
          this.cartService.initCart();
          this.redirectAfterAuth(res.user.role);
        } else {
          this.showMessage(res.message || 'Invalid email or password', 'error');
        }
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || 'Could not reach server. Is XAMPP running?';
        this.showMessage(msg, 'error');
      },
    });
  }

  private redirectAfterAuth(role?: string): void {
    if (role === 'admin' || this.authService.isAdmin()) {
      this.router.navigateByUrl(
        this.returnUrl.startsWith('/admin') ? this.returnUrl : '/admin',
      );
      return;
    }
    const safe =
      this.returnUrl && !this.returnUrl.startsWith('/admin') ? this.returnUrl : '/home';
    this.router.navigateByUrl(safe);
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 5000);
  }
}
