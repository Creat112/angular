import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api/api.service';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  name = '';
  email = '';
  password = '';
  message = '';
  messageType: 'success' | 'error' | '' = '';
  loading = false;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  register(): void {
    const name = this.name.trim();
    const email = this.email.trim();
    if (!name || !email || !this.password) {
      this.showMessage('All fields are required', 'error');
      return;
    }
    if (this.password.length < 6) {
      this.showMessage('Password must be at least 6 characters', 'error');
      return;
    }

    this.loading = true;
    this.api.register(name, email, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'success') {
          this.showMessage('Account created! Redirecting to login…', 'success');
          setTimeout(() => this.router.navigate(['/login']), 1500);
        } else {
          this.showMessage(res.message || 'Registration failed', 'error');
        }
      },
      error: (err) => {
        this.loading = false;
        this.showMessage(err?.error?.message || 'Registration failed', 'error');
      },
    });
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
